import { formatBytes } from "../lib/qoe";
import type { EdgeStats } from "../types";

interface EdgeStatsCardProps {
  edgeId: string;
  stats: EdgeStats | null;
  error: string | null;
}

export function EdgeStatsCard({ edgeId, stats, error }: EdgeStatsCardProps) {
  const total = stats ? stats.hits + stats.misses : 0;
  const hitRatio = total > 0 && stats ? (stats.hits / total) * 100 : 0;

  return (
    <section className="panel" aria-label={`Stats for ${edgeId}`}>
      <div className="panel-head">
        <h2>Edge stats ({edgeId})</h2>
        {error && <span className="badge danger">Unreachable</span>}
      </div>
      {!stats ? (
        <p className="muted panel-empty">
          {error ? `Cannot reach ${edgeId} /stats (${error}).` : "Waiting for stats..."}
        </p>
      ) : (
        <dl className="stats-list">
          <div>
            <dt>Hit ratio</dt>
            <dd>{hitRatio.toFixed(1)}%</dd>
          </div>
          <div>
            <dt>Hits / Misses</dt>
            <dd>
              {stats.hits} / {stats.misses}
            </dd>
          </div>
          <div>
            <dt>Cache</dt>
            <dd>
              {formatBytes(stats.cache_bytes)} ({stats.cache_items} items)
            </dd>
          </div>
          <div>
            <dt>Evictions</dt>
            <dd>{stats.evictions}</dd>
          </div>
          <div>
            <dt>Queue</dt>
            <dd>{stats.queue_len}</dd>
          </div>
          <div>
            <dt>Worker util</dt>
            <dd>{(stats.cpu_util * 100).toFixed(1)}%</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
