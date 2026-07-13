"use client";

import { z } from "zod";
import { create } from "zustand";

const STORAGE_KEY = "fintrack-ui";

const PersistedUiSchema = z.object({
  sidebarCollapsed: z.boolean(),
});

type PersistedUi = z.infer<typeof PersistedUiSchema>;

// localStorage = batas data eksternal → unknown + safeParse (kebijakan ZERO any).
function readPersisted(): PersistedUi {
  const fallback: PersistedUi = { sidebarCollapsed: false };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    const result = PersistedUiSchema.safeParse(parsed);
    return result.success ? result.data : fallback;
  } catch {
    return fallback;
  }
}

function writePersisted(state: PersistedUi): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage penuh/diblokir — preferensi tidak persisten, bukan error fatal.
  }
}

interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  hydrateFromStorage: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  sidebarCollapsed: false,
  mobileNavOpen: false,
  toggleSidebar: () => {
    const next = !get().sidebarCollapsed;
    set({ sidebarCollapsed: next });
    writePersisted({ sidebarCollapsed: next });
  },
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  hydrateFromStorage: () => set({ sidebarCollapsed: readPersisted().sidebarCollapsed }),
}));
