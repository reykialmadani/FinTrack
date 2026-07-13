import type { Metadata } from "next";
import { TransactionListPage } from "@/features/transactions/TransactionListPage";

export const metadata: Metadata = { title: "Uang Keluar — FinTrack" };

export default function ExpensesPage() {
  return <TransactionListPage kind="expense" />;
}
