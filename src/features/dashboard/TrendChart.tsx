"use client";

// Chart tren arus kas 6 bulan (§4.1) — spesifikasi DESAIN.md §7.3:
// AreaChart dua seri, gradien fill 0.18→0, grid horizontal putus, tooltip kustom.
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chart } from "@/shared/lib/chart-theme";
import { formatRupiah, formatRupiahShort } from "@/shared/lib/money";
import type { TrendPoint } from "./dashboard.schema";

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

function monthLabel(iso: string): string {
  const [, m] = iso.split("-");
  const idx = m === undefined ? 0 : Number(m) - 1;
  return MONTH_SHORT[idx] ?? iso;
}

interface TooltipEntry {
  dataKey?: string | number;
  value?: number | string | Array<number | string>;
  color?: string;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}) {
  if (active !== true || payload === undefined || payload.length === 0) return null;
  return (
    <div className="rounded-[10px] border border-border bg-surface px-3 py-2 shadow-md">
      <p className="mb-1 text-xs text-ink-muted">{monthLabel(String(label ?? ""))}</p>
      {payload.map((entry) => (
        <p key={String(entry.dataKey)} className="flex items-center gap-2 text-sm tabular">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
            aria-hidden
          />
          <span className="text-ink-muted">{entry.dataKey === "income" ? "Masuk" : "Keluar"}</span>
          <span className="font-semibold text-ink">
            {typeof entry.value === "number" ? formatRupiah(entry.value) : "—"}
          </span>
        </p>
      ))}
    </div>
  );
}

export function TrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chart.income} stopOpacity={0.18} />
              <stop offset="100%" stopColor={chart.income} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillExpense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chart.expense} stopOpacity={0.18} />
              <stop offset="100%" stopColor={chart.expense} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke={chart.grid} vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={monthLabel}
            tick={{ fontSize: 12, fill: chart.text }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v: number) => formatRupiahShort(v)}
            tick={{ fontSize: 12, fill: chart.text }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: chart.grid, strokeDasharray: "4 4" }}
          />
          <Area
            type="monotone"
            dataKey="income"
            name="Masuk"
            stroke={chart.income}
            strokeWidth={2}
            fill="url(#fillIncome)"
          />
          <Area
            type="monotone"
            dataKey="expense"
            name="Keluar"
            stroke={chart.expense}
            strokeWidth={2}
            fill="url(#fillExpense)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
