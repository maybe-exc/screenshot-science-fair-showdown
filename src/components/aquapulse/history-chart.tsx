import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { Snapshot } from "@/lib/simulation";

type Metric = "flow" | "pressure";

interface HistoryChartProps {
  history: Snapshot[];
  selectedSection: number;
}

interface TooltipEntry {
  dataKey?: string;
  value?: number | string;
}

function ChartTooltip({
  active,
  payload,
  label,
  metric,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  metric: Metric;
}) {
  if (!active || !payload?.length) return null;
  const unit = metric === "flow" ? "L/min" : "bar";

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
      <p className="mb-1.5 font-mono font-semibold">{label}</p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex min-w-36 items-center justify-between gap-4 py-0.5"
        >
          <span className="text-muted-foreground">
            {entry.dataKey === "inflow" || entry.dataKey === "pressureIn" ? "Incoming" : "Outgoing"}
          </span>
          <span className="font-mono font-semibold">
            {entry.value} {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

export function HistoryChart({ history, selectedSection }: HistoryChartProps) {
  const [metric, setMetric] = useState<Metric>("flow");
  const latest = history.at(-1);
  const selected = latest?.sections[selectedSection];

  if (!latest || !selected) return null;

  const data = history.map((snapshot) => {
    const section = snapshot.sections[selectedSection];
    return {
      tick: snapshot.tick,
      timeLabel: snapshot.timeLabel,
      inflow: section?.inflow ?? 0,
      outflow: section?.outflow ?? 0,
      pressureIn: section?.pressureIn ?? 0,
      pressureOut: section?.pressureOut ?? 0,
    };
  });

  const incomingKey = metric === "flow" ? "inflow" : "pressureIn";
  const outgoingKey = metric === "flow" ? "outflow" : "pressureOut";
  const incomingValue = metric === "flow" ? selected.inflow : selected.pressureIn;
  const outgoingValue = metric === "flow" ? selected.outflow : selected.pressureOut;
  const unit = metric === "flow" ? "L/min" : "bar";

  return (
    <section className="rounded-2xl border bg-card" aria-labelledby="history-title">
      <div className="flex flex-col gap-4 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="history-title" className="text-sm font-bold">
            Historical pattern / {selected.name}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Look for a persistent gap, not a single noisy reading.
          </p>
        </div>
        <div className="flex w-fit rounded-lg bg-secondary p-1" aria-label="Chart measurement">
          {(["flow", "pressure"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMetric(option)}
              aria-pressed={metric === option}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                metric === option
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="px-3 pb-4 pt-5 sm:px-5">
        <div className="mb-4 flex items-end justify-between gap-4 px-2">
          <div className="flex gap-5">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="h-0.5 w-4 bg-chart-1" /> Incoming
              </p>
              <p className="mt-1 font-mono text-lg font-semibold">
                {incomingValue.toFixed(metric === "flow" ? 1 : 2)}{" "}
                <span className="text-[10px] font-normal text-muted-foreground">{unit}</span>
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="h-0.5 w-4 bg-chart-2" /> Outgoing
              </p>
              <p className="mt-1 font-mono text-lg font-semibold">
                {outgoingValue.toFixed(metric === "flow" ? 1 : 2)}{" "}
                <span className="text-[10px] font-normal text-muted-foreground">{unit}</span>
              </p>
            </div>
          </div>
          <span className="hidden font-mono text-[10px] text-muted-foreground sm:block">
            {latest.timeLabel}
          </span>
        </div>

        <div
          className="h-[250px] w-full"
          role="img"
          aria-label={`${metric} history for ${selected.name}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 5" vertical={false} />
              <XAxis
                dataKey="tick"
                tick={{
                  fill: "var(--color-muted-foreground)",
                  fontSize: 10,
                  fontFamily: "var(--font-mono)",
                }}
                tickLine={false}
                axisLine={false}
                interval={5}
                tickFormatter={(value: number) => `T+${value}`}
              />
              <YAxis
                domain={["auto", "auto"]}
                tick={{
                  fill: "var(--color-muted-foreground)",
                  fontSize: 10,
                  fontFamily: "var(--font-mono)",
                }}
                tickLine={false}
                axisLine={false}
                width={45}
              />
              <Tooltip
                content={<ChartTooltip metric={metric} />}
                cursor={{ stroke: "var(--color-border)" }}
              />
              <Line
                type="monotone"
                dataKey={incomingKey}
                stroke="var(--color-chart-1)"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey={outgoingKey}
                stroke="var(--color-chart-2)"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
