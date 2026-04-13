"use client";

import { useState } from "react";
import { MessageSquarePlus, Star, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { logEvent } from "@/lib/analytics";

const APP_ID = process.env.NEXT_PUBLIC_APP_ID ?? "respirascan-ai";

export function PlatformFeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState("general");
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  async function submitFeedback() {
    if (!message.trim() && rating === null) {
      setStatus("error");
      return;
    }

    setSubmitting(true);
    setStatus("idle");

    try {
      const response = await fetch("/api/platform/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId: APP_ID,
          appName: "RespiraScan AI",
          source: "respirascan-web",
          pagePath: pathname,
          feedbackType,
          rating,
          message: message.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Feedback failed");
      }

      logEvent("feedback_submitted", {
        feedbackType,
        rating,
        hasMessage: Boolean(message.trim()),
      });

      setStatus("success");
      setMessage("");
      setRating(null);
      setFeedbackType("general");
    } catch {
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          logEvent("feedback_opened", { path: pathname });
        }}
        className="fixed bottom-4 right-4 z-40 rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-semibold text-ink shadow-lg hover:bg-mist transition-colors flex items-center gap-2"
      >
        <MessageSquarePlus className="h-3.5 w-3.5" />
        Feedback
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md rounded-3xl border border-ink/10 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-ink">Share Feedback</p>
                <p className="text-[11px] text-ink/60">Help us improve RespiraScan AI and simplat4m.</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-8 w-8 rounded-full text-ink/55 hover:text-ink hover:bg-mist transition-colors flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-4 py-4">
              <label className="block">
                <span className="mb-1.5 block text-xs text-ink/65">Type</span>
                <select
                  value={feedbackType}
                  onChange={(event) => setFeedbackType(event.target.value)}
                  className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-accent"
                >
                  <option value="general">General feedback</option>
                  <option value="idea">Feature idea</option>
                  <option value="bug">Bug report</option>
                  <option value="content">Clinical content</option>
                </select>
              </label>

              <div>
                <p className="mb-1.5 text-xs text-ink/65">Rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button key={value} type="button" onClick={() => setRating(value)} className="p-1">
                      <Star
                        className={`h-5 w-5 ${
                          rating !== null && value <= rating ? "fill-amber-400 text-amber-400" : "text-ink/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs text-ink/65">Message</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={4}
                  placeholder="Share what worked and what should improve."
                  className="w-full resize-none rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </label>

              {status === "success" && <p className="text-xs text-emerald-700">Thanks, feedback submitted.</p>}
              {status === "error" && <p className="text-xs text-red-600">Please add a rating or message and try again.</p>}

              <button
                type="button"
                onClick={submitFeedback}
                disabled={submitting}
                className="w-full rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-accentDark transition-colors disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
