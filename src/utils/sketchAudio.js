/**
 * Subtle, opt-in Web Audio synthesizer modeled after a fine felt-tip / graphite
 * pen gliding over textured cotton paper.
 *
 * AudioContext is never created or resumed until the user explicitly enables sound.
 */

const MAX_STROKE_GAIN = 0.048
const IDLE_SILENCE_MS = 95

/**
 * Build a 3-second seamless noise buffer with pink/brown tilt and gentle
 * paper-fiber micro-modulation so it reads as tactile paper friction rather
 * than flat electronic static.
 */
function createPaperTextureBuffer(ctx) {
  const durationSeconds = 3
  const sampleRate = ctx.sampleRate
  const length = Math.floor(sampleRate * durationSeconds)
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)

  // Paul Kellet's refined pink-noise filter state
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  let grainEnv = 0.5

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1

    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.96900 * b2 + white * 0.1538520
    b3 = 0.86650 * b3 + white * 0.3104856
    b4 = 0.55000 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.0168980
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085
    b6 = white * 0.115926

    // Organic fiber-tooth modulation (~18-45 Hz micro-variation)
    const fiber =
      0.72 +
      0.18 * Math.sin((i / sampleRate) * Math.PI * 2 * 23) +
      0.1 * Math.sin((i / sampleRate) * Math.PI * 2 * 41)

    // Smooth random walk envelope for natural nib-pressure micro-fluctuation
    grainEnv = grainEnv * 0.994 + (0.45 + Math.random() * 0.55) * 0.006

    data[i] = pink * fiber * grainEnv
  }

  // Cross-fade first and last 512 samples for click-free looping
  const fadeSamples = Math.min(512, Math.floor(length / 8))
  for (let i = 0; i < fadeSamples; i++) {
    const t = i / fadeSamples
    const tailIndex = length - fadeSamples + i
    data[i] = data[i] * t + data[tailIndex] * (1 - t)
  }

  return buffer
}

export function createSketchAudioController() {
  let ctx = null
  let source = null
  let bodyBandpass = null
  let toothBandpass = null
  let masterGain = null
  let lfo = null
  let enabled = false
  let idleTimer = null

  function ensureGraph() {
    if (ctx) return true
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return false

    ctx = new AudioCtx()
    const buffer = createPaperTextureBuffer(ctx)

    source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    // Remove low rumble & harsh upper static
    const highpass = ctx.createBiquadFilter()
    highpass.type = 'highpass'
    highpass.frequency.value = 340
    highpass.Q.value = 0.65

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 2500
    lowpass.Q.value = 0.7

    // Warm paper body resonance
    bodyBandpass = ctx.createBiquadFilter()
    bodyBandpass.type = 'bandpass'
    bodyBandpass.frequency.value = 980
    bodyBandpass.Q.value = 1.15

    // Delicate nib-tooth sheen
    toothBandpass = ctx.createBiquadFilter()
    toothBandpass.type = 'bandpass'
    toothBandpass.frequency.value = 1950
    toothBandpass.Q.value = 1.6

    const toothGain = ctx.createGain()
    toothGain.gain.value = 0.28

    masterGain = ctx.createGain()
    masterGain.gain.value = 0

    // Slow organic drift on filter cutoff so strokes never sound static
    lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 3.8
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 140
    lfo.connect(lfoGain)
    lfoGain.connect(bodyBandpass.frequency)

    source.connect(highpass)
    highpass.connect(lowpass)

    lowpass.connect(bodyBandpass)
    bodyBandpass.connect(masterGain)

    lowpass.connect(toothBandpass)
    toothBandpass.connect(toothGain)
    toothGain.connect(masterGain)

    masterGain.connect(ctx.destination)

    source.start()
    lfo.start()
    return true
  }

  function silenceImmediately(timeConstant = 0.04) {
    if (!ctx || !masterGain) return
    masterGain.gain.setTargetAtTime(0, ctx.currentTime, timeConstant)
  }

  async function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled)

    if (!enabled) {
      if (idleTimer) {
        clearTimeout(idleTimer)
        idleTimer = null
      }
      silenceImmediately(0.03)
      return false
    }

    const ready = ensureGraph()
    if (!ready) {
      enabled = false
      return false
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
      } catch {
        enabled = false
        return false
      }
    }

    return true
  }

  /**
   * Sync pen sound intensity and brightness to active scroll velocity.
   * @param {number} velocityPxPerSec - ScrollTrigger.getVelocity()
   * @param {boolean} isDrawingActive - True only while SVG paths are actively sketching
   */
  function updateFromScroll(velocityPxPerSec, isDrawingActive) {
    if (!enabled || !ctx || !masterGain) return

    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = null
    }

    const speed = Math.abs(velocityPxPerSec || 0)
    if (!isDrawingActive || speed < 22) {
      silenceImmediately(0.045)
      return
    }

    const normalized = Math.min(1, Math.pow(speed / 1350, 0.72))
    const targetGain = MAX_STROKE_GAIN * normalized
    const now = ctx.currentTime

    masterGain.gain.setTargetAtTime(targetGain, now, 0.035)
    bodyBandpass.frequency.setTargetAtTime(860 + normalized * 420, now, 0.05)
    toothBandpass.frequency.setTargetAtTime(1750 + normalized * 550, now, 0.05)

    idleTimer = setTimeout(() => {
      silenceImmediately(0.05)
    }, IDLE_SILENCE_MS)
  }

  function destroy() {
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = null
    }
    if (source) {
      try {
        source.stop()
      } catch {
        // Ignore already-stopped source
      }
    }
    if (lfo) {
      try {
        lfo.stop()
      } catch {
        // Ignore already-stopped oscillator
      }
    }
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {})
    }
    ctx = null
    source = null
    bodyBandpass = null
    toothBandpass = null
    masterGain = null
    lfo = null
    enabled = false
  }

  return {
    setEnabled,
    updateFromScroll,
    silence: () => silenceImmediately(0.03),
    destroy,
  }
}
