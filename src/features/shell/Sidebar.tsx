"use client";

import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  FolderTree,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Wallet as WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useUiStore } from "@/shared/stores/ui-store";
import { cn } from "@/shared/ui/cn";
import { Tooltip, TooltipProvider } from "@/shared/ui/Tooltip";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

// Grup Fase 1 — item Fase 2 (Laporan, Analytics, Hutang, Budget, Recurring) menyusul (DESAIN.md §5).
const NAV_GROUPS: NavGroup[] = [
  {
    label: "CATAT",
    items: [
      { href: "/", label: "Dasbor", icon: LayoutDashboard },
      { href: "/incomes", label: "Uang Masuk", icon: ArrowDownToLine },
      { href: "/expenses", label: "Uang Keluar", icon: ArrowUpFromLine },
      { href: "/transfers", label: "Transfer", icon: ArrowLeftRight },
    ],
  },
  {
    label: "KELOLA",
    items: [
      { href: "/settings/wallets", label: "Kantong", icon: WalletIcon },
      { href: "/settings/categories", label: "Kategori", icon: FolderTree },
      { href: "/settings", label: "Pengaturan", icon: Settings },
    ],
  },
];

function NavLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const active =
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;

  const link = (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        active
          ? "bg-accent/14 text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-accent"
          : "text-ink-on-dark-muted hover:text-ink-on-dark",
        collapsed && "justify-center px-0",
      )}
      onClick={() => useUiStore.getState().setMobileNavOpen(false)}
    >
      <Icon size={20} aria-hidden />
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );

  if (!collapsed) return link;
  return <Tooltip label={item.label}>{link}</Tooltip>;
}

export function Sidebar() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const mobileOpen = useUiStore((s) => s.mobileNavOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);
  const hydrate = useUiStore((s) => s.hydrateFromStorage);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <TooltipProvider>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup navigasi"
          className="fixed inset-0 z-30 bg-navy-950/50 md:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <aside
        className={cn(
          "z-40 flex h-dvh shrink-0 flex-col bg-navy-950 p-3 transition-[width] duration-200 ease-out",
          collapsed ? "w-[76px]" : "w-[260px]",
          "max-md:fixed max-md:left-0 max-md:top-0 max-md:w-[260px]",
          mobileOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full",
          "max-md:transition-transform md:sticky md:top-0",
        )}
      >
        <div className={cn("flex items-center px-3 py-4", collapsed && "justify-center px-0")}>
          <span className="text-lg font-bold text-white">{collapsed ? "F" : "FinTrack"}</span>
        </div>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Buka sidebar" : "Ciutkan sidebar"}
          className={cn(
            "mb-2 hidden h-9 items-center gap-2 rounded-[10px] px-3 text-xs text-ink-on-dark-muted hover:text-ink-on-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:flex",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          {!collapsed && <span>Ciutkan</span>}
        </button>
        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {collapsed ? (
                <div className="mx-2 mb-2 border-t border-white/10" />
              ) : (
                <p className="mb-1 px-3 text-[11px] font-semibold tracking-widest text-ink-on-dark-muted">
                  {group.label}
                </p>
              )}
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <NavLink key={item.href} item={item} collapsed={collapsed} />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </TooltipProvider>
  );
}
