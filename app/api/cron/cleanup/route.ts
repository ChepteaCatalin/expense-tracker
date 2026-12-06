import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { deleteExpiredAuthData } from "@/data/cleanup";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

// Invoked daily by Vercel Cron (see vercel.json) to enforce the retention
// periods described in the Privacy Policy.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") ?? "";

  // Compared in constant time; hashing gives both sides the same length.
  if (
    !secret ||
    !timingSafeEqual(sha256(authorization), sha256(`Bearer ${secret}`))
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await deleteExpiredAuthData();
  } catch (error) {
    console.error("Cleanup failed", error);
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
