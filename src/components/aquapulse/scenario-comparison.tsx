import { Link } from "@tanstack/react-router";
import { CheckCircle2, FlaskConical, RotateCcw } from "lucide-react";
import { useState } from "react";
import { runScenarioComparison, SCENARIOS, type Assessment, type ComparisonCase } from "@/lib/simulation";

const assessmentLabels: Record<Assessment, string> = {
  normal: "No localized anomaly",
  leak: "Suspected water loss",
  sensor: "Verify outlet sensor",
};

function locationLabel(section: number | null) {
  return section === null ? "Whole network" : `Section ${String(section + 1).padStart(2, "0")}`;
}

export function ScenarioComparison() {
  const [results, setResults] = useState<ComparisonCase[] | null>(null);
  const matched = results?.filter((result) => result.matches).length ?? 0;

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border bg-card" aria-labelledby="comparison-lab-title">
      <div className="grid gap-5 border-b bg-secondary/35 p-6 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-risk-low">CONTROLLED COMPARISON / DEMO DATA ONLY</p>
          <h2 id="comparison-lab-title" className="mt-2 text-xl font-extrabold tracking-tight text-primary">Can the rules tell the difference?</h2>
          <p className="mt-3 max-w-2xl text-xs leading-6 text-muted-foreground">
            Test the same analysis engine against 17 known simulated cases: two network controls,
            plus a developing leak, a rupture, and sensor drift in each of the five sections.
            Compare the expected action and location with the actual decision—not just the alarm color.
          </p>
        </div>
        <button type="button" onClick={() => setResults(runScenarioComparison())} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90">
          {results ? <RotateCcw className="size-4" /> : <FlaskConical className="size-4" />}
          {results ? "Run comparison again" : "Run 17 demo cases"}
        </button>
      </div>

      <div className="p-6 sm:p-7">
        <div className="grid gap-3 text-xs sm:grid-cols-3">
          {[
            ["Keep the conditions fixed", "All cases use T+80 min and a 12 L/min leak magnitude; drift uses a 7.8 L/min sensor offset."],
            ["Change one known condition", "Move each localized condition through all five sections. Normal and demand cases must not name a leak location."],
            ["Check both decisions", "A match requires the correct action type and the correct section. A sensor check is not counted as a leak decision."],
          ].map(([title, text]) => <div key={title} className="rounded-xl border p-4"><h3 className="font-bold">{title}</h3><p className="mt-2 leading-6 text-muted-foreground">{text}</p></div>)}
        </div>

        {results ? (
          <div className="mt-6">
            <p role="status" className="flex items-center gap-2 text-sm font-bold text-primary"><CheckCircle2 className="size-4" />{matched} of {results.length} simulated cases match the expected action and location.</p>
            <div className="mt-4 space-y-2">
              {SCENARIOS.map((scenario) => {
                const cases = results.filter((result) => result.scenario === scenario.id);
                return (
                  <details key={scenario.id} className="rounded-xl border">
                    <summary className="cursor-pointer px-4 py-4 text-xs font-bold text-primary">{scenario.label} — {cases.filter((result) => result.matches).length}/{cases.length} matched</summary>
                    <div className="space-y-3 border-t p-4">
                      {cases.map((result) => (
                        <div key={result.affectedSection ?? "network"} className="grid gap-2 rounded-lg bg-secondary/40 p-3 text-xs sm:grid-cols-[0.7fr_1fr_1fr]">
                          <p className="font-bold">{locationLabel(result.affectedSection)}<span className="mt-1 block text-[10px] text-muted-foreground">{result.matches ? "Matched" : "Needs investigation"}</span></p>
                          <p><span className="block text-[10px] font-bold text-muted-foreground">EXPECTED</span>{assessmentLabels[result.expectedAssessment]}</p>
                          <p><span className="block text-[10px] font-bold text-muted-foreground">DETECTED</span>{assessmentLabels[result.snapshot.assessment]} · {locationLabel(result.snapshot.suspectedSection)}<span className="mt-1 block text-[10px] text-muted-foreground">Inspection priority: {result.snapshot.priority}</span></p>
                        </div>
                      ))}
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        ) : <p className="mt-5 rounded-xl border border-dashed p-4 text-xs text-muted-foreground">No comparison has been run yet. Run the cases to reveal the decisions.</p>}

        <p className="mt-5 border-t pt-4 text-[11px] leading-6 text-muted-foreground">
          These repeatable cases check internal behavior only. They share the demo generator and do not establish real-world accuracy, detection time, or false-alarm rates. Results are temporary and reset when this page reloads. <Link to="/method" hash="validation-plan-title" className="font-bold text-primary hover:underline">See the physical validation plan.</Link>
        </p>
      </div>
    </section>
  );
}