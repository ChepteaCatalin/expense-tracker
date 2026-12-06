"use client";

import { useEffect } from "react";
import { sessionRenewalDueAt } from "@/lib/session-config";

const RENEWAL_DUE_AT_KEY = "session-renewal-due-at";
// Bypasses the cookie cache so the session is renewed in the database.
const RENEWAL_URL = "/api/auth/get-session?disableCookieCache=true";

function readDueAt() {
  try {
    return Number(localStorage.getItem(RENEWAL_DUE_AT_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeDueAt(dueAt: number) {
  try {
    localStorage.setItem(RENEWAL_DUE_AT_KEY, String(dueAt));
  } catch {}
}

// Server Components cannot set cookies, so the session is not renewed while
// pages render. Once it is due (at most once a day), the browser renews it
// through the auth route handler, which can. Page loads add no server work.
// A plain `fetch` is enough for that one request: the auth client would add
// its whole library to every page.
export default function SessionRenewal() {
  useEffect(() => {
    let pending = false;

    async function renewIfDue() {
      if (pending || readDueAt() > Date.now()) return;

      pending = true;
      try {
        const response = await fetch(RENEWAL_URL);
        if (!response.ok) return;

        const data: { session?: { expiresAt?: string } } | null =
          await response.json();
        const expiresAt = data?.session?.expiresAt;
        if (expiresAt) writeDueAt(sessionRenewalDueAt(expiresAt));
      } catch {
        // Offline or interrupted: try again on the next page view.
      } finally {
        pending = false;
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") renewIfDue();
    }

    renewIfDue();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  return null;
}
