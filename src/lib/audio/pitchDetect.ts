/**
 * Autocorrelation-based pitch detector (ACF + parabolic interpolation).
 * Returns the fundamental frequency in Hz, or -1 if no clear pitch is found.
 */
export function autoCorrelate(buf: Float32Array<ArrayBuffer>, sampleRate: number): number {
  const SIZE = buf.length

  let rms = 0
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i]
  rms = Math.sqrt(rms / SIZE)
  if (rms < 0.01) return -1 // too quiet / silence

  // Trim leading/trailing near-silence so the autocorrelation window is centered on signal.
  const threshold = 0.2
  let start = 0
  let end = SIZE - 1
  while (start < SIZE / 2 && Math.abs(buf[start]) < threshold) start++
  while (end > SIZE / 2 && Math.abs(buf[end]) < threshold) end--
  const trimmed = buf.subarray(start, end)
  const n = trimmed.length
  if (n < 8) return -1

  const c = new Float32Array(n)
  for (let lag = 0; lag < n; lag++) {
    let sum = 0
    for (let i = 0; i < n - lag; i++) sum += trimmed[i] * trimmed[i + lag]
    c[lag] = sum
  }

  let d = 0
  while (d < n - 1 && c[d] > c[d + 1]) d++

  let maxVal = -1
  let maxPos = -1
  for (let i = d; i < n; i++) {
    if (c[i] > maxVal) {
      maxVal = c[i]
      maxPos = i
    }
  }
  if (maxPos <= 0) return -1

  // Parabolic interpolation around the peak for sub-sample precision.
  const x1 = c[maxPos - 1] ?? c[maxPos]
  const x2 = c[maxPos]
  const x3 = c[maxPos + 1] ?? c[maxPos]
  const a = (x1 + x3 - 2 * x2) / 2
  const b = (x3 - x1) / 2
  const t0 = a ? maxPos - b / (2 * a) : maxPos

  if (t0 <= 0) return -1
  return sampleRate / t0
}

export interface PitchInfo {
  midi: number
  roundedMidi: number
  cents: number
}

export function pitchInfoFromFrequency(freq: number): PitchInfo {
  const midi = 69 + 12 * Math.log2(freq / 440)
  const roundedMidi = Math.round(midi)
  const cents = Math.round((midi - roundedMidi) * 100)
  return { midi, roundedMidi, cents }
}
