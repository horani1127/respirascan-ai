import { NextRequest, NextResponse } from "next/server";

function normalizeBaseUrl(value: string) {
  return value.replace(/\/+$/, "");
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const appId = typeof body.appId === "string" && body.appId.trim().length > 0
    ? body.appId.trim()
    : process.env.NEXT_PUBLIC_APP_ID ?? "respirascan-ai";

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const rating = typeof body.rating === "number" ? body.rating : null;
  if (!message && rating === null) {
    return NextResponse.json({ error: "Provide a message or rating." }, { status: 400 });
  }

  const payload = {
    appId,
    appName: typeof body.appName === "string" ? body.appName : "RespiraScan AI",
    source: typeof body.source === "string" ? body.source : "respirascan-web",
    pagePath: typeof body.pagePath === "string" ? body.pagePath : "/",
    feedbackType: typeof body.feedbackType === "string" ? body.feedbackType : "general",
    rating,
    message,
    userAgent: request.headers.get("user-agent") ?? undefined,
  };

  const platformBaseUrl = process.env.PLATFORM_API_BASE_URL;
  if (platformBaseUrl) {
    try {
      const response = await fetch(`${normalizeBaseUrl(platformBaseUrl)}/api/platform/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-app-id": appId,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        return NextResponse.json({ error: "Feedback forwarding failed", details: text }, { status: 502 });
      }

      return NextResponse.json({ ok: true, forwarded: true });
    } catch {
      return NextResponse.json({ error: "Feedback service unavailable" }, { status: 502 });
    }
  }

  return NextResponse.json({ ok: true, forwarded: false });
}
