// Export seluruh catatan ke CSV / .xlsx (§4.11). Kolom tag = daftar dipisah koma.
import * as XLSX from "xlsx";
import { TransactionKind } from "@/generated/prisma/client";
import { requireAuth } from "@/shared/api/route-helpers";
import { prisma } from "@/shared/data";
import { bigintToNumber, dateToIso } from "@/shared/data/serialize";

const KIND_LABELS: Record<TransactionKind, string> = {
  [TransactionKind.INCOME]: "masuk",
  [TransactionKind.EXPENSE]: "keluar",
  [TransactionKind.TRANSFER]: "transfer",
  [TransactionKind.ADJUSTMENT]: "penyesuaian",
  [TransactionKind.DEBT]: "hutang-piutang",
};

export async function GET(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const format = new URL(request.url).searchParams.get("format") === "xlsx" ? "xlsx" : "csv";

  const transactions = await prisma.transaction.findMany({
    where: { deletedAt: null },
    include: {
      wallet: { select: { name: true } },
      toWallet: { select: { name: true } },
      category: { select: { name: true } },
      tags: { include: { tag: { select: { name: true } } } },
    },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });

  const rows = transactions.map((tx) => ({
    tanggal: dateToIso(tx.date),
    tipe: KIND_LABELS[tx.kind],
    jumlah: bigintToNumber(tx.amount),
    kategori: tx.category?.name ?? "",
    kantong: tx.wallet.name,
    kantong_tujuan: tx.toWallet?.name ?? "",
    tag: tx.tags.map((t) => t.tag.name).join(", "),
    catatan: tx.note ?? "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const today = dateToIso(new Date());

  if (format === "csv") {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="fintrack-export-${today}.csv"`,
      },
    });
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Transaksi");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="fintrack-export-${today}.xlsx"`,
    },
  });
}
