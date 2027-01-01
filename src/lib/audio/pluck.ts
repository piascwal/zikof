export type Timbre = 'steel' | 'nylon' | 'bass'

/** `tone` : brillance conservée à chaque tour. `decay` : durée d'extinction au la2. `softness` : douceur de l'attaque. */
const STRINGS: Record<Timbre, { seconds: number; tone: number; decay: number; softness: number }> = {
  steel: { seconds: 3, tone: 0.64, decay: 5.5, softness: 0.35 },
  nylon: { seconds: 1.8, tone: 0.55, decay: 2.4, softness: 0.68 },
  bass: { seconds: 2, tone: 0.6, decay: 2.2, softness: 0.8 },
}

/**
 * Corde pincée par modélisation physique (Karplus-Strong) : une impulsion de
 * bruit circule dans une boucle dont la longueur fixe la hauteur, et perd ses
 * aigus à chaque tour comme une vraie corde.
 */
export function renderPluck(freq: number, sampleRate: number, timbre: Timbre, take = 0): Float32Array<ArrayBuffer> {
  const { seconds, tone, decay, softness } = STRINGS[timbre]
  const n = Math.floor(sampleRate * seconds)
  const out = new Float32Array(n)

  // Le filtre de la boucle retarde de `1 - blend` échantillon ; le reste est
  // réparti entre un retard entier et un passe-tout fractionnaire (justesse).
  const brightness = Math.min(0.28, freq / 3200)
  const blend = tone + brightness
  const period = sampleRate / freq - (1 - blend)
  let whole = Math.floor(period)
  let frac = period - whole
  if (frac < 0.1) {
    whole -= 1
    frac += 1
  }
  const allpass = (1 - frac) / (1 + frac)
  const t60 = decay * Math.pow(220 / freq, 0.35)
  const loss = Math.pow(0.001, 1 / (freq * t60))

  // Bruit déterministe, adouci (attaque au doigt ou médiator), puis peigne
  // qui creuse les harmoniques selon l'endroit où la corde est attaquée.
  const line = new Float32Array(whole)
  let seed = 48271 + Math.round(freq * 10) + take * 7919
  let smooth = 0
  for (let i = 0; i < whole; i++) {
    seed = (seed * 16807) % 2147483647
    smooth = smooth * softness + (seed / 1073741823.5 - 1) * (1 - softness)
    line[i] = smooth
  }
  const pick = Math.max(1, Math.floor(whole * 0.17))
  const excitation = line.slice()
  let mean = 0
  for (let i = 0; i < whole; i++) {
    line[i] = excitation[i] - 0.85 * excitation[(i - pick + whole) % whole]
    mean += line[i]
  }
  mean /= whole

  let prev = 0
  let apIn = 0
  let apOut = 0
  let idx = 0
  for (let i = 0; i < whole; i++) line[i] -= mean
  let peak = 0
  for (let i = 0; i < n; i++) {
    const x = line[idx]
    out[i] = x
    const filtered = loss * (blend * x + (1 - blend) * prev)
    prev = x
    apOut = allpass * (filtered - apOut) + apIn
    apIn = filtered
    line[idx] = apOut
    idx = idx + 1 === whole ? 0 : idx + 1
    if (i < whole * 4) peak = Math.max(peak, Math.abs(x))
  }

  const scale = peak > 0 ? 1 / peak : 1
  const attack = Math.floor(sampleRate * 0.0015)
  const release = Math.floor(sampleRate * 0.25)
  for (let i = 0; i < n; i++) {
    let g = scale
    if (i < attack) g *= i / attack
    if (i > n - release) g *= (n - i) / release
    out[i] *= g
  }
  return out
}
