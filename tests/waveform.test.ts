import { describe, expect, it, vi } from "vitest";
import { drawWaveform, extractPeaks, normalizePeaks, peaksToSvg, summarizePcm } from "../src/waveform";

describe("waveform peaks", () => {
  it("summarizes PCM", () => {
    const summary = summarizePcm([-1, 0.5, 0.25]);
    expect(summary.peak).toBe(1);
    expect(summary.rms).toBeGreaterThan(0.5);
  });

  it("extracts buckets and normalizes", () => {
    const peaks = extractPeaks([-1, 0, 1, 0.5], 2);
    expect(peaks).toHaveLength(2);
    expect(peaks[0]?.min).toBe(-1);
    expect(normalizePeaks(peaks)[0]?.peak).toBe(1);
  });

  it("renders svg and draws to canvas-like ctx", () => {
    const peaks = extractPeaks([-0.5, 0.5], 1);
    expect(peaksToSvg(peaks, 100, 40)).toContain("<svg");
    const ctx = { fillStyle: "", fillRect: vi.fn() };
    drawWaveform(ctx as any, peaks, 100, 40);
    expect(ctx.fillRect).toHaveBeenCalled();
  });
});
