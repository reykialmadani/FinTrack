"use client";

import { useState } from "react";
import { evaluateExpression, looksLikeExpression } from "@/shared/lib/calc-parser";
import { formatRupiah, formatThousands, parseThousands } from "@/shared/lib/money";

interface AmountInputProps {
  id: string;
  value: number | null;
  onChange: (value: number | null) => void;
  autoFocus?: boolean;
}

/**
 * Input nominal Rupiah: auto-format ribuan saat mengetik + kalkulator mini (PRD §5).
 * Ekspresi (mis. "50000+5000") dievaluasi on-blur / tombol "=", dengan baris preview.
 */
export function AmountInput({ id, value, onChange, autoFocus }: AmountInputProps) {
  const [text, setText] = useState(value !== null && value > 0 ? formatThousands(value) : "");

  const isExpression = looksLikeExpression(text);
  const preview = isExpression ? evaluateExpression(text) : null;

  const commit = () => {
    if (!isExpression) return;
    const result = evaluateExpression(text);
    if (result.ok && result.value > 0) {
      setText(formatThousands(result.value));
      onChange(result.value);
    }
  };

  const handleChange = (raw: string) => {
    if (looksLikeExpression(raw)) {
      setText(raw);
      onChange(null);
      return;
    }
    const parsed = parseThousands(raw);
    if (parsed === 0) {
      setText(raw.replace(/[^\d]/g, "") === "" ? "" : "0");
      onChange(null);
      return;
    }
    setText(formatThousands(parsed));
    onChange(parsed);
  };

  return (
    <div>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium text-ink-muted">
          Rp
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          // biome-ignore lint/a11y/noAutofocus: form catat cepat — fokus nominal disengaja (DESAIN.md §8)
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "=") {
              if (isExpression) {
                e.preventDefault();
                commit();
              }
            }
          }}
          placeholder="0"
          className="h-11 w-full rounded-[10px] border border-transparent bg-surface-subtle pl-10 pr-3 text-right text-lg font-semibold tabular outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
        />
      </div>
      {isExpression && (
        <div className="mt-1.5 flex items-center gap-2 text-sm">
          {preview?.ok === true ? (
            <>
              <span className="font-medium tabular text-accent">
                = {formatRupiah(preview.value)}
              </span>
              <button
                type="button"
                onClick={commit}
                className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent"
              >
                pakai
              </button>
            </>
          ) : (
            <span className="text-ink-muted">
              {preview !== null && preview.ok === false && preview.error === "division_by_zero"
                ? "Tidak bisa membagi dengan nol"
                : "Ekspresi belum lengkap"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
