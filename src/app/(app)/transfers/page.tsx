import type { Metadata } from "next";
import { TransactionListPage } from "@/features/transactions/TransactionListPage";

export const metadata: Metadata = { title: "Transfer — FinTrack" };

export default function TransfersPage() {
  return <TransactionListPage kind="transfer" />;
}
