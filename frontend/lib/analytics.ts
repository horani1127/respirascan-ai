"use client";

type EventMetadata = Record<string, unknown>;

const APP_ID = process.env.NEXT_PUBLIC_APP_ID ?? "respirascan-ai";
const SESSION_KEY = "respirascan.analytics.session";

function getSessionId() {
  if (typeof window === "undefined") {
    return "ssr";
  }

  const existing = window.localStorage.getItem(SESSION_KEY);
  if (existing) {
    return existing;
  }

  const created = `rsa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  window.localStorage.setItem(SESSION_KEY, created);
  return created;
}

export function logEvent(action: string, metadata?: EventMetadata) {
  if (typeof window === "undefined") {
    return;
  }

  const payload = {
    appId: APP_ID,
    sessionId: getSessionId(),
    action,
    page: window.location.pathname,
    referrer: document.referrer || "",
    metadata,
    timestamp: new Date().toISOString(),
  };

  void fetch("/api/analytics/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Analytics is non-blocking and should never break workflows.
  });
}
