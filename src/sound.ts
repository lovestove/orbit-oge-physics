// Tiny procedural Web Audio synthesizer for gentle cozy feedback. Zero external files.
let ctx: AudioContext | null = null
let enabled = false

export function setSoundEnabled(value: boolean) {
  enabled = value
}

function getCtx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone(freq: number, dur: number, startOffset = 0, vol = 0.045, type: OscillatorType = 'sine') {
  const c = getCtx()
  if (!c) return
  const t = c.currentTime + startOffset
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.018)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(t)
  osc.stop(t + dur + 0.03)
}

export function playTap() {
  tone(520, 0.06, 0, 0.025, 'triangle')
}

export function playPet() {
  tone(587.3, 0.14, 0, 0.035, 'sine')
  tone(784, 0.18, 0.08, 0.03, 'sine')
}

export function playCorrect() {
  tone(523.25, 0.18, 0, 0.04, 'sine')
  tone(659.25, 0.22, 0.08, 0.04, 'sine')
  tone(783.99, 0.34, 0.16, 0.035, 'sine')
}

export function playGentle() {
  tone(392, 0.2, 0, 0.028, 'triangle')
  tone(349.23, 0.26, 0.1, 0.024, 'triangle')
}

export function playDiscovery() {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((n, i) => tone(n, 0.35, i * 0.085, 0.035, 'sine'))
}

export function playRegion() {
  tone(440, 0.25, 0, 0.03, 'sine')
  tone(554.37, 0.28, 0.07, 0.03, 'sine')
  tone(659.25, 0.35, 0.14, 0.03, 'sine')
}
