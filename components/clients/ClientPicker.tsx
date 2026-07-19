"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { searchClients, createClientRecord } from "@/lib/data/clients";
import type { Client } from "@/lib/types/domain";

export function ClientPicker({
  selected,
  onSelect,
}: {
  selected: Client | null;
  onSelect: (client: Client) => void;
}) {
  // Keyed by selected?.id from the parent (see usages) so that when the
  // parent swaps in a different client, this component remounts with a
  // fresh initial `query` instead of needing an effect to resync it.
  const [query, setQuery] = useState(selected?.name ?? "");
  const [results, setResults] = useState<Client[]>([]);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function runSearch(value: string) {
    startTransition(async () => {
      const clients = await searchClients(value);
      setResults(clients);
    });
  }

  function handleInput(value: string) {
    setQuery(value);
    setOpen(true);
    runSearch(value);
  }

  function handlePick(client: Client) {
    onSelect(client);
    setQuery(client.name);
    setOpen(false);
  }

  function handleCreate() {
    const name = query.trim();
    if (!name) return;
    startTransition(async () => {
      const client = await createClientRecord({ name });
      handlePick(client);
    });
  }

  const exactMatch = results.some((c) => c.name.toLowerCase() === query.trim().toLowerCase());

  return (
    <div className="relative" ref={containerRef}>
      <input
        type="text"
        placeholder="Search or add a client…"
        value={query}
        onFocus={() => {
          setOpen(true);
          runSearch(query);
        }}
        onChange={(e) => handleInput(e.target.value)}
      />
      {open && (
        <div
          className="absolute left-0 right-0 mt-1 rounded-lg border border-edge overflow-hidden z-10 max-h-56 overflow-y-auto"
          style={{ background: "#152844" }}
        >
          {results.map((client) => (
            <button
              key={client.id}
              type="button"
              onClick={() => handlePick(client)}
              className="w-full text-left px-3 py-2.5 text-sm border-b border-line last:border-b-0 cursor-pointer hover:bg-white/5"
            >
              {client.name}
            </button>
          ))}
          {query.trim() && !exactMatch && (
            <button
              type="button"
              onClick={handleCreate}
              disabled={pending}
              className="w-full text-left px-3 py-2.5 text-sm text-lime font-semibold cursor-pointer hover:bg-white/5"
            >
              + Create client &quot;{query.trim()}&quot;
            </button>
          )}
          {!results.length && !query.trim() && (
            <div className="px-3 py-2.5 text-xs text-muted">Start typing to search clients…</div>
          )}
        </div>
      )}
    </div>
  );
}
