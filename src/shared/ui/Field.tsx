import type { ReactNode } from "react";

export function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-ink-muted">
        {label}
      </label>
      {children}
      {error !== undefined && <p className="mt-1 text-xs text-expense">{error}</p>}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-[10px] border border-transparent bg-surface-subtle px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/25";

export const selectClass = `${inputClass} appearance-none pr-8 bg-no-repeat [background-position:right_0.75rem_center] [background-size:16px] [background-image:url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235A6072%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')]`;
