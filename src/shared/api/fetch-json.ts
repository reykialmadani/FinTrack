// Fetch client-side dengan validasi respons Zod — respons API adalah batas data
// eksternal (unknown → safeParse, kebijakan ZERO any).
import { z } from "zod";

const ErrorBodySchema = z.object({ error: z.string() });

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function extractErrorMessage(res: Response): Promise<string> {
  try {
    const body: unknown = await res.json();
    const parsed = ErrorBodySchema.safeParse(body);
    if (parsed.success) return parsed.data.error;
  } catch {
    // body bukan JSON — pakai pesan generik
  }
  return `Permintaan gagal (${res.status})`;
}

export async function fetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new ApiError(await extractErrorMessage(res), res.status);
  }
  const data: unknown = await res.json();
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError("Bentuk respons server tidak sesuai", res.status);
  }
  return result.data;
}

export async function sendJson(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<void> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    body: body !== undefined ? JSON.stringify(body) : null,
  });
  if (!res.ok) {
    throw new ApiError(await extractErrorMessage(res), res.status);
  }
}
