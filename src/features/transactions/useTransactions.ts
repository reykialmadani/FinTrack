"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJson, sendJson } from "@/shared/api/fetch-json";
import {
  type TransactionCreateInput,
  TransactionDtoSchema,
  TransactionListResponseSchema,
  type TransactionUpdateInput,
  type TransferCreateInput,
} from "./transaction.schema";

export interface TransactionListParams {
  kind: "income" | "expense" | "transfer";
  walletId?: string;
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  page: number;
  pageSize: number;
}

export const transactionKeys = {
  all: ["transactions"] as const,
  list: (params: TransactionListParams) => ["transactions", "list", params] as const,
  detail: (id: string) => ["transactions", "detail", id] as const,
};

function toSearchParams(params: TransactionListParams): string {
  const search = new URLSearchParams();
  search.set("kind", params.kind);
  search.set("page", String(params.page));
  search.set("pageSize", String(params.pageSize));
  if (params.walletId !== undefined) search.set("walletId", params.walletId);
  if (params.categoryId !== undefined) search.set("categoryId", params.categoryId);
  if (params.dateFrom !== undefined) search.set("dateFrom", params.dateFrom);
  if (params.dateTo !== undefined) search.set("dateTo", params.dateTo);
  return search.toString();
}

export function useTransactionList(params: TransactionListParams) {
  return useQuery({
    queryKey: transactionKeys.list(params),
    queryFn: () =>
      fetchJson(`/api/transactions?${toSearchParams(params)}`, TransactionListResponseSchema),
  });
}

export function useTransactionDetail(id: string | undefined) {
  return useQuery({
    queryKey: transactionKeys.detail(id ?? ""),
    queryFn: () => fetchJson(`/api/transactions/${id}`, TransactionDtoSchema),
    enabled: id !== undefined,
  });
}

/** Mutasi transaksi mengubah saldo, riwayat, dan dasbor sekaligus — invalidasi semuanya. */
function useInvalidateFinancialData() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: transactionKeys.all }),
      queryClient.invalidateQueries({ queryKey: ["wallets"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
  };
}

export function useCreateTransaction() {
  const invalidate = useInvalidateFinancialData();
  return useMutation({
    mutationFn: (input: TransactionCreateInput) => sendJson("/api/transactions", "POST", input),
    onSuccess: invalidate,
  });
}

export function useUpdateTransaction() {
  const invalidate = useInvalidateFinancialData();
  return useMutation({
    mutationFn: ({ id, ...input }: TransactionUpdateInput & { id: string }) =>
      sendJson(`/api/transactions/${id}`, "PATCH", input),
    onSuccess: invalidate,
  });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidateFinancialData();
  return useMutation({
    mutationFn: (id: string) => sendJson(`/api/transactions/${id}`, "DELETE"),
    onSuccess: invalidate,
  });
}

export function useCreateTransfer() {
  const invalidate = useInvalidateFinancialData();
  return useMutation({
    mutationFn: (input: TransferCreateInput) => sendJson("/api/transfers", "POST", input),
    onSuccess: invalidate,
  });
}
