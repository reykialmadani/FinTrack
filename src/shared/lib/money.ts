// Satu-satunya sumber formatter Rupiah (AGENTS.md aturan domain #11).

const rupiahFull = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const rupiahCompact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const thousands = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number): string {
  return rupiahFull.format(value);
}

export function formatRupiahShort(value: number): string {
  return rupiahCompact.format(value);
}

/** Format angka polos dengan pemisah ribuan id-ID: 2000000 -> "2.000.000" (untuk input). */
export function formatThousands(value: number): string {
  return thousands.format(value);
}

/** "2.000.000" -> 2000000. Mengabaikan semua karakter selain digit. */
export function parseThousands(text: string): number {
  const digits = text.replace(/[^\d]/g, "");
  return digits === "" ? 0 : Number.parseInt(digits, 10);
}
