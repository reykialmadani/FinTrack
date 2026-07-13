// Parser aritmetika kecil untuk kalkulator mini di input nominal (PRD §5).
// DILARANG eval()/new Function() (TECH.md #2) — parser recursive descent manual.
// Mendukung + - * / dan varian unicode × ÷ −, angka dengan pemisah ribuan ".",
// serta tanda kurung. Hasil dibulatkan ke Rupiah utuh (integer).

export type CalcResult =
  | { ok: true; value: number }
  | { ok: false; error: "empty" | "incomplete" | "invalid" | "division_by_zero" | "negative" };

type Token = { type: "number"; value: number } | { type: "op"; value: string };

function tokenize(input: string): Token[] | null {
  const normalized = input
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\s+/g, "");

  const tokens: Token[] = [];
  let i = 0;
  while (i < normalized.length) {
    const ch = normalized[i];
    if (ch === undefined) break;
    if ("+-*/()".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i += 1;
      continue;
    }
    if (/\d/.test(ch)) {
      let j = i;
      while (j < normalized.length) {
        const c = normalized[j];
        // "." dan "," diperlakukan sebagai pemisah ribuan (konteks Rupiah utuh).
        if (c !== undefined && /[\d.,]/.test(c)) j += 1;
        else break;
      }
      const raw = normalized.slice(i, j).replace(/[.,]/g, "");
      const value = Number.parseInt(raw, 10);
      if (Number.isNaN(value)) return null;
      tokens.push({ type: "number", value });
      i = j;
      continue;
    }
    return null;
  }
  return tokens;
}

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private next(): Token | undefined {
    const t = this.tokens[this.pos];
    this.pos += 1;
    return t;
  }

  parse(): CalcResult {
    const result = this.expression();
    if (!result.ok) return result;
    if (this.pos < this.tokens.length) return { ok: false, error: "invalid" };
    const rounded = Math.round(result.value);
    if (!Number.isFinite(rounded)) return { ok: false, error: "invalid" };
    if (rounded < 0) return { ok: false, error: "negative" };
    return { ok: true, value: rounded };
  }

  private expression(): CalcResult {
    let left = this.term();
    if (!left.ok) return left;
    for (;;) {
      const t = this.peek();
      if (t?.type !== "op" || (t.value !== "+" && t.value !== "-")) return left;
      this.next();
      const right = this.term();
      if (!right.ok) return right;
      left = {
        ok: true,
        value: t.value === "+" ? left.value + right.value : left.value - right.value,
      };
    }
  }

  private term(): CalcResult {
    let left = this.factor();
    if (!left.ok) return left;
    for (;;) {
      const t = this.peek();
      if (t?.type !== "op" || (t.value !== "*" && t.value !== "/")) return left;
      this.next();
      const right = this.factor();
      if (!right.ok) return right;
      if (t.value === "/") {
        if (right.value === 0) return { ok: false, error: "division_by_zero" };
        left = { ok: true, value: left.value / right.value };
      } else {
        left = { ok: true, value: left.value * right.value };
      }
    }
  }

  private factor(): CalcResult {
    const t = this.next();
    if (t === undefined) return { ok: false, error: "incomplete" };
    if (t.type === "number") return { ok: true, value: t.value };
    if (t.type === "op" && t.value === "-") {
      const inner = this.factor();
      if (!inner.ok) return inner;
      return { ok: true, value: -inner.value };
    }
    if (t.type === "op" && t.value === "(") {
      const inner = this.expression();
      if (!inner.ok) return inner;
      const closing = this.next();
      if (closing?.type !== "op" || closing.value !== ")") {
        return { ok: false, error: "incomplete" };
      }
      return inner;
    }
    return { ok: false, error: this.pos >= this.tokens.length ? "incomplete" : "invalid" };
  }
}

/** Evaluasi ekspresi kalkulator mini menjadi Rupiah utuh (integer >= 0). */
export function evaluateExpression(input: string): CalcResult {
  const trimmed = input.trim();
  if (trimmed === "") return { ok: false, error: "empty" };
  const tokens = tokenize(trimmed);
  if (tokens === null) return { ok: false, error: "invalid" };
  if (tokens.length === 0) return { ok: false, error: "empty" };
  const last = tokens[tokens.length - 1];
  if (last?.type === "op" && "+-*/".includes(last.value)) {
    return { ok: false, error: "incomplete" };
  }
  return new Parser(tokens).parse();
}

/** True bila teks mengandung operator — dipakai UI untuk menampilkan preview kalkulator. */
export function looksLikeExpression(input: string): boolean {
  return /[+*/×÷]|(?<=\d)\s*[-−]/.test(input);
}
