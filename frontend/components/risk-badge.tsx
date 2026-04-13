import { cn } from "@/lib/utils";

interface RiskBadgeProps {
  level?: string | null;
}

const styles: Record<string, string> = {
  low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  moderate: "bg-amber-50 text-amber-700 border-amber-200",
  high: "bg-orange-50 text-orange-700 border-orange-200",
  "emergency review advised": "bg-rose-50 text-rose-700 border-rose-200",
};

export function RiskBadge({ level = "low" }: RiskBadgeProps) {
  const key = level ?? "low";
  return (
    <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]", styles[key] ?? styles.low)}>
      {key}
    </span>
  );
}
