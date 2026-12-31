import { formatBytes } from "../lib/qoe";
import type { ChunkEvent } from "../types";

interface ChunkLogProps {
  events: ChunkEvent[];
  onReset: () => void;
}

export function ChunkLog({ events, onReset }: ChunkLogProps) {
  return (
    <section className="panel" aria-label="Recent chunks">
      <div className="panel-head">
        <h2>Recent chunks</h2>
        <button type="button" className="btn" onClick={onReset} disabled={events.length === 0}>
          Reset session
        </button>
      </div>
      {events.length === 0 ? (
        <p className="muted panel-empty">Press play to record chunk telemetry.</p>
      ) : (
        <div className="table-wrap">
          <table className="chunk-table">
            <thead>
              <tr>
                <th scope="col">Chunk</th>
                <th scope="col">Edge</th>
                <th scope="col">Cache</th>
                <th scope="col">Bitrate</th>
                <th scope="col">Latency</th>
                <th scope="col">Size</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td>{ev.chunkIndex}</td>
                  <td>{ev.edgeId}</td>
                  <td>
                    <span
                      className={
                        ev.cacheResult === "HIT"
                          ? "badge ok"
                          : ev.cacheResult === "MISS"
                            ? "badge danger"
                            : "badge"
                      }
                    >
                      {ev.cacheResult || "OK"}
                    </span>
                  </td>
                  <td>{ev.bitrateKbps} kbps</td>
                  <td>{ev.latencyMs.toFixed(1)} ms</td>
                  <td>{formatBytes(ev.bytes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
