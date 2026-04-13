"use client";

import { useState } from "react";

import { fetchAdminSettings, updateAdminSettings } from "@/lib/api";
import type { AdminSettings } from "@/types";

export function AdminSettingsForm() {
  const [token, setToken] = useState("respira-admin-token");
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleLoad() {
    try {
      const payload = await fetchAdminSettings(token);
      setSettings(payload);
      setError(null);
      setMessage("Settings loaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load settings.");
    }
  }

  async function handleSave() {
    if (!settings) {
      return;
    }
    try {
      const payload = await updateAdminSettings(token, settings);
      setSettings(payload);
      setError(null);
      setMessage("Settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save settings.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="panel p-7">
        <p className="section-label">Admin Access</p>
        <h2 className="mt-2 text-2xl font-semibold text-ink">Model settings and clinic branding</h2>
        <div className="mt-5 flex flex-col gap-3 md:flex-row">
          <input className="flex-1 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm" onChange={(event) => setToken(event.target.value)} placeholder="Admin token" value={token} />
          <button className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white" onClick={() => void handleLoad()} type="button">
            Load settings
          </button>
        </div>
        {message && <p className="mt-4 text-sm text-accentDark">{message}</p>}
        {error && <p className="mt-4 text-sm text-danger">{error}</p>}
      </div>

      {settings && (
        <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="panel p-7">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-ink/75">Clinic branding</span>
              <input className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3" value={settings.clinic_branding} onChange={(event) => setSettings({ ...settings, clinic_branding: event.target.value })} />
            </label>
            <label className="mt-5 block space-y-2">
              <span className="text-sm font-medium text-ink/75">Disclaimer text</span>
              <textarea className="min-h-40 w-full rounded-3xl border border-ink/10 bg-white px-4 py-4 text-sm leading-6" value={settings.disclaimer_text} onChange={(event) => setSettings({ ...settings, disclaimer_text: event.target.value })} />
            </label>
            <label className="mt-5 block space-y-2">
              <span className="text-sm font-medium text-ink/75">Disease labels</span>
              <textarea className="min-h-32 w-full rounded-3xl border border-ink/10 bg-white px-4 py-4 text-sm leading-6" value={settings.disease_labels.join(", ")} onChange={(event) => setSettings({ ...settings, disease_labels: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} />
            </label>
          </div>
          <div className="panel p-7">
            <p className="section-label">Enabled Modalities</p>
            <div className="mt-4 grid gap-3">
              {["image", "audio", "text"].map((modality) => {
                const enabled = settings.enabled_modalities.includes(modality);
                return (
                  <label key={modality} className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm">
                    <span>{modality}</span>
                    <input
                      checked={enabled}
                      onChange={(event) =>
                        setSettings({
                          ...settings,
                          enabled_modalities: event.target.checked
                            ? [...settings.enabled_modalities, modality]
                            : settings.enabled_modalities.filter((item) => item !== modality),
                        })
                      }
                      type="checkbox"
                    />
                  </label>
                );
              })}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {Object.entries(settings.triage_thresholds).map(([key, value]) => (
                <label key={key} className="space-y-2">
                  <span className="text-sm font-medium capitalize text-ink/75">{key}</span>
                  <input
                    className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3"
                    inputMode="decimal"
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        triage_thresholds: { ...settings.triage_thresholds, [key]: Number(event.target.value) },
                      })
                    }
                    value={value}
                  />
                </label>
              ))}
            </div>
            <button className="mt-6 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white" onClick={() => void handleSave()} type="button">
              Save settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
