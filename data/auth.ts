import "server-only";

import { cache } from "react";
import { auth } from "@/lib/auth";
import { sql } from "@/lib/neon";
import { headers } from "next/headers";
import { connection } from "next/server";

// Next.js runs a server action for a fetch call that carries the `Next-Action`
// header and also for a plain multipart form post, which has no such header.
function isServerActionRequest(requestHeaders: Headers) {
  return (
    requestHeaders.has("next-action") ||
    (requestHeaders.get("content-type") ?? "")
      .toLowerCase()
      .startsWith("multipart/form-data")
  );
}

// Server actions change data, so they check the session in the database rather
// than trusting the 5-minute cookie cache: a revoked session (sign-out, password
// change) must stop working immediately. Server Components cannot set cookies,
// so renewing the session while a page renders would extend it in the database
// but not in the browser; only server actions renew it here, and page views
// renew it through `SessionRenewal`.
export const getSession = cache(async () => {
  // The session lookup only makes sense for a real request: it has no cache
  // lifetime, so nothing that depends on it can be prefetched. Without this,
  // Next.js also runs it for every link prefetch of a page that reads the
  // session, and a second time for the prerender pass of each page request,
  // only to return the loading state the static shell already has.
  await connection();

  const requestHeaders = await headers();
  const isServerAction = isServerActionRequest(requestHeaders);

  return auth.api.getSession({
    query: {
      disableCookieCache: isServerAction,
      disableRefresh: !isServerAction,
    },
    headers: requestHeaders,
  });
});

export const refreshSession = cache(async () =>
  auth.api.getSession({
    query: { disableCookieCache: true },
    headers: await headers(),
  }),
);

export async function signInEmail({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  return auth.api.signInEmail({
    body: { email, password, rememberMe: true },
    headers: await headers(),
  });
}

export async function signUpEmail({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}) {
  return auth.api.signUpEmail({
    body: { name, email, password },
    headers: await headers(),
  });
}

export async function signOut() {
  return auth.api.signOut({ headers: await headers() });
}

export async function changePassword({
  currentPassword,
  newPassword,
}: {
  currentPassword: string;
  newPassword: string;
}) {
  const result = await auth.api.changePassword({
    body: {
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    },
    headers: await headers(),
  });

  // `revokeOtherSessions` replaces the user's sessions with a new one. The
  // caller then signs the user out, but that only removes the session named in
  // the request cookie, which is already gone. Delete the replacement as well,
  // so that no valid session outlives a password change.
  try {
    await sql`DELETE FROM session WHERE "userId" = ${result.user.id}`;
  } catch (error) {
    console.error("Failed to delete sessions after password change", error);
  }

  return result;
}

export async function deleteUser() {
  return auth.api.deleteUser({
    body: {},
    headers: await headers(),
  });
}
