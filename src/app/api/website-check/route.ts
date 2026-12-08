import { NextRequest, NextResponse } from "next/server";
import { checkSite } from "@/lib/site-check";
import { SiteCheckError } from "@/lib/site-check/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Light per-visitor limit so nobody can use the checker to hammer other people's sites.
const WINDOW = 10 * 60_000;
const LIMIT = 8;
const hits = new Map<string, number[]>();

function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return false;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

export async function POST(request: NextRequest) {
  let url = "";
  try {
    url = String((await request.json())?.url ?? "");
  } catch {
    return NextResponse.json({ code: "invalid", error: "Invalid request." }, { status: 400 });
  }
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!allowed(ip)) {
    return NextResponse.json({ code: "busy", error: "That's a lot of checks! Give it ten minutes and try again." }, { status: 429 });
  }
  try {
    return NextResponse.json({ report: await checkSite(url) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof SiteCheckError) return NextResponse.json({ code: e.code, error: e.message }, { status: 422 });
    console.error("Website check failed:", e);
    return NextResponse.json({ code: "unreachable", error: "Something went wrong while checking. Please try again." }, { status: 500 });
  }
}
