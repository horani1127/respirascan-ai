export interface UploadedFileRecord {
  id: string;
  modality: "image" | "audio" | "report";
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  duration_seconds?: number | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface FindingRecord {
  id: string;
  name: string;
  confidence: number;
  severity?: string | null;
  rationale: string;
  metadata: Record<string, unknown>;
}

export interface TextFindingRecord {
  id: string;
  entity: string;
  category: string;
  confidence: number;
  value: string;
  rationale: string;
  evidence_trace: Record<string, unknown>;
}

export interface DifferentialDiagnosis {
  label: string;
  score: number;
  rank: number;
  rationale: string;
  supporting_signals: string[];
}

export interface Recommendation {
  category: string;
  priority: string;
  text: string;
}

export interface AssessmentResult {
  id: string;
  status: string;
  urgency_level: string;
  confidence_band: string;
  overall_summary: string;
  limitations: string[];
  uncertainty_flags: string[];
  modality_contributions: Record<string, Array<{ label: string; confidence: number; reason: string }>>;
  calibrated_scores: Record<string, number>;
  feature_importance: Array<{ modality: string; feature: string; weight: number; source: string }>;
  evidence_traces: Array<{ modality: string; label: string; evidence: Record<string, unknown> }>;
  differentials: DifferentialDiagnosis[];
  recommendations: Recommendation[];
}

export interface AuditLogRecord {
  actor: string;
  action: string;
  status: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export interface AssessmentCase {
  id: string;
  patient_alias: string;
  anonymized: boolean;
  status: string;
  triage_priority?: string | null;
  age?: number | null;
  sex?: string | null;
  smoking_history?: string | null;
  report_text?: string | null;
  structured_inputs: Record<string, unknown>;
  disclaimers_shown: string[];
  enabled_modalities: string[];
  model_versions: Record<string, string>;
  uploaded_files: UploadedFileRecord[];
  image_findings: FindingRecord[];
  audio_findings: FindingRecord[];
  text_findings: TextFindingRecord[];
  latest_assessment?: AssessmentResult | null;
  audit_logs: AuditLogRecord[];
  created_at: string;
  updated_at: string;
}

export interface CaseListResponse {
  items: AssessmentCase[];
  total: number;
}

export interface AdminSettings {
  enabled_modalities: string[];
  disease_labels: string[];
  disclaimer_text: string;
  clinic_branding: string;
  triage_thresholds: Record<string, number>;
}

export interface ReportPayload {
  free_text: string;
  age?: number | null;
  sex?: string | null;
  smoking_history?: string | null;
  fever?: boolean | null;
  cough_duration_days?: number | null;
  wheeze?: boolean | null;
  sputum?: boolean | null;
  oxygen_saturation?: number | null;
  chest_pain?: boolean | null;
  confusion?: boolean | null;
  severe_shortness_of_breath?: boolean | null;
  travel_exposure?: boolean | null;
  tb_exposure?: boolean | null;
  prior_diagnoses: string[];
}
