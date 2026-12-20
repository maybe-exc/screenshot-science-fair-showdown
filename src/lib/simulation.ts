import {
  SECTION_COUNT,
  SENSOR_NODE_COUNT,
  type MeasurementFrame,
} from "@/lib/telemetry";

export { SECTION_COUNT } from "@/lib/telemetry";

export const FLOW_UNCERTAINTY = 1.2;
export const BASELINE_PRESSURE_DROP = 0.24;

export type ScenarioId = "normal" | "developing" | "rupture" | "sensor" | "demand";

export type RiskLevel = "Low" | "Moderate" | "High" | "Critical";
export type Assessment = "normal" | "leak" | "sensor";
export type Evidence = "normal" | "leak" | "sensor";

export interface SimulationConfig {
  scenario: ScenarioId;
  severity: number;
  affectedSection: number;
}

export interface SnapshotOptions extends SimulationConfig {
  tick: number;
}

export interface SectionReading {
  id: number;
  name: string;
  inflow: number;
  outflow: number;
  pressureIn: number;
  pressureOut: number;
  pressureDrop: number;
  residual: number;
  uncertainty: number;
  anomalyScore: number;
  risk: RiskLevel;
  evidence: Evidence;
}

export interface Snapshot {
  tick: number;
  timeLabel: string;
  source: MeasurementFrame["source"];
  deviceId: string;
  recordedAt: string;
  sections: SectionReading[];
  networkBalance: number;
  apparentLoss: number;
  largestImbalance: number;
  priority: RiskLevel;
  suspectedSection: number | null;
  assessment: Assessment;
  confidence: number;
  summary: string;
  reasons: string[];
}

export const DEFAULT_CONFIG: SimulationConfig = {
  scenario: "developing",
  severity: 12,
  affectedSection: 2,
};

export const SCENARIOS: Array<{
  id: ScenarioId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: "normal",
    label: "Normal operation",
    shortLabel: "Normal",
    description:
      "Steady flow with small sensor variations inside the expected measurement uncertainty.",
  },
  {
    id: "developing",
    label: "Developing leak",
    shortLabel: "Developing leak",
    description:
      "A localized loss grows gradually, creating a persistent flow imbalance and extra pressure drop.",
  },
  {
    id: "rupture",
    label: "Sudden rupture",
    shortLabel: "Rupture",
    description:
      "An abrupt loss appears after minute 18, with an immediate change in downstream flow and pressure.",
  },
  {
    id: "sensor",
    label: "Sensor drift",
    shortLabel: "Sensor drift",
    description:
      "One flow sensor reads low without matching pressure evidence—a measurement problem, not a confirmed leak.",
  },
  {
    id: "demand",
    label: "High demand",
    shortLabel: "Demand peak",
    description:
      "Flow rises across the whole network while section-to-section balance remains physically consistent.",
  },
];

const BASE_PRESSURES = [5.2, 4.96, 4.72, 4.48, 4.24, 4] as const;

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function roundTo(value: number, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function riskForScore(score: number): RiskLevel {
  if (score >= 75) return "Critical";
  if (score >= 50) return "High";
  if (score >= 25) return "Moderate";
  return "Low";
}

function scoreSection(residual: number, pressureExcess: number, evidence: Evidence) {
  if (evidence === "leak") {
    return clamp(12 + residual * 3.2 + Math.max(0, pressureExcess) * 80, 0, 100);
  }

  if (evidence === "sensor") {
    return clamp(20 + Math.max(0, residual) * 2.5, 0, 49);
  }

  return clamp(
    (Math.abs(residual) / FLOW_UNCERTAINTY) * 12 + Math.max(0, pressureExcess) * 30,
    0,
    20,
  );
}

/** Demo adapter: creates measurements only; it contains no detection decisions. */
export function createDemoMeasurementFrame(options: SnapshotOptions): MeasurementFrame {
  const tick = Math.max(0, Math.round(options.tick));
  const severity = clamp(options.severity, 0, 30);
  const affectedSection = clamp(Math.round(options.affectedSection), 0, SECTION_COUNT - 1);
  const isDemandPeak = options.scenario === "demand";
  const baseFlow = isDemandPeak ? 64 : 48;

  let physicalLoss = 0;
  if (options.scenario === "rupture" && tick >= 18) {
    physicalLoss = severity;
  }
  if (options.scenario === "developing") {
    physicalLoss = severity * clamp(tick / 80, 0, 1);
  }

  const sensorOffset = options.scenario === "sensor" && tick >= 18 ? severity * 0.65 : 0;

  const nodes = Array.from({ length: SENSOR_NODE_COUNT }, (_, node) => {
    const sensorNoise =
      Math.sin(tick * 0.73 + node * 1.7) * 0.18 + Math.cos(tick * 0.29 + node) * 0.08;
    const downstreamLoss = node > affectedSection ? physicalLoss : 0;
    const drift = node === affectedSection + 1 ? sensorOffset : 0;
    const baseline = BASE_PRESSURES[node] ?? 4;
    const pressureNoise = Math.sin(tick * 0.37 + node * 0.91) * 0.012;
    const demandEffect = isDemandPeak ? 0.42 : 0;
    const downstreamEffect = node > affectedSection ? physicalLoss * 0.025 : 0;

    return {
      flow: baseFlow + sensorNoise - downstreamLoss - drift,
      pressure: baseline + pressureNoise - demandEffect - downstreamEffect,
    };
  });

  return {
    source: "demo",
    deviceId: "demo-network-01",
    recordedAt: new Date(Date.UTC(2026, 0, 1, 0, tick)).toISOString(),
    nodes,
  };
}

/** Source-neutral analysis: demo frames and validated hardware frames share this path. */
export function analyzeMeasurements(frame: MeasurementFrame, sequence: number): Snapshot {
  if (frame.nodes.length !== SENSOR_NODE_COUNT) {
    throw new Error(`AquaPulse requires exactly ${SENSOR_NODE_COUNT} sensor nodes.`);
  }

  const tick = Math.max(0, Math.round(sequence));
  const nodeFlows = frame.nodes.map((node) => node.flow);
  const nodePressures = frame.nodes.map((node) => node.pressure);

  const sections: SectionReading[] = Array.from({ length: SECTION_COUNT }, (_, index) => {
    const inflow = nodeFlows[index] ?? 0;
    const outflow = nodeFlows[index + 1] ?? inflow;
    const pressureIn = nodePressures[index] ?? 0;
    const pressureOut = nodePressures[index + 1] ?? pressureIn - BASELINE_PRESSURE_DROP;
    const residual = inflow - outflow;
    const pressureDrop = pressureIn - pressureOut;
    const pressureExcess = pressureDrop - BASELINE_PRESSURE_DROP;

    let evidence: Evidence = "normal";
    if (residual > FLOW_UNCERTAINTY && pressureExcess >= 0.08) {
      evidence = "leak";
    } else if (residual > FLOW_UNCERTAINTY) {
      evidence = "sensor";
    }

    const anomalyScore = scoreSection(residual, pressureExcess, evidence);

    return {
      id: index,
      name: `Section ${String(index + 1).padStart(2, "0")}`,
      inflow: roundTo(inflow),
      outflow: roundTo(outflow),
      pressureIn: roundTo(pressureIn, 2),
      pressureOut: roundTo(pressureOut, 2),
      pressureDrop: roundTo(pressureDrop, 2),
      residual: roundTo(residual),
      uncertainty: FLOW_UNCERTAINTY,
      anomalyScore: Math.round(anomalyScore),
      risk: riskForScore(anomalyScore),
      evidence,
    };
  });

  const candidate = sections.reduce((highest, section) =>
    section.anomalyScore > highest.anomalyScore ? section : highest,
  );
  const priority = riskForScore(candidate.anomalyScore);
  const firstFlow = nodeFlows[0] ?? 0;
  const lastFlow = nodeFlows[SECTION_COUNT] ?? firstFlow;
  const networkBalance = firstFlow > 0 ? (lastFlow / firstFlow) * 100 : 100;
  const largestImbalance = Math.max(0, ...sections.map((section) => section.residual));
  const isDemandPeak =
    nodeFlows.every((flow) => flow >= 56) && sections.every((section) => section.evidence === "normal");

  let assessment: Assessment = "normal";
  let suspectedSection: number | null = null;
  let confidence = Math.round(clamp(99 - candidate.anomalyScore * 0.2, 90, 99));
  let summary = isDemandPeak
    ? "Higher demand is consistent across the network."
    : "Flow and pressure are consistent across all five sections.";
  let reasons = [
    `Section imbalances remain within the ±${FLOW_UNCERTAINTY.toFixed(1)} L/min uncertainty band.`,
    `Pressure drops remain close to the ${BASELINE_PRESSURE_DROP.toFixed(2)} bar baseline.`,
    "No persistent localized anomaly needs inspection.",
  ];

  if (candidate.evidence === "leak" && candidate.anomalyScore >= 25) {
    assessment = "leak";
    suspectedSection = candidate.id;
    confidence = Math.round(
      clamp(45 + candidate.residual * 2.5 + (candidate.pressureDrop - 0.24) * 45, 0, 96),
    );
    summary = `${candidate.name} is the most likely location of water loss.`;
    reasons = [
      `${candidate.residual.toFixed(1)} L/min more water enters than leaves this section.`,
      `Its ${candidate.pressureDrop.toFixed(2)} bar pressure drop exceeds the ${BASELINE_PRESSURE_DROP.toFixed(2)} bar baseline.`,
      "Downstream flow and pressure change together, strengthening the physical evidence.",
    ];
  } else if (candidate.evidence === "sensor" && candidate.anomalyScore >= 25) {
    assessment = "sensor";
    suspectedSection = candidate.id;
    confidence = Math.round(clamp(60 + candidate.residual * 2, 0, 94));
    summary = `Check the outlet sensor on ${candidate.name} before inspecting the pipe.`;
    reasons = [
      `The ${candidate.residual.toFixed(1)} L/min imbalance exceeds the ±${FLOW_UNCERTAINTY.toFixed(1)} L/min uncertainty band.`,
      `Pressure drop remains near the ${BASELINE_PRESSURE_DROP.toFixed(2)} bar baseline, so leak evidence is incomplete.`,
      "The pattern fits measurement drift; calibrate the sensor before assigning water loss.",
    ];
  } else if (isDemandPeak) {
    reasons = [
      "Flow is higher across every section, matching a network-wide demand change.",
      "No section retains a significant positive inflow–outflow imbalance.",
      "The pressure reduction is shared rather than localized to one pipe section.",
    ];
  }

  return {
    tick,
    timeLabel:
      frame.source === "demo"
        ? `T+${String(tick).padStart(2, "0")} min`
        : `${new Date(frame.recordedAt).toISOString().slice(11, 19)} UTC`,
    source: frame.source,
    deviceId: frame.deviceId,
    recordedAt: frame.recordedAt,
    sections,
    networkBalance: roundTo(networkBalance),
    apparentLoss: roundTo(Math.max(0, firstFlow - lastFlow)),
    largestImbalance: roundTo(largestImbalance),
    priority,
    suspectedSection,
    assessment,
    confidence,
    summary,
    reasons,
  };
}

export function createSnapshot(options: SnapshotOptions): Snapshot {
  return analyzeMeasurements(createDemoMeasurementFrame(options), options.tick);
}

export interface ComparisonCase {
  scenario: ScenarioId;
  affectedSection: number | null;
  expectedAssessment: Assessment;
  snapshot: Snapshot;
  matches: boolean;
}

/** Fixed synthetic checks, not a measurement of physical detection accuracy. */
export function runScenarioComparison(): ComparisonCase[] {
  return SCENARIOS.flatMap(({ id }) => {
    const localized = id === "developing" || id === "rupture" || id === "sensor";
    const locations = localized ? Array.from({ length: SECTION_COUNT }, (_, i) => i) : [0];
    const expectedAssessment: Assessment = id === "sensor" ? "sensor" : localized ? "leak" : "normal";
    return locations.map((location) => {
      const affectedSection = localized ? location : null;
      const snapshot = createSnapshot({ scenario: id, affectedSection: location, severity: 12, tick: 80 });
      return {
        scenario: id,
        affectedSection,
        expectedAssessment,
        snapshot,
        matches: snapshot.assessment === expectedAssessment && snapshot.suspectedSection === affectedSection,
      };
    });
  });
}

export function createInitialHistory(config: SimulationConfig): Snapshot[] {
  return Array.from({ length: 30 }, (_, tick) => createSnapshot({ ...config, tick }));
}

export function appendMeasurementFrame(history: Snapshot[], frame: MeasurementFrame): Snapshot[] {
  const nextTick = (history.at(-1)?.tick ?? -1) + 1;
  const next = analyzeMeasurements(frame, nextTick);
  return [...history.slice(-59), next];
}

export function appendNextSnapshot(history: Snapshot[], config: SimulationConfig): Snapshot[] {
  const nextTick = (history.at(-1)?.tick ?? -1) + 1;
  return appendMeasurementFrame(history, createDemoMeasurementFrame({ ...config, tick: nextTick }));
}
