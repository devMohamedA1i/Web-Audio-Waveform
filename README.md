# web-audio-waveform

PCM peak extractor and SVG/Canvas waveform data generator for browser audio tools.
A TypeScript package for browser-first web applications and edge runtimes that runs locally, with a test suite designed to pass completely offline.

## Problem

Rendering waveforms from raw samples requires bucketed min/max peaks, not millions of points. This package reduces PCM to drawable peaks and renders SVG or canvas bars.

## Quickstart

1. Install:

```bash
npm install
```

2. Build peaks:

```ts
import { extractPeaks, peaksToSvg } from 'web-audio-waveform';

const peaks = extractPeaks(channelData, 200);
const svg = peaksToSvg(peaks, 800, 120);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Samples are bucketed into min/max/RMS/peak summaries. Normalization scales to the loudest peak. SVG output is a single stroked path; canvas drawing works against any CanvasRenderingContext2D-shaped object.

## Usage

```ts
drawWaveform(ctx, peaks, canvas.width, canvas.height);
```

Exports are `extractPeaks`, `summarizePcm`, `normalizePeaks`, `peaksToSvgPath`, `peaksToSvg`, and `drawWaveform`.

## License

Apache-2.0. See [LICENSE](LICENSE).
