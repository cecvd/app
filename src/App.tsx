import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChunkLog } from "./components/ChunkLog";
import { Controls } from "./components/Controls";
import { EdgeStatsCard } from "./components/EdgeStatsCard";
import { TelemetryStrip } from "./components/TelemetryStrip";
import { ThemeToggle } from "./components/ThemeToggle";
import { VideoPlayer } from "./components/VideoPlayer";
import { useEdgeStats } from "./hooks/useEdgeStats";
import { EDGES, edgeBaseUrl, loadSavedHost, playlistUrl, saveHost } from "./lib/config";
import { computeQoE } from "./lib/qoe";
import { applyTheme, getInitialTheme, type ThemeId } from "./themes";
import type { BitrateKbps, ChunkEvent } from "./types";

const MAX_LOG_ROWS = 30;

export function App() {
  const [theme, setTheme] = useState<ThemeId>(() => getInitialTheme());
  const [hostInput, setHostInput] = useState<string>(() => loadSavedHost());
  const [host, setHost] = useState<string>(() => loadSavedHost());
  const [videoId, setVideoId] = useState<string>("v001");
  const [edgeId, setEdgeId] = useState<string>("edge1");
  const [bitrateKbps, setBitrateKbps] = useState<BitrateKbps>(1000);

  const [events, setEvents] = useState<ChunkEvent[]>([]);
  const [bitratesHistory, setBitratesHistory] = useState<number[]>([]);
  const [bufferSeconds, setBufferSeconds] = useState<number>(0);
  const [stallCount, setStallCount] = useState<number>(0);
  const [stallSeconds, setStallSeconds] = useState<number>(0);
  const nextIdRef = useRef(1);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const edge = useMemo(
    () => EDGES.find((e) => e.id === edgeId) ?? EDGES[0],
    [edgeId]
  );

  const baseUrl = useMemo(() => edgeBaseUrl(host, edge), [host, edge]);
  const src = useMemo(
    () => playlistUrl(host, edge, videoId, bitrateKbps),
    [host, edge, videoId, bitrateKbps]
  );

  const { stats, error: statsError } = useEdgeStats(baseUrl);

  const handleReset = useCallback(() => {
    setEvents([]);
    setBitratesHistory([]);
    setStallCount(0);
    setStallSeconds(0);
    setBufferSeconds(0);
  }, []);

  const handleChunkLoaded = useCallback((ev: Omit<ChunkEvent, "id">) => {
    const entry: ChunkEvent = { ...ev, id: nextIdRef.current++ };
    setEvents((prev) => [entry, ...prev].slice(0, MAX_LOG_ROWS));
    setBitratesHistory((prev) => [...prev, ev.bitrateKbps]);
  }, []);

  const handleStallDuration = useCallback((addedSeconds: number) => {
    setStallCount((prev) => prev + 1);
    setStallSeconds((prev) => prev + addedSeconds);
  }, []);

  const handleApplyHost = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = hostInput.trim();
    if (!trimmed) return;
    setHost(trimmed);
    saveHost(trimmed);
  };

  const qoe = useMemo(
    () => computeQoE(bitratesHistory, stallSeconds),
    [bitratesHistory, stallSeconds]
  );

  const lastChunk = events.length > 0 ? events[0] : null;

  return (
    <main className="shell">
      <header className="masthead">
        <div>
          <h1>Edge Video Viewer</h1>
          <p className="subtitle">
            Play HLS streams from <code>edge1</code> to <code>edge4</code> and inspect cache results.
          </p>
        </div>
        <div className="masthead-actions">
          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
      </header>

      <form className="panel host-bar" onSubmit={handleApplyHost}>
        <label className="host-label" htmlFor="edge-host">
          Edge host
        </label>
        <input
          id="edge-host"
          className="host-input"
          type="text"
          value={hostInput}
          onChange={(e) => setHostInput(e.target.value)}
          placeholder="10.12.146.214"
        />
        <button type="submit" className="btn">
          Apply
        </button>
      </form>

      <VideoPlayer
        src={src}
        videoId={videoId}
        bitrateKbps={bitrateKbps}
        fallbackEdgeId={edge.id}
        onChunkLoaded={handleChunkLoaded}
        onBufferChange={setBufferSeconds}
        onStallDuration={handleStallDuration}
      />

      <Controls
        videoId={videoId}
        edgeId={edgeId}
        bitrateKbps={bitrateKbps}
        onVideoChange={setVideoId}
        onEdgeChange={setEdgeId}
        onBitrateChange={setBitrateKbps}
      />

      <TelemetryStrip
        lastChunk={lastChunk}
        bufferSeconds={bufferSeconds}
        stallCount={stallCount}
        stallSeconds={stallSeconds}
        qoe={qoe}
        chunkCount={bitratesHistory.length}
      />

      <div className="details-grid">
        <EdgeStatsCard edgeId={edge.id} stats={stats} error={statsError} />
        <ChunkLog events={events} onReset={handleReset} />
      </div>
    </main>
  );
}
