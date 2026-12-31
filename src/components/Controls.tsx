import { BITRATE_LEVELS, EDGES, VIDEO_IDS } from "../lib/config";
import type { BitrateKbps } from "../types";

interface ControlsProps {
  videoId: string;
  edgeId: string;
  bitrateKbps: BitrateKbps;
  onVideoChange: (id: string) => void;
  onEdgeChange: (id: string) => void;
  onBitrateChange: (br: BitrateKbps) => void;
}

export function Controls({
  videoId,
  edgeId,
  bitrateKbps,
  onVideoChange,
  onEdgeChange,
  onBitrateChange,
}: ControlsProps) {
  return (
    <section className="panel controls-panel" aria-label="Stream controls">
      <div className="control-group">
        <span className="control-label" id="clip-label">
          Clip
        </span>
        <div className="seg-group" role="group" aria-labelledby="clip-label">
          {VIDEO_IDS.map((id) => {
            const active = id === videoId;
            return (
              <button
                key={id}
                type="button"
                className={active ? "seg-btn active" : "seg-btn"}
                aria-pressed={active}
                onClick={() => onVideoChange(id)}
              >
                {id}
              </button>
            );
          })}
        </div>
      </div>

      <div className="control-group">
        <span className="control-label" id="edge-label">
          Edge
        </span>
        <div className="seg-group" role="group" aria-labelledby="edge-label">
          {EDGES.map((edge) => {
            const active = edge.id === edgeId;
            return (
              <button
                key={edge.id}
                type="button"
                className={active ? "seg-btn active" : "seg-btn"}
                aria-pressed={active}
                onClick={() => onEdgeChange(edge.id)}
              >
                {edge.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="control-group">
        <span className="control-label" id="bitrate-label">
          Bitrate
        </span>
        <div className="seg-group" role="group" aria-labelledby="bitrate-label">
          {BITRATE_LEVELS.map((br) => {
            const active = br === bitrateKbps;
            return (
              <button
                key={br}
                type="button"
                className={active ? "seg-btn active" : "seg-btn"}
                aria-pressed={active}
                onClick={() => onBitrateChange(br)}
              >
                {br} kbps
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
