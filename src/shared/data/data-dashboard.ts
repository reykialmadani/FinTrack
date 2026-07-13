import type { PrismaClient } from "@/generated/prisma/client";
import { TransactionKind } from "@/generated/prisma/client";
import { DASHBOARD_TREND_MONTHS, DEFAULT_CUTOFF_DAY } from "@/shared/config/constants";
import {
  type FinancialMonthRange,
  getFinancialMonthRange,
  shiftFinancialMonth,
} from "@/shared/lib/financial-month";
import { dataWallets, type WalletDto } from "./data-wallets";
import { bigintToNumber, isoToDate } from "./serialize";

export interface TrendPoint {
  /** Label bulan "yyyy-MM" (bulan keuangan, §3.6). */
  month: string;
  income: number;
  expense: number;
}

export interface DashboardSummaryDto {
  totalBalance: number;
  wallets: WalletDto[];
  monthIncome: number;
  monthExpense: number;
  trend: TrendPoint[];
}

function fmtLocalDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

// Rentang lokal → batas kolom @db.Date (UTC tengah malam) agar perbandingan eksak.
function rangeToDateFilter(range: FinancialMonthRange): { gte: Date; lte: Date } {
  return { gte: isoToDate(fmtLocalDate(range.start)), lte: isoToDate(fmtLocalDate(range.end)) };
}

// Transfer, adjustment, dan mutasi hutang TIDAK ikut — hanya INCOME/EXPENSE murni (§3.1, §3.5).
async function sumKind(
  prisma: PrismaClient,
  kind: TransactionKind,
  range: FinancialMonthRange,
): Promise<number> {
  const result = await prisma.transaction.aggregate({
    where: { deletedAt: null, kind, date: rangeToDateFilter(range) },
    _sum: { amount: true },
  });
  return bigintToNumber(result._sum.amount ?? 0n);
}

export const dataDashboard = {
  async getSummary(prisma: PrismaClient, now: Date): Promise<DashboardSummaryDto> {
    const currentRange = getFinancialMonthRange(now, DEFAULT_CUTOFF_DAY);

    const trendRanges: FinancialMonthRange[] = [];
    for (let offset = -(DASHBOARD_TREND_MONTHS - 1); offset <= 0; offset += 1) {
      trendRanges.push(shiftFinancialMonth(now, DEFAULT_CUTOFF_DAY, offset));
    }

    // includeArchived: saldo kantong arsip tetap milik pengguna (§3.8a) — ikut total;
    // UI hanya menampilkan rincian kantong aktif.
    const [wallets, monthIncome, monthExpense, trendSums] = await Promise.all([
      dataWallets.getList(prisma, true),
      sumKind(prisma, TransactionKind.INCOME, currentRange),
      sumKind(prisma, TransactionKind.EXPENSE, currentRange),
      Promise.all(
        trendRanges.map(async (range) => ({
          month: `${range.labelYear}-${String(range.labelMonth + 1).padStart(2, "0")}`,
          income: await sumKind(prisma, TransactionKind.INCOME, range),
          expense: await sumKind(prisma, TransactionKind.EXPENSE, range),
        })),
      ),
    ]);

    return {
      totalBalance: wallets.reduce((acc, w) => acc + w.balance, 0),
      wallets,
      monthIncome,
      monthExpense,
      trend: trendSums,
    };
  },
};
