"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createClient } from "@/shared/supabase/client";

const LoginSchema = z.object({
  email: z.email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

type LoginInput = z.infer<typeof LoginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setAuthError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) {
      setAuthError("Email atau password salah.");
      return;
    }
    router.push("/");
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className="mb-1 block text-xs font-medium text-ink-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="h-11 w-full rounded-[10px] border border-transparent bg-surface-subtle px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
          {...register("email")}
        />
        {errors.email && <p className="mt-1 text-xs text-expense">{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-xs font-medium text-ink-muted">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="h-11 w-full rounded-[10px] border border-transparent bg-surface-subtle px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
          {...register("password")}
        />
        {errors.password && <p className="mt-1 text-xs text-expense">{errors.password.message}</p>}
      </div>
      {authError && <p className="text-sm text-expense">{authError}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full rounded-[10px] bg-navy-800 text-sm font-semibold text-white transition-colors hover:bg-navy-700 disabled:opacity-60"
      >
        {isSubmitting ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}
