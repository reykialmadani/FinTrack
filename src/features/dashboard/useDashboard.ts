"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/shared/api/fetch-json";
import { DashboardSummarySchema } from "./dashboard.schema";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summary: ["dashboard", "summary"] as const,
};

export function useDashboardSummary() {
  return useQuery({
    queryKey: dashboardKeys.summary,
    queryFn: () => fetchJson("/api/dashboard", DashboardSummarySchema),
  });
}
