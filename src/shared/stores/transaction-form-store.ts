"use client";

import { create } from "zustand";

export type TransactionFormMode = "income" | "expense" | "transfer";

export interface TransactionFormTarget {
  mode: TransactionFormMode;
  /** Terisi saat mengedit transaksi yang sudah ada. */
  transactionId?: string;
}

interface TransactionFormState {
  target: TransactionFormTarget | null;
  open: (target: TransactionFormTarget) => void;
  close: () => void;
}

export const useTransactionFormStore = create<TransactionFormState>((set) => ({
  target: null,
  open: (target) => set({ target }),
  close: () => set({ target: null }),
}));
