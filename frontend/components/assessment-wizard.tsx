"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, LoaderCircle, Sparkles } from "lucide-react";

import { analyzeCase, createCase, uploadCaseFile, uploadReport } from "@/lib/api";
import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { Dropzone } from "@/components/dropzone";
import { Stepper } from "@/components/stepper";
import { useCasePolling } from "@/hooks/use-case-polling";

const STEPS = ["Patient & X-ray", "Audio", "Clinical Text", "Review", "Assessment"];

export function AssessmentWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [patientAlias, setPatientAlias] = useState("");
  const [anonymized, setAnonymized] = useState(true);
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("unknown");
  const [smokingHistory, setSmokingHistory] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [audioFiles, setAudioFiles] = useState<File[]>([]);
  const [freeText, setFreeText] = useState("");
  const [priorDiagnoses, setPriorDiagnoses] = useState("");
  const [structuredFlags, setStructuredFlags] = useState<Record<string, boolean>>({
    fever: false,
    wheeze: false,
    sputum: false,
    chest_pain: false,
    confusion: false,
    severe_shortness_of_breath: false,
    travel_exposure: false,
    tb_exposure: false,
  });
  const [oxygenSaturation, setOxygenSaturation] = useState("");
  const [coughDurationDays, setCoughDurationDays] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [caseId, setCaseId] = useState<string | undefined>();
  const { data: polledCase } = useCasePolling(caseId);

  const imagePreviews = useMemo(
    () =>
      imageFiles.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [imageFiles],
  );

  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [imagePreviews]);

  useEffect(() => {
    if (polledCase?.status === "completed") {
      router.push(`/assessments/${polledCase.id}`);
    }
  }, [polledCase, router]);

  const missingSignals = [
    imageFiles.length === 0 ? "No chest X-ray uploaded" : "",
    audioFiles.length === 0 ? "No respiratory audio uploaded" : "",
    freeText.trim().length < 30 ? "Clinical text is short or incomplete" : "",
  ].filter(Boolean);

  async function handleRunAssessment() {
    setSubmitting(true);
    setError(null);
    try {
      const createdCase = await createCase({
        patient_alias: patientAlias || `Case-${Date.now()}`,
        anonymized,
        age: age ? Number(age) : null,
        sex,
        smoking_history: smokingHistory || null,
        disclaimers_shown: [
          "RespiraScan AI is a screening and clinical decision-support assistant only. It does not confirm a diagnosis.",
        ],
      });

      for (const file of imageFiles) {
        await uploadCaseFile(createdCase.id, "image", file);
      }
      for (const file of audioFiles) {
        await uploadCaseFile(createdCase.id, "audio", file);
      }

      await uploadReport(createdCase.id, {
        free_text: freeText,
        age: age ? Number(age) : null,
        sex,
        smoking_history: smokingHistory || null,
        fever: structuredFlags.fever,
        cough_duration_days: coughDurationDays ? Number(coughDurationDays) : null,
        wheeze: structuredFlags.wheeze,
        sputum: structuredFlags.sputum,
        oxygen_saturation: oxygenSaturation ? Number(oxygenSaturation) : null,
        chest_pain: structuredFlags.chest_pain,
        confusion: structuredFlags.confusion,
        severe_shortness_of_breath: structuredFlags.severe_shortness_of_breath,
        travel_exposure: structuredFlags.travel_exposure,
        tb_exposure: structuredFlags.tb_exposure,
        prior_diagnoses: priorDiagnoses.split(",").map((item) => item.trim()).filter(Boolean),
      });

      await analyzeCase(createdCase.id);
      setCaseId(createdCase.id);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assessment failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <Stepper currentStep={step} steps={STEPS} />
      <DisclaimerBanner />

      {step === 0 && (
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="panel p-7">
            <p className="section-label">Step 1</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">Patient context and chest X-ray input</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-ink/75">Patient alias</span>
                <input className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" value={patientAlias} onChange={(event) => setPatientAlias(event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-ink/75">Age</span>
                <input className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" inputMode="numeric" value={age} onChange={(event) => setAge(event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-ink/75">Sex</span>
                <select className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" value={sex} onChange={(event) => setSex(event.target.value)}>
                  <option value="unknown">Unknown</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-ink/75">Smoking history</span>
                <input className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" value={smokingHistory} onChange={(event) => setSmokingHistory(event.target.value)} placeholder="Never, former, pack-years" />
              </label>
            </div>
            <label className="mt-5 flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm">
              <input checked={anonymized} onChange={(event) => setAnonymized(event.target.checked)} type="checkbox" />
              Store case in anonymized mode
            </label>
          </div>
          <div className="panel p-7">
            <Dropzone
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              files={imageFiles}
              helperText="Upload one or more chest X-ray files. JPG, JPEG, or PNG only, up to 10 MB each."
              label="Drop chest X-rays here"
              onFilesChange={setImageFiles}
            />
            {imagePreviews.length > 0 && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {imagePreviews.map((preview) => (
                  <img key={preview.name} alt={preview.name} className="h-36 w-full rounded-3xl border border-ink/10 object-cover" src={preview.url} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="panel p-7">
          <p className="section-label">Step 2</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Respiratory audio</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-ink/70">
            Add cough, wheeze, or breathing recordings. The MVP stores metadata and sends files to the mock audio
            pipeline, which can later be swapped for a real feature extractor and classifier.
          </p>
          <div className="mt-6">
            <Dropzone
              accept=".wav,.mp3,.m4a,.ogg,audio/*"
              files={audioFiles}
              helperText="Upload common respiratory audio formats. Duration preview is a later-phase enhancement."
              label="Drop respiratory audio here"
              onFilesChange={setAudioFiles}
            />
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="panel p-7">
            <p className="section-label">Step 3</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">Clinical note, symptoms, and red flags</h2>
            <textarea
              className="mt-5 min-h-56 w-full rounded-3xl border border-ink/10 bg-white px-4 py-4 text-sm leading-6"
              onChange={(event) => setFreeText(event.target.value)}
              placeholder="Paste visit notes, symptom summary, or report text. Include timing, severity, prior diagnoses, exposures, and recent change."
              value={freeText}
            />
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <label className="space-y-2">
                <span className="text-sm font-medium text-ink/75">Oxygen saturation</span>
                <input className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" inputMode="decimal" value={oxygenSaturation} onChange={(event) => setOxygenSaturation(event.target.value)} placeholder="94" />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-ink/75">Cough duration (days)</span>
                <input className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" inputMode="numeric" value={coughDurationDays} onChange={(event) => setCoughDurationDays(event.target.value)} placeholder="5" />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-ink/75">Prior diagnoses</span>
                <input className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" value={priorDiagnoses} onChange={(event) => setPriorDiagnoses(event.target.value)} placeholder="Asthma, COPD" />
              </label>
            </div>
          </div>
          <div className="panel p-7">
            <p className="section-label">Structured Intake</p>
            <div className="mt-4 grid gap-3">
              {[
                ["fever", "Fever"],
                ["wheeze", "Wheeze"],
                ["sputum", "Sputum"],
                ["chest_pain", "Chest pain"],
                ["confusion", "Confusion"],
                ["severe_shortness_of_breath", "Severe shortness of breath"],
                ["travel_exposure", "Travel exposure"],
                ["tb_exposure", "TB exposure"],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm">
                  <span>{label}</span>
                  <input
                    checked={structuredFlags[key]}
                    onChange={(event) => setStructuredFlags((current) => ({ ...current, [key]: event.target.checked }))}
                    type="checkbox"
                  />
                </label>
              ))}
            </div>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="panel p-7">
            <p className="section-label">Step 4</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">Review the evidence package</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="panel-muted p-5">
                <p className="text-sm font-semibold text-ink">X-ray files</p>
                <p className="mt-2 text-3xl font-semibold">{imageFiles.length}</p>
              </div>
              <div className="panel-muted p-5">
                <p className="text-sm font-semibold text-ink">Audio files</p>
                <p className="mt-2 text-3xl font-semibold">{audioFiles.length}</p>
              </div>
              <div className="panel-muted p-5">
                <p className="text-sm font-semibold text-ink">Clinical note length</p>
                <p className="mt-2 text-3xl font-semibold">{freeText.trim().length}</p>
              </div>
              <div className="panel-muted p-5">
                <p className="text-sm font-semibold text-ink">Red flags selected</p>
                <p className="mt-2 text-3xl font-semibold">
                  {Object.entries(structuredFlags).filter(([key, value]) => value && ["chest_pain", "confusion", "severe_shortness_of_breath"].includes(key)).length}
                </p>
              </div>
            </div>
            {missingSignals.length > 0 && (
              <div className="mt-5 rounded-3xl border border-warning/30 bg-amber-50 p-5 text-sm text-warning">
                <p className="font-semibold">Data quality warning</p>
                <ul className="mt-3 space-y-2">
                  {missingSignals.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="panel p-7">
            <p className="section-label">Safety</p>
            <h3 className="mt-2 text-xl font-semibold text-ink">RespiraScan AI will never mark this as confirmed.</h3>
            <p className="mt-4 text-sm leading-6 text-ink/70">
              The assessment will produce ranked possibilities, urgency, uncertainty flags, and recommended next steps.
              It will also recommend urgent medical review for severe shortness of breath, chest pain, confusion, cyanosis,
              low oxygen, or rapid deterioration.
            </p>
            <button
              className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-accentDark disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submitting}
              onClick={handleRunAssessment}
              type="button"
            >
              {submitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Run assessment
            </button>
            {error && <p className="mt-4 text-sm text-danger">{error}</p>}
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="panel p-8 text-center">
          <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-accentDark" />
          <p className="section-label mt-6">Step 5</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Assessment running</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-ink/70">
            The backend is normalizing image, audio, and text evidence, then combining them in the fusion engine.
            Results will redirect to the assessment output page when ready.
          </p>
          <div className="mt-6 inline-flex rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accentDark">
            Case {caseId}
          </div>
        </section>
      )}

      <div className="flex justify-between">
        <button
          className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink/75 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
          disabled={step === 0 || step === 4}
          onClick={() => setStep((current) => current - 1)}
          type="button"
        >
          Back
        </button>
        <button
          className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink shadow-sm transition hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
          disabled={step >= 3 || submitting}
          onClick={() => setStep((current) => current + 1)}
          type="button"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
