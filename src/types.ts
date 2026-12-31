export type BitrateKbps = 500 | 1000 | 2000 | 4000;

export type CacheResult = "HIT" | "MISS" | "";

export interface EdgeOption {
  id: string;
  label: string;
  port: number;
}

export interface ChunkEvent {
  id: number;
  ts: number;
  videoId: string;
  bitrateKbps: BitrateKbps;
  chunkIndex: number;
  edgeId: string;
  cacheResult: CacheResult;
  latencyMs: number;
  bytes: number;
}

export interface EdgeStats {
  edge_id: string;
  hits: number;
  misses: number;
  cache_bytes: number;
  cache_items: number;
  rejected: number;
  evictions: number;
  origin_requests: number;
  origin_bytes: number;
  queue_len: number;
  cpu_util: number;
}
