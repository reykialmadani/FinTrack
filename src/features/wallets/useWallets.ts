"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJson, sendJson } from "@/shared/api/fetch-json";
import { type WalletCreateInput, WalletListSchema, type WalletUpdateInput } from "./wallet.schema";

export const walletKeys = {
  all: ["wallets"] as const,
  list: (includeArchived: boolean) => ["wallets", { includeArchived }] as const,
};

export function useWalletList(includeArchived = false) {
  return useQuery({
    queryKey: walletKeys.list(includeArchived),
    queryFn: () =>
      fetchJson(`/api/wallets?includeArchived=${includeArchived ? "1" : "0"}`, WalletListSchema),
  });
}

function useInvalidateWallets() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: walletKeys.all }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
  };
}

export function useCreateWallet() {
  const invalidate = useInvalidateWallets();
  return useMutation({
    mutationFn: (input: WalletCreateInput) => sendJson("/api/wallets", "POST", input),
    onSuccess: invalidate,
  });
}

export function useUpdateWallet() {
  const invalidate = useInvalidateWallets();
  return useMutation({
    mutationFn: ({ id, ...input }: WalletUpdateInput & { id: string }) =>
      sendJson(`/api/wallets/${id}`, "PATCH", input),
    onSuccess: invalidate,
  });
}
