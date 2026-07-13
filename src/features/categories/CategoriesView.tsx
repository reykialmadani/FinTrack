"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { EyeOff, Lock, Pencil, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/ui/cn";
import { Dialog, DialogContent } from "@/shared/ui/Dialog";
import { Field, inputClass, selectClass } from "@/shared/ui/Field";
import type { CategoryDtoParsed } from "./category.schema";
import { useCategoryList, useCreateCategory, useUpdateCategory } from "./useCategories";

const CreateFormSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").max(100),
  type: z.enum(["income", "expense"]),
});
type CreateFormValues = z.infer<typeof CreateFormSchema>;

function CreateCategoryForm() {
  const createMutation = useCreateCategory();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateFormValues>({
    resolver: zodResolver(CreateFormSchema),
    defaultValues: { name: "", type: "expense" },
  });

  const onSubmit = handleSubmit(async (values) => {
    await createMutation.mutateAsync({ name: values.name.trim(), type: values.type });
    reset();
  });

  return (
    <form onSubmit={onSubmit} className="card-light space-y-4 p-5" noValidate>
      <h2 className="text-[17px] font-semibold">Tambah Kategori</h2>
      <Field label="Nama kategori" htmlFor="cat-name" error={errors.name?.message}>
        <input
          id="cat-name"
          type="text"
          placeholder="mis. Pendidikan"
          className={inputClass}
          {...register("name")}
        />
      </Field>
      <Field label="Tipe" htmlFor="cat-type" error={errors.type?.message}>
        <select id="cat-type" className={selectClass} {...register("type")}>
          <option value="expense">Pengeluaran</option>
          <option value="income">Pemasukan</option>
        </select>
      </Field>
      {createMutation.error !== null && (
        <p className="text-sm text-expense">{createMutation.error.message}</p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Menyimpan..." : "Simpan Kategori"}
      </Button>
    </form>
  );
}

function CategoryList({
  title,
  categories,
  onRename,
  onToggle,
}: {
  title: string;
  categories: CategoryDtoParsed[];
  onRename: (cat: CategoryDtoParsed) => void;
  onToggle: (cat: CategoryDtoParsed) => void;
}) {
  return (
    <div className="card-light p-5">
      <h2 className="mb-3 text-[17px] font-semibold">{title}</h2>
      <ul className="divide-y divide-border">
        {categories.map((cat) => (
          <li
            key={cat.id}
            className={cn("flex items-center gap-2 py-2.5", !cat.isActive && "opacity-60")}
          >
            <span className="flex-1 text-sm font-medium">
              {cat.name}
              {!cat.isActive && (
                <span className="ml-2 rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-ink-muted">
                  nonaktif
                </span>
              )}
            </span>
            {cat.isSystem ? (
              <span
                className="flex items-center gap-1 rounded-full bg-navy-100 px-2 py-0.5 text-xs text-navy-800"
                title="Kategori sistem — tidak bisa diubah (§3.3)"
              >
                <Lock size={12} aria-hidden /> sistem
              </span>
            ) : (
              <>
                <button
                  type="button"
                  aria-label={`Ubah nama ${cat.name}`}
                  className="rounded-md p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink"
                  onClick={() => onRename(cat)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  aria-label={cat.isActive ? `Nonaktifkan ${cat.name}` : `Aktifkan ${cat.name}`}
                  className="rounded-md p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink"
                  onClick={() => onToggle(cat)}
                >
                  {cat.isActive ? <EyeOff size={16} /> : <RotateCcw size={16} />}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CategoriesView() {
  const categories = useCategoryList({ includeInactive: true });
  const updateMutation = useUpdateCategory();
  const [renameTarget, setRenameTarget] = useState<CategoryDtoParsed | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [toggleTarget, setToggleTarget] = useState<CategoryDtoParsed | null>(null);

  const list = categories.data ?? [];
  const incomeCategories = list.filter((c) => c.type === "income");
  const expenseCategories = list.filter((c) => c.type === "expense");

  const submitRename = async () => {
    if (renameTarget === null || renameValue.trim() === "") return;
    await updateMutation.mutateAsync({ id: renameTarget.id, name: renameValue.trim() });
    setRenameTarget(null);
  };

  const submitToggle = async () => {
    if (toggleTarget === null) return;
    await updateMutation.mutateAsync({ id: toggleTarget.id, isActive: !toggleTarget.isActive });
    setToggleTarget(null);
  };

  if (categories.isLoading) {
    return <p className="py-16 text-center text-sm text-ink-muted">Memuat kategori...</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <CategoryList
        title="Pengeluaran"
        categories={expenseCategories}
        onRename={(c) => {
          setRenameTarget(c);
          setRenameValue(c.name);
        }}
        onToggle={setToggleTarget}
      />
      <CategoryList
        title="Pemasukan"
        categories={incomeCategories}
        onRename={(c) => {
          setRenameTarget(c);
          setRenameValue(c.name);
        }}
        onToggle={setToggleTarget}
      />
      <CreateCategoryForm />

      <Dialog open={renameTarget !== null} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent title="Ubah nama kategori">
          <div className="space-y-4">
            <input
              type="text"
              aria-label="Nama kategori baru"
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

      <Dialog open={toggleTarget !== null} onOpenChange={(o) => !o && setToggleTarget(null)}>
        <DialogContent
          title={toggleTarget?.isActive === true ? "Nonaktifkan kategori?" : "Aktifkan kategori?"}
          description={
            toggleTarget?.isActive === true
              ? "Kategori tidak muncul di form baru. Transaksi lama tetap utuh dan tetap tampil di laporan historis (§3.3)."
              : "Kategori kembali bisa dipilih di form transaksi baru."
          }
        >
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setToggleTarget(null)}>
              Batal
            </Button>
            <Button disabled={updateMutation.isPending} onClick={() => void submitToggle()}>
              {toggleTarget?.isActive === true ? "Nonaktifkan" : "Aktifkan"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
