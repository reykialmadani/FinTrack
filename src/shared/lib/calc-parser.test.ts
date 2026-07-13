import { describe, expect, it } from "vitest";
import { evaluateExpression, looksLikeExpression } from "./calc-parser";

describe("evaluateExpression", () => {
  it("mengevaluasi angka tunggal", () => {
    expect(evaluateExpression("50000")).toEqual({ ok: true, value: 50000 });
  });

  it("mengevaluasi penjumlahan sesuai contoh PRD (50000 + 5000)", () => {
    expect(evaluateExpression("50000 + 5000")).toEqual({ ok: true, value: 55000 });
  });

  it("menerima angka dengan pemisah ribuan", () => {
    expect(evaluateExpression("2.000.000 + 500.000")).toEqual({ ok: true, value: 2500000 });
  });

  it("mendukung operator unicode × ÷ −", () => {
    expect(evaluateExpression("10 × 5")).toEqual({ ok: true, value: 50 });
    expect(evaluateExpression("10 ÷ 4")).toEqual({ ok: true, value: 3 }); // 2.5 dibulatkan
    expect(evaluateExpression("10 − 4")).toEqual({ ok: true, value: 6 });
  });

  it("menghormati precedence perkalian di atas penjumlahan", () => {
    expect(evaluateExpression("2 + 3 * 4")).toEqual({ ok: true, value: 14 });
  });

  it("mendukung tanda kurung", () => {
    expect(evaluateExpression("(2 + 3) * 4")).toEqual({ ok: true, value: 20 });
  });

  it("membulatkan hasil pembagian non-integer ke Rupiah utuh", () => {
    expect(evaluateExpression("100001 / 2")).toEqual({ ok: true, value: 50001 }); // 50000.5
    expect(evaluateExpression("100 / 3")).toEqual({ ok: true, value: 33 });
  });

  it("menolak pembagian nol", () => {
    expect(evaluateExpression("100 / 0")).toEqual({ ok: false, error: "division_by_zero" });
  });

  it("menolak ekspresi tak lengkap", () => {
    expect(evaluateExpression("50000 +")).toEqual({ ok: false, error: "incomplete" });
    expect(evaluateExpression("(2 + 3")).toEqual({ ok: false, error: "incomplete" });
  });

  it("menolak ekspresi kosong dan tak valid", () => {
    expect(evaluateExpression("")).toEqual({ ok: false, error: "empty" });
    expect(evaluateExpression("   ")).toEqual({ ok: false, error: "empty" });
    expect(evaluateExpression("abc")).toEqual({ ok: false, error: "invalid" });
    expect(evaluateExpression("2 + + 3")).toEqual({ ok: false, error: "invalid" });
  });

  it("menolak hasil negatif (nominal transaksi harus >= 0)", () => {
    expect(evaluateExpression("1000 - 5000")).toEqual({ ok: false, error: "negative" });
  });

  it("mendukung minus unary", () => {
    expect(evaluateExpression("5000 + -1000")).toEqual({ ok: true, value: 4000 });
  });
});

describe("looksLikeExpression", () => {
  it("true untuk ekspresi, false untuk angka polos", () => {
    expect(looksLikeExpression("50000+5000")).toBe(true);
    expect(looksLikeExpression("10 × 2")).toBe(true);
    expect(looksLikeExpression("50000")).toBe(false);
    expect(looksLikeExpression("2.000.000")).toBe(false);
  });
});
