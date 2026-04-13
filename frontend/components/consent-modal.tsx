"use client";

interface ConsentModalProps {
  open: boolean;
  onAccept: () => void;
}

export function ConsentModal({ open, onAccept }: ConsentModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
      <div className="w-full max-w-xl rounded-4xl bg-white p-8 shadow-halo">
        <p className="section-label">Before You Continue</p>
        <h2 className="mt-3 text-2xl font-semibold text-ink">Use this as triage support, not a diagnosis.</h2>
        <div className="mt-4 space-y-3 text-sm leading-6 text-ink/75">
          <p>The assessment may surface possible respiratory conditions and urgency levels, but it cannot confirm disease.</p>
          <p>Licensed clinicians must interpret results with imaging review, vitals, examination, and history.</p>
          <p>Seek urgent review now for severe shortness of breath, cyanosis, low oxygen, chest pain, confusion, or rapid deterioration.</p>
        </div>
        <button
          className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-accentDark"
          onClick={onAccept}
          type="button"
        >
          I understand and want to continue
        </button>
      </div>
    </div>
  );
}
