import {
  frameFromPacket,
  sensorPacketSchema,
  type MeasurementFrame,
  type SensorDataSource,
} from "@/lib/telemetry";
import { createDemoMeasurementFrame, type SimulationConfig } from "@/lib/simulation";

export class DemoSensorDataSource implements SensorDataSource {
  readonly mode = "demo" as const;
  private nextTick: number;

  constructor(
    private readonly config: SimulationConfig,
    startTick = 0,
  ) {
    this.nextTick = startTick;
  }

  read(signal: AbortSignal): Promise<MeasurementFrame> {
    if (signal.aborted) {
      return Promise.reject(new DOMException("The sensor read was cancelled.", "AbortError"));
    }

    const frame = createDemoMeasurementFrame({ ...this.config, tick: this.nextTick });
    this.nextTick += 1;
    return Promise.resolve(frame);
  }
}

export class HttpSensorDataSource implements SensorDataSource {
  readonly mode = "real" as const;

  constructor(private readonly endpoint: string) {}

  async read(signal: AbortSignal): Promise<MeasurementFrame> {
    const response = await fetch(this.endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
    });

    if (!response.ok) {
      throw new Error(`The sensor API returned HTTP ${response.status}.`);
    }

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new Error("The sensor API did not return valid JSON.");
    }

    const packet = sensorPacketSchema.safeParse(body);
    if (!packet.success) {
      throw new Error(
        "Invalid packet: expected deviceId, recordedAt, and exactly six flow/pressure nodes.",
      );
    }

    return frameFromPacket(packet.data);
  }
}
