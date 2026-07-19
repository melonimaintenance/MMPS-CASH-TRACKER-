"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { createClientRecord, updateClientRecord, type ClientInput } from "@/lib/data/clients";
import type { Client } from "@/lib/types/domain";

export function ClientForm({ client }: { client?: Client }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(client?.name ?? "");
  const [email, setEmail] = useState(client?.email ?? "");
  const [phone, setPhone] = useState(client?.phone ?? "");
  const [address, setAddress] = useState(client?.address ?? "");
  const [notes, setNotes] = useState(client?.notes ?? "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!name.trim()) {
      setError("Enter a client name.");
      return;
    }
    setError("");
    const input: ClientInput = { name, email, phone, address, notes };
    startTransition(async () => {
      if (client) {
        await updateClientRecord(client.id, input);
        router.push(`/clients/${client.id}`);
      } else {
        const created = await createClientRecord(input);
        router.push(`/clients/${created.id}`);
      }
    });
  }

  return (
    <GlassCard className="p-[18px] rounded-2xl">
      <Label>Name</Label>
      <input type="text" placeholder="Client or business name" value={name} onChange={(e) => setName(e.target.value)} />

      <Label>Email</Label>
      <input type="email" placeholder="client@example.com" value={email ?? ""} onChange={(e) => setEmail(e.target.value)} />

      <Label>Phone</Label>
      <input type="text" placeholder="04xx xxx xxx" value={phone ?? ""} onChange={(e) => setPhone(e.target.value)} />

      <Label>Address</Label>
      <input type="text" placeholder="Job site address" value={address ?? ""} onChange={(e) => setAddress(e.target.value)} />

      <Label>Notes</Label>
      <input type="text" placeholder="Anything worth remembering" value={notes ?? ""} onChange={(e) => setNotes(e.target.value)} />

      {error && <div className="text-[#FF6B5B] text-xs mt-1.5">{error}</div>}

      <div className="flex gap-2 mt-4">
        <Button type="button" variant="cancel" className="flex-1" onClick={() => router.back()} disabled={pending}>
          Cancel
        </Button>
        <Button type="button" variant="green" className="flex-[2]" onClick={handleSave} disabled={pending}>
          {pending ? "Saving…" : client ? "Save changes" : "Add client"}
        </Button>
      </div>
    </GlassCard>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">{children}</label>;
}
