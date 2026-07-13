// Bulan keuangan dengan cut-off date fleksibel (PRD §3.6).
// SEMUA rentang waktu dasbor/laporan/analytics WAJIB lewat modul ini —
// jangan menulis logika awal/akhir bulan sendiri di fitur (AGENTS.md aturan domain #9).

import { endOfDay, endOfMonth, lastDayOfMonth, startOfDay, subDays } from "date-fns";

export interface FinancialMonthRange {
  /** Awal periode, 00:00:00 lokal. */
  start: Date;
  /** Akhir periode, 23:59:59.999 lokal. */
  end: Date;
  /** Bulan label periode (0-11) — periode dinamai bulan tempat ia berakhir. */
  labelMonth: number;
  labelYear: number;
}

/** Tanggal cut-off di-clamp ke hari terakhir bulan pendek (mis. cut-off 31 pada Februari). */
function cutoffDateInMonth(year: number, month: number, cutoffDay: number): Date {
  const last = lastDayOfMonth(new Date(year, month, 1)).getDate();
  return new Date(year, month, Math.min(cutoffDay, last));
}

function assertCutoff(cutoffDay: number): void {
  if (!Number.isInteger(cutoffDay) || cutoffDay < 1 || cutoffDay > 31) {
    throw new RangeError(`cutoffDay harus 1-31, diterima: ${cutoffDay}`);
  }
}

/**
 * Periode bulan keuangan berdasarkan bulan LABEL-nya.
 * Dengan cut-off 25, label "Juli 2026" = 25 Juni s.d. 24 Juli 2026 (PRD §3.6) —
 * periode dinamai bulan tempat ia berakhir.
 */
export function getFinancialMonthByLabel(
  labelYear: number,
  labelMonth: number,
  cutoffDay = 1,
): FinancialMonthRange {
  assertCutoff(cutoffDay);
  // Normalisasi bulan di luar 0-11 (mis. offset) via konstruktor Date.
  const anchor = new Date(labelYear, labelMonth, 1);
  const year = anchor.getFullYear();
  const month = anchor.getMonth();

  if (cutoffDay === 1) {
    const start = startOfDay(new Date(year, month, 1));
    return { start, end: endOfDay(endOfMonth(start)), labelMonth: month, labelYear: year };
  }

  const start = cutoffDateInMonth(year, month - 1, cutoffDay);
  const nextStart = cutoffDateInMonth(year, month, cutoffDay);
  return {
    start: startOfDay(start),
    end: endOfDay(subDays(nextStart, 1)),
    labelMonth: month,
    labelYear: year,
  };
}

/** Rentang bulan keuangan yang memuat `date`. cutoffDay=1 (default) = bulan kalender. */
export function getFinancialMonthRange(date: Date, cutoffDay = 1): FinancialMonthRange {
  assertCutoff(cutoffDay);
  const sameLabel = getFinancialMonthByLabel(date.getFullYear(), date.getMonth(), cutoffDay);
  if (date >= sameLabel.start && date <= sameLabel.end) return sameLabel;
  // date berada pada/di atas tanggal cut-off → masuk periode berlabel bulan berikutnya.
  return getFinancialMonthByLabel(date.getFullYear(), date.getMonth() + 1, cutoffDay);
}

/** Periode ke-`offset` relatif dari periode yang memuat `date` (-1 = bulan keuangan lalu). */
export function shiftFinancialMonth(
  date: Date,
  cutoffDay: number,
  offset: number,
): FinancialMonthRange {
  const current = getFinancialMonthRange(date, cutoffDay);
  return getFinancialMonthByLabel(current.labelYear, current.labelMonth + offset, cutoffDay);
}
