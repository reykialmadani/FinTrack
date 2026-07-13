// Client Supabase untuk Server Components / Route Handlers — dipakai untuk
// membaca sesi auth (cookie). Akses data tetap lewat Prisma.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum di-set. Lihat SUPABASE-SETUP.md.",
    );
  }
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Dipanggil dari Server Component (read-only) — refresh cookie
          // ditangani oleh proxy.ts, aman diabaikan di sini.
        }
      },
    },
  });
}

/** User login saat ini, atau null — semua Route Handler privat wajib memeriksanya. */
export async function getAuthUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
