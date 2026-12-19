import { Droplets, Gauge, MousePointer2, Radio } from "lucide-react";

import type { Snapshot } from "@/lib/simulation";

interface PipelineMonitorProps {
  snapshot: Snapshot;
  selectedSection: number;
  running: boolean;
  onSelect: (section: number) => void;
}

export function PipelineMonitor({
  snapshot,
  selectedSection,
  running,
  onSelect,
}: PipelineMonitorProps) {
  return (
    <section
      className="overflow-hidden rounded-2xl border bg-card"
      aria-labelledby="network-map-title"
    >
      <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="size-4 text-aqua" />
            <h2 id="network-map-title" className="text-sm font-bold">
              Live network map
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Five sections · six sensor nodes · {snapshot.source === "demo" ? "simulated" : "real"} measurements
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-aqua" /> Flow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-risk-high" /> Anomaly
          </span>
        </div>
      </div>

      <div className="pipeline-grid overflow-x-auto px-3 py-7 sm:px-5">
        <div className="min-w-[790px]">
          <div className="mb-3 flex justify-between px-3 font-mono text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">
            <span>INLET / S01</span>
            <span>OUTLET / S06</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {snapshot.sections.map((section) => {
              const isSelected = selectedSection === section.id;
              const isSuspected = snapshot.suspectedSection === section.id;
              const evidence = isSuspected ? snapshot.assessment : "normal";

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onSelect(section.id)}
                  className="pipeline-segment relative rounded-xl border border-transparent p-3 text-left transition-colors hover:bg-card focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
                  data-selected={isSelected}
                  data-evidence={evidence}
                  aria-label={`Inspect ${section.name}`}
                  aria-pressed={isSelected}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold tracking-wider text-foreground">
                      {section.name.toUpperCase()}
                    </span>
                    {isSuspected && snapshot.assessment === "leak" && (
                      <Droplets className="size-4 text-risk-high" aria-label="Possible leak" />
                    )}
                    {isSuspected && snapshot.assessment === "sensor" && (
                      <Gauge className="size-4 text-risk-moderate" aria-label="Check sensor" />
                    )}
                  </span>

                  <span className="mt-4 grid grid-cols-2 gap-2 font-mono text-[10px] text-muted-foreground">
                    <span>
                      IN{" "}
                      <strong className="block pt-0.5 text-xs font-semibold text-foreground">
                        {section.inflow.toFixed(1)}
                      </strong>
                    </span>
                    <span>
                      OUT{" "}
                      <strong className="block pt-0.5 text-xs font-semibold text-foreground">
                        {section.outflow.toFixed(1)}
                      </strong>
                    </span>
                  </span>

                  <span className="relative my-6 block h-4">
                    <span className="pipe-body absolute inset-x-[-12px] top-1/2 block h-3 -translate-y-1/2 border-y" />
                    <span
                      className="pipe-stream absolute inset-x-[-12px] top-1/2 block h-1 -translate-y-1/2"
                      data-running={running}
                    />
                    <span className="sensor-node absolute -left-1 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-card font-mono text-[7px] font-bold">
                      {section.id + 1}
                    </span>
                    {section.id === 4 && (
                      <span className="sensor-node absolute -right-1 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-card font-mono text-[7px] font-bold">
                        6
                      </span>
                    )}
                    {isSuspected && snapshot.assessment === "leak" && (
                      <span className="leak-drop absolute left-1/2 top-full size-2 -translate-x-1/2 rounded-full bg-risk-high" />
                    )}
                  </span>

                  <span className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="text-muted-foreground">
                      ΔP{" "}
                      <strong className="font-semibold text-foreground">
                        {section.pressureDrop.toFixed(2)}
                      </strong>
                    </span>
                    <span
                      className={
                        section.residual > section.uncertainty
                          ? "font-bold text-risk-high"
                          : "text-muted-foreground"
                      }
                    >
                      ΔQ {section.residual > 0 ? "+" : ""}
                      {section.residual.toFixed(1)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t bg-secondary/45 px-5 py-3 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-1.5">
          <MousePointer2 className="size-3.5" /> Select a section to inspect its history
        </span>
        <span className="font-mono">Q: L/min&nbsp;&nbsp; P: bar</span>
      </div>
    </section>
  );
}
