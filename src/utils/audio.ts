// Chinese TTS + Synthesized Duolingo-style Web Audio Sound Effects

let cachedVoice: SpeechSynthesisVoice | null = null;
let globalSpeechRate = 0.72; // Beginner-friendly clear default speed

export function setGlobalSpeechRate(rate: number) {
  globalSpeechRate = Math.max(0.4, Math.min(1.2, rate));
}

export function getGlobalSpeechRate(): number {
  return globalSpeechRate;
}

function pickChineseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedVoice;

  const preferredOrder = [
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase() === 'zh-cn' && /tingting|xiaoxiao|google|meijia|sinji|yu-shu/i.test(v.name),
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase() === 'zh-cn',
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith('zh-hans'),
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith('zh')
  ];

  for (const matcher of preferredOrder) {
    const found = voices.find(matcher);
    if (found) {
      cachedVoice = found;
      return found;
    }
  }
  return null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    pickChineseVoice();
  };
}

export function speakChinese(
  text: string,
  options?: { slow?: boolean; rate?: number; onEnd?: () => void }
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    options?.onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickChineseVoice();
    if (voice) utter.voice = voice;
    utter.lang = 'zh-CN';
    const rate = options?.rate ?? (options?.slow ? 0.45 : globalSpeechRate);
    utter.rate = rate;
    utter.pitch = 1.0;

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      options?.onEnd?.();
    };

    if (options?.onEnd) {
      utter.onend = finish;
      utter.onerror = finish;
      // Safety timer in case mobile Safari skips onend
      const estMs = Math.max(2200, Math.round((text.length * 320) / Math.max(0.4, rate)) + 1200);
      window.setTimeout(finish, estMs);
    }

    window.speechSynthesis.speak(utter);
  } catch {
    options?.onEnd?.();
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/** Call synchronously inside a user tap handler to unlock iOS Safari speechSynthesis & AudioContext */
export function primeSpeech() {
  if (typeof window === 'undefined') return;
  getCtx();
  if ('speechSynthesis' in window) {
    try {
      pickChineseVoice();
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.rate = 2;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }
}

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq: number, startOffset: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.14) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSFX(kind: 'correct' | 'wrong' | 'complete' | 'click' | 'cheer', enabled = true) {
  if (!enabled) return;
  switch (kind) {
    case 'correct':
      tone(587.33, 0, 0.14, 'triangle', 0.15);
      tone(880.0, 0.09, 0.24, 'triangle', 0.16);
      break;
    case 'wrong':
      tone(220, 0, 0.14, 'sawtooth', 0.08);
      tone(175, 0.1, 0.2, 'sawtooth', 0.08);
      break;
    case 'complete':
      tone(523.25, 0, 0.14, 'triangle', 0.15);
      tone(659.25, 0.1, 0.14, 'triangle', 0.15);
      tone(783.99, 0.2, 0.16, 'triangle', 0.16);
      tone(1046.5, 0.31, 0.38, 'triangle', 0.18);
      break;
    case 'cheer':
      tone(659.25, 0, 0.1, 'sine', 0.12);
      tone(987.77, 0.08, 0.18, 'sine', 0.12);
      break;
    case 'click':
      tone(520, 0, 0.04, 'sine', 0.06);
      break;
  }
}
