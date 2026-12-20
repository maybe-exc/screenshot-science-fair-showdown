import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  CircleGauge,
  Droplets,
  FlaskConical,
  Gauge,
  Info,
  Pause,
  Play,
  Radio,
  RadioTower,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AnalysisPanel } from "@/components/aquapulse/analysis-panel";
import { CompetitionBrief } from "@/components/aquapulse/competition-brief";
import { ScenarioComparison } from "@/components/aquapulse/scenario-comparison";
import { HistoryChart } from "@/components/aquapulse/history-chart";
import { PipelineMonitor } from "@/components/aquapulse/pipeline-monitor";
import { riskBadgeClass, riskDotClass } from "@/components/aquapulse/risk-styles";
import {
  SensorSourcePanel,
  type RealConnectionStatus,
} from "@/components/aquapulse/sensor-source-panel";
import { Slider } from "@/components/ui/slider";
import { DemoSensorDataSource, HttpSensorDataSource } from "@/lib/sensor-source";
import {
  appendMeasurementFrame,
  createInitialHistory,
  DEFAULT_CONFIG,
  FLOW_UNCERTAINTY,
  SCENARIOS,
  type ScenarioId,
  type SimulationConfig,
} from "@/lib/simulation";
import type { SensorMode } from "@/lib/telemetry";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AquaPulse — Pipeline Investigation Lab" },
      {
        name: "description",
        content:
          "Explore simulated pipeline scenarios or connect an ESP32 sensor gateway, with one explainable engine turning flow and pressure readings into inspection priorities.",
      },
      { property: "og:title", content: "AquaPulse — Interactive Pipeline Monitor" },
      {
        property: "og:description",
        content: "A hands-on engineering demo ready for simulated or real pipeline measurements.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const scenarioIcons: Record<ScenarioId, LucideIcon> = {
  normal: Activity,
  developing: TrendingUp,
  rupture: Droplets,
  sensor: Gauge,
  demand: Waves,
};

interface RealConnection {
  endpoint: string;
  attempt: number;
}

function Index() {
  const [mode, setMode] = useState<SensorMode>("demo");
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [demoHistory, setDemoHistory] = useState(() => createInitialHistory(DEFAULT_CONFIG));
  const [demoRunning, setDemoRunning] = useState(false);
  const demoTick = useRef(30);
  const [realHistory, setRealHistory] = useState<ReturnType<typeof createInitialHistory>>([]);
  const [realEndpoint, setRealEndpoint] = useState("");
  const [realConnection, setRealConnection] = useState<RealConnection | null>(null);
  const [realStatus, setRealStatus] = useState<RealConnectionStatus>("idle");
  const [realError, setRealError] = useState("");
  const [selectedSection, setSelectedSection] = useState(DEFAULT_CONFIG.affectedSection);

  useEffect(() => {
    if (!demoRunning || mode !== "demo") return;
    const controller = new AbortController();
    const source = new DemoSensorDataSource(config, demoTick.current);
    const timer = window.setInterval(() => {
      void source
        .read(controller.signal)
        .then((frame) => {
          if (controller.signal.aborted) return;
          demoTick.current += 1;
          setDemoHistory((current) => appendMeasurementFrame(current, frame));
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) console.error("Demo sensor read failed", error);
        });
    }, 1200);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [config, demoRunning, mode]);

  useEffect(() => {
    if (mode !== "real" || !realConnection) return;
    let active = true;
    let timer: number | undefined;
    const controller = new AbortController();
    const source = new HttpSensorDataSource(realConnection.endpoint);

    async function poll() {
      try {
        const frame = await source.read(controller.signal);
        if (!active) return;
        setRealHistory((current) => {
          if (current.at(-1)?.recordedAt === frame.recordedAt) return current;
          return appendMeasurementFrame(current, frame);
        });
        setRealError("");
        setRealStatus("live");
      } catch (error: unknown) {
        if (!active || controller.signal.aborted) return;
        const detail =
          error instanceof Error ? error.message : "The sensor feed could not be read.";
        setRealError(`${detail} Check HTTPS, CORS, and the packet format. Retrying automatically.`);
        setRealStatus("error");
      } finally {
        if (active) timer = window.setTimeout(() => void poll(), 2500);
      }
    }

    void poll();
    return () => {
      active = false;
      controller.abort();
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [mode, realConnection]);

  const history = mode === "demo" ? demoHistory : realHistory;
  const latest = history.at(-1);
  const usesLocation = config.scenario !== "normal" && config.scenario !== "demand";
  const activeScenario =
    SCENARIOS.find((scenario) => scenario.id === config.scenario) ?? SCENARIOS[0];

  function updateConfig(patch: Partial<SimulationConfig>) {
    const next = { ...config, ...patch };
    setConfig(next);
    setDemoHistory(createInitialHistory(next));
    demoTick.current = 30;
    if (patch.affectedSection !== undefined || patch.scenario !== undefined) {
      setSelectedSection(next.affectedSection);
    }
  }

  function resetSimulation() {
    setConfig(DEFAULT_CONFIG);
    setDemoHistory(createInitialHistory(DEFAULT_CONFIG));
    demoTick.current = 30;
    setSelectedSection(DEFAULT_CONFIG.affectedSection);
    setDemoRunning(false);
  }

  function changeMode(nextMode: SensorMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setDemoRunning(false);
    setRealError("");
    setSelectedSection(nextMode === "demo" ? config.affectedSection : 0);
    if (nextMode === "real") {
      setRealHistory([]);
      setRealStatus(realConnection ? "connecting" : "idle");
    }
  }

  function connectRealSensors() {
    const endpoint = realEndpoint.trim();
    if (!endpoint) {
      setRealStatus("error");
      setRealError("Enter the HTTPS address of your sensor gateway before connecting.");
      return;
    }

    let url: URL;
    try {
      url = new URL(endpoint, window.location.origin);
    } catch {
      setRealStatus("error");
      setRealError("Enter a valid sensor API URL.");
      return;
    }

    const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if ((url.protocol !== "https:" && !isLocal) || !["http:", "https:"].includes(url.protocol)) {
      setRealStatus("error");
      setRealError(
        "Use an HTTPS sensor gateway. A local ESP32 needs a secure relay before a hosted app can read it.",
      );
      return;
    }

    setRealHistory([]);
    setSelectedSection(0);
    setRealError("");
    setRealStatus("connecting");
    setRealConnection({ endpoint: url.toString(), attempt: Date.now() });
  }

  function disconnectRealSensors() {
    setRealConnection(null);
    setRealHistory([]);
    setRealStatus("idle");
    setRealError("");
  }

  const assessmentDetail = !latest
    ? "Waiting for measurements"
    : latest.assessment === "leak"
      ? "Inspect the suspected section"
      : latest.assessment === "sensor"
        ? "Verify the sensor first"
        : "No localized action required";

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section
        className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        aria-labelledby="page-title"
      >
        <div className="max-w-3xl">
          <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-primary">
            <span className="rounded-md border border-primary/15 bg-secondary px-2 py-1">
              PIPELINE INVESTIGATION LAB
            </span>
            <span className="text-muted-foreground">MEASURE · COMPARE · INVESTIGATE</span>
          </div>
          <h1
            id="page-title"
            className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-primary sm:text-5xl"
          >
            Find the change.
            <br />
            Understand the cause.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Where is water being lost—and could the sensor be wrong? Compare flow and pressure
            across five pipe sections, trace the evidence, and decide what to inspect first.
          </p>
        </div>
        {mode === "demo" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold text-foreground transition-colors hover:bg-secondary"
            >
              <RotateCcw className="size-4" /> Reset
            </button>
            <button
              type="button"
              onClick={() => setDemoRunning((value) => !value)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              {demoRunning ? (
                <Pause className="size-4" />
              ) : (
                <Play className="size-4 fill-current" />
              )}
              {demoRunning ? "Pause simulation" : "Run simulation"}
            </button>
          </div>
        ) : (
          <span className="inline-flex w-fit items-center gap-2 rounded-xl border bg-card px-4 py-3 font-mono text-[10px] font-bold tracking-[0.12em] text-primary">
            <RadioTower className="size-4" /> REAL SENSOR MODE · API REQUIRED
          </span>
        )}
      </section>

      <div
        className="mb-6 grid gap-0 overflow-hidden rounded-2xl border bg-card sm:grid-cols-3"
        aria-label="Investigation principles"
      >
        {[
          [
            "01 / LOCATE",
            "Find the section, not just the alarm",
            "Compare adjacent nodes to narrow the investigation to one of five sections.",
          ],
          [
            "02 / CHALLENGE",
            "Test a second explanation",
            "Sensor drift and higher demand help challenge a suspected leak.",
          ],
          [
            "03 / TRANSFER",
            "Keep the same method on hardware",
            "Demo and ESP32 measurements feed the same calculation rules.",
          ],
        ].map(([number, title, text]) => (
          <div
            key={number}
            className="border-b p-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"
          >
            <p className="font-mono text-[10px] font-bold tracking-wider text-risk-low">{number}</p>
            <h2 className="mt-2 text-sm font-bold">{title}</h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <SensorSourcePanel
        mode={mode}
        endpoint={realEndpoint}
        status={realStatus}
        error={realError}
        connected={realConnection !== null}
        deviceId={latest?.source === "real" ? latest.deviceId : undefined}
        onModeChange={changeMode}
        onEndpointChange={setRealEndpoint}
        onConnect={connectRealSensors}
        onDisconnect={disconnectRealSensors}
      />

      {mode === "demo" && (
        <section className="mb-5 rounded-2xl border bg-card" aria-labelledby="experiment-title">
          <div className="flex flex-col gap-2 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="size-4 text-primary" />
              <h2 id="experiment-title" className="text-sm font-bold">
                Experiment setup
              </h2>
            </div>
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span
                className={`size-1.5 rounded-full ${demoRunning ? "bg-aqua" : "bg-muted-foreground"}`}
              />
              {demoRunning ? "Live · 1 min / 1.2 sec" : "Ready · simulation paused"}
            </span>
          </div>
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
              {SCENARIOS.map((scenario) => {
                const Icon = scenarioIcons[scenario.id];
                const isActive = config.scenario === scenario.id;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => updateConfig({ scenario: scenario.id })}
                    aria-pressed={isActive}
                    className={`flex min-h-20 items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:border-primary/30 hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${isActive ? "text-aqua" : "text-primary"}`}
                    />
                    <span className="text-xs font-bold leading-tight">{scenario.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid gap-5 rounded-xl bg-secondary/45 p-4 lg:grid-cols-[1fr_1.2fr_1.4fr] lg:items-center">
              <div className="flex gap-2.5">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {activeScenario?.description}
                </p>
              </div>

              <div className={usesLocation ? "" : "opacity-45"}>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Affected section
                </p>
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3, 4].map((section) => (
                    <button
                      key={section}
                      type="button"
                      disabled={!usesLocation}
                      onClick={() => updateConfig({ affectedSection: section })}
                      aria-label={`Set affected section to ${section + 1}`}
                      aria-pressed={config.affectedSection === section}
                      className={`size-8 rounded-lg border font-mono text-[11px] font-bold transition-colors disabled:cursor-not-allowed ${
                        config.affectedSection === section && usesLocation
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-card text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {section + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className={usesLocation ? "" : "opacity-45"}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label
                    htmlFor="scenario-magnitude"
                    className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
                  >
                    {config.scenario === "sensor" ? "Sensor offset" : "Leak magnitude"}
                  </label>
                  <span className="font-mono text-xs font-bold text-primary">
                    {(config.scenario === "sensor"
                      ? config.severity * 0.65
                      : config.severity
                    ).toFixed(1)}{" "}
                    L/min
                  </span>
                </div>
                <Slider
                  id="scenario-magnitude"
                  aria-label="Scenario magnitude"
                  min={2}
                  max={20}
                  step={1}
                  disabled={!usesLocation}
                  value={[config.severity]}
                  onValueChange={(values) => {
                    const value = values[0];
                    if (value !== undefined) updateConfig({ severity: value });
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {latest ? (
        <>
          <section
            className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4"
            aria-label="Network summary"
          >
            <article className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Network balance</p>
                <Waves className="size-4 text-aqua" />
              </div>
              <p className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">
                {latest.networkBalance.toFixed(1)}
                <span className="ml-1 text-sm font-medium">%</span>
              </p>
              <p className="mt-2 text-[10px] text-muted-foreground sm:text-xs">
                Outlet ÷ inlet across the network
              </p>
            </article>
            <article className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Largest imbalance</p>
                <CircleGauge className="size-4 text-primary" />
              </div>
              <p className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">
                {latest.largestImbalance.toFixed(1)}
                <span className="ml-1 text-sm font-medium">L/min</span>
              </p>
              <p className="mt-2 text-[10px] text-muted-foreground sm:text-xs">
                Uncertainty ±{FLOW_UNCERTAINTY.toFixed(1)} L/min
              </p>
            </article>
            <article className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Inspection priority</p>
                <ShieldAlert
                  className={`size-4 ${latest.priority === "Low" ? "text-risk-low" : "text-risk-high"}`}
                />
              </div>
              <div className="flex h-8 items-center">
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-bold ${riskBadgeClass(latest.priority)}`}
                >
                  {latest.priority}
                </span>
              </div>
              <p className="mt-2 text-[10px] text-muted-foreground sm:text-xs">
                {assessmentDetail}
              </p>
            </article>
            <article className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Sensor nodes</p>
                <Radio className="size-4 text-aqua" />
              </div>
              <p className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">
                06<span className="ml-1 text-sm font-medium text-muted-foreground">/ 06</span>
              </p>
              <p className="mt-2 text-[10px] text-muted-foreground sm:text-xs">
                {latest.source === "demo"
                  ? "All nodes reporting simulated data"
                  : `Real packets from ${latest.deviceId}`}
              </p>
            </article>
          </section>

          <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(340px,0.8fr)]">
            <PipelineMonitor
              snapshot={latest}
              selectedSection={selectedSection}
              running={mode === "demo" ? demoRunning : realStatus === "live"}
              onSelect={setSelectedSection}
            />
            <AnalysisPanel snapshot={latest} />
          </div>

          <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(480px,0.85fr)]">
            <HistoryChart history={history} selectedSection={selectedSection} />

            <section
              className="overflow-hidden rounded-2xl border bg-card"
              aria-labelledby="comparison-title"
            >
              <div className="border-b px-5 py-4">
                <h2 id="comparison-title" className="text-sm font-bold">
                  Section comparison
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Select a section name to inspect its history.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead className="bg-secondary/45 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3 font-medium">Section</th>
                      <th className="px-3 py-3 font-medium">ΔQ</th>
                      <th className="px-3 py-3 font-medium">ΔP</th>
                      <th className="px-3 py-3 font-medium">Anomaly</th>
                      <th className="px-5 py-3 font-medium">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {latest.sections.map((section) => (
                      <tr
                        key={section.id}
                        className={selectedSection === section.id ? "bg-secondary/55" : "bg-card"}
                      >
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedSection(section.id)}
                            className="font-bold text-primary underline-offset-4 hover:underline"
                            aria-pressed={selectedSection === section.id}
                          >
                            {section.name}
                          </button>
                        </td>
                        <td className="px-3 py-3 font-mono">
                          {section.residual > 0 ? "+" : ""}
                          {section.residual.toFixed(1)}
                        </td>
                        <td className="px-3 py-3 font-mono">{section.pressureDrop.toFixed(2)}</td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <span className="h-1.5 w-12 overflow-hidden rounded-full bg-secondary">
                              <span
                                className={`block h-full rounded-full ${riskDotClass(section.risk)}`}
                                style={{ width: `${section.anomalyScore}%` }}
                              />
                            </span>
                            <span className="font-mono text-[10px]">{section.anomalyScore}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${riskBadgeClass(section.risk)}`}
                          >
                            {section.risk}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t bg-secondary/35 px-5 py-3 text-[10px] text-muted-foreground">
                ΔQ: inflow − outflow (L/min) · ΔP: pressure drop (bar)
              </p>
            </section>
          </div>

          {mode === "demo" && (
            <section
              className="overflow-hidden rounded-2xl bg-primary text-primary-foreground"
              aria-labelledby="demo-guide-title"
            >
              <div className="grid gap-6 p-6 sm:p-7 lg:grid-cols-[0.8fr_1.5fr_auto] lg:items-center">
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.15em] text-aqua">
                    SCIENCE-FAIR DEMO GUIDE
                  </p>
                  <h2 id="demo-guide-title" className="mt-2 text-xl font-bold tracking-tight">
                    Show the thinking, not just the alert.
                  </h2>
                </div>
                <ol className="grid gap-4 text-xs text-primary-foreground/70 sm:grid-cols-3">
                  <li>
                    <strong className="mb-1 block text-primary-foreground">
                      01 / Start normal
                    </strong>
                    Point out the uncertainty band and stable pressure.
                  </li>
                  <li>
                    <strong className="mb-1 block text-primary-foreground">
                      02 / Develop a leak
                    </strong>
                    Run time forward and watch the local gap emerge.
                  </li>
                  <li>
                    <strong className="mb-1 block text-primary-foreground">
                      03 / Test sensor drift
                    </strong>
                    Show why the system asks for calibration first.
                  </li>
                </ol>
                <a
                  href="#experiment-title"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-aqua px-4 text-xs font-bold text-primary transition-colors hover:bg-aqua/90"
                >
                  Try the sequence <ArrowRight className="size-4" />
                </a>
              </div>
            </section>
          )}
        </>
      ) : (
        <section
          className="rounded-2xl border border-dashed bg-card px-6 py-12 text-center"
          aria-labelledby="real-empty-title"
        >
          <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <RadioTower className="size-6" />
          </span>
          <h2 id="real-empty-title" className="text-xl font-bold tracking-tight">
            Waiting for real sensor measurements
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-muted-foreground">
            Connect a calibrated ESP32 gateway above. The dashboard will appear only after a valid
            six-node packet arrives; simulated readings are never substituted.
          </p>
          <div className="mx-auto mt-7 grid max-w-3xl gap-3 text-left sm:grid-cols-3">
            {[
              ["01", "Sense", "Connect calibrated flow and pressure sensors to the ESP32."],
              [
                "02",
                "Serve",
                "Expose the documented JSON packet through an HTTPS gateway with CORS.",
              ],
              [
                "03",
                "Analyze",
                "Connect the feed; the existing engine calculates every inspection priority.",
              ],
            ].map(([number, title, text]) => (
              <div key={number} className="rounded-xl bg-secondary/50 p-4">
                <span className="font-mono text-[10px] font-bold text-aqua">{number}</span>
                <h3 className="mt-2 text-xs font-bold">{title}</h3>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {mode === "demo" && <ScenarioComparison />}
      <CompetitionBrief />
    </div>
  );
}
