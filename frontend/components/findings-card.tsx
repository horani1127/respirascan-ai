import { ReactNode } from "react";

interface FindingsCardProps {
  title: string;
  eyebrow: string;
  children: ReactNode;
}

export function FindingsCard({ title, eyebrow, children }: FindingsCardProps) {
  return (
    <section className="panel p-6">
      <p className="section-label">{eyebrow}</p>
      <h3 className="mt-2 text-xl font-semibold text-ink">{title}</h3>
      <div className="mt-5 space-y-4 text-sm leading-6 text-ink/75">{children}</div>
    </section>
  );
}
