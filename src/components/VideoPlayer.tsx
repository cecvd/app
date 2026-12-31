import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";
import type { BitrateKbps, CacheResult, ChunkEvent } from "../types";

interface VideoPlayerProps {
  src: string;
  videoId: string;
  bitrateKbps: BitrateKbps;
  fallbackEdgeId: string;
  onChunkLoaded: (event: Omit<ChunkEvent, "id">) => void;
  onBufferChange: (bufferSeconds: number) => void;
  onStallDuration: (addedSeconds: number) => void;
}

function getHeader(xhr: XMLHttpRequest | undefined, name: string): string {
  if (!xhr || typeof xhr.getResponseHeader !== "function") {
    return "";
  }
  try {
    return xhr.getResponseHeader(name)?.trim() ?? "";
  } catch {
    return "";
  }
}

export function VideoPlayer({
  src,
  videoId,
  bitrateKbps,
  fallbackEdgeId,
  onChunkLoaded,
  onBufferChange,
  onStallDuration,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stallStartRef = useRef<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"hls.js" | "native" | "unsupported">("hls.js");

  // Keep latest callbacks in refs so switching telemetry handlers does not reload HLS.
  const callbacksRef = useRef({
    onChunkLoaded,
    onBufferChange,
    onStallDuration,
    videoId,
    bitrateKbps,
    fallbackEdgeId,
  });
  callbacksRef.current = {
    onChunkLoaded,
    onBufferChange,
    onStallDuration,
    videoId,
    bitrateKbps,
    fallbackEdgeId,
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setError(null);
    stallStartRef.current = null;

    if (Hls.isSupported()) {
      setMode("hls.js");
      const hls = new Hls({
        enableWorker: true,
        maxBufferLength: 30,
        maxMaxBufferLength: 30,
      });

      hls.on(Hls.Events.FRAG_LOADED, (_evt, data) => {
        const { frag, networkDetails } = data;
        if (frag.sn === "initSegment") {
          return;
        }
        const stats = frag.stats;
        const xhr = networkDetails instanceof XMLHttpRequest ? networkDetails : undefined;
        const rawCache = getHeader(xhr, "X-Cache").toUpperCase();
        const cacheResult: CacheResult = rawCache === "HIT" || rawCache === "MISS" ? rawCache : "";
        const edgeId = getHeader(xhr, "X-Edge-Id") || callbacksRef.current.fallbackEdgeId;
        const latencyMs =
          stats && typeof stats.loading?.end === "number" && typeof stats.loading?.start === "number"
            ? Math.max(0, stats.loading.end - stats.loading.start)
            : 0;
        const bytes = stats?.total ?? 0;

        callbacksRef.current.onChunkLoaded({
          ts: Date.now(),
          videoId: callbacksRef.current.videoId,
          bitrateKbps: callbacksRef.current.bitrateKbps,
          chunkIndex: typeof frag.sn === "number" ? frag.sn : 0,
          edgeId,
          cacheResult,
          latencyMs,
          bytes,
        });
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data.fatal) {
          setError(`Stream error (${data.details}). Check that the edge is reachable and CORS is enabled.`);
        }
      });

      hls.loadSource(src);
      hls.attachMedia(video);

      return () => {
        hls.destroy();
      };
    }

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      setMode("native");
      video.src = src;
      const onError = () => {
        setError("Stream failed to load in native player. Check the host and edge port.");
      };
      video.addEventListener("error", onError);
      return () => {
        video.removeEventListener("error", onError);
        video.removeAttribute("src");
        video.load();
      };
    }

    setMode("unsupported");
    setError("This browser cannot play HLS video.");
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateBuffer = () => {
      if (video.buffered.length === 0) {
        callbacksRef.current.onBufferChange(0);
        return;
      }
      const now = video.currentTime;
      let ahead = 0;
      for (let i = 0; i < video.buffered.length; i++) {
        const start = video.buffered.start(i);
        const end = video.buffered.end(i);
        if (now >= start && now <= end) {
          ahead = end - now;
          break;
        }
      }
      callbacksRef.current.onBufferChange(Math.max(0, ahead));
    };

    const onWaiting = () => {
      if (stallStartRef.current === null && !video.paused && !video.ended) {
        stallStartRef.current = performance.now();
      }
    };

    const finishStall = () => {
      if (stallStartRef.current !== null) {
        const sec = (performance.now() - stallStartRef.current) / 1000;
        stallStartRef.current = null;
        if (sec > 0.05) {
          callbacksRef.current.onStallDuration(sec);
        }
      }
    };

    const timer = window.setInterval(updateBuffer, 250);
    video.addEventListener("progress", updateBuffer);
    video.addEventListener("timeupdate", updateBuffer);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", finishStall);
    video.addEventListener("canplay", finishStall);
    video.addEventListener("pause", finishStall);

    return () => {
      window.clearInterval(timer);
      video.removeEventListener("progress", updateBuffer);
      video.removeEventListener("timeupdate", updateBuffer);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", finishStall);
      video.removeEventListener("canplay", finishStall);
      video.removeEventListener("pause", finishStall);
    };
  }, []);

  return (
    <div className="player-wrap">
      <div className="player-frame">
        <video
          ref={videoRef}
          className="player-video"
          controls
          playsInline
          preload="metadata"
          aria-label={`Playing ${videoId} at ${bitrateKbps} kbps`}
        />
        {error && (
          <div className="player-error" role="alert">
            {error}
          </div>
        )}
      </div>
      <div className="player-meta">
        <span>
          Source: <code>{src}</code>
        </span>
        <span className="muted">
          Player: {mode === "native" ? "native HLS (chunk headers hidden by browser)" : mode}
        </span>
      </div>
    </div>
  );
}
