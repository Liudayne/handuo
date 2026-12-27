// HD Gemini Neural Chinese Voice (Aoede) + Graceful Browser TTS Fallback + Synthesized Web Audio SFX

let cachedVoice: SpeechSynthesisVoice | null = null;
let globalSpeechRate = 0.72; // Beginner-friendly clear default speed
let speakSeq = 0;

// Singleton HTMLAudioElement unlocked synchronously on user gesture so iOS Safari allows async playback!
let sharedAudio: HTMLAudioElement | null = null;
let audioElUnlocked = false;
const hdAudioCache = new Map<string, { url: string; provider: string }>(); // voice::text -> { url, provider }
const inFlightHdAudio = new Map<string, Promise<{ url: string | null; provider?: string; reason?: string }>>();
const MAX_CLIENT_AUDIO_CACHE = 120;

// Valid 44-byte 1-sample silent WAV used to unlock iOS Safari <audio> inside tap handlers
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.setAttribute('playsinline', 'true');
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

export function setGlobalSpeechRate(rate: number) {
  globalSpeechRate = Math.max(0.4, Math.min(1.2, rate));
}

export function getGlobalSpeechRate(): number {
  return globalSpeechRate;
}

export type TutorVoiceProvider = 'native' | 'elevenlabs' | 'ai-hd';

function mapHdPlaybackRate(slow?: boolean, customRate?: number, bilingual?: boolean): number {
  if (slow) return bilingual ? 0.80 : 0.76;
  const r = customRate ?? globalSpeechRate;
  if (bilingual) {
    // Natural crisp conversational speed (no double-slowdown!)
    if (r <= 0.6) return 0.90;
    if (r <= 0.8) return 1.0;
    return 1.08;
  }
  // Pure Mandarin playback: clear tone recognition without dragging
  if (r <= 0.6) return 0.84;
  if (r <= 0.8) return 0.94;
  return 1.02;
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

function pickVietnameseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang.toLowerCase().startsWith('vi')) || null;
}

function speakWithBrowserFallback(
  text: string,
  seq: number,
  options?: { slow?: boolean; rate?: number; onEnd?: () => void; bilingual?: boolean }
) {
  if (seq !== speakSeq) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    options?.onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const hasChinese = /[\u4e00-\u9fff]/.test(text);
    const hasVietnamese = /[a-zăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(text);

    // If bilingual (both Vietnamese & Chinese), split cleanly into segments so VI reads in vi-VN and ZH reads in zh-CN!
    if ((options?.bilingual || (hasVietnamese && hasChinese)) && hasChinese && hasVietnamese) {
      const segments = text
        .split(/([\u4e00-\u9fff0-9，。！？、]+)/g)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && /[a-z\u00c0-\u1ef9\u4e00-\u9fff]/i.test(s));

      if (segments.length > 0) {
        let idx = 0;
        let finished = false;
        const finishAll = () => {
          if (finished) return;
          finished = true;
          if (seq === speakSeq) options?.onEnd?.();
        };

        const speakNext = () => {
          if (seq !== speakSeq || idx >= segments.length) {
            finishAll();
            return;
          }
          const part = segments[idx++];
          const isZh = /[\u4e00-\u9fff]/.test(part);
          const u = new SpeechSynthesisUtterance(part);
          if (isZh) {
            const zhV = pickChineseVoice();
            if (zhV) u.voice = zhV;
            u.lang = 'zh-CN';
            u.rate = options?.slow ? 0.5 : globalSpeechRate;
          } else {
            const viV = pickVietnameseVoice();
            if (viV) u.voice = viV;
            u.lang = 'vi-VN';
            u.rate = 1.02;
          }
          u.pitch = 1.0;
          u.onend = () => speakNext();
          u.onerror = () => speakNext();
          window.speechSynthesis.speak(u);
        };

        // Safety timer in case mobile Safari drops onend
        if (options?.onEnd) {
          window.setTimeout(finishAll, Math.max(4000, text.length * 170 + 2000));
        }
        speakNext();
        return;
      }
    }

    const utter = new SpeechSynthesisUtterance(text);
    if (options?.bilingual || (hasVietnamese && !hasChinese)) {
      const viVoice = pickVietnameseVoice();
      if (viVoice) utter.voice = viVoice;
      utter.lang = 'vi-VN';
      utter.rate = options?.slow ? 0.78 : 1.02;
    } else {
      const voice = pickChineseVoice();
      if (voice) utter.voice = voice;
      utter.lang = 'zh-CN';
      utter.rate = options?.rate ?? (options?.slow ? 0.45 : globalSpeechRate);
    }
    const rate = utter.rate;
    utter.pitch = 1.0;

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (seq === speakSeq) options?.onEnd?.();
    };

    if (options?.onEnd) {
      utter.onend = finish;
      utter.onerror = finish;
      const estMs = Math.max(2200, Math.round((text.length * 320) / Math.max(0.4, rate)) + 1200);
      window.setTimeout(finish, estMs);
    }

    window.speechSynthesis.speak(utter);
  } catch {
    if (seq === speakSeq) options?.onEnd?.();
  }
}

function playObjectUrlOnSharedAudio(
  url: string,
  seq: number,
  playbackRate: number,
  onSuccessEnd?: () => void,
  onFail?: () => void
) {
  const el = getSharedAudio();
  if (!el || seq !== speakSeq) {
    onFail?.();
    return;
  }

  let finished = false;
  let safetyTimer = 0;

  const cleanup = () => {
    window.clearTimeout(safetyTimer);
    el.onended = null;
    el.onerror = null;
    el.onloadedmetadata = null;
    el.ontimeupdate = null;
  };

  const doneOk = () => {
    if (finished) return;
    finished = true;
    cleanup();
    if (seq === speakSeq) onSuccessEnd?.();
  };

  const doneErr = () => {
    if (finished) return;
    finished = true;
    cleanup();
    if (seq === speakSeq) onFail?.();
  };

  try {
    el.pause();
    el.currentTime = 0;
    el.src = url;
    // Keep natural female pitch when slowing down audio on iOS Safari & Chrome!
    const pitchEl = el as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
      mozPreservesPitch?: boolean;
    };
    pitchEl.preservesPitch = true;
    pitchEl.webkitPreservesPitch = true;
    pitchEl.mozPreservesPitch = true;
    el.playbackRate = playbackRate;
    el.onended = doneOk;
    el.onerror = doneErr;
    // Tighten safety timer dynamically to actual audio duration so auto-mic NEVER stalls if Safari misses onended!
    el.onloadedmetadata = () => {
      if (finished || seq !== speakSeq) return;
      if (Number.isFinite(el.duration) && el.duration > 0.2) {
        window.clearTimeout(safetyTimer);
        const exactMs = Math.ceil((el.duration / Math.max(0.5, playbackRate)) * 1000) + 1400;
        safetyTimer = window.setTimeout(doneOk, Math.min(28000, Math.max(2000, exactMs)));
      }
    };
    el.ontimeupdate = () => {
      if (finished || seq !== speakSeq) return;
      if (Number.isFinite(el.duration) && el.duration > 0.2 && el.currentTime >= el.duration - 0.06 && el.paused) {
        doneOk();
      }
    };
    safetyTimer = window.setTimeout(doneOk, 22000);

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => doneErr());
    }
  } catch {
    doneErr();
  }
}

export function playBase64Audio(
  base64: string,
  mimeType = 'audio/wav',
  options?: { slow?: boolean; rate?: number; bilingual?: boolean; onEnd?: () => void; fallbackText?: string }
) {
  stopSpeaking();
  const seq = speakSeq;
  try {
    const binStr = window.atob(base64);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
    const blob = new Blob([bytes], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const playbackRate = mapHdPlaybackRate(options?.slow, options?.rate, options?.bilingual);

    playObjectUrlOnSharedAudio(
      url,
      seq,
      playbackRate,
      () => {
        URL.revokeObjectURL(url);
        options?.onEnd?.();
      },
      () => {
        URL.revokeObjectURL(url);
        if (options?.fallbackText) {
          speakWithBrowserFallback(options.fallbackText, seq, options);
        } else {
          options?.onEnd?.();
        }
      }
    );
  } catch {
    if (options?.fallbackText) {
      speakWithBrowserFallback(options.fallbackText, seq, options);
    } else {
      options?.onEnd?.();
    }
  }
}

function unlockAudioElement() {
  const el = getSharedAudio();
  if (!el || audioElUnlocked) return;
  try {
    el.onended = null;
    el.onerror = null;
    el.src = SILENT_WAV_DATA_URI;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        audioElUnlocked = true;
      }).catch(() => {});
    }
  } catch {
    // ignore
  }
}

function fetchHdAudioUrl(
  cleanText: string,
  voice = 'Aoede',
  provider: TutorVoiceProvider = 'native',
  timeoutMs = 13000
): Promise<{ url: string | null; provider?: string; reason?: string }> {
  const cacheKey = `${provider}::${voice}::${cleanText}`;
  const cached = hdAudioCache.get(cacheKey);
  if (cached) return Promise.resolve({ url: cached.url, provider: cached.provider });

  const existing = inFlightHdAudio.get(cacheKey);
  if (existing) return existing;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const userKey = (() => {
    try {
      return localStorage.getItem('handuo_user_gemini_key') || '';
    } catch {
      return '';
    }
  })();

  const task = fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: cleanText, voice, provider, userKey: userKey || undefined }),
    signal: controller.signal
  })
    .then(async (res) => {
      window.clearTimeout(timer);
      if (res.status === 429) {
        return { url: null, reason: 'rate_limit' };
      }
      if (!res.ok) {
        return { url: null, reason: `http_${res.status}` };
      }
      const actualProvider = res.headers.get('X-TTS-Provider') || provider;
      const blob = await res.blob();
      if (blob.size < 200) {
        return { url: null, reason: 'empty_audio' };
      }
      const url = URL.createObjectURL(blob);

      if (hdAudioCache.size >= MAX_CLIENT_AUDIO_CACHE) {
        const oldestKey = hdAudioCache.keys().next().value;
        if (oldestKey) {
          const oldEntry = hdAudioCache.get(oldestKey);
          if (oldEntry) URL.revokeObjectURL(oldEntry.url);
          hdAudioCache.delete(oldestKey);
        }
      }
      hdAudioCache.set(cacheKey, { url, provider: actualProvider });
      return { url, provider: actualProvider };
    })
    .catch((err) => {
      window.clearTimeout(timer);
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      return { url: null, reason: isAbort ? 'timeout' : 'network' };
    })
    .finally(() => {
      inFlightHdAudio.delete(cacheKey);
    });

  inFlightHdAudio.set(cacheKey, task);
  return task;
}

/** Silently pre-warm Tiểu Mạn audio into RAM cache so Live Call greeting plays in 0ms! */
export function prefetchHdAudio(text: string, voice = 'Aoede', provider: TutorVoiceProvider = 'native') {
  const cleanText = text.trim();
  if (typeof window === 'undefined' || !cleanText) return;
  void fetchHdAudioUrl(cleanText, voice, provider, 12500);
}

export function speakChinese(
  text: string,
  options?: {
    slow?: boolean;
    rate?: number;
    bilingual?: boolean;
    hd?: boolean;
    onEnd?: () => void;
    voice?: string;
    provider?: TutorVoiceProvider;
    onLoadingChange?: (loading: boolean) => void;
    onVoiceSource?: (source: 'hd' | 'fallback', reason?: string) => void;
  }
) {
  const cleanText = text.trim();
  if (typeof window === 'undefined' || !cleanText) {
    options?.onLoadingChange?.(false);
    options?.onEnd?.();
    return;
  }

  stopSpeaking();
  const seq = speakSeq;

  // Instant 0ms local playback for study drills (Pinyin, 4 Tones, Flashcards, Lessons, Quiz)
  // so rapid taps feel snappy and never waste AI API quota.
  if (!options?.hd && !options?.bilingual) {
    options?.onLoadingChange?.(false);
    speakWithBrowserFallback(cleanText, seq, options);
    return;
  }

  // Synchronously unlock iOS Safari <audio> inside the user's click/tap before async /api/tts fetch!
  const playbackRate = mapHdPlaybackRate(options?.slow, options?.rate, options?.bilingual);
  const voice = options?.voice || 'Aoede';
  const provider: TutorVoiceProvider = options?.provider || 'native';
  const cacheKey = `${provider}::${voice}::${cleanText}`;

  // 1. Instant 0ms play if already in client RAM cache (no silent-WAV race on iOS Safari!)
  const cachedEntry = hdAudioCache.get(cacheKey);
  if (cachedEntry) {
    audioElUnlocked = true;
    options?.onLoadingChange?.(false);
    options?.onVoiceSource?.('hd', cachedEntry.provider);
    playObjectUrlOnSharedAudio(cachedEntry.url, seq, playbackRate, options?.onEnd, () => {
      options?.onVoiceSource?.('fallback', 'playback_blocked');
      speakWithBrowserFallback(cleanText, seq, options);
    });
    return;
  }

  if (!audioElUnlocked) unlockAudioElement();

  // 2. Fetch Neural Voice from /api/tts with 13s timeout
  options?.onLoadingChange?.(true);
  fetchHdAudioUrl(cleanText, voice, provider, 13000).then(({ url, provider: actualProvider, reason }) => {
    if (seq !== speakSeq) return;
    options?.onLoadingChange?.(false);

    if (!url) {
      options?.onVoiceSource?.('fallback', reason || 'timeout');
      speakWithBrowserFallback(cleanText, seq, options);
      return;
    }

    options?.onVoiceSource?.('hd', actualProvider || provider);
    playObjectUrlOnSharedAudio(url, seq, playbackRate, options?.onEnd, () => {
      options?.onVoiceSource?.('fallback', 'playback_blocked');
      speakWithBrowserFallback(cleanText, seq, options);
    });
  });
}

export function stopSpeaking() {
  speakSeq += 1;
  if (sharedAudio) {
    try {
      sharedAudio.onended = null;
      sharedAudio.onerror = null;
      sharedAudio.onloadedmetadata = null;
      sharedAudio.ontimeupdate = null;
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/** Call synchronously inside a user tap handler to unlock iOS Safari <audio>, speechSynthesis & AudioContext */
export function primeSpeech() {
  if (typeof window === 'undefined') return;
  getCtx();

  // Unlock singleton HTMLAudioElement for async HD WAV playback on iPhone Safari
  const el = getSharedAudio();
  if (el && !audioElUnlocked) {
    try {
      el.onended = null;
      el.onerror = null;
      el.src = SILENT_WAV_DATA_URI;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audioElUnlocked = true;
          // Only reset if another HD track hasn't already taken over el.src!
          if (el.src === SILENT_WAV_DATA_URI) {
            el.pause();
            el.currentTime = 0;
          }
        }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }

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
