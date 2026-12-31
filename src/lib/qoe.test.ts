import { describe, expect, it } from "vitest";
import { edgeBaseUrl, playlistUrl } from "./config";
import { computeQoE, formatBytes } from "./qoe";

describe("computeQoE", () => {
  it("matches the Mao et al. formula for constant bitrate with no stalls", () => {
    expect(computeQoE([1000, 1000, 1000], 0)).toBeCloseTo(3.0, 6);
  });

  it("subtracts stall penalty and quality switch penalty", () => {
    // q = [1, 2, 1] => sum=4, switch=2, stall=4.3*1 => 4 - 4.3 - 2 = -2.3
    expect(computeQoE([1000, 2000, 1000], 1)).toBeCloseTo(-2.3, 6);
  });

  it("handles empty bitrate list", () => {
    expect(computeQoE([], 2)).toBeCloseTo(-8.6, 6);
  });
});

describe("config URL helpers", () => {
  it("strips protocol and trailing slashes from host", () => {
    const edge = { id: "edge2", label: "edge2", port: 8002 };
    expect(edgeBaseUrl("http://10.12.146.214/", edge)).toBe("http://10.12.146.214:8002");
    expect(playlistUrl("10.12.146.214", edge, "v001", 2000)).toBe(
      "http://10.12.146.214:8002/videos/v001/2000/playlist.m3u8"
    );
  });
});

describe("formatBytes", () => {
  it("formats bytes, kilobytes, and megabytes", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2.00 MB");
  });
});
