"use client";

import type { ChangeEvent } from "react";

export function AmountInput({
  name,
  value,
  onChange,
  placeholder = "0.00",
}: {
  name?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    onChange(e.target.value);
  }

  return (
    <div className="relative">
      <span className="absolute left-[11px] top-[11px] text-muted font-mono pointer-events-none">$</span>
      <input
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0"
        name={name}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="pl-6!"
      />
    </div>
  );
}
