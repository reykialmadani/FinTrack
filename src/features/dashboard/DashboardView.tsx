"use client";

import { ArrowDownToLine, ArrowUpFromLine, Wallet as WalletIcon } from "lucide-react";
import { formatRupiah, formatRupiahShort } from "@/shared/lib/money";
import { useTransactionFormStore } from "@/shared/stores/transaction-form-store";
import { Button } from "@/shared/ui/Button";
import { TrendChart } from "./TrendChart";
import { useDashboardSummary } from "./useDashboard";

export function DashboardView() {
  const summary = useDashboardSummary();
  const openForm = useTransactionFormStore((s) => s.open);

  if (summary.isLoading) {
    return <p className="py-16 text-center text-sm text-ink-muted">Memuat dasbor...</p>;
  }
  if (summary.data === undefined) {
    return (
      <p className="py-16 text-center text-sm text-expense">
        Gagal memuat dasbor. Pastikan database sudah dikonfigurasi (SUPABASE-SETUP.md).
      </p>
    );
  }

  const { totalBalance, wallets, monthIncome, monthExpense, trend } = summary.data;
  const activeWallets = wallets.filter((w) => !w.archived);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Satu-satunya Card Dark di layar (DESAIN.md §6.1) */}
        <div className="card-dark relative overflow-hidden p-5">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full"
            style={{
              background: "radial-gradient(closest-side, rgb(47 107 255 / 0.08), transparent)",
            }}
          />
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium tracking-widest text-ink-on-dark-muted">
              TOTAL SALDO
            </p>
            <WalletIcon size={18} className="text-ink-on-dark-muted" aria-hidden />
          </div>
          <p className="mt-2 text-[32px] font-bold leading-tight tabular">
            {formatRupiah(totalBalance)}
          </p>
          <div className="mt-3 border-t border-white/10 pt-3 text-xs text-ink-on-dark-muted">
            {activeWallets.length === 0
              ? "Belum ada kantong — buat di menu Kantong."
              : activeWallets.map((w) => `${w.name} ${formatRupiahShort(w.balance)}`).join(" · ")}
          </div>
        </div>

        <div className="card-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium tracking-widest text-ink-muted">MASUK BULAN INI</p>
            <ArrowDownToLine size={18} className="text-income" aria-hidden />
          </div>
          <p className="mt-2 text-2xl font-bold tabular text-income">
            +{formatRupiah(monthIncome)}
          </p>
          <Button
            variant="ghost"
            className="mt-3 h-8 px-2 text-xs"
            onClick={() => openForm({ mode: "income" })}
          >
            Tambah Pemasukan
          </Button>
        </div>

        <div className="card-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium tracking-widest text-ink-muted">KELUAR BULAN INI</p>
            <ArrowUpFromLine size={18} className="text-expense" aria-hidden />
          </div>
          <p className="mt-2 text-2xl font-bold tabular text-expense">
            −{formatRupiah(monthExpense)}
          </p>
          <Button
            variant="ghost"
            className="mt-3 h-8 px-2 text-xs"
            onClick={() => openForm({ mode: "expense" })}
          >
            Tambah Pengeluaran
          </Button>
        </div>
      </div>

      <div className="card-light p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[17px] font-semibold">Tren Arus Kas</h2>
          <div className="flex items-center gap-4 text-xs text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-income" aria-hidden /> Masuk
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-expense" aria-hidden /> Keluar
            </span>
          </div>
        </div>
        {trend.every((t) => t.income === 0 && t.expense === 0) ? (
          <div className="flex h-72 flex-col items-center justify-center gap-3 text-sm text-ink-muted">
            <p>Belum ada transaksi bulan ini.</p>
            <Button onClick={() => openForm({ mode: "expense" })}>Catat transaksi pertama</Button>
          </div>
        ) : (
          <TrendChart data={trend} />
        )}
      </div>
    </div>
  );
}
