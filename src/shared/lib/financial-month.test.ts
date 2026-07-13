import { describe, expect, it } from "vitest";
import {
  getFinancialMonthByLabel,
  getFinancialMonthRange,
  shiftFinancialMonth,
} from "./financial-month";

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

describe("getFinancialMonthRange — default (cut-off 1, bulan kalender)", () => {
  it("mengembalikan awal & akhir bulan kalender", () => {
    const r = getFinancialMonthRange(new Date(2026, 6, 13)); // 13 Jul 2026
    expect(ymd(r.start)).toBe("2026-07-01");
    expect(ymd(r.end)).toBe("2026-07-31");
    expect(r.labelMonth).toBe(6);
    expect(r.labelYear).toBe(2026);
  });

  it("Februari tahun kabisat", () => {
    const r = getFinancialMonthRange(new Date(2028, 1, 10));
    expect(ymd(r.end)).toBe("2028-02-29");
  });
});

describe("getFinancialMonthRange — cut-off 25 (contoh PRD §3.6)", () => {
  it("bulan keuangan Juli = 25 Juni s.d. 24 Juli", () => {
    const r = getFinancialMonthRange(new Date(2026, 6, 10), 25); // 10 Jul
    expect(ymd(r.start)).toBe("2026-06-25");
    expect(ymd(r.end)).toBe("2026-07-24");
    expect(r.labelMonth).toBe(6); // Juli
  });

  it("tanggal pada/di atas cut-off masuk periode bulan berikutnya", () => {
    const r = getFinancialMonthRange(new Date(2026, 6, 25), 25); // 25 Jul
    expect(ymd(r.start)).toBe("2026-07-25");
    expect(ymd(r.end)).toBe("2026-08-24");
    expect(r.labelMonth).toBe(7); // Agustus
  });

  it("melintasi tahun: 28 Desember masuk periode Januari tahun berikutnya", () => {
    const r = getFinancialMonthRange(new Date(2026, 11, 28), 25);
    expect(ymd(r.start)).toBe("2026-12-25");
    expect(ymd(r.end)).toBe("2027-01-24");
    expect(r.labelMonth).toBe(0);
    expect(r.labelYear).toBe(2027);
  });
});

describe("cut-off 29/30/31 pada bulan pendek (clamp)", () => {
  it("cut-off 31: periode Februari 2026 = 31 Jan s.d. 27 Feb (non-kabisat)", () => {
    const r = getFinancialMonthRange(new Date(2026, 1, 15), 31);
    expect(ymd(r.start)).toBe("2026-01-31");
    expect(ymd(r.end)).toBe("2026-02-27"); // next start = 28 Feb (clamped)
  });

  it("cut-off 31: 28 Feb 2026 masuk periode Maret", () => {
    const r = getFinancialMonthRange(new Date(2026, 1, 28), 31);
    expect(ymd(r.start)).toBe("2026-02-28");
    expect(ymd(r.end)).toBe("2026-03-30");
    expect(r.labelMonth).toBe(2);
  });

  it("cut-off 30: Februari kabisat di-clamp ke 29", () => {
    const r = getFinancialMonthByLabel(2028, 2, 30); // label Maret 2028
    expect(ymd(r.start)).toBe("2028-02-29");
    expect(ymd(r.end)).toBe("2028-03-29");
  });
});

describe("shiftFinancialMonth", () => {
  it("offset -1 mengembalikan periode sebelumnya yang bersambungan", () => {
    const now = new Date(2026, 6, 13);
    const current = getFinancialMonthRange(now, 25);
    const prev = shiftFinancialMonth(now, 25, -1);
    expect(ymd(prev.start)).toBe("2026-05-25");
    expect(ymd(prev.end)).toBe("2026-06-24");
    // Kontinuitas: akhir periode lalu + 1 hari = awal periode kini.
    expect(prev.end.getTime()).toBeLessThan(current.start.getTime());
  });

  it("offset -1 dengan cut-off kecil (5) tetap benar", () => {
    // 10 Jul dengan cut-off 5 berada di periode 5 Jul-4 Agu (label Agustus);
    // periode sebelumnya = 5 Jun-4 Jul (label Juli).
    const prev = shiftFinancialMonth(new Date(2026, 6, 10), 5, -1);
    expect(ymd(prev.start)).toBe("2026-06-05");
    expect(ymd(prev.end)).toBe("2026-07-04");
  });

  it("melintasi tahun mundur", () => {
    const prev = shiftFinancialMonth(new Date(2026, 0, 10), 1, -1);
    expect(ymd(prev.start)).toBe("2025-12-01");
    expect(ymd(prev.end)).toBe("2025-12-31");
  });
});

describe("validasi cutoffDay", () => {
  it("menolak nilai di luar 1-31", () => {
    expect(() => getFinancialMonthRange(new Date(), 0)).toThrow(RangeError);
    expect(() => getFinancialMonthRange(new Date(), 32)).toThrow(RangeError);
    expect(() => getFinancialMonthRange(new Date(), 2.5)).toThrow(RangeError);
  });
});
