import { describe, expect, it } from "vitest";
import { formatRupiah, formatRupiahShort, formatThousands, parseThousands } from "./money";

describe("formatRupiah", () => {
  it("memformat Rupiah penuh tanpa desimal", () => {
    const s = formatRupiah(2000000);
    expect(s).toContain("Rp");
    expect(s).toContain("2.000.000");
  });

  it("nominal nol", () => {
    expect(formatRupiah(0)).toContain("0");
  });
});

describe("formatRupiahShort", () => {
  it("memformat notasi ringkas (jt)", () => {
    expect(formatRupiahShort(2500000)).toMatch(/2,5\s*jt/);
  });
});

describe("formatThousands / parseThousands", () => {
  it("round-trip 2000000", () => {
    expect(formatThousands(2000000)).toBe("2.000.000");
    expect(parseThousands("2.000.000")).toBe(2000000);
  });

  it("parse mengabaikan karakter non-digit", () => {
    expect(parseThousands("Rp 55.000,-")).toBe(55000);
    expect(parseThousands("")).toBe(0);
  });
});
