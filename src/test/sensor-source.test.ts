import { describe, expect, it, vi } from "vitest";

import { analyzeMeasurements, createDemoMeasurementFrame, DEFAULT_CONFIG } from "@/lib/simulation";
import { HttpSensorDataSource } from "@/lib/sensor-source";
import { frameFromPacket, sensorPacketSchema } from "@/lib/telemetry";

const validPacket = {
  deviceId: "esp32-lab-01",
  recordedAt: "2026-12-19T07:00:00.000Z",
  nodes: [
    { flow: 48, pressure: 5.2 },
    { flow: 48, pressure: 4.96 },
    { flow: 48, pressure: 4.72 },
    { flow: 38, pressure: 4.18 },
    { flow: 38, pressure: 3.94 },
    { flow: 38, pressure: 3.7 },
  ],
};

describe("sensor integration boundary", () => {
  it("accepts the documented six-node ESP32 packet", () => {
    const packet = sensorPacketSchema.parse(validPacket);
    const frame = frameFromPacket(packet);

    expect(frame.source).toBe("real");
    expect(frame.nodes).toHaveLength(6);
    expect(frame.nodes[2]?.flow).toBe(48);
  });

  it("rejects packets that cannot describe all five pipe sections", () => {
    const result = sensorPacketSchema.safeParse({ ...validPacket, nodes: validPacket.nodes.slice(0, 5) });

    expect(result.success).toBe(false);
  });

  it("runs identical measurements through the same analysis regardless of source", () => {
    const demoFrame = createDemoMeasurementFrame({ ...DEFAULT_CONFIG, scenario: "rupture", tick: 24 });
    const realFrame = {
      ...demoFrame,
      source: "real" as const,
      deviceId: "esp32-lab-01",
      recordedAt: "2026-12-19T07:00:00.000Z",
    };

    const demoResult = analyzeMeasurements(demoFrame, 24);
    const realResult = analyzeMeasurements(realFrame, 24);

    expect(realResult.sections).toEqual(demoResult.sections);
    expect(realResult.assessment).toBe(demoResult.assessment);
    expect(realResult.priority).toBe(demoResult.priority);
    expect(realResult.suspectedSection).toBe(demoResult.suspectedSection);
    expect(realResult.source).toBe("real");
  });

  it("reads and validates real packets through the HTTP data-source interface", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(validPacket), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const source = new HttpSensorDataSource("https://sensors.example.com/readings");

    const frame = await source.read(new AbortController().signal);

    expect(frame.deviceId).toBe("esp32-lab-01");
    expect(frame.source).toBe("real");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://sensors.example.com/readings",
      expect.objectContaining({ method: "GET", cache: "no-store" }),
    );
    vi.unstubAllGlobals();
  });
});
