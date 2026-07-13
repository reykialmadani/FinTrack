import type { ReactNode } from "react";
import { IdleLogout } from "@/features/auth/IdleLogout";
import { Sidebar } from "@/features/shell/Sidebar";
import { Topbar } from "@/features/shell/Topbar";
import { MobileFab, TransactionSheetHost } from "@/features/transactions/TransactionSheetHost";
import { Providers } from "../providers";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <IdleLogout />
      <div className="flex min-h-dvh bg-surface">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
      <TransactionSheetHost />
      <MobileFab />
    </Providers>
  );
}
