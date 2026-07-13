import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = {
  title: "Masuk — FinTrack",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-subtle p-4">
      <div className="w-full max-w-sm">
        <div className="card-dark mb-6 p-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight">FinTrack</h1>
          <p className="mt-1 text-sm text-ink-on-dark-muted">Pencatatan keuangan pribadi</p>
        </div>
        <div className="card-light p-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
