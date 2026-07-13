"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useCategoryList } from "@/features/categories/useCategories";
import { useWalletList } from "@/features/wallets/useWallets";
import { HISTORY_PAGE_SIZE } from "@/shared/config/constants";
import { formatRupiah } from "@/shared/lib/money";
import {
  type TransactionFormMode,
  useTransactionFormStore,
} from "@/shared/stores/transaction-form-store";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/ui/cn";
import { Dialog, DialogContent } from "@/shared/ui/Dialog";
import { selectClass } from "@/shared/ui/Field";
import type { TransactionDtoParsed } from "./transaction.schema";
import { useDeleteTransaction, useTransactionList } from "./useTransactions";

const EMPTY_MESSAGES: Record<TransactionFormMode, string> = {
  income: "Belum ada uang masuk tercatat.",
  expense: "Belum ada pengeluaran tercatat.",
  transfer: "Belum ada transfer antar kantong.",
};

function AmountCell({ tx }: { tx: TransactionDtoParsed }) {
  const cls =
    tx.kind === "income" ? "text-income" : tx.kind === "expense" ? "text-expense" : "text-transfer";
  const sign = tx.kind === "income" ? "+" : tx.kind === "expense" ? "−" : "";
  return (
    <span className={cn("font-semibold tabular", cls)}>
      {sign}
      {formatRupiah(tx.amount)}
    </span>
  );
}

function formatDateId(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (y === undefined || m === undefined || d === undefined) return iso;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function TransactionListPage({ kind }: { kind: TransactionFormMode }) {
  const [page, setPage] = useState(1);
  const [walletId, setWalletId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<TransactionDtoParsed | null>(null);

  const openForm = useTransactionFormStore((s) => s.open);
  const deleteMutation = useDeleteTransaction();

  const wallets = useWalletList(true);
  const categories = useCategoryList(
    kind === "transfer" ? { includeInactive: true } : { type: kind, includeInactive: true },
  );

  const list = useTransactionList({
    kind,
    page,
    pageSize: HISTORY_PAGE_SIZE,
    ...(walletId !== "" ? { walletId } : {}),
    ...(categoryId !== "" ? { categoryId } : {}),
    ...(dateFrom !== "" ? { dateFrom } : {}),
    ...(dateTo !== "" ? { dateTo } : {}),
  });

  const items = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / HISTORY_PAGE_SIZE));
  const showCategory = kind !== "transfer";

  const confirmDelete = async () => {
    if (deleteTarget === null) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  const resetFilters = () => {
    setWalletId("");
    setCategoryId("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <select
          aria-label="Filter kantong"
          className={cn(selectClass, "h-10 w-auto min-w-36")}
          value={walletId}
          onChange={(e) => {
            setWalletId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua kantong</option>
          {(wallets.data ?? []).map((w) => (
            <option key={w.id} value={w.id}>
              {w.archived ? `${w.name} (diarsipkan)` : w.name}
            </option>
          ))}
        </select>
        {showCategory && (
          <select
            aria-label="Filter kategori"
            className={cn(selectClass, "h-10 w-auto min-w-36")}
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua kategori</option>
            {(categories.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.isActive ? c.name : `${c.name} (nonaktif)`}
              </option>
            ))}
          </select>
        )}
        <input
          type="date"
          aria-label="Dari tanggal"
          className={cn(selectClass, "h-10 w-auto")}
          value={dateFrom}
          onChange={(e) => {
            setDateFrom(e.target.value);
            setPage(1);
          }}
        />
        <input
          type="date"
          aria-label="Sampai tanggal"
          className={cn(selectClass, "h-10 w-auto")}
          value={dateTo}
          onChange={(e) => {
            setDateTo(e.target.value);
            setPage(1);
          }}
        />
        <Button variant="ghost" onClick={resetFilters} className="h-10">
          Reset
        </Button>
        <div className="flex-1" />
        <Button onClick={() => openForm({ mode: kind })} className="h-10">
          <Plus size={16} aria-hidden />
          {kind === "income" ? "Catat Masuk" : kind === "expense" ? "Catat Keluar" : "Transfer"}
        </Button>
      </div>

      <div className="card-light overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-800 text-left text-xs font-semibold uppercase tracking-wide text-white">
                <th scope="col" className="h-11 px-4">
                  Tanggal
                </th>
                {showCategory ? (
                  <th scope="col" className="h-11 px-4">
                    Kategori
                  </th>
                ) : (
                  <th scope="col" className="h-11 px-4">
                    Asal → Tujuan
                  </th>
                )}
                <th scope="col" className="h-11 px-4 max-md:hidden">
                  {kind === "transfer" ? "Biaya admin" : "Kantong"}
                </th>
                <th scope="col" className="h-11 px-4 max-md:hidden">
                  Catatan
                </th>
                <th scope="col" className="h-11 px-4 text-right">
                  Jumlah
                </th>
                <th scope="col" className="h-11 px-4 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {list.isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    Memuat riwayat...
                  </td>
                </tr>
              )}
              {!list.isLoading && items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    {EMPTY_MESSAGES[kind]}{" "}
                    <button
                      type="button"
                      className="font-semibold text-accent"
                      onClick={() => openForm({ mode: kind })}
                    >
                      Catat transaksi pertama
                    </button>
                  </td>
                </tr>
              )}
              {items.map((tx) => (
                <tr
                  key={tx.id}
                  className="border-b border-border last:border-0 hover:bg-accent-soft/50"
                >
                  <td className="h-13 whitespace-nowrap px-4 py-3">{formatDateId(tx.date)}</td>
                  {showCategory ? (
                    <td className="px-4 py-3">{tx.categoryName ?? "—"}</td>
                  ) : (
                    <td className="px-4 py-3">
                      {tx.walletName} → {tx.toWalletName ?? "—"}
                    </td>
                  )}
                  <td className="px-4 py-3 max-md:hidden">
                    {kind === "transfer"
                      ? tx.adminFee !== null
                        ? formatRupiah(tx.adminFee)
                        : "—"
                      : tx.walletName}
                  </td>
                  <td className="max-w-60 truncate px-4 py-3 text-ink-muted max-md:hidden">
                    {tx.note ?? ""}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <AmountCell tx={tx} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      aria-label="Ubah transaksi"
                      className="rounded-md p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink"
                      onClick={() => openForm({ mode: kind, transactionId: tx.id })}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Hapus transaksi"
                      className="rounded-md p-1.5 text-ink-muted hover:bg-expense-soft hover:text-expense"
                      onClick={() => setDeleteTarget(tx)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-ink-muted">
          <span>
            Menampilkan {items.length === 0 ? 0 : (page - 1) * HISTORY_PAGE_SIZE + 1}–
            {(page - 1) * HISTORY_PAGE_SIZE + items.length} dari {total}
          </span>
          <div className="flex gap-1">
            <Button
              variant="secondary"
              className="h-8 px-3 text-xs"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Sebelumnya
            </Button>
            <Button
              variant="secondary"
              className="h-8 px-3 text-xs"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Berikutnya
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={deleteTarget !== null} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent
          title="Hapus transaksi?"
          description="Transaksi dipindahkan ke sampah dan bisa dipulihkan dalam 30 hari."
        >
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => void confirmDelete()}
            >
              {deleteMutation.isPending ? "Menghapus..." : "Hapus"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
