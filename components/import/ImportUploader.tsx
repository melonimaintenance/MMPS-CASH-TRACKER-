"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { parseLegacyExport, type LegacyEntry } from "@/lib/import/parse";

export function ImportUploader({ onParsed }: { onParsed: (entries: LegacyEntry[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  function handleFile(file: File) {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const { entries, error: parseError } = parseLegacyExport(String(reader.result ?? ""));
      if (parseError) {
        setError(parseError);
        return;
      }
      if (!entries.length) {
        setError("That file doesn't contain any jobs.");
        return;
      }
      setError(null);
      onParsed(entries);
    };
    reader.onerror = () => setError("Couldn't read that file.");
    reader.readAsText(file);
  }

  return (
    <div className="glass rounded-2xl p-5 text-center">
      <div className="text-sm text-muted mb-3">
        Open the old Meloni Cash Flow tracker on the device where your job history lives, tap{" "}
        <span className="text-lime font-semibold">Export</span>, then upload the downloaded file here.
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      <Button type="button" variant="green" onClick={() => inputRef.current?.click()}>
        Choose export file
      </Button>
      {fileName && <div className="text-xs text-muted mt-2">{fileName}</div>}
      {error && <div className="text-[#FF6B5B] text-xs mt-2">{error}</div>}
    </div>
  );
}
