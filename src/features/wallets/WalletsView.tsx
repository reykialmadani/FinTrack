"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, ArchiveRestore, Pencil } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { AmountInput } from "@/features/transactions/AmountInput";
import { formatRupiah } from "@/shared/lib/money";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/ui/cn";
import { Dialog, DialogContent } from "@/shared/ui/Dialog";
import { Field, inputClass } from "@/shared/ui/Field";
import { useCreateWallet, useUpdateWallet, useWalletList } from "./useWallets";
import type { WalletDtoParsed } from "./wallet.schema";

const CreateFormSchema = z.object({
  name: z.string().min(1, "Nama kantong wajib diisi").max(100),
  initialBalance: z.number().int().nonnegative().nullable(),
});
type CreateFormValues = z.infer<typeof CreateFormSchema>;

function CreateWalletForm() {
  const createMutation = useCreateWallet();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateFormValues>({
    resolver: zodResolver(CreateFormSchema),
    defaultValues: { name: "", initialBalance: null },
  });

  const onSubmit = handleSubmit(async (values) => {
    await createMutation.mutateAsync({
      name: values.name.trim(),
      initialBalance: values.initialBalance ?? 0,
    });
    reset();
  });

  return (
    <form onSubmit={onSubmit} className="card-light space-y-4 p-5" noValidate>
      <h2 className="text-[17px] font-semibold">Tambah Kantong</h2>
      <Field label="Nama kantong" htmlFor="wallet-name" error={errors.name?.message}>
        <input
          id="wallet-name"
          type="text"
          placeholder="mis. Rekening BCA"
          className={inputClass}
          {...register("name")}
        />
      </Field>
      <Field label="Saldo awal" htmlFor="wallet-initial" error={errors.initialBalance?.message}>
        <Controller
          control={control}
          name="initialBalance"
          render={({ field }) => (
            <AmountInput id="wallet-initial" value={field.value} onChange={field.onChange} />
          )}
        />
      </Field>
      {createMutation.error !== null && (
        <p className="text-sm text-expense">{createMutation.error.message}</p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Menyimpan..." : "Simpan Kantong"}
      </Button>
    </form>
  );
}

export function WalletsView() {
  const wallets = useWalletList(true);
  const updateMutation = useUpdateWallet();
  const [renameTarget, setRenameTarget] = useState<WalletDtoParsed | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [archiveTarget, setArchiveTarget] = useState<WalletDtoParsed | null>(null);

  const submitRename = async () => {
    if (renameTarget === null || renameValue.trim() === "") return;
    await updateMutation.mutateAsync({ id: renameTarget.id, name: renameValue.trim() });
    setRenameTarget(null);
  };

  const submitArchive = async () => {
    if (archiveTarget === null) return;
    await updateMutation.mutateAsync({
      id: archiveTarget.id,
      archived: !archiveTarget.archived,
    });
    setArchiveTarget(null);
  };

  const list = wallets.data ?? [];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
      <div className="card-light overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-800 text-left text-xs font-semibold uppercase tracking-wide text-white">
                <th scope="col" className="h-11 px-4">
                  Kantong
                </th>
                <th scope="col" className="h-11 px-4 text-right">
                  Saldo
                </th>
                <th scope="col" className="h-11 px-4 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {wallets.isLoading && (
                <tr>
                  <td colSpan={3} className="px-4 py-10 text-center text-ink-muted">
                    Memuat kantong...
                  </td>
                </tr>
              )}
              {!wallets.isLoading && list.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-10 text-center text-ink-muted">
                    Belum ada kantong. Buat kantong pertama di panel samping.
                  </td>
                </tr>
              )}
              {list.map((w) => (
                <tr
                  key={w.id}
                  className={cn("border-b border-border last:border-0", w.archived && "opacity-60")}
                >
                  <td className="px-4 py-3 font-medium">
                    {w.name}
                    {w.archived && (
                      <span className="ml-2 rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-ink-muted">
                        diarsipkan
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular">
                    {formatRupiah(w.balance)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      aria-label={`Ubah nama ${w.name}`}
                      className="rounded-md p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink"
                      onClick={() => {
                        setRenameTarget(w);
                        setRenameValue(w.name);
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={w.archived ? `Aktifkan ${w.name}` : `Arsipkan ${w.name}`}
                      className="rounded-md p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink"
                      onClick={() => setArchiveTarget(w)}
                    >
                      {w.archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CreateWalletForm />

      <Dialog open={renameTarget !== null} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent title="Ubah nama kantong">
          <div className="space-y-4">
            <input
              type="text"
              aria-label="Nama kantong baru"
              className={inputClass}
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setRenameTarget(null)}>
                Batal
              </Button>
              <Button disabled={updateMutation.isPending} onClick={() => void submitRename()}>
                Simpan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={archiveTarget !== null} onOpenChange={(o) => !o && setArchiveTarget(null)}>
        <DialogContent
          title={archiveTarget?.archived === true ? "Aktifkan kantong?" : "Arsipkan kantong?"}
          description={
            archiveTarget?.archived === true
              ? "Kantong kembali muncul di form transaksi baru."
              : "Kantong tidak muncul lagi di form transaksi baru. Riwayat dan saldonya tetap tersimpan (§3.2)."
          }
        >
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setArchiveTarget(null)}>
              Batal
            </Button>
            <Button disabled={updateMutation.isPending} onClick={() => void submitArchive()}>
              {archiveTarget?.archived === true ? "Aktifkan" : "Arsipkan"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
