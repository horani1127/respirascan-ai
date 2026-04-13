import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

interface StepperProps {
  currentStep: number;
  steps: string[];
}

export function Stepper({ currentStep, steps }: StepperProps) {
  return (
    <div className="grid gap-3 md:grid-cols-5">
      {steps.map((step, index) => {
        const state = index < currentStep ? "complete" : index === currentStep ? "current" : "upcoming";
        return (
          <div key={step} className={cn("rounded-3xl border px-4 py-4", state === "current" && "border-accent bg-white", state === "complete" && "border-accent/25 bg-accent/10", state === "upcoming" && "border-ink/10 bg-white/50")}>
            <div className="flex items-center gap-3">
              <div className={cn("flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold", state === "current" && "bg-ink text-white", state === "complete" && "bg-accent text-white", state === "upcoming" && "bg-mist text-accentDark")}>
                {state === "complete" ? <Check className="h-4 w-4" /> : index + 1}
              </div>
              <p className="text-sm font-medium text-ink">{step}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
