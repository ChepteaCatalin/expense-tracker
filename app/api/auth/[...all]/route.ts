import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// The browser only needs Google sign-in (start, callback, error page) and
// session renewal. Everything else goes through server actions that call
// `auth.api` directly, so the rest of better-auth's HTTP API (password
// verification, profile updates, ...) is not exposed.
const allowedPaths = new Set([
  "/api/auth/get-session",
  "/api/auth/sign-in/social",
  "/api/auth/callback/google",
  "/api/auth/error",
]);

const handlers = toNextJsHandler(auth);

function onlyAllowedPaths(handler: (request: Request) => Promise<Response>) {
  return async (request: Request) =>
    allowedPaths.has(new URL(request.url).pathname)
      ? handler(request)
      : new Response("Not Found", { status: 404 });
}

export const GET = onlyAllowedPaths(handlers.GET);
export const POST = onlyAllowedPaths(handlers.POST);
