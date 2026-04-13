import Link from "next/link";
import { Activity, History, Settings2, Stethoscope } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6">
      <Link href="/" className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white">
          <Stethoscope className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accentDark/70">RespiraScan AI</p>
          <p className="text-lg font-semibold text-ink">Respiratory triage support</p>
        </div>
      </Link>
      <nav className="hidden gap-2 rounded-full border border-ink/10 bg-white/80 p-2 text-sm md:flex">
        <Link className="rounded-full px-4 py-2 text-ink/80 transition hover:bg-mist" href="/assessments/new">
          <span className="flex items-center gap-2"><Activity className="h-4 w-4" />New Assessment</span>
        </Link>
        <Link className="rounded-full px-4 py-2 text-ink/80 transition hover:bg-mist" href="/cases">
          <span className="flex items-center gap-2"><History className="h-4 w-4" />Case History</span>
        </Link>
        <Link className="rounded-full px-4 py-2 text-ink/80 transition hover:bg-mist" href="/admin">
          <span className="flex items-center gap-2"><Settings2 className="h-4 w-4" />Admin</span>
        </Link>
      </nav>
    </header>
  );
}
