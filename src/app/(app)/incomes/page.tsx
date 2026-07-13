import type { Metadata } from "next";
import { TransactionListPage } from "@/features/transactions/TransactionListPage";

export const metadata: Metadata = { title: "Uang Masuk — FinTrack" };

export default function IncomesPage() {
  return <TransactionListPage kind="income" />;
}
