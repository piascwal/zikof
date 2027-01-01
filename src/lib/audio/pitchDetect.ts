/** Lowest pitch looked for, comfortably under the guitar's low E (82.4 Hz). */
const MIN_FREQUENCY = 60
/** Below this level the signal is treated as silence. Phone mics deliver quiet signals without gain control. */
const SILENCE_RMS = 0.003
/** How periodic the signal must be (1 = perfectly) to be reported as a note. */
const MIN_CLARITY = 0.8
/** The first peak this close to the best one is the fundamental; later ones are its multiples. */
const PEAK_RATIO = 0.9

/**
 * Pitch detector based on the normalized square difference function (McLeod).
 * Returns the fundamental frequency in Hz, or -1 if no clear pitch is found.
 */
export function autoCorrelate(buf: Float32Array<ArrayBuffer>, sampleRate: number): number {
  const size = buf.length
  let mean = 0
  for (let i = 0; i < size; i++) mean += buf[i]
  mean /= size

  const x = new Float32Array(size)
  let energy = 0
  for (let i = 0; i < size; i++) {
    x[i] = buf[i] - mean
    energy += x[i] * x[i]
  }
  if (Math.sqrt(energy / size) < SILENCE_RMS) return -1

  // Keep at least a quarter of the window overlapping, whatever the sample rate.
  const maxLag = Math.min(Math.ceil(sampleRate / MIN_FREQUENCY), Math.floor(size * 0.75))
  const nsdf = new Float32Array(maxLag + 1)
  let norm = 2 * energy
  for (let lag = 0; lag <= maxLag; lag++) {
    let sum = 0
    for (let i = 0; i < size - lag; i++) sum += x[i] * x[i + lag]
    nsdf[lag] = norm > 0 ? (2 * sum) / norm : 0
    norm -= x[lag] * x[lag] + x[size - 1 - lag] * x[size - 1 - lag]
  }

  // Highest point of each positive lobe after the one around lag 0.
  const peaks: number[] = []
  let lag = 1
  while (lag < maxLag && nsdf[lag] > 0) lag++
  while (lag < maxLag) {
    while (lag < maxLag && nsdf[lag] <= 0) lag++
    let peak = -1
    while (lag < maxLag && nsdf[lag] > 0) {
      const isMaximum = nsdf[lag] > nsdf[lag - 1] && nsdf[lag] >= nsdf[lag + 1]
      if (isMaximum && (peak < 0 || nsdf[lag] > nsdf[peak])) peak = lag
      lag++
    }
    if (peak > 0) peaks.push(peak)
  }
  if (peaks.length === 0) return -1

  const best = Math.max(...peaks.map((p) => nsdf[p]))
  if (best < MIN_CLARITY) return -1
  const period = peaks.find((p) => nsdf[p] >= best * PEAK_RATIO)!

  // Parabolic interpolation around the peak for sub-sample precision.
  const left = nsdf[period - 1]
  const right = nsdf[period + 1]
  const curvature = left + right - 2 * nsdf[period]
  const offset = curvature ? (left - right) / (2 * curvature) : 0
  return sampleRate / (period + offset)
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
