"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { IDLE_LOGOUT_MINUTES } from "@/shared/config/constants";
import { createClient } from "@/shared/supabase/client";

const ACTIVITY_EVENTS: ReadonlyArray<keyof WindowEventMap> = [
  "mousemove",
  "mousedown",
  "keydown",
  "scroll",
  "touchstart",
];

/** Auto-logout setelah tidak ada aktivitas (PRD §2 — lapisan keamanan perangkat bersama). */
export function IdleLogout() {
  const router = useRouter();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const logout = async () => {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    };

    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          void logout();
        },
        IDLE_LOGOUT_MINUTES * 60 * 1000,
      );
    };

    reset();
    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, reset, { passive: true });
    }
    return () => {
      clearTimeout(timer);
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, reset);
      }
    };
  }, [router]);

  return null;
}
