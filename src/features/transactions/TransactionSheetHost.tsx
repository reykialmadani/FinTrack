"use client";

import { Plus } from "lucide-react";
import {
  type TransactionFormMode,
  useTransactionFormStore,
} from "@/shared/stores/transaction-form-store";
import { cn } from "@/shared/ui/cn";
import { Sheet, SheetContent } from "@/shared/ui/Sheet";
import { TransactionForm } from "./TransactionForm";
import { TransferForm } from "./TransferForm";
import { useTransactionDetail } from "./useTransactions";

const TITLES: Record<TransactionFormMode, { create: string; edit: string }> = {
  income: { create: "Catat Uang Masuk", edit: "Ubah Uang Masuk" },
  expense: { create: "Catat Uang Keluar", edit: "Ubah Uang Keluar" },
  transfer: { create: "Transfer Antar Kantong", edit: "Ubah Transfer" },
};

function ModeSwitcher({
  mode,
  onSelect,
}: {
  mode: TransactionFormMode;
  onSelect: (mode: TransactionFormMode) => void;
}) {
  const options: Array<{ value: TransactionFormMode; label: string }> = [
    { value: "expense", label: "Keluar" },
    { value: "income", label: "Masuk" },
    { value: "transfer", label: "Transfer" },
  ];
  return (
    <div className="mb-4 grid grid-cols-3 gap-1 rounded-[10px] bg-surface-subtle p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onSelect(opt.value)}
          className={cn(
            "h-9 rounded-lg text-sm font-medium transition-colors",
            mode === opt.value ? "bg-navy-800 text-white" : "text-ink-muted hover:text-ink",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function TransactionSheetHost() {
  const target = useTransactionFormStore((s) => s.target);
  const open = useTransactionFormStore((s) => s.open);
  const close = useTransactionFormStore((s) => s.close);

  const editingId = target?.transactionId;
  const detail = useTransactionDetail(editingId);

  if (target === null) return null;
  const isEdit = editingId !== undefined;
  const title = TITLES[target.mode][isEdit ? "edit" : "create"];

  return (
    <Sheet open onOpenChange={(o) => !o && close()}>
      <SheetContent title={title}>
        {!isEdit && <ModeSwitcher mode={target.mode} onSelect={(mode) => open({ mode })} />}
        {isEdit && detail.data === undefined ? (
          <p className="py-8 text-center text-sm text-ink-muted">
            {detail.isError ? "Transaksi tidak ditemukan." : "Memuat transaksi..."}
          </p>
        ) : target.mode === "transfer" ? (
          <TransferForm
            key={editingId ?? "new"}
            {...(detail.data !== undefined ? { existing: detail.data } : {})}
            onDone={close}
          />
        ) : (
          <TransactionForm
            key={`${target.mode}-${editingId ?? "new"}`}
            kind={target.mode}
            {...(detail.data !== undefined ? { existing: detail.data } : {})}
            onDone={close}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

/** FAB mobile (DESAIN.md §8) — buka bottom sheet catat pengeluaran. */
export function MobileFab() {
  const open = useTransactionFormStore((s) => s.open);
  return (
    <button
      type="button"
      aria-label="Catat transaksi"
      onClick={() => open({ mode: "expense" })}
      className="fixed right-4 bottom-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-navy-800 text-white shadow-lg transition-colors hover:bg-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 md:hidden"
    >
      <Plus size={24} />
    </button>
  );
}
