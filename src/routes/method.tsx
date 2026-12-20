import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Braces,
  Check,
  CircleAlert,
  Cpu,
  Gauge,
  RadioTower,
  Scale,
  Waves,
} from "lucide-react";

export const Route = createFileRoute("/method")({
  head: () => ({
    meta: [
      { title: "Engineering Method — AquaPulse" },
      {
        name: "description",
        content:
          "See the mass-balance equation, pressure evidence, source-independent sensor architecture, ESP32 packet contract, and limitations behind AquaPulse.",
      },
      { property: "og:title", content: "The Physics Behind AquaPulse" },
      {
        property: "og:description",
        content:
          "An explainable method for turning pipeline measurements into inspection priorities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MethodPage,
});

const methodSteps = [
  {
    number: "01",
    icon: Waves,
    title: "Measure the balance",
    text: "Compare water entering and leaving each section. In a steady, incompressible pipe with no storage change, a persistent positive difference may indicate loss.",
  },
  {
    number: "02",
    icon: Gauge,
    title: "Look for physical support",
    text: "Check whether an extra pressure drop and downstream changes support the flow evidence. One strange reading is not enough for a confident conclusion.",
  },
  {
    number: "03",
    icon: Scale,
    title: "Compare all five sections",
    text: "Rank localized evidence rather than reacting to network-wide changes. A demand peak affects every section; a leak usually creates a local imbalance.",
  },
];

const sensorPacketExample = `{
  "deviceId": "esp32-lab-01",
  "recordedAt": "2026-12-19T07:00:00.000Z",
  "nodes": [
    { "flow": 48.0, "pressure": 5.20 },
    { "flow": 48.0, "pressure": 4.96 },
    { "flow": 48.0, "pressure": 4.72 },
    { "flow": 38.0, "pressure": 4.18 },
    { "flow": 38.0, "pressure": 3.94 },
    { "flow": 38.0, "pressure": 3.70 }
  ]
}`;

function MethodPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" /> Back to live monitor
      </Link>

      <header className="mb-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
        <div>
          <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.18em] text-primary">
            ENGINEERING METHOD / VERSION 1.0
          </p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-primary sm:text-5xl">
            The physics behind the pulse.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            A flow difference can mean lost water, a faulty sensor, or changing operating
            conditions. AquaPulse compares flow and pressure at neighboring nodes to separate these
            explanations and identify the section that deserves inspection first.
          </p>
        </div>
        <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
          <p className="mb-4 font-mono text-[10px] font-semibold tracking-[0.14em] text-aqua">
            CORE MASS-BALANCE MODEL
          </p>
          <p className="font-mono text-xl font-semibold tracking-tight sm:text-2xl">
            Q<sub>in</sub> − Q<sub>out</sub> = dV/dt + Q<sub>loss</sub>
          </p>
          <p className="mt-4 text-xs leading-relaxed text-primary-foreground/70">
            Q is flow in L/min; dV/dt is the rate of stored-volume change in L/min. For this demo,
            steady state means dV/dt ≈ 0. A remaining positive difference is investigated—not
            automatically called a leak.
          </p>
        </div>
      </header>

      <section className="mb-10 grid gap-4 md:grid-cols-3" aria-label="Three analysis steps">
        {methodSteps.map((step) => (
          <article key={step.number} className="rounded-2xl border bg-card p-6">
            <div className="mb-8 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-aqua">{step.number}</span>
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <step.icon className="size-5" />
              </span>
            </div>
            <h2 className="text-lg font-bold tracking-tight">{step.title}</h2>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">{step.text}</p>
          </article>
        ))}
      </section>

      <section
        id="sensor-integration"
        className="mb-10 scroll-mt-28 overflow-hidden rounded-2xl border bg-card"
        aria-labelledby="sensor-integration-title"
      >
        <div className="border-b px-6 py-5">
          <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-aqua">
            HARDWARE-READY ARCHITECTURE
          </p>
          <h2 id="sensor-integration-title" className="mt-1 text-xl font-bold">
            One analysis engine, interchangeable sensor sources
          </h2>
          <p className="mt-2 max-w-3xl text-xs leading-6 text-muted-foreground">
            The simulator and the real HTTP adapter both produce the same MeasurementFrame. The
            analysis receives measurements—not a scenario name—so its rules do not need to change
            when an ESP32 gateway replaces the demo.
          </p>
        </div>
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="border-b p-6 lg:border-b-0 lg:border-r">
            <ol className="space-y-5">
              <li className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Cpu className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">1. Sense and normalize</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Six ordered nodes each report flow in L/min and pressure in bar. Node 01 is the
                    inlet; node 06 is the outlet. Each pair of adjacent nodes defines one section.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <RadioTower className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">2. Serve and validate</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Real Sensor Mode polls a GET endpoint every 2.5 seconds. Invalid JSON, missing
                    nodes, non-finite values, and impossible units are rejected before analysis.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Braces className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">3. Analyze and explain</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    The shared engine calculates section balance, pressure support, anomaly scores,
                    and inspection reasons for either source.
                  </p>
                </div>
              </li>
            </ol>
            <p className="mt-6 rounded-xl bg-secondary/55 p-4 text-[11px] leading-5 text-muted-foreground">
              The hosted app needs an HTTPS endpoint that permits browser CORS requests. A local
              HTTP-only ESP32 should send its readings to a secure gateway first. Device
              authentication, durable storage, and an AquaPulse POST ingest service are not
              configured yet; keep device credentials in that gateway, not in browser code.
            </p>
          </div>
          <div className="min-w-0 bg-primary p-6 text-primary-foreground">
            <p className="mb-3 font-mono text-[10px] font-semibold tracking-[0.14em] text-aqua">
              GET /readings · RESPONSE EXAMPLE
            </p>
            <pre className="overflow-x-auto rounded-xl border border-primary-foreground/15 bg-background/5 p-4 font-mono text-[11px] leading-6 text-primary-foreground/85">
              <code>{sensorPacketExample}</code>
            </pre>
            <p className="mt-3 text-[10px] leading-5 text-primary-foreground/60">
              recordedAt must be an ISO 8601 timestamp. The ESP32 may POST to your own gateway;
              AquaPulse currently reads that gateway with GET.
            </p>
          </div>
        </div>
      </section>

      <div className="mb-10 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border bg-card" aria-labelledby="worked-example-title">
          <div className="border-b px-6 py-5">
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-aqua">
              WORKED EXAMPLE
            </p>
            <h2 id="worked-example-title" className="mt-1 text-xl font-bold">
              Why Section 03 rises to the top
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-secondary p-4">
                <p className="text-[10px] text-muted-foreground">Flow entering</p>
                <p className="mt-2 font-mono text-xl font-bold">48.0</p>
                <p className="mt-1 text-[10px] text-muted-foreground">L/min</p>
              </div>
              <div className="rounded-xl bg-secondary p-4">
                <p className="text-[10px] text-muted-foreground">Flow leaving</p>
                <p className="mt-2 font-mono text-xl font-bold">37.8</p>
                <p className="mt-1 text-[10px] text-muted-foreground">L/min</p>
              </div>
              <div className="rounded-xl bg-secondary p-4">
                <p className="text-[10px] text-muted-foreground">Pressure drop</p>
                <p className="mt-2 font-mono text-xl font-bold">0.52</p>
                <p className="mt-1 text-[10px] text-muted-foreground">bar</p>
              </div>
            </div>
            <ol className="mt-6 space-y-5">
              <li className="grid grid-cols-[28px_1fr] gap-3">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary font-mono text-[10px] font-bold text-primary-foreground">
                  1
                </span>
                <div>
                  <h3 className="text-sm font-bold">Calculate the raw imbalance</h3>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    48.0 − 37.8 = +10.2 L/min
                  </p>
                </div>
              </li>
              <li className="grid grid-cols-[28px_1fr] gap-3">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary font-mono text-[10px] font-bold text-primary-foreground">
                  2
                </span>
                <div>
                  <h3 className="text-sm font-bold">Allow for measurement uncertainty</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    The demo's assumed comparison band is ±1.2 L/min. Because 10.2 is much larger,
                    the difference deserves investigation. This is a model assumption, not a
                    measured accuracy specification for future hardware.
                  </p>
                </div>
              </li>
              <li className="grid grid-cols-[28px_1fr] gap-3">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary font-mono text-[10px] font-bold text-primary-foreground">
                  3
                </span>
                <div>
                  <h3 className="text-sm font-bold">Check the pressure evidence</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    0.52 − 0.24 = 0.28 bar extra drop, above the engine's 0.08 bar support
                    threshold. Flow and pressure agree, supporting inspection—not proof of a leak.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        <section className="rounded-2xl border bg-card" aria-labelledby="priority-title">
          <div className="border-b px-6 py-5">
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-aqua">
              ANOMALY SCORE → ACTION
            </p>
            <h2 id="priority-title" className="mt-1 text-xl font-bold">
              Four inspection priorities
            </h2>
          </div>
          <div className="divide-y px-6">
            <div className="flex items-center gap-4 py-5">
              <span className="w-20 rounded-full border border-risk-low/20 bg-risk-low/10 px-2.5 py-1 text-center text-[11px] font-bold text-risk-low">
                Low
              </span>
              <div>
                <p className="font-mono text-xs font-bold">0–24</p>
                <p className="mt-1 text-xs text-muted-foreground">Readings appear consistent.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 py-5">
              <span className="w-20 rounded-full border border-risk-moderate/20 bg-risk-moderate/10 px-2.5 py-1 text-center text-[11px] font-bold text-risk-moderate">
                Moderate
              </span>
              <div>
                <p className="font-mono text-xs font-bold">25–49</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Watch the trend; verify measurements.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 py-5">
              <span className="w-20 rounded-full border border-risk-high/20 bg-risk-high/10 px-2.5 py-1 text-center text-[11px] font-bold text-risk-high">
                High
              </span>
              <div>
                <p className="font-mono text-xs font-bold">50–74</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Significant evidence needs investigation.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 py-5">
              <span className="w-20 rounded-full border border-risk-critical/20 bg-risk-critical/10 px-2.5 py-1 text-center text-[11px] font-bold text-risk-critical">
                Critical
              </span>
              <div>
                <p className="font-mono text-xs font-bold">75–100</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Severe abnormalities need urgent inspection.
                </p>
              </div>
            </div>
          </div>
          <p className="border-t bg-secondary/40 px-6 py-4 text-[11px] leading-5 text-muted-foreground">
            The score combines localized imbalance and extra pressure drop. Sensor-only patterns are
            capped at Moderate until calibrated.
          </p>
        </section>
      </div>

      <section
        className="mb-10 overflow-hidden rounded-2xl border bg-card"
        aria-labelledby="decision-rules-title"
      >
        <div className="border-b px-6 py-5">
          <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-risk-low">
            REPRODUCE THE DECISION
          </p>
          <h2 id="decision-rules-title" className="mt-1 text-xl font-bold">
            Exactly how a reading becomes an action
          </h2>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">
            These are fixed prototype rules, not trained predictions. Calculations use
            full-precision measurements; displayed values are rounded, so hand calculations may
            differ slightly.
          </p>
        </div>
        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-bold">1. Classify the evidence</h3>
            <ul className="mt-3 space-y-3 text-xs leading-6 text-muted-foreground">
              <li>
                <strong className="text-foreground">Possible leak:</strong> ΔQ exceeds 1.2 L/min and
                the pressure drop is at least 0.08 bar above the 0.24 bar baseline.
              </li>
              <li>
                <strong className="text-foreground">Check the sensor:</strong> ΔQ exceeds 1.2 L/min,
                but the pressure evidence does not reach that threshold.
              </li>
              <li>
                <strong className="text-foreground">Normal:</strong> Neither condition applies.
                Higher flow across every node can indicate demand rather than a localized loss.
              </li>
            </ul>
          </div>
          <div className="rounded-xl bg-secondary/45 p-5">
            <h3 className="text-sm font-bold">2. Score and compare</h3>
            <p className="mt-3 font-mono text-xs leading-6">
              Leak score = 12 + 3.2 × ΔQ + 80 × extra ΔP
            </p>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              The score is limited to 0–100. For the worked example: 12 + 3.2 × 10.2 + 80 × 0.28 =
              67.04, which gives High inspection priority.
            </p>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              Sensor-only score = 20 + 2.5 × ΔQ, capped at 49. Normal scores are capped at 20. The
              highest-scoring section is selected; a localized action requires a score of at least
              25.
            </p>
          </div>
        </div>
        <p className="border-t px-6 py-4 text-[11px] leading-6 text-muted-foreground">
          The separate rule-strength percentage summarizes agreement with the chosen explanation. It
          is not a probability, measured accuracy, or the anomaly score. This engine evaluates each
          packet independently; charts show history but do not yet confirm persistence over time.
        </p>
      </section>

      <section
        className="mb-10 rounded-2xl border bg-card p-6"
        aria-labelledby="validation-plan-title"
      >
        <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-risk-low">
          PROPOSED PHYSICAL EXPERIMENT
        </p>
        <h2 id="validation-plan-title" className="mt-2 text-xl font-bold">
          Turn the demonstration into measurable evidence
        </h2>
        <p className="mt-3 max-w-3xl text-xs leading-6 text-muted-foreground">
          Hold the pipe layout and sensor placement constant. Vary the leak location, collected loss
          rate, and demand separately; repeat each condition. Compare the reported section with the
          known fault, and use a reference measurement rather than the app's own estimate as truth.
        </p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            [
              "Localization",
              "Correct section decisions ÷ leak trials. Report missed leaks separately.",
            ],
            [
              "False alarms",
              "Leak alerts during no-leak trials ÷ no-leak trials, including drift and demand cases.",
            ],
            [
              "Detection time",
              "Elapsed time from introducing a known leak to the first correct localized alert.",
            ],
          ].map(([title, text]) => (
            <article key={title} className="rounded-xl bg-secondary/45 p-4">
              <h3 className="text-xs font-bold">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-6 text-muted-foreground">
          No values are reported yet: this is a test plan, not completed laboratory research.
        </p>
      </section>

      <section
        className="mb-10 grid gap-5 md:grid-cols-2"
        aria-label="Prototype limitations and future work"
      >
        <article className="rounded-2xl border bg-card p-6">
          <CircleAlert className="mb-5 size-5 text-risk-moderate" />
          <h2 className="text-lg font-bold">What the prototype does not claim</h2>
          <ul className="mt-4 space-y-3 text-xs leading-6 text-muted-foreground">
            <li className="flex gap-2">
              <Check className="mt-1 size-3.5 shrink-0 text-primary" />A high score does not confirm
              a leak or predict failure.
            </li>
            <li className="flex gap-2">
              <Check className="mt-1 size-3.5 shrink-0 text-primary" />
              The model assumes steady, incompressible flow and fixed sensor uncertainty.
            </li>
            <li className="flex gap-2">
              <Check className="mt-1 size-3.5 shrink-0 text-primary" />
              Real networks also need valve states, storage changes, temperature, maintenance
              records, and field verification.
            </li>
          </ul>
        </article>
        <article className="rounded-2xl border bg-card p-6">
          <Gauge className="mb-5 size-5 text-risk-low" />
          <h2 className="text-lg font-bold">What must be validated on the test rig</h2>
          <p className="mt-4 text-xs leading-6 text-muted-foreground">
            Measure collected water over a timed interval to calibrate flow sensors. Check pressure
            readings against a reference gauge, then establish the normal pressure drop for each
            section at several flow rates before using the demo thresholds on hardware.
          </p>
          <p className="mt-3 text-xs leading-6 text-muted-foreground">
            Introduce known leaks and sensor offsets separately. Record the true section, measured
            loss, system decision, and time to detection. Report missed leaks and false alarms as
            well as successful detections; no physical validation results are claimed here.
          </p>
        </article>
      </section>

      <section className="flex flex-col gap-5 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-aqua">
            READY TO TEST THE ASSUMPTIONS?
          </p>
          <h2 className="mt-2 text-xl font-bold">Put the method into motion.</h2>
        </div>
        <Link
          to="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-aqua px-5 text-sm font-bold text-primary transition-colors hover:bg-aqua/90"
        >
          Open the simulator <ArrowRight className="size-4" />
        </Link>
      </section>
    </div>
  );
}
