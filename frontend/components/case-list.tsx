"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { fetchCases } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { RiskBadge } from "@/components/risk-badge";
import type { AssessmentCase } from "@/types";

export function CaseList() {
  const [cases, setCases] = useState<AssessmentCase[]>([]);
  const [search, setSearch] = useState("");
  const [urgency, setUrgency] = useState("all");

  useEffect(() => {
    fetchCases().then((payload) => setCases(payload.items)).catch(() => setCases([]));
  }, []);

  const filtered = useMemo(
    () =>
      cases.filter((item) => {
        const matchesSearch = item.patient_alias.toLowerCase().includes(search.toLowerCase()) || item.id.includes(search);
        const matchesUrgency = urgency === "all" || item.triage_priority === urgency;
        return matchesSearch && matchesUrgency;
      }),
    [cases, search, urgency],
  );

  return (
    <div className="space-y-6">
      <div className="panel flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="section-label">Case History</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Review prior assessments and compare triage trends</h2>
        </div>
        <div className="flex flex-col gap-3 md:flex-row">
          <input className="rounded-full border border-ink/10 bg-white px-4 py-3 text-sm" onChange={(event) => setSearch(event.target.value)} placeholder="Search alias or case ID" value={search} />
          <select className="rounded-full border border-ink/10 bg-white px-4 py-3 text-sm" onChange={(event) => setUrgency(event.target.value)} value={urgency}>
            <option value="all">All urgencies</option>
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
            <option value="emergency review advised">Emergency review advised</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map((item) => (
          <Link key={item.id} className="panel flex flex-col gap-4 p-6 transition hover:-translate-y-0.5" href={`/assessments/${item.id}`}>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-accentDark">{item.patient_alias}</p>
                <p className="mt-1 text-sm text-ink/60">{item.id}</p>
              </div>
              <RiskBadge level={item.triage_priority ?? item.latest_assessment?.urgency_level ?? "low"} />
            </div>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="panel-muted p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-ink/45">Status</p>
                <p className="mt-2 text-sm font-semibold text-ink">{item.status}</p>
              </div>
              <div className="panel-muted p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-ink/45">Updated</p>
                <p className="mt-2 text-sm font-semibold text-ink">{formatDate(item.updated_at)}</p>
              </div>
              <div className="panel-muted p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-ink/45">Modalities</p>
                <p className="mt-2 text-sm font-semibold text-ink">{new Set(item.uploaded_files.map((file) => file.modality)).size}</p>
              </div>
              <div className="panel-muted p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-ink/45">Top signal</p>
                <p className="mt-2 text-sm font-semibold text-ink">{item.latest_assessment?.differentials?.[0]?.label ?? "Pending"}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
