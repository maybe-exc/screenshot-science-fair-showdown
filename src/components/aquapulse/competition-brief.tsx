import { Link } from "@tanstack/react-router";
import { ArrowUpRight, FlaskConical, Scale, Target } from "lucide-react";

export function CompetitionBrief() {
  return (
    <section
      className="mt-8 overflow-hidden rounded-2xl border bg-card"
      aria-labelledby="research-title"
    >
      <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
        <div className="border-b bg-secondary/45 p-6 sm:p-7 lg:border-b-0 lg:border-r">
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-risk-low">
            THE ENGINEERING CASE
          </p>
          <h2
            id="research-title"
            className="mt-3 text-2xl font-extrabold tracking-tight text-primary"
          >
            An alarm is not an explanation.
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            A single low reading cannot tell us whether water escaped or a sensor drifted. This
            prototype investigates where a change occurs and whether a second measurement supports
            it.
          </p>
          <div className="mt-6 rounded-xl border bg-card p-4">
            <h3 className="flex items-center gap-2 text-xs font-bold">
              <Target className="size-4 text-primary" /> Research question
            </h3>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              Can combined flow and pressure evidence localize a controlled leak while
              distinguishing sensor drift and a network-wide demand increase?
            </p>
          </div>
          <Link
            to="/method"
            className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
          >
            Review the method and assumptions <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <div className="p-6 sm:p-7">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <FlaskConical className="size-4 text-primary" /> A three-minute demonstration
          </h3>
          <ol className="mt-5 space-y-4">
            {[
              [
                "01",
                "Establish the control",
                "Select Normal operation. Show that small flow differences stay within the uncertainty band; the system should not request a localized inspection.",
              ],
              [
                "02",
                "Introduce a known change",
                "Select Sudden rupture, choose an affected section, and compare its ΔQ and ΔP. Move the leak to another section: the suspected location should follow the evidence.",
              ],
              [
                "03",
                "Challenge the conclusion",
                "Select Sensor drift, then High demand. Explain why a flow-only mismatch needs calibration and why a shared demand change is not a localized leak.",
              ],
            ].map(([number, title, text]) => (
              <li key={number} className="grid grid-cols-[32px_minmax(0,1fr)] gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-secondary font-mono text-[10px] font-bold text-primary">
                  {number}
                </span>
                <div>
                  <h4 className="text-xs font-bold">{title}</h4>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 border-t pt-5">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Scale className="size-4 text-primary" /> What this demonstration proves—and does not
            </h3>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              It demonstrates how the rules respond to controlled, simulated measurements. It does
              not establish real-world detection accuracy, water savings, or hardware reliability.
              The next evidence must come from calibrated sensors and repeated physical trials.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
