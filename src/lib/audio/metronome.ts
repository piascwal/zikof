import { getAudioContext } from './engine'

const LOOKAHEAD_MS = 25
const SCHEDULE_AHEAD_S = 0.12
/** Écran éteint ou onglet masqué : le navigateur espace les minuteries à 1 s, on prévoit plus large. */
const SCHEDULE_AHEAD_HIDDEN_S = 1.5

/** Generic look-ahead step scheduler (Web Audio "tale of two clocks" pattern). */
export class BeatScheduler {
  bpm = 100
  totalSteps = 4
  /** Steps per quarter-note beat: 1 = quarter notes, 2 = eighth notes. */
  subdivision = 1
  /** Croches ternaires : la deuxième croche de chaque temps arrive au dernier tiers. */
  swing = false
  /** Pas de décompte avant le premier tour, numérotés de -leadIn à -1. */
  leadIn = 0
  onStep: ((step: number, time: number) => void) | null = null

  private timerId: number | null = null
  private nextStepTime = 0
  private currentStep = 0

  get running() {
    return this.timerId !== null
  }

  start(): void {
    if (this.running) return
    const ac = getAudioContext()
    this.currentStep = -this.leadIn
    this.nextStepTime = ac.currentTime + 0.05
    this.timerId = window.setInterval(() => this.scheduler(), LOOKAHEAD_MS)
  }

  stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId)
      this.timerId = null
    }
  }

  private scheduler(): void {
    const ac = getAudioContext()
    const ahead = document.hidden ? SCHEDULE_AHEAD_HIDDEN_S : SCHEDULE_AHEAD_S
    while (this.nextStepTime < ac.currentTime + ahead) {
      if (this.currentStep >= this.totalSteps) this.currentStep = 0
      const secondsPerStep = 60 / this.bpm / this.subdivision
      const late = this.swing && this.currentStep % 2 !== 0 ? secondsPerStep / 3 : 0
      this.onStep?.(this.currentStep, this.nextStepTime + late)
      this.nextStepTime += secondsPerStep
      this.currentStep = this.currentStep + 1 === this.totalSteps ? 0 : this.currentStep + 1
    }
  }
}
