"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useWalletList } from "@/features/wallets/useWallets";
import { Button } from "@/shared/ui/Button";
import { Field, inputClass, selectClass } from "@/shared/ui/Field";
import { AmountInput } from "./AmountInput";
import type { TransactionDtoParsed } from "./transaction.schema";
import { useCreateTransfer, useUpdateTransaction } from "./useTransactions";

const FormSchema = z
  .object({
    amount: z
      .number({ error: "Jumlah harus lebih dari 0" })
      .int()
      .nullable()
      .refine((v): v is number => v !== null && v >= 1, "Jumlah harus lebih dari 0"),
    date: z.iso.date("Tanggal wajib diisi"),
    fromWalletId: z.uuid("Pilih kantong asal"),
    toWalletId: z.uuid("Pilih kantong tujuan"),
    adminFee: z.number().int().nonnegative().nullable(),
    note: z.string().max(500, "Catatan maksimal 500 karakter"),
  })
  .refine((v) => v.fromWalletId === "" || v.fromWalletId !== v.toWalletId, {
    message: "Kantong asal dan tujuan tidak boleh sama",
    path: ["toWalletId"],
  });

type FormInput = z.input<typeof FormSchema>;
type FormOutput = z.output<typeof FormSchema>;

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

interface TransferFormProps {
  existing?: TransactionDtoParsed;
  onDone: () => void;
}

export function TransferForm({ existing, onDone }: TransferFormProps) {
  const wallets = useWalletList(existing !== undefined);
  const createMutation = useCreateTransfer();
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
          fromWalletId: existing.walletId,
          toWalletId: existing.toWalletId ?? "",
          adminFee: null,
          note: existing.note ?? "",
        }
      : {
          amount: null,
          date: todayIso(),
          fromWalletId: "",
          toWalletId: "",
          adminFee: null,
          note: "",
        },
  });

  const walletOptions = useMemo(() => {
    const list = wallets.data ?? [];
    return list
      .filter((w) => !w.archived || w.id === existing?.walletId || w.id === existing?.toWalletId)
      .map((w) => ({ id: w.id, label: w.archived ? `${w.name} (diarsipkan)` : w.name }));
  }, [wallets.data, existing?.walletId, existing?.toWalletId]);

  const onSubmit = handleSubmit(async (values) => {
    const amount = values.amount;
    if (existing !== undefined) {
      await updateMutation.mutateAsync({
        id: existing.id,
        amount,
        date: values.date,
        walletId: values.fromWalletId,
        toWalletId: values.toWalletId,
        note: values.note.trim() === "" ? null : values.note.trim(),
      });
    } else {
      await createMutation.mutateAsync({
        amount,
        date: values.date,
        fromWalletId: values.fromWalletId,
        toWalletId: values.toWalletId,
        ...(values.adminFee !== null && values.adminFee > 0 ? { adminFee: values.adminFee } : {}),
        ...(values.note.trim() !== "" ? { note: values.note.trim() } : {}),
      });
    }
    onDone();
  });

  const mutationError = createMutation.error ?? updateMutation.error;

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Jumlah" htmlFor="tf-amount" error={errors.amount?.message}>
        <Controller
          control={control}
          name="amount"
          render={({ field }) => (
            <AmountInput id="tf-amount" value={field.value} onChange={field.onChange} autoFocus />
          )}
        />
      </Field>
      <Field label="Tanggal" htmlFor="tf-date" error={errors.date?.message}>
        <input id="tf-date" type="date" className={inputClass} {...register("date")} />
      </Field>
      <Field label="Kantong asal" htmlFor="tf-from" error={errors.fromWalletId?.message}>
        <select id="tf-from" className={selectClass} {...register("fromWalletId")}>
          <option value="">Pilih kantong...</option>
          {walletOptions.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Kantong tujuan" htmlFor="tf-to" error={errors.toWalletId?.message}>
        <select id="tf-to" className={selectClass} {...register("toWalletId")}>
          <option value="">Pilih kantong...</option>
          {walletOptions.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label}
            </option>
          ))}
        </select>
      </Field>
      {existing === undefined ? (
        <Field label="Biaya admin (opsional)" htmlFor="tf-fee" error={errors.adminFee?.message}>
          <Controller
            control={control}
            name="adminFee"
            render={({ field }) => (
              <AmountInput id="tf-fee" value={field.value} onChange={field.onChange} />
            )}
          />
          <p className="mt-1 text-xs text-ink-muted">
            Dicatat otomatis sebagai pengeluaran kategori "Biaya Admin" (§4.4).
          </p>
        </Field>
      ) : (
        existing.adminFee !== null && (
          <p className="text-xs text-ink-muted">
            Transfer ini punya biaya admin tercatat — ubah lewat baris pengeluarannya bila perlu.
          </p>
        )
      )}
      <Field label="Catatan (opsional)" htmlFor="tf-note" error={errors.note?.message}>
        <textarea
          id="tf-note"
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
          {isSubmitting ? "Menyimpan..." : "Simpan Transfer"}
        </Button>
      </div>
    </form>
  );
}
