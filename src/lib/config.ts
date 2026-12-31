import type { BitrateKbps, EdgeOption } from "../types";

export const VIDEO_IDS = ["v001", "v002", "v003", "v004", "v005"] as const;

export const BITRATE_LEVELS: BitrateKbps[] = [500, 1000, 2000, 4000];

export const EDGES: EdgeOption[] = [
  { id: "edge1", label: "edge1", port: 8001 },
  { id: "edge2", label: "edge2", port: 8002 },
  { id: "edge3", label: "edge3", port: 8003 },
  { id: "edge4", label: "edge4", port: 8004 },
];

export const HOST_STORAGE_KEY = "edge-video-host";

export function defaultEdgeHost(): string {
  if (typeof window !== "undefined" && window.location.hostname) {
    return window.location.hostname;
  }
  return "localhost";
}

export function loadSavedHost(): string {
  try {
    const saved = window.localStorage.getItem(HOST_STORAGE_KEY)?.trim();
    if (saved) {
      return saved;
    }
  } catch {
    // Ignore storage errors.
  }
  return defaultEdgeHost();
}

export function saveHost(host: string): void {
  try {
    window.localStorage.setItem(HOST_STORAGE_KEY, host.trim());
  } catch {
    // Ignore storage errors.
  }
}

export function edgeBaseUrl(host: string, edge: EdgeOption): string {
  const cleanHost = host.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "") || defaultEdgeHost();
  return `http://${cleanHost}:${edge.port}`;
}

export function playlistUrl(host: string, edge: EdgeOption, videoId: string, bitrate: BitrateKbps): string {
  return `${edgeBaseUrl(host, edge)}/videos/${videoId}/${bitrate}/playlist.m3u8`;
}
