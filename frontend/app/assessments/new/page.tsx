"use client";

import { useState } from "react";

import { AssessmentWizard } from "@/components/assessment-wizard";
import { ConsentModal } from "@/components/consent-modal";

export default function NewAssessmentPage() {
  const [consentOpen, setConsentOpen] = useState(true);

  return (
    <>
      <ConsentModal open={consentOpen} onAccept={() => setConsentOpen(false)} />
      <div className="space-y-8">
        <section className="panel p-8">
          <p className="section-label">New Assessment</p>
          <h1 className="mt-2 text-3xl font-semibold text-ink">Build a multimodal respiratory screening case</h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-ink/70">
            Upload chest X-rays, respiratory audio, and text notes. The system ranks possible respiratory conditions,
            communicates uncertainty, and recommends next actions for clinician review.
          </p>
        </section>
        <AssessmentWizard />
      </div>
    </>
  );
}
