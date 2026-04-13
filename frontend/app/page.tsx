import Link from "next/link";
import { ArrowRight, ShieldAlert, Stethoscope, Waves } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";

export default function HomePage() {
  return (
    <div className="space-y-8 pb-8">
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="panel overflow-hidden p-8 lg:p-10">
          <p className="section-label">Respiratory Screening Workspace</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-ink lg:text-6xl">
            Multimodal triage support for chest X-rays, respiratory audio, and clinical notes.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-ink/72">
            RespiraScan AI helps teams review uploaded evidence, rank possible respiratory conditions, surface red flags,
            and produce an auditable screening summary. It is built for clinician review, not final diagnosis.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link className="inline-flex items-center justify-center rounded-full bg-ink px-6 py-4 text-sm font-semibold text-white transition hover:bg-accentDark" href="/assessments/new">
              Start new assessment
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link className="inline-flex items-center justify-center rounded-full border border-ink/10 bg-white px-6 py-4 text-sm font-semibold text-ink/75" href="/cases">
              Review case history
            </Link>
          </div>
        </div>

        <div className="grid gap-6">
          <div className="panel bg-gradient-to-br from-ink to-accentDark p-7 text-white">
            <p className="section-label !text-white/65">Safety First</p>
            <p className="mt-3 text-xl font-semibold">Urgent review is elevated for severe shortness of breath, chest pain, confusion, cyanosis, low oxygen, or rapid deterioration.</p>
          </div>
          <div className="panel p-7">
            <p className="section-label">What You Get</p>
            <div className="mt-5 space-y-4">
              {[
                "Ranked possible respiratory conditions with calibrated screening scores.",
                "Signal-level explanations across image, audio, and text inputs.",
                "Audit trail, disclaimers, limitations, and next-step recommendations.",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-ink/10 bg-white/70 p-4 text-sm leading-6 text-ink/75">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DisclaimerBanner />

      <section className="grid gap-6 lg:grid-cols-3">
        {[
          {
            icon: <Stethoscope className="h-5 w-5" />,
            title: "Clinical notes and structured intake",
            text: "Extract symptoms, exposures, severity, and red flags from reports or free-text visit notes.",
          },
          {
            icon: <Waves className="h-5 w-5" />,
            title: "Respiratory sound screening",
            text: "Support cough, wheeze, or breathing uploads through a swappable audio classifier interface.",
          },
          {
            icon: <ShieldAlert className="h-5 w-5" />,
            title: "Auditability and limitations",
            text: "Every assessment stores visible disclaimers, model versions, and an inference audit trail.",
          },
        ].map((item) => (
          <div key={item.title} className="panel p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accentDark">{item.icon}</div>
            <h2 className="mt-5 text-xl font-semibold text-ink">{item.title}</h2>
            <p className="mt-3 text-sm leading-6 text-ink/70">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
