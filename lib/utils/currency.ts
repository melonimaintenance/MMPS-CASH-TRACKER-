// Ported 1:1 from the old app's fmt()/GST math (index.html).
//
// GST/ex-GST figures are estimates derived from income the owner has
// logged in this app — not a substitute for real accounting or a record of
// confirmed bank/EFT receipts.

export function fmt(n: number | null | undefined): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 2,
  }).format(n || 0);
}

// Australia's 10% GST: the GST component of a GST-inclusive amount is
// amount/11, and the ex-GST amount is amount/1.11.
export function gstComponent(incomeIncGst: number): number {
  return incomeIncGst / 11;
}

export function exGst(incomeIncGst: number): number {
  return incomeIncGst / 1.11;
}
