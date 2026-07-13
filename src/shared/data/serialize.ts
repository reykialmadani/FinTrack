// Konversi nilai database → bentuk JSON-safe untuk Route Handlers.
// Nominal BigInt aman dikonversi ke number: skala Rupiah personal jauh
// di bawah Number.MAX_SAFE_INTEGER (~9 × 10^15).

export function bigintToNumber(value: bigint): number {
  if (value > BigInt(Number.MAX_SAFE_INTEGER) || value < -BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError(`Nominal ${value} melampaui batas aman number JavaScript`);
  }
  return Number(value);
}

/** Kolom @db.Date Prisma kembali sebagai Date UTC tengah malam → "YYYY-MM-DD". */
export function dateToIso(value: Date): string {
  return value.toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" → Date UTC tengah malam, cocok untuk kolom @db.Date. */
export function isoToDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}
