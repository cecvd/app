/**
 * Computes viewer QoE using the Mao et al. (2017) linear model:
 *   QoE = sum(q(n)) - 4.3 * T_stall - 1.0 * sum(|q(n+1) - q(n)|)
 * where q(n) is the chunk bitrate in Mbps and T_stall is total stall seconds.
 */
export function computeQoE(bitratesKbps: number[], stallSeconds: number): number {
  if (bitratesKbps.length === 0) {
    return -4.3 * Math.max(0, stallSeconds);
  }
  const qMbps = bitratesKbps.map((b) => b / 1000);
  let bitrateSum = 0;
  let switchPenalty = 0;
  for (let i = 0; i < qMbps.length; i++) {
    bitrateSum += qMbps[i];
    if (i > 0) {
      switchPenalty += Math.abs(qMbps[i] - qMbps[i - 1]);
    }
  }
  return bitrateSum - 4.3 * Math.max(0, stallSeconds) - switchPenalty;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
