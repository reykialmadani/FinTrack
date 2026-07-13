"use client";

import { LogOut, Menu, Plus } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTransactionFormStore } from "@/shared/stores/transaction-form-store";
import { useUiStore } from "@/shared/stores/ui-store";
import { createClient } from "@/shared/supabase/client";
import { Button } from "@/shared/ui/Button";

const PAGE_TITLES: ReadonlyArray<[prefix: string, title: string]> = [
  ["/incomes", "Uang Masuk"],
  ["/expenses", "Uang Keluar"],
  ["/transfers", "Transfer Antar Kantong"],
  ["/settings/wallets", "Kantong"],
  ["/settings/categories", "Kategori"],
  ["/settings", "Pengaturan"],
];

function usePageTitle(): string {
  const pathname = usePathname();
  const found = PAGE_TITLES.find(([prefix]) => pathname.startsWith(prefix));
  return found ? found[1] : "Dasbor";
}

export function Topbar() {
  const title = usePageTitle();
  const router = useRouter();
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);
  const openForm = useTransactionFormStore((s) => s.open);

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface px-4 md:px-6">
      <button
        type="button"
        aria-label="Buka navigasi"
        className="rounded-md p-2 text-ink-muted hover:bg-surface-subtle md:hidden"
        onClick={() => setMobileNavOpen(true)}
      >
        <Menu size={20} />
      </button>
      <h1 className="flex-1 truncate text-lg font-bold text-ink md:text-[22px]">{title}</h1>
      <Button
        onClick={() => openForm({ mode: "expense" })}
        className="max-md:hidden"
        aria-label="Catat transaksi baru"
      >
        <Plus size={16} aria-hidden /> Catat Transaksi
      </Button>
      <Button variant="secondary" onClick={() => void logout()} aria-label="Keluar">
        <LogOut size={16} aria-hidden />
        <span className="max-md:hidden">Keluar</span>
      </Button>
    </header>
  );
}
