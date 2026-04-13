from __future__ import annotations

from collections import defaultdict
from typing import Any

from app.core.constants import DEFAULT_LABELS


class FusionEngine:
    version = "fusion-v1"

    def combine(
        self,
        image_findings: list[dict[str, Any]],
        audio_findings: list[dict[str, Any]],
        text_findings: list[dict[str, Any]],
        enabled_labels: list[str] | None = None,
    ) -> dict[str, Any]:
        labels = enabled_labels or DEFAULT_LABELS
        scores: dict[str, float] = {label: 0.05 for label in labels}
        reasons: dict[str, list[str]] = defaultdict(list)
        modality_contributions: dict[str, list[dict[str, Any]]] = {"image": [], "audio": [], "text": []}
        evidence_traces: list[dict[str, Any]] = []
        feature_importance: list[dict[str, Any]] = []
        modalities_with_data = 0

        for modality, findings in (("image", image_findings), ("audio", audio_findings), ("text", text_findings)):
            if findings:
                modalities_with_data += 1
            for item in findings:
                label = item.get("finding_name") or item.get("entity")
                if label in scores:
                    increment = round(float(item.get("confidence", 0.1)) * 0.4, 3)
                    scores[label] = min(0.95, scores[label] + increment)
                    reasons[label].append(item.get("rationale", "Evidence detected."))
                    modality_contributions[modality].append(
                        {"label": label, "confidence": item.get("confidence", 0.0), "reason": item.get("rationale")}
                    )
                    evidence_traces.append(
                        {
                            "modality": modality,
                            "label": label,
                            "evidence": item.get("evidence") or item.get("evidence_trace"),
                        }
                    )
                    feature_importance.append(
                        {"modality": modality, "feature": label, "weight": increment, "source": item.get("rationale")}
                    )

        text_entities = {item["entity"]: item for item in text_findings}
        if "fever" in text_entities and "cough" in text_entities:
            scores["pneumonia"] = min(0.92, scores.get("pneumonia", 0.05) + 0.24)
            reasons["pneumonia"].append("Fever plus cough raises infectious lower respiratory concern.")
        if "tb_exposure" in text_entities or "travel_exposure" in text_entities:
            scores["tuberculosis"] = min(0.88, scores.get("tuberculosis", 0.05) + 0.2)
            reasons["tuberculosis"].append("Exposure history increases TB screening concern.")
        if "wheeze" in text_entities:
            scores["asthma exacerbation"] = min(0.87, scores.get("asthma exacerbation", 0.05) + 0.22)
            scores["COPD exacerbation"] = min(0.82, scores.get("COPD exacerbation", 0.05) + 0.16)
            reasons["asthma exacerbation"].append("Wheeze is supportive but non-specific.")
            reasons["COPD exacerbation"].append("Wheeze can overlap with COPD flare patterns.")
        if "oxygen_saturation" in text_entities:
            spo2 = float(text_entities["oxygen_saturation"]["value"])
            if spo2 < 92:
                scores["pulmonary edema"] = min(0.82, scores.get("pulmonary edema", 0.05) + 0.14)
                reasons["pulmonary edema"].append("Low oxygen saturation elevates acuity.")
        if not any(item.get("finding_name") != "insufficient evidence" for item in image_findings + audio_findings):
            scores["insufficient evidence"] = min(0.96, scores["insufficient evidence"] + 0.35)
            reasons["insufficient evidence"].append("No high-signal modality evidence was available.")

        if modalities_with_data == 0:
            scores["insufficient evidence"] = 0.98
            reasons["insufficient evidence"].append("No modalities were provided.")
        if modalities_with_data >= 2 and scores["insufficient evidence"] < 0.5:
            scores["normal / no strong abnormality detected"] = min(
                0.8,
                scores["normal / no strong abnormality detected"] + 0.15,
            )
            reasons["normal / no strong abnormality detected"].append(
                "At least two modalities were available without a dominant abnormal pattern."
            )

        ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
        top_label, top_score = ranked[0]
        second_score = ranked[1][1] if len(ranked) > 1 else 0.0
        confidence_gap = top_score - second_score
        confidence_band = "broad uncertainty"
        if modalities_with_data >= 2 and top_score >= 0.65 and confidence_gap > 0.12:
            confidence_band = "moderate confidence"
        elif top_score >= 0.8 and confidence_gap > 0.2:
            confidence_band = "higher confidence but still clinician review required"

        red_flags = []
        if "severe_shortness_of_breath" in text_entities:
            red_flags.append("severe shortness of breath")
        if "chest_pain" in text_entities:
            red_flags.append("chest pain")
        if "confusion" in text_entities:
            red_flags.append("confusion")
        if "oxygen_saturation" in text_entities and float(text_entities["oxygen_saturation"]["value"]) < 90:
            red_flags.append("low oxygen saturation")

        urgency = "low"
        if red_flags:
            urgency = "emergency review advised"
        elif top_score >= 0.65:
            urgency = "high"
        elif top_score >= 0.45:
            urgency = "moderate"

        limitations = [
            "Outputs are screening-oriented and not diagnostic.",
            "Mock model adapters rely on traceable rules and filename or text cues rather than validated clinical models.",
            "Missing or low-quality modalities reduce confidence and can hide important pathology.",
        ]
        uncertainty_flags = []
        if top_score < 0.5:
            uncertainty_flags.append("Weak evidence profile across available modalities.")
        if confidence_gap < 0.1:
            uncertainty_flags.append("Top differential is not well separated from competing explanations.")
        if red_flags:
            uncertainty_flags.append("Immediate clinician review recommended due to red flags.")

        differentials = [
            {
                "label": label,
                "score": round(score, 3),
                "rank": index + 1,
                "rationale": "; ".join(reasons[label]) if reasons[label] else "No strong supporting evidence.",
                "supporting_signals": reasons[label][:3],
            }
            for index, (label, score) in enumerate(ranked[:5])
        ]

        recommendations = [
            {
                "category": "clinical-review",
                "priority": "urgent" if red_flags else "routine",
                "text": (
                    "Escalate for urgent in-person medical evaluation now."
                    if red_flags
                    else "Review results with a licensed clinician and correlate with exam, vitals, and history."
                ),
            },
            {
                "category": "data-quality",
                "priority": "high" if modalities_with_data < 2 else "medium",
                "text": "Obtain additional modalities or repeat poor-quality uploads if evidence is incomplete.",
            },
        ]

        summary = (
            f"Top screening concern: {top_label} with score {top_score:.2f}. "
            f"Urgency level: {urgency}. Clinician review remains required."
        )
        return {
            "status": "completed",
            "urgency_level": urgency,
            "confidence_band": confidence_band,
            "overall_summary": summary,
            "limitations": limitations,
            "uncertainty_flags": uncertainty_flags,
            "modality_contributions": modality_contributions,
            "calibrated_scores": {label: round(score, 3) for label, score in ranked},
            "feature_importance": sorted(feature_importance, key=lambda item: item["weight"], reverse=True)[:8],
            "evidence_traces": evidence_traces,
            "differentials": differentials,
            "recommendations": recommendations,
        }
