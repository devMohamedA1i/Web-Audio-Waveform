export interface PeakBucket {
  min: number;
  max: number;
  rms: number;
  peak: number;
}

export function summarizePcm(samples: ArrayLike<number>): { peak: number; rms: number; durationSecondsAtSampleRate?: undefined } {
  let peak = 0;
  let sumSquares = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const value = samples[i] ?? 0;
    peak = Math.max(peak, Math.abs(value));
    sumSquares += value * value;
  }
  return { peak, rms: samples.length ? Math.sqrt(sumSquares / samples.length) : 0 };
}

export function extractPeaks(samples: ArrayLike<number>, buckets: number): PeakBucket[] {
  if (buckets < 1) throw new Error("buckets must be positive");
  const out: PeakBucket[] = [];
  const size = Math.max(1, Math.floor(samples.length / buckets));
  for (let b = 0; b < buckets; b += 1) {
    let min = Infinity, max = -Infinity, sum = 0, count = 0;
    const start = b * size;
    const end = b === buckets - 1 ? samples.length : Math.min(samples.length, start + size);
    for (let i = start; i < end; i += 1) {
      const v = samples[i] ?? 0;
      min = Math.min(min, v); max = Math.max(max, v); sum += v * v; count += 1;
    }
    if (count === 0) { out.push({ min: 0, max: 0, rms: 0, peak: 0 }); continue; }
    out.push({ min, max, rms: Math.sqrt(sum / count), peak: Math.max(Math.abs(min), Math.abs(max)) });
  }
  return out;
}

export function peaksToSvgPath(peaks: PeakBucket[], width: number, height: number): string {
  if (!peaks.length) return "";
  const mid = height / 2;
  const step = width / peaks.length;
  const commands: string[] = [];
  peaks.forEach((peak, i) => {
    const x = Math.round(i * step);
    const y1 = Math.round(mid - peak.max * mid);
    const y2 = Math.round(mid - peak.min * mid);
    commands.push(`M${x} ${y1}V${Math.max(y1 + 1, y2)}`);
  });
  return commands.join(" ");
}

export function peaksToSvg(peaks: PeakBucket[], width: number, height: number, color = "#38bdf8"): string {
  const path = peaksToSvgPath(peaks, width, height);
  return `<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"${width}\" height=\"${height}\" viewBox=\"0 0 ${width} ${height}\"><path d=\"${path}\" stroke=\"${color}\" fill=\"none\"/></svg>`;
}

export interface CanvasLike {
  fillStyle: string;
  fillRect(x: number, y: number, w: number, h: number): void;
}

export function drawWaveform(ctx: CanvasLike, peaks: PeakBucket[], width: number, height: number, color = "#38bdf8") {
  ctx.fillStyle = color;
  const mid = height / 2;
  const step = Math.max(1, width / Math.max(1, peaks.length));
  peaks.forEach((peak, i) => {
    const barHeight = Math.max(1, (peak.max - peak.min) * mid);
    ctx.fillRect(i * step, mid - peak.max * mid, Math.max(1, step - 1), barHeight);
  });
}

export function normalizePeaks(peaks: PeakBucket[]): PeakBucket[] {
  const maxPeak = Math.max(0, ...peaks.map((p) => p.peak));
  if (!maxPeak) return peaks;
  return peaks.map((p) => ({
    min: p.min / maxPeak,
    max: p.max / maxPeak,
    rms: p.rms / maxPeak,
    peak: p.peak / maxPeak,
  }));
}
