import type { AdminSettings, AssessmentCase, CaseListResponse, ReportPayload, UploadedFileRecord } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `API request failed for ${path}`);
  }
  return response.json() as Promise<T>;
}

export async function createCase(payload: {
  patient_alias: string;
  anonymized: boolean;
  age?: number | null;
  sex?: string | null;
  smoking_history?: string | null;
  disclaimers_shown: string[];
}) {
  return request<AssessmentCase>("/cases", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function uploadCaseFile(caseId: string, modality: "image" | "audio", file: File) {
  const form = new FormData();
  form.append("file", file);
  const path = modality === "image" ? `/cases/${caseId}/upload-image` : `/cases/${caseId}/upload-audio`;
  return request<UploadedFileRecord>(path, {
    method: "POST",
    body: form,
  });
}

export async function uploadReport(caseId: string, payload: ReportPayload) {
  return request<AssessmentCase>(`/cases/${caseId}/upload-report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function analyzeCase(caseId: string) {
  return request<AssessmentCase>(`/cases/${caseId}/analyze`, {
    method: "POST",
  });
}

export async function fetchCase(caseId: string) {
  return request<AssessmentCase>(`/cases/${caseId}`);
}

export async function fetchCases() {
  return request<CaseListResponse>("/cases");
}

export async function fetchAdminSettings(token: string) {
  return request<AdminSettings>("/admin/settings", {
    headers: { "X-Admin-Token": token },
  });
}

export async function updateAdminSettings(token: string, payload: Partial<AdminSettings>) {
  return request<AdminSettings>("/admin/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": token,
    },
    body: JSON.stringify(payload),
  });
}

export function getReportDownloadUrl(caseId: string) {
  return `${API_BASE_URL}/cases/${caseId}/report/download`;
}
