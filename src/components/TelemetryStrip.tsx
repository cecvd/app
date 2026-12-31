import type { ChunkEvent } from "../types";

interface TelemetryStripProps {
  lastChunk: ChunkEvent | null;
  bufferSeconds: number;
  stallCount: number;
  stallSeconds: number;
  qoe: number;
  chunkCount: number;
}

export function TelemetryStrip({
  lastChunk,
  bufferSeconds,
  stallCount,
  stallSeconds,
  qoe,
  chunkCount,
}: TelemetryStripProps) {
  const cacheClass =
    lastChunk?.cacheResult === "HIT"
      ? "badge ok"
      : lastChunk?.cacheResult === "MISS"
        ? "badge danger"
        : "badge";

  return (
    <section className="telemetry-grid" aria-label="Playback telemetry">
      <div className="metric-card">
        <span className="metric-label">Serving edge</span>
        <span className="metric-value">{lastChunk ? lastChunk.edgeId : "None"}</span>
      </div>
      <div className="metric-card">
        <span className="metric-label">Last chunk</span>
        <span className="metric-value">
          {lastChunk ? (
            <span className={cacheClass}>{lastChunk.cacheResult || "OK"}</span>
          ) : (
            "None"
          )}
        </span>
      </div>
      <div className="metric-card">
        <span className="metric-label">Chunk latency</span>
        <span className="metric-value">
          {lastChunk ? `${lastChunk.latencyMs.toFixed(1)} ms` : "0.0 ms"}
        </span>
      </div>
      <div className="metric-card">
        <span className="metric-label">Buffer</span>
        <span className="metric-value">{bufferSeconds.toFixed(1)} s</span>
      </div>
      <div className="metric-card">
        <span className="metric-label">Stalls</span>
        <span className="metric-value">
          {stallCount} ({stallSeconds.toFixed(1)} s)
        </span>
      </div>
      <div className="metric-card">
        <span className="metric-label">QoE ({chunkCount} chunks)</span>
        <span className="metric-value">{qoe.toFixed(2)}</span>
      </div>
    </section>
  );
}
