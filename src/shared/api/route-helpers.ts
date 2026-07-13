// Helper bersama Route Handlers: guard auth + parsing body/query dengan Zod
// (batas data eksternal → unknown + safeParse, kebijakan ZERO any).
import type { z } from "zod";
import { getAuthUser } from "@/shared/supabase/server";

export async function requireAuth(): Promise<Response | null> {
  const user = await getAuthUser();
  if (user === null) {
    return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  }
  return null;
}

export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ ok: true; data: z.infer<T> } | { ok: false; response: Response }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      ok: false,
      response: Response.json({ error: "Body bukan JSON valid" }, { status: 400 }),
    };
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    return {
      ok: false,
      response: Response.json(
        { error: "Validasi gagal", issues: result.error.issues },
        { status: 400 },
      ),
    };
  }
  return { ok: true, data: result.data };
}

export function parseQuery<T extends z.ZodType>(
  url: string,
  schema: T,
): { ok: true; data: z.infer<T> } | { ok: false; response: Response } {
  const params = Object.fromEntries(new URL(url).searchParams.entries());
  const result = schema.safeParse(params);
  if (!result.success) {
    return {
      ok: false,
      response: Response.json(
        { error: "Query tidak valid", issues: result.error.issues },
        { status: 400 },
      ),
    };
  }
  return { ok: true, data: result.data };
}
