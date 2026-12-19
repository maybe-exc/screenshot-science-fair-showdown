import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  LoaderCircle,
  PlugZap,
  RadioTower,
  TriangleAlert,
} from "lucide-react";

import type { SensorMode } from "@/lib/telemetry";

export type RealConnectionStatus = "idle" | "connecting" | "live" | "error";

interface SensorSourcePanelProps {
  mode: SensorMode;
  endpoint: string;
  status: RealConnectionStatus;
  error: string;
  connected: boolean;
  deviceId: string | undefined;
  onModeChange: (mode: SensorMode) => void;
  onEndpointChange: (endpoint: string) => void;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function SensorSourcePanel({
  mode,
  endpoint,
  status,
  error,
  connected,
  deviceId,
  onModeChange,
  onEndpointChange,
  onConnect,
  onDisconnect,
}: SensorSourcePanelProps) {
  return (
    <section className="mb-5 overflow-hidden rounded-2xl border bg-card" aria-labelledby="source-title">
      <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
        <div className="border-b p-5 lg:border-b-0 lg:border-r">
          <div className="mb-4 flex items-center gap-2">
            <PlugZap className="size-4 text-primary" />
            <h2 id="source-title" className="text-sm font-bold">
              Measurement source
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2" aria-label="Measurement source mode">
            <button
              type="button"
              onClick={() => onModeChange("demo")}
              aria-pressed={mode === "demo"}
              className={`flex min-h-20 items-center gap-3 rounded-xl border px-4 text-left transition-colors ${
                mode === "demo"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <FlaskConical className={`size-5 shrink-0 ${mode === "demo" ? "text-aqua" : "text-primary"}`} />
              <span>
                <span className="block text-xs font-extrabold tracking-wide">DEMO MODE</span>
                <span className={`mt-1 block text-[10px] ${mode === "demo" ? "text-primary-foreground/70" : ""}`}>
                  Controlled simulation
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange("real")}
              aria-pressed={mode === "real"}
              className={`flex min-h-20 items-center gap-3 rounded-xl border px-4 text-left transition-colors ${
                mode === "real"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Cpu className={`size-5 shrink-0 ${mode === "real" ? "text-aqua" : "text-primary"}`} />
              <span>
                <span className="block text-xs font-extrabold tracking-wide">REAL SENSOR MODE</span>
                <span className={`mt-1 block text-[10px] ${mode === "real" ? "text-primary-foreground/70" : ""}`}>
                  ESP32 API connection
                </span>
              </span>
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
            Both sources feed the same analysis engine. Switching sources never changes the detection rules.
          </p>
        </div>

        {mode === "demo" ? (
          <div className="flex items-center gap-4 bg-secondary/35 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-xs">
              <FlaskConical className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Simulated readings are active</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Five controlled scenarios generate realistic flow and pressure packets locally. No hardware is connected.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-secondary/35 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1">
                <label htmlFor="sensor-endpoint" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Sensor API endpoint
                </label>
                <input
                  id="sensor-endpoint"
                  type="url"
                  value={endpoint}
                  onChange={(event) => onEndpointChange(event.target.value)}
                  placeholder="https://sensor-gateway.example.com/readings"
                  autoComplete="url"
                  className="h-11 w-full rounded-xl border bg-card px-3 font-mono text-xs text-foreground outline-hidden placeholder:text-muted-foreground/70 focus-visible:ring-3 focus-visible:ring-ring"
                />
              </div>
              {connected ? (
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="h-11 shrink-0 rounded-xl border bg-card px-4 text-xs font-bold text-foreground transition-colors hover:bg-secondary"
                >
                  Stop feed
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onConnect}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <RadioTower className="size-4" /> Connect sensor feed
                </button>
              )}
            </div>
            <div className="mt-3 flex flex-col gap-2 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>GET JSON · HTTPS + CORS · polls every 2.5 seconds</p>
              <Link to="/method" hash="sensor-integration" className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
                ESP32 packet format <ArrowUpRight className="size-3" />
              </Link>
            </div>
            <div className="mt-3" aria-live="polite">
              {status === "idle" && (
                <p className="flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
                  <Cpu className="mt-0.5 size-3.5 shrink-0" />
                  Real Sensor Mode requires hardware and a configured API connection. Demo readings are never shown as real data.
                </p>
              )}
              {status === "connecting" && (
                <p className="flex items-center gap-2 text-[11px] font-semibold text-primary">
                  <LoaderCircle className="size-3.5 animate-spin" /> Connecting and validating the first packet…
                </p>
              )}
              {status === "live" && (
                <p className="flex items-center gap-2 text-[11px] font-semibold text-risk-low">
                  <CheckCircle2 className="size-3.5" /> Receiving real sensor data{deviceId ? ` · ${deviceId}` : ""}
                </p>
              )}
              {status === "error" && (
                <p className="flex items-start gap-2 text-[11px] leading-5 font-semibold text-risk-high">
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0" /> {error || "The sensor feed could not be read. Retrying automatically."}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
