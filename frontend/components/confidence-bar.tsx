import { formatScore } from "@/lib/format";

interface ConfidenceBarProps {
  label: string;
  value: number;
}

export function ConfidenceBar({ label, value }: ConfidenceBarProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className="text-ink/55">{formatScore(value)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-mist">
        <div className="h-full rounded-full bg-gradient-to-r from-accentDark to-accent" style={{ width: `${Math.max(6, value * 100)}%` }} />
      </div>
    </div>
  );
}
