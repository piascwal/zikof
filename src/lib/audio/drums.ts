export type Drum = 'kick' | 'snare' | 'rim' | 'hat' | 'ride' | 'crash'

type Synth = (sampleRate: number) => Float32Array<ArrayBuffer>

/** Bruit blanc reproductible. */
function noise(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 1073741823.5) - 1
}

/** Rend `seconds` de son, ramène la crête à `peak` et évite le clic de fin. */
function render(seconds: number, peak: number, sample: (t: number, i: number) => number): Synth {
  return (rate) => {
    const n = Math.floor(seconds * rate)
    const out = new Float32Array(n)
    let max = 0
    for (let i = 0; i < n; i++) {
      out[i] = sample(i / rate, i)
      max = Math.max(max, Math.abs(out[i]))
    }
    const fade = Math.floor(rate * 0.01)
    for (let i = 0; i < n; i++) out[i] *= (peak / (max || 1)) * Math.min(1, (n - i) / fade)
    return out
  }
}

/** Passe-haut simple (différence), appliqué deux fois pour les cymbales. */
function sizzle(seed: number) {
  const next = noise(seed)
  let a = 0
  let b = 0
  return () => {
    const x = next()
    const d = x - a
    a = x
    const y = d - b
    b = d
    return y
  }
}

/** Partiels inharmoniques carrés : le côté métallique d'une cymbale. */
const METAL = [3170, 4210, 5430, 6790, 8210]
const metal = (t: number) => METAL.reduce((sum, f) => sum + Math.sign(Math.sin(2 * Math.PI * f * t)), 0) / METAL.length

/** Batterie de synthèse : rien à télécharger, disponible hors connexion. */
export const DRUM_SYNTHS: Record<Drum, Synth> = {
  kick: (rate) => {
    const click = noise(11)
    // La hauteur tombe de 165 à 52 Hz : la phase est l'intégrale de cette chute.
    return render(0.34, 0.95, (t) => {
      const phase = 2 * Math.PI * (52 * t + (113 / 32) * (1 - Math.exp(-32 * t)))
      return Math.tanh(1.8 * Math.sin(phase) * Math.exp(-t * 10)) + 0.25 * click() * Math.exp(-t * 350)
    })(rate)
  },
  snare: (rate) => {
    const wires = noise(23)
    let low = 0
    return render(0.26, 0.62, (t) => {
      const x = wires()
      low += (x - low) * 0.25
      const body = Math.sin(2 * Math.PI * 186 * t) * Math.exp(-t * 28) + 0.5 * Math.sin(2 * Math.PI * 331 * t) * Math.exp(-t * 36)
      return body * 0.8 + (x - low) * 0.9 * Math.exp(-t * 19)
    })(rate)
  },
  rim: render(0.06, 0.4, (t) => (Math.sin(2 * Math.PI * 1720 * t) + 0.7 * Math.sin(2 * Math.PI * 480 * t)) * Math.exp(-t * 95)),
  hat: (rate) => {
    const s = sizzle(37)
    return render(0.07, 0.2, (t) => (s() + 0.5 * metal(t)) * Math.exp(-t * 70))(rate)
  },
  ride: (rate) => {
    const s = sizzle(41)
    return render(0.5, 0.18, (t) => s() * Math.exp(-t * 30) + 0.8 * metal(t) * (0.6 * Math.exp(-t * 40) + 0.25 * Math.exp(-t * 7)))(rate)
  },
  crash: (rate) => {
    const s = sizzle(53)
    return render(1.5, 0.3, (t) => (s() + 0.35 * metal(t)) * Math.exp(-t * 3.4))(rate)
  },
}
