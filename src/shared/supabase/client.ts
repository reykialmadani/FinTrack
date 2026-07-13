// Client Supabase untuk browser — HANYA dipakai untuk auth (login, logout, sesi).
// Akses data berjalan lewat Prisma di Route Handlers, bukan supabase-js.
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum di-set. Lihat SUPABASE-SETUP.md.",
    );
  }
  return createBrowserClient(url, anonKey);
}
