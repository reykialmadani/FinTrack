"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJson, sendJson } from "@/shared/api/fetch-json";
import {
  type CategoryCreateInput,
  CategoryListSchema,
  type CategoryUpdateInput,
} from "./category.schema";

export const categoryKeys = {
  all: ["categories"] as const,
  list: (filter: { type?: "income" | "expense"; includeInactive: boolean }) =>
    ["categories", filter] as const,
};

export function useCategoryList(filter: {
  type?: "income" | "expense";
  includeInactive?: boolean;
}) {
  const includeInactive = filter.includeInactive ?? false;
  const params = new URLSearchParams();
  if (filter.type !== undefined) params.set("type", filter.type);
  if (includeInactive) params.set("includeInactive", "1");
  return useQuery({
    queryKey: categoryKeys.list({
      ...(filter.type !== undefined ? { type: filter.type } : {}),
      includeInactive,
    }),
    queryFn: () => fetchJson(`/api/categories?${params.toString()}`, CategoryListSchema),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CategoryCreateInput) => sendJson("/api/categories", "POST", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: CategoryUpdateInput & { id: string }) =>
      sendJson(`/api/categories/${id}`, "PATCH", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}
