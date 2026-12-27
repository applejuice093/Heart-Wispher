import { NextResponse } from "next/server";
import { buildHealthPayload } from "@/lib/health";

/**
 * Lightweight health / readiness endpoint for HeartWhisper.
 * Useful for reverse proxies (see Caddyfile) and uptime checks.
 */
export async function GET() {
  return NextResponse.json(buildHealthPayload(), {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
