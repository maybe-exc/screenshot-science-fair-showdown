import { describe, expect, it } from "vitest";

import { createInitialHistory, createSnapshot, DEFAULT_CONFIG, runScenarioComparison } from "@/lib/simulation";

describe("AquaPulse detection rules", () => {
  it("compares all 17 synthetic cases against the correct action and location", () => {
    const cases = runScenarioComparison();
    expect(cases).toHaveLength(17);
    for (const scenario of ["developing", "rupture", "sensor"] as const) {
      const localized = cases.filter((result) => result.scenario === scenario);
      expect(localized.map((result) => result.affectedSection)).toEqual([0, 1, 2, 3, 4]);
      for (const result of localized) {
        expect(result.snapshot.assessment).toBe(scenario === "sensor" ? "sensor" : "leak");
        expect(result.snapshot.suspectedSection).toBe(result.affectedSection);
        expect(result.matches).toBe(true);
      }
    }
    for (const result of cases.filter((result) => result.scenario === "normal" || result.scenario === "demand")) {
      expect(result.snapshot.assessment).toBe("normal");
      expect(result.snapshot.suspectedSection).toBeNull();
      expect(result.matches).toBe(true);
    }
    expect(runScenarioComparison()).toEqual(cases);
  });
  it("keeps normal measurement variation at low inspection priority", () => {
    const snapshot = createSnapshot({
      scenario: "normal",
      severity: 12,
      affectedSection: 2,
      tick: 30,
    });

    expect(snapshot.assessment).toBe("normal");
    expect(snapshot.priority).toBe("Low");
    expect(snapshot.suspectedSection).toBeNull();
    expect(snapshot.largestImbalance).toBeLessThanOrEqual(1.2);
  });

  it("locates a rupture in the section with both flow and pressure evidence", () => {
    const snapshot = createSnapshot({
      scenario: "rupture",
      severity: 14,
      affectedSection: 2,
      tick: 24,
    });
    const section = snapshot.sections[2];

    expect(snapshot.assessment).toBe("leak");
    expect(snapshot.suspectedSection).toBe(2);
    expect(snapshot.priority).toBe("Critical");
    expect(section?.residual).toBeGreaterThan(13);
    expect(section?.pressureDrop).toBeGreaterThan(0.5);
  });

  it("raises the priority as a developing abnormality grows", () => {
    const early = createSnapshot({ ...DEFAULT_CONFIG, tick: 20 });
    const later = createSnapshot({ ...DEFAULT_CONFIG, tick: 75 });

    expect(early.priority).toBe("Moderate");
    expect(later.priority).toBe("High");
    expect(later.sections[2]?.anomalyScore).toBeGreaterThan(early.sections[2]?.anomalyScore ?? 0);
  });

  it("recommends sensor verification when pressure does not support a leak", () => {
    const snapshot = createSnapshot({
      scenario: "sensor",
      severity: 12,
      affectedSection: 1,
      tick: 30,
    });
    const section = snapshot.sections[1];

    expect(snapshot.assessment).toBe("sensor");
    expect(snapshot.suspectedSection).toBe(1);
    expect(snapshot.priority).toBe("Moderate");
    expect(section?.residual).toBeGreaterThan(7);
    expect(section?.pressureDrop).toBeLessThan(0.3);
  });

  it("does not mistake a network-wide demand peak for a localized leak", () => {
    const snapshot = createSnapshot({
      scenario: "demand",
      severity: 12,
      affectedSection: 2,
      tick: 30,
    });

    expect(snapshot.assessment).toBe("normal");
    expect(snapshot.priority).toBe("Low");
    expect(snapshot.sections[0]?.inflow).toBeGreaterThan(60);
    expect(snapshot.suspectedSection).toBeNull();
  });

  it("creates a deterministic thirty-point history for immediate comparison", () => {
    const first = createInitialHistory(DEFAULT_CONFIG);
    const second = createInitialHistory(DEFAULT_CONFIG);

    expect(first).toHaveLength(30);
    expect(first).toEqual(second);
    expect(first.at(-1)?.tick).toBe(29);
  });
});
