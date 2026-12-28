// Native Web Audio SFX + Web Speech TTS (id-ID); zero external dependencies.

let muted = false
let audioCtx: AudioContext | null = null

export function isMuted(): boolean {
  return muted
}

export function setMuted(next: boolean): void {
  muted = next
  console.log(`[audio] muted = ${muted}`)
  if (muted) stopSpeech()
}

export function toggleMuted(): boolean {
  setMuted(!muted)
  return muted
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) {
    console.warn('[audio] Web Audio API not supported in this browser')
    return null
  }
  if (!audioCtx) {
    audioCtx = new Ctx()
    console.log(`[audio] AudioContext created (state: ${audioCtx.state})`)
  }
  return audioCtx
}

type ToneSpec = {
  freq: number
  startOffset: number
  duration: number
  type?: OscillatorType
  gainPeak?: number
}

function playSequence(label: string, tones: ToneSpec[]): void {
  if (muted) {
    console.log(`[audio] skip SFX "${label}" (muted)`)
    return
  }
  const ctx = getAudioContext()
  if (!ctx) return

  const schedule = () => {
    console.log(`[audio] play SFX "${label}" (state: ${ctx.state})`)
    for (const t of tones) {
      const now = ctx.currentTime + t.startOffset
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = t.type ?? 'triangle'
      osc.frequency.setValueAtTime(t.freq, now)
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(t.gainPeak ?? 0.28, now + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, now + t.duration)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + t.duration + 0.02)
    }
  }

  // Wait for resume() so tones aren't dropped on the first user gesture
  if (ctx.state === 'suspended') {
    console.log(`[audio] resuming suspended AudioContext for "${label}"...`)
    ctx.resume().then(schedule).catch((err) => {
      console.error('[audio] AudioContext resume failed:', err)
    })
  } else {
    schedule()
  }
}

export function playCorrect(): void {
  playSequence('correct', [
    { freq: 523.25, startOffset: 0, duration: 0.16, gainPeak: 0.28 }, // C5
    { freq: 659.25, startOffset: 0.1, duration: 0.18, gainPeak: 0.28 }, // E5
    { freq: 783.99, startOffset: 0.2, duration: 0.3, gainPeak: 0.3 }, // G5
  ])
}

export function playWrong(): void {
  playSequence('wrong', [
    { freq: 280, startOffset: 0, duration: 0.14, type: 'sine', gainPeak: 0.24 },
    { freq: 210, startOffset: 0.11, duration: 0.22, type: 'sine', gainPeak: 0.22 },
  ])
}

export function playCelebration(): void {
  playSequence('celebration', [
    { freq: 523.25, startOffset: 0, duration: 0.14, gainPeak: 0.26 }, // C5
    { freq: 659.25, startOffset: 0.12, duration: 0.14, gainPeak: 0.26 }, // E5
    { freq: 783.99, startOffset: 0.24, duration: 0.16, gainPeak: 0.28 }, // G5
    { freq: 1046.5, startOffset: 0.38, duration: 0.36, gainPeak: 0.3 }, // C6
  ])
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    console.log('[audio] stopping speech')
    window.speechSynthesis.cancel()
  }
}

export function speak(text: string): void {
  if (muted) {
    console.log(`[audio] skip TTS "${text}" (muted)`)
    return
  }
  if (!text.trim()) return
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('[audio] Web Speech API (speechSynthesis) not supported in this browser')
    return
  }

  const synth = window.speechSynthesis
  const voices = synth.getVoices()
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase() === 'id-id') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('id'))

  console.log(
    `[audio] speak "${text}" | voices=${voices.length} | selected=${matchedVoice ? `${matchedVoice.name} (${matchedVoice.lang})` : 'default (no id-ID voice found)'}`
  )

  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = matchedVoice?.lang ?? 'id-ID'
  if (matchedVoice) utter.voice = matchedVoice
  utter.rate = 0.9 // slightly slower for PAUD/TK comprehension
  utter.volume = 1

  utter.onstart = () => console.log(`[audio] TTS started: "${text}"`)
  utter.onend = () => console.log(`[audio] TTS ended: "${text}"`)
  utter.onerror = (e) => console.error(`[audio] TTS error for "${text}":`, e.error, e)

  // Avoid calling cancel() on the same tick as speak() when idle — Chromium can drop the utterance
  if (synth.speaking || synth.pending) {
    synth.cancel()
    setTimeout(() => synth.speak(utter), 50)
  } else {
    synth.speak(utter)
  }
}
