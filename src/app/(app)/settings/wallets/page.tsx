import type { Metadata } from "next";
import { WalletsView } from "@/features/wallets/WalletsView";

export const metadata: Metadata = { title: "Kantong — FinTrack" };

export default function WalletsPage() {
  return <WalletsView />;
}
