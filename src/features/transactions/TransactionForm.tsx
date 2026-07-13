"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useCategoryList } from "@/features/categories/useCategories";
import { useWalletList } from "@/features/wallets/useWallets";
import { Button } from "@/shared/ui/Button";
import { Field, inputClass, selectClass } from "@/shared/ui/Field";
import { AmountInput } from "./AmountInput";
import type { TransactionDtoParsed } from "./transaction.schema";
import { useCreateTransaction, useUpdateTransaction } from "./useTransactions";

const FormSchema = z.object({
  amount: z
    .number({ error: "Jumlah harus lebih dari 0" })
    .int()
    .min(1, "Jumlah harus lebih dari 0")
    .nullable()
    .refine((v): v is number => v !== null && v >= 1, "Jumlah harus lebih dari 0"),
  date: z.iso.date("Tanggal wajib diisi"),
  categoryId: z.uuid("Pilih kategori"),
  walletId: z.uuid("Pilih kantong"),
  note: z.string().max(500, "Catatan maksimal 500 karakter"),
});

type FormInput = z.input<typeof FormSchema>;
type FormOutput = z.output<typeof FormSchema>;

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

interface TransactionFormProps {
  kind: "income" | "expense";
  /** Terisi saat edit — form terisi nilai lama (§4.6). */
  existing?: TransactionDtoParsed;
  onDone: () => void;
}

export function TransactionForm({ kind, existing, onDone }: TransactionFormProps) {
  const categories = useCategoryList({ type: kind, includeInactive: existing !== undefined });
  const wallets = useWalletList(existing !== undefined);
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(FormSchema),
    defaultValues: existing
      ? {
          amount: existing.amount,
          date: existing.date,
          categoryId: existing.categoryId ?? "",
          walletId: existing.walletId,
          note: existing.note ?? "",
        }
      : { amount: null, date: todayIso(), categoryId: "", walletId: "", note: "" },
  });

  // §3.8b: saat edit, kategori nonaktif / kantong arsip lama tetap tampil di posisi
  // terpilih dengan label "(nonaktif)"/"(diarsipkan)" — tidak dipaksa ganti.
  const categoryOptions = useMemo(() => {
    const list = categories.data ?? [];
    return list
      .filter((c) => c.isActive || c.id === existing?.categoryId)
      .map((c) => ({ id: c.id, label: c.isActive ? c.name : `${c.name} (nonaktif)` }));
  }, [categories.data, existing?.categoryId]);

  const walletOptions = useMemo(() => {
    const list = wallets.data ?? [];
    return list
      .filter((w) => !w.archived || w.id === existing?.walletId)
      .map((w) => ({ id: w.id, label: w.archived ? `${w.name} (diarsipkan)` : w.name }));
  }, [wallets.data, existing?.walletId]);

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      amount: values.amount,
      date: values.date,
      categoryId: values.categoryId,
      walletId: values.walletId,
      ...(values.note.trim() !== "" ? { note: values.note.trim() } : {}),
    };
    if (existing !== undefined) {
      await updateMutation.mutateAsync({
        id: existing.id,
        ...payload,
        note: values.note.trim() === "" ? null : values.note.trim(),
      });
    } else {
      await createMutation.mutateAsync({ kind, ...payload });
    }
    onDone();
  });

  const mutationError = createMutation.error ?? updateMutation.error;

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Jumlah" htmlFor="tx-amount" error={errors.amount?.message}>
        <Controller
          control={control}
          name="amount"
          render={({ field }) => (
            <AmountInput id="tx-amount" value={field.value} onChange={field.onChange} autoFocus />
          )}
        />
      </Field>
      <Field label="Tanggal" htmlFor="tx-date" error={errors.date?.message}>
        <input id="tx-date" type="date" className={inputClass} {...register("date")} />
      </Field>
      <Field label="Kategori" htmlFor="tx-category" error={errors.categoryId?.message}>
        <select id="tx-category" className={selectClass} {...register("categoryId")}>
          <option value="">Pilih kategori...</option>
          {categoryOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label={kind === "income" ? "Kantong tujuan" : "Kantong sumber"}
        htmlFor="tx-wallet"
        error={errors.walletId?.message}
      >
        <select id="tx-wallet" className={selectClass} {...register("walletId")}>
          <option value="">Pilih kantong...</option>
          {walletOptions.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Catatan (opsional)" htmlFor="tx-note" error={errors.note?.message}>
        <textarea
          id="tx-note"
          rows={2}
          className="w-full rounded-[10px] border border-transparent bg-surface-subtle px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
          {...register("note")}
        />
      </Field>
      {mutationError !== null && <p className="text-sm text-expense">{mutationError.message}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onDone}>
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan..." : "Simpan Transaksi"}
        </Button>
      </div>
    </form>
  );
}
