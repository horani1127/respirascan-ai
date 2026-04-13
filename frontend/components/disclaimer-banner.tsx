import { AlertTriangle } from "lucide-react";

import { cn } from "@/lib/utils";

interface DisclaimerBannerProps {
  compact?: boolean;
  className?: string;
}

export function DisclaimerBanner({ compact = false, className }: DisclaimerBannerProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-warning/30 bg-amber-50/90 text-warning shadow-sm",
        compact ? "px-4 py-3" : "px-5 py-4",
        className,
      )}
      data-testid="disclaimer-banner"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="space-y-1">
          <p className="font-semibold">Clinical decision-support only</p>
          <p className={cn("text-sm leading-6", compact && "text-xs leading-5")}>
            RespiraScan AI screens multimodal inputs for possible respiratory risk. It does not confirm a diagnosis,
            never replaces a licensed clinician, and urgent symptoms require immediate medical review.
          </p>
        </div>
      </div>
    </div>
  );
}
