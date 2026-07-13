import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Pengaturan — FinTrack" };

export default function SettingsPage() {
  return (
    <div className="grid max-w-2xl grid-cols-1 gap-5">
      <section className="card-light p-5">
        <h2 className="text-[17px] font-semibold">Export Data</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Unduh seluruh catatan transaksi sebagai cadangan (§4.11). Simpan berkala di luar platform.
        </p>
        <div className="mt-4 flex gap-2">
          <a
            href="/api/export?format=csv"
            download
            className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle"
          >
            <Download size={16} aria-hidden /> Export CSV
          </a>
          <a
            href="/api/export?format=xlsx"
            download
            className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle"
          >
            <Download size={16} aria-hidden /> Export Excel (.xlsx)
          </a>
        </div>
      </section>

      <section className="card-light p-5">
        <h2 className="text-[17px] font-semibold">Kelola Data</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/settings/wallets" className="font-medium text-accent hover:underline">
              Kantong / Akun
            </Link>
            <span className="text-ink-muted"> — tambah, ubah nama, arsipkan</span>
          </li>
          <li>
            <Link href="/settings/categories" className="font-medium text-accent hover:underline">
              Kategori
            </Link>
            <span className="text-ink-muted"> — tambah, ubah nama, nonaktifkan</span>
          </li>
        </ul>
      </section>

      <section className="card-light p-5">
        <h2 className="text-[17px] font-semibold">Bulan Keuangan</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Saat ini mengikuti bulan kalender (tanggal 1). Pengaturan cut-off date fleksibel (§3.6)
          hadir di Fase 2.
        </p>
      </section>
    </div>
  );
}
