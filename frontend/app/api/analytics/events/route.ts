import { NextRequest, NextResponse } from "next/server";

function normalizeBaseUrl(value: string) {
  return value.replace(/\/+$/, "");
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

  if (!body || typeof body.action !== "string" || body.action.trim().length === 0) {
    return NextResponse.json({ error: "Event action is required." }, { status: 400 });
  }

  const appId = typeof body.appId === "string" && body.appId.trim().length > 0
    ? body.appId.trim()
    : process.env.NEXT_PUBLIC_APP_ID ?? "respirascan-ai";

  const payload = {
    appId,
    action: body.action,
    sessionId: body.sessionId,
    page: body.page,
    referrer: body.referrer,
    metadata: body.metadata,
    userAgent: request.headers.get("user-agent") ?? undefined,
    timestamp: new Date().toISOString(),
  };

  const platformBaseUrl = process.env.PLATFORM_API_BASE_URL;
  if (platformBaseUrl) {
    try {
      const response = await fetch(`${normalizeBaseUrl(platformBaseUrl)}/api/analytics/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-app-id": appId,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        return NextResponse.json({ error: "Forwarding failed", details: text }, { status: 502 });
      }

      return NextResponse.json({ ok: true, forwarded: true });
    } catch {
      return NextResponse.json({ error: "Analytics service unavailable" }, { status: 502 });
    }
  }

  return NextResponse.json({ ok: true, forwarded: false });
}
