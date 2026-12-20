import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, CircleAlert, Gauge, ShieldCheck } from "lucide-react";

import { riskBadgeClass } from "@/components/aquapulse/risk-styles";
import { BASELINE_PRESSURE_DROP, type Snapshot } from "@/lib/simulation";

interface AnalysisPanelProps {
  snapshot: Snapshot;
}

export function AnalysisPanel({ snapshot }: AnalysisPanelProps) {
  const suspected =
    snapshot.suspectedSection === null ? undefined : snapshot.sections[snapshot.suspectedSection];
  const circumference = 2 * Math.PI * 46;
  const dashOffset = circumference * (1 - snapshot.confidence / 100);

  return (
    <aside
      className="flex h-full flex-col rounded-2xl border bg-card"
      aria-labelledby="analysis-title"
    >
      <div className="flex items-center justify-between border-b px-5 py-4">
        <div>
          <h2 id="analysis-title" className="text-sm font-bold">
            Analysis & reasoning
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Evidence before alarms</p>
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${riskBadgeClass(snapshot.priority)}`}
        >
          {snapshot.priority} priority
        </span>
      </div>

      <div className="flex-1 px-5 py-5">
        <div className="flex items-center gap-4">
          <div className="relative size-[106px] shrink-0">
            <svg viewBox="0 0 108 108" className="size-full -rotate-90" aria-hidden="true">
              <circle
                cx="54"
                cy="54"
                r="46"
                fill="none"
                stroke="var(--color-secondary)"
                strokeWidth="7"
              />
              <circle
                cx="54"
                cy="54"
                r="46"
                fill="none"
                stroke={
                  snapshot.assessment === "normal"
                    ? "var(--color-aqua)"
                    : snapshot.assessment === "sensor"
                      ? "var(--color-risk-moderate)"
                      : "var(--color-risk-high)"
                }
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-bold">{snapshot.confidence}%</span>
              <span className="text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
                rule strength
              </span>
            </div>
          </div>
          <div className="min-w-0">
            <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
              {snapshot.assessment === "normal" ? (
                <ShieldCheck className="size-4" />
              ) : snapshot.assessment === "sensor" ? (
                <Gauge className="size-4" />
              ) : (
                <CircleAlert className="size-4" />
              )}
            </div>
            <h3 className="text-[15px] font-bold leading-snug">{snapshot.summary}</h3>
          </div>
        </div>

        <div className="my-5 grid grid-cols-2 divide-x rounded-xl border bg-secondary/40 py-3">
          <div className="px-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Largest ΔQ</p>
            <p className="mt-1 font-mono text-lg font-semibold">
              {snapshot.largestImbalance.toFixed(1)}{" "}
              <span className="text-[10px] font-normal">L/min</span>
            </p>
          </div>
          <div className="px-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Suspected area
            </p>
            <p className="mt-1 font-mono text-lg font-semibold">
              {suspected?.name.replace("Section ", "S") ?? "None"}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Why the system selected this
          </p>
          <ol className="space-y-3">
            {snapshot.reasons.map((reason, index) => (
              <li
                key={reason}
                className="grid grid-cols-[20px_1fr] gap-2.5 text-xs leading-relaxed text-muted-foreground"
              >
                <span className="mt-0.5 flex size-5 items-center justify-center rounded-full bg-secondary font-mono text-[9px] font-bold text-primary">
                  {snapshot.assessment === "normal" ? <Check className="size-3" /> : index + 1}
                </span>
                <span>{reason}</span>
              </li>
            ))}
          </ol>
        </div>

        {suspected && (
          <section
            className="mt-5 rounded-xl border bg-secondary/40 p-4"
            aria-label="Live calculation"
          >
            <h4 className="text-xs font-bold text-primary">Follow the calculation</h4>
            <p className="mt-3 font-mono text-xs leading-6">
              ΔQ = {suspected.inflow.toFixed(1)} − {suspected.outflow.toFixed(1)} ={" "}
              {suspected.residual.toFixed(1)} L/min
            </p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
              Compare with the ±{suspected.uncertainty.toFixed(1)} L/min demo uncertainty band.
            </p>
            <p className="mt-3 font-mono text-xs leading-6">
              ΔP = {suspected.pressureIn.toFixed(2)} − {suspected.pressureOut.toFixed(2)} ={" "}
              {suspected.pressureDrop.toFixed(2)} bar
            </p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
              Baseline: {BASELINE_PRESSURE_DROP.toFixed(2)} bar. Extra drop:{" "}
              {(suspected.pressureDrop - BASELINE_PRESSURE_DROP).toFixed(2)} bar.
              {snapshot.assessment === "leak"
                ? " Both measurements support inspection of this section."
                : " Flow alone is not enough: verify and calibrate the sensor first."}
            </p>
          </section>
        )}

        <Link
          to="/method"
          className="mt-5 flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-bold text-primary transition-colors hover:bg-secondary"
        >
          Open the engineering calculation
          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      <p className="border-t bg-secondary/40 px-5 py-3 text-[10px] leading-relaxed text-muted-foreground">
        Rule strength is a heuristic indicator, not a measured probability or accuracy rating.
        Inspection priority does not confirm a leak or predict pipe failure.
      </p>
    </aside>
  );
}
