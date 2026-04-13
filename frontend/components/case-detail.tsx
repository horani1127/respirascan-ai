"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, RefreshCcw } from "lucide-react";

import { ConfidenceBar } from "@/components/confidence-bar";
import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { FindingsCard } from "@/components/findings-card";
import { RiskBadge } from "@/components/risk-badge";
import { fetchCase, getReportDownloadUrl } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AssessmentCase } from "@/types";

export function CaseDetail({ caseId }: { caseId: string }) {
  const [record, setRecord] = useState<AssessmentCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      const payload = await fetchCase(caseId);
      setRecord(payload);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load case.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [caseId]);

  if (loading) {
    return <div className="panel p-8 text-sm text-ink/70">Loading assessment...</div>;
  }

  if (!record || error) {
    return <div className="panel p-8 text-sm text-danger">{error ?? "Case not found."}</div>;
  }

  const assessment = record.latest_assessment;

  return (
    <div className="space-y-6">
      <DisclaimerBanner />
      <section className="panel p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="section-label">Assessment Output</p>
            <h1 className="mt-2 text-3xl font-semibold text-ink">{record.patient_alias}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-ink/70">
              {assessment?.overall_summary ?? "Assessment has not been completed yet."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm text-ink/60">
              <span>Case ID: {record.id}</span>
              <span>Updated: {formatDate(record.updated_at)}</span>
              <span>Model versions: {Object.values(record.model_versions).join(" / ") || "Pending"}</span>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3">
            <RiskBadge level={assessment?.urgency_level ?? record.triage_priority ?? "low"} />
            <a className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white" href={getReportDownloadUrl(record.id)}>
              <Download className="h-4 w-4" />
              Download report
            </a>
            <button className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-3 text-sm font-semibold text-ink/75" onClick={() => void load()} type="button">
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-7">
          <p className="section-label">Differential Diagnosis</p>
          <div className="mt-5 space-y-4">
            {assessment?.differentials.map((item) => (
              <div key={item.label} className="rounded-3xl border border-ink/10 bg-white/70 p-4">
                <ConfidenceBar label={item.label} value={item.score} />
                <p className="mt-3 text-sm leading-6 text-ink/70">{item.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-7">
          <p className="section-label">Why This Result</p>
          <div className="mt-5 space-y-4 text-sm leading-6 text-ink/70">
            <div className="rounded-3xl border border-ink/10 bg-white/70 p-4">
              <p className="font-semibold text-ink">Confidence band</p>
              <p className="mt-2">{assessment?.confidence_band ?? "Not available"}</p>
            </div>
            <div className="rounded-3xl border border-ink/10 bg-white/70 p-4">
              <p className="font-semibold text-ink">Uncertainty flags</p>
              <ul className="mt-2 space-y-2">
                {(assessment?.uncertainty_flags ?? ["No uncertainty notes captured."]).map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-ink/10 bg-white/70 p-4">
              <p className="font-semibold text-ink">Recommended next actions</p>
              <ul className="mt-2 space-y-2">
                {(assessment?.recommendations ?? []).map((item) => (
                  <li key={item.text}>
                    <span className="font-medium text-ink">{item.priority}: </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <FindingsCard eyebrow="Imaging" title="Chest X-ray findings">
          {record.image_findings.length > 0 ? (
            record.image_findings.map((item) => (
              <div key={item.id} className="rounded-2xl border border-ink/10 bg-white/70 p-4">
                <p className="font-semibold text-ink">{item.name}</p>
                <p className="mt-2">{item.rationale}</p>
              </div>
            ))
          ) : (
            <p>No X-ray findings recorded.</p>
          )}
        </FindingsCard>

        <FindingsCard eyebrow="Audio" title="Respiratory sound findings">
          {record.audio_findings.length > 0 ? (
            record.audio_findings.map((item) => (
              <div key={item.id} className="rounded-2xl border border-ink/10 bg-white/70 p-4">
                <p className="font-semibold text-ink">{item.name}</p>
                <p className="mt-2">{item.rationale}</p>
              </div>
            ))
          ) : (
            <p>No audio findings recorded.</p>
          )}
        </FindingsCard>

        <FindingsCard eyebrow="Clinical Text" title="Extracted text entities">
          {record.text_findings.length > 0 ? (
            record.text_findings.map((item) => (
              <div key={item.id} className="rounded-2xl border border-ink/10 bg-white/70 p-4">
                <p className="font-semibold text-ink">{item.entity}</p>
                <p className="mt-2">{item.rationale}</p>
              </div>
            ))
          ) : (
            <p>No text findings recorded.</p>
          )}
        </FindingsCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="panel p-7">
          <p className="section-label">Limitations</p>
          <ul className="mt-5 space-y-3 text-sm leading-6 text-ink/70">
            {(assessment?.limitations ?? ["Assessment limitations unavailable."]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="panel p-7">
          <p className="section-label">Audit Trail</p>
          <div className="mt-5 space-y-3">
            {record.audit_logs.map((item) => (
              <div key={`${item.action}-${item.created_at}`} className="rounded-2xl border border-ink/10 bg-white/70 p-4 text-sm">
                <p className="font-semibold text-ink">{item.action}</p>
                <p className="mt-1 text-ink/60">{item.status}</p>
                <p className="mt-2 text-ink/55">{formatDate(item.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Link className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink/75" href="/cases">
          Back to case history
        </Link>
      </div>
    </div>
  );
}
