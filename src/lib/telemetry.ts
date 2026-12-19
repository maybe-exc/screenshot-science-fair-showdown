import { z } from "zod";

export const SENSOR_NODE_COUNT = 6;
export const SECTION_COUNT = SENSOR_NODE_COUNT - 1;

export type SensorMode = "demo" | "real";

export const sensorNodeSchema = z.object({
  flow: z.number().finite().min(0).max(10_000),
  pressure: z.number().finite().min(0).max(100),
});

export const sensorPacketSchema = z.object({
  deviceId: z.string().trim().min(1).max(80),
  recordedAt: z.iso.datetime({ offset: true }),
  nodes: z.array(sensorNodeSchema).length(SENSOR_NODE_COUNT),
});

export type SensorPacket = z.infer<typeof sensorPacketSchema>;
export type SensorNode = z.infer<typeof sensorNodeSchema>;

/** The only measurement shape accepted by the pipeline analysis engine. */
export interface MeasurementFrame extends SensorPacket {
  source: SensorMode;
}

/** Implement this boundary for HTTP, serial bridges, or another sensor gateway. */
export interface SensorDataSource {
  readonly mode: SensorMode;
  read(signal: AbortSignal): Promise<MeasurementFrame>;
}

export function frameFromPacket(packet: SensorPacket): MeasurementFrame {
  return { ...packet, source: "real" };
}
