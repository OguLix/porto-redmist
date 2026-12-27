/**
 * REDMIST AUDIO PREVIEW ENGINE
 * -------------------------------------------------------------------------
 * Memutar file audio asli (<audio>) jika properti `audioUrl` di data.js diisi.
 * Jika `audioUrl` masih null (tahap demo/recording), otomatis menggunakan
 * Web Audio API untuk mensintesis riff gitar Drop-D, sub-bass, dan breakdown
 * metalcore sesuai karakter tiap track agar pemutar langsung hidup & interaktif.
 */

const PRESETS = {
  kabut: {
    bpm: 138,
    // Drop-D power riff notes (Hz): D2, F2, E2, C2, D2
    riff: [73.42, 73.42, 0, 73.42, 87.31, 73.42, 82.41, 0, 73.42, 73.42, 65.41, 73.42, 110.0, 0, 87.31, 82.41],
    kick: [1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    padFreq: 146.83,
  },
  pecah: {
    bpm: 124,
    // Heavy half-time metalcore breakdown in Drop C#
    riff: [69.3, 0, 69.3, 69.3, 0, 0, 73.42, 0, 69.3, 0, 0, 69.3, 69.3, 0, 82.41, 0],
    kick: [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hat: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    padFreq: 138.59,
  },
  bendera: {
    bpm: 152,
    // Fast melodic metalcore gallop
    riff: [73.42, 73.42, 146.83, 73.42, 87.31, 73.42, 130.81, 73.42, 98.0, 73.42, 110.0, 73.42, 87.31, 82.41, 73.42, 0],
    kick: [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0],
    snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padFreq: 174.61,
  },
}

function makeDistortionCurve(amount = 65) {
  const samples = 256
  const curve = new Float32Array(samples)
  const deg = Math.PI / 180
  for (let i = 0; i < samples; i += 1) {
    const x = (i * 2) / samples - 1
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x))
  }
  return curve
}

export class RedmistAudioEngine {
  constructor(tracks, onStateChange) {
    this.tracks = tracks
    this.onStateChange = onStateChange
    this.currentIndex = 0
    this.isPlaying = false
    this.isMuted = false
    this.currentTime = 0
    this.ctx = null
    this.masterGain = null
    this.distortionCurve = makeDistortionCurve(70)
    this.stepTimer = null
    this.progressTimer = null
    this.stepIndex = 0
    this.audioEl = null
  }

  get currentTrack() {
    return this.tracks[this.currentIndex]
  }

  get duration() {
    if (this.audioEl && Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0) {
      return this.audioEl.duration
    }
    return this.currentTrack.durationSec
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return false
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.isMuted ? 0 : 0.32
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
    return true
  }

  emit() {
    this.onStateChange({
      index: this.currentIndex,
      track: this.currentTrack,
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      currentTime: this.currentTime,
      duration: this.duration,
    })
  }

  selectTrack(index, autoPlay = false) {
    const safeIndex = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length
    this.stopInternal()
    this.currentIndex = safeIndex
    this.currentTime = 0
    this.stepIndex = 0

    if (autoPlay) {
      this.play()
    } else {
      this.emit()
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause()
    } else {
      this.play()
    }
  }

  play() {
    const track = this.currentTrack

    if (track.audioUrl) {
      if (!this.audioEl || this.audioEl.dataset.src !== track.audioUrl) {
        this.audioEl = new Audio(track.audioUrl)
        this.audioEl.dataset.src = track.audioUrl
        this.audioEl.muted = this.isMuted
        this.audioEl.addEventListener('ended', () => this.next(true))
        this.audioEl.addEventListener('timeupdate', () => {
          this.currentTime = this.audioEl.currentTime
          this.emit()
        })
      }
      this.audioEl.currentTime = this.currentTime
      this.audioEl.play().catch(() => {
        // Ignore autoplay rejection if triggered without gesture
      })
      this.isPlaying = true
      this.emit()
      return
    }

    if (!this.ensureContext()) return

    this.isPlaying = true
    const preset = PRESETS[track.preset] || PRESETS.kabut
    const stepMs = (60 / preset.bpm / 4) * 1000

    this.playStep(preset, this.stepIndex)
    this.stepIndex = (this.stepIndex + 1) % 16

    this.stepTimer = window.setInterval(() => {
      if (!this.isPlaying) return
      this.playStep(preset, this.stepIndex)
      this.stepIndex = (this.stepIndex + 1) % 16
    }, stepMs)

    let lastTick = performance.now()
    this.progressTimer = window.setInterval(() => {
      if (!this.isPlaying) return
      const now = performance.now()
      const delta = (now - lastTick) / 1000
      lastTick = now
      this.currentTime += delta
      if (this.currentTime >= track.durationSec) {
        this.next(true)
        return
      }
      this.emit()
    }, 120)

    this.emit()
  }

  pause() {
    this.stopInternal()
    this.emit()
  }

  stopInternal() {
    this.isPlaying = false
    if (this.stepTimer) {
      window.clearInterval(this.stepTimer)
      this.stepTimer = null
    }
    if (this.progressTimer) {
      window.clearInterval(this.progressTimer)
      this.progressTimer = null
    }
    if (this.audioEl) {
      this.audioEl.pause()
    }
  }

  next(autoPlay = this.isPlaying) {
    this.selectTrack(this.currentIndex + 1, autoPlay)
  }

  prev(autoPlay = this.isPlaying) {
    this.selectTrack(this.currentIndex - 1, autoPlay)
  }

  seek(percent) {
    const clamped = Math.max(0, Math.min(100, Number(percent) || 0))
    const targetSec = (clamped / 100) * this.duration
    this.currentTime = targetSec
    this.stepIndex = Math.floor((targetSec * 4) % 16)
    if (this.audioEl) {
      this.audioEl.currentTime = targetSec
    }
    this.emit()
  }

  toggleMute() {
    this.isMuted = !this.isMuted
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.32, this.ctx.currentTime, 0.02)
    }
    if (this.audioEl) {
      this.audioEl.muted = this.isMuted
    }
    this.emit()
  }

  playStep(preset, step) {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const freq = preset.riff[step]

    if (freq > 0) {
      this.triggerGuitarChug(now, freq)
      this.triggerSubBass(now, freq / 2)
    }
    if (preset.kick[step]) {
      this.triggerKick(now)
    }
    if (preset.snare[step]) {
      this.triggerSnare(now)
    }
    if (preset.hat[step]) {
      this.triggerHiHat(now)
    }
    if (step === 0) {
      this.triggerMistPad(now, preset.padFreq)
    }
  }

  triggerGuitarChug(time, freq) {
    const osc1 = this.ctx.createOscillator()
    const osc2 = this.ctx.createOscillator()
    const shaper = this.ctx.createWaveShaper()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()

    osc1.type = 'sawtooth'
    osc2.type = 'sawtooth'
    osc1.frequency.setValueAtTime(freq, time)
    osc2.frequency.setValueAtTime(freq * 1.498, time) // Power chord 5th

    shaper.curve = this.distortionCurve
    shaper.oversample = '2x'

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1650, time)
    filter.Q.setValueAtTime(2.2, time)

    gain.gain.setValueAtTime(0.001, time)
    gain.gain.linearRampToValueAtTime(0.22, time + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.17)

    osc1.connect(shaper)
    osc2.connect(shaper)
    shaper.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    osc1.start(time)
    osc2.start(time)
    osc1.stop(time + 0.18)
    osc2.stop(time + 0.18)
  }

  triggerSubBass(time, freq) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(Math.max(36, freq), time)

    gain.gain.setValueAtTime(0.001, time)
    gain.gain.linearRampToValueAtTime(0.24, time + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.21)
  }

  triggerKick(time) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(145, time)
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09)

    gain.gain.setValueAtTime(0.42, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.15)
  }

  triggerSnare(time) {
    const bufferSize = this.ctx.sampleRate * 0.13
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = this.ctx.createBufferSource()
    noise.buffer = buffer

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1450, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.26, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    noise.start(time)
  }

  triggerHiHat(time) {
    const bufferSize = this.ctx.sampleRate * 0.04
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = this.ctx.createBufferSource()
    noise.buffer = buffer

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.setValueAtTime(6800, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.08, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.038)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    noise.start(time)
  }

  triggerMistPad(time, freq) {
    const osc = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, time)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(620, time)

    gain.gain.setValueAtTime(0.001, time)
    gain.gain.linearRampToValueAtTime(0.075, time + 0.25)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 1.45)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 1.5)
  }
}
