// Universal cross-browser real microphone audio recorder -> clean 16kHz mono PCM WAV
// Works identically on iPhone Safari, Android Chrome, macOS & Windows with zero MP4/WebM codec quirks.
// Includes real-time volume meter + automatic silence detection (VAD) for hands-free calls.

export interface RecordedVoiceClip {
  base64: string;
  mimeType: string;
  bytes: number;
  durationMs: number;
}

export interface VoiceRecorderController {
  stopNow: () => void;
  cancel: () => void;
}

// Reuse ONE gesture-unlocked AudioContext across hands-free turns so iOS Safari NEVER suspends auto-reopened mic!
let sharedMicCtx: AudioContext | null = null;

function getSharedMicAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!sharedMicCtx || sharedMicCtx.state === 'closed') {
    sharedMicCtx = new AC();
  }
  if (sharedMicCtx.state === 'suspended') {
    sharedMicCtx.resume().catch(() => {});
  }
  return sharedMicCtx;
}

/** Call synchronously inside a user tap (e.g. 📞 Gọi) so the shared AudioContext stays gesture-unlocked without interrupting playback */
export function prewarmMicAccess() {
  getSharedMicAudioContext();
}

function downsampleTo16k(chunks: Float32Array[], inputSampleRate: number): Int16Array {
  let totalLen = 0;
  for (const c of chunks) totalLen += c.length;
  const merged = new Float32Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }

  const targetRate = 16000;
  if (inputSampleRate <= targetRate) {
    const out = new Int16Array(merged.length);
    for (let i = 0; i < merged.length; i++) {
      const s = Math.max(-1, Math.min(1, merged[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }

  const ratio = inputSampleRate / targetRate;
  const outLen = Math.floor(merged.length / ratio);
  const out = new Int16Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(merged.length, Math.floor((i + 1) * ratio));
    let acc = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      acc += merged[j];
      count++;
    }
    const sample = count > 0 ? acc / count : merged[start];
    const clamped = Math.max(-1, Math.min(1, sample));
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return out;
}

function encodeWavBlob(pcm16: Int16Array, sampleRate = 16000): Blob {
  const dataBytes = pcm16.length * 2;
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);

  const writeStr = (pos: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byteRate
  view.setUint16(32, 2, true); // blockAlign
  view.setUint16(34, 16, true); // bitsPerSample
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let pos = 44;
  for (let i = 0; i < pcm16.length; i++, pos += 2) {
    view.setInt16(pos, pcm16[i], true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không đọc được dữ liệu âm thanh.'));
    reader.readAsDataURL(blob);
  });
}

export async function startVoiceRecording(options: {
  autoStopOnSilence?: boolean;
  maxDurationMs?: number;
  silenceMs?: number;
  onLevel?: (level: number) => void;
  onSpeechDetected?: () => void;
  onFinished: (clip: RecordedVoiceClip | null, reason: 'normal' | 'silence' | 'max' | 'cancel' | 'empty') => void;
  onError: (friendlyMessage: string) => void;
}): Promise<VoiceRecorderController | null> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    options.onError('Trình duyệt không hỗ trợ thu âm Micro (hãy mở bằng Safari / Chrome trên HTTPS).');
    return null;
  }

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      options.onError('Safari/trình duyệt đang chặn Micro — hãy cho phép quyền Micro rồi bấm thử lại nhé!');
    } else if (name === 'NotFoundError') {
      options.onError('Không tìm thấy Micro trên thiết bị.');
    } else {
      options.onError('Không mở được Micro (hãy đóng app khác đang dùng mic rồi thử lại).');
    }
    return null;
  }

  const audioCtx = getSharedMicAudioContext();
  if (!audioCtx) {
    stream.getTracks().forEach((t) => t.stop());
    options.onError('Thiết bị không hỗ trợ Web Audio.');
    return null;
  }
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume().catch(() => {});
  }

  const source = audioCtx.createMediaStreamSource(stream);
  const processor = audioCtx.createScriptProcessor(4096, 1, 1);
  // Route through zero-gain node so processor runs cleanly without echoing user's own voice
  const silentGain = audioCtx.createGain();
  silentGain.gain.value = 0;

  const pcmChunks: Float32Array[] = [];
  const startedAt = Date.now();
  let stopped = false;
  let hasSpoken = false;
  let voiceFrames = 0;
  let silenceStartedAt = 0;
  const silenceLimitMs = options.silenceMs ?? 1350;
  const maxDurationMs = options.maxDurationMs ?? 12000;

  const finishStop = async (reason: 'normal' | 'silence' | 'max' | 'cancel') => {
    if (stopped) return;
    stopped = true;
    window.clearTimeout(maxTimer);
    options.onLevel?.(0);

    try {
      processor.disconnect();
      source.disconnect();
      silentGain.disconnect();
    } catch {
      // ignore
    }

    // Release mic tracks immediately so iPhone switches audio route back to loudspeaker,
    // while keeping sharedMicCtx alive & gesture-unlocked for the next hands-free turn!
    stream.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {
        // ignore
      }
    });
    const sampleRate = audioCtx.sampleRate || 48000;

    if (reason === 'cancel') {
      options.onFinished(null, 'cancel');
      return;
    }

    const durationMs = Date.now() - startedAt;
    if (pcmChunks.length === 0 || durationMs < 250) {
      options.onFinished(null, 'empty');
      return;
    }

    try {
      const pcm16 = downsampleTo16k(pcmChunks, sampleRate);
      const wavBlob = encodeWavBlob(pcm16, 16000);
      const base64 = await blobToBase64(wavBlob);
      options.onFinished(
        {
          base64,
          mimeType: 'audio/wav',
          bytes: wavBlob.size,
          durationMs
        },
        reason
      );
    } catch {
      options.onError('Không xử lý được file ghi âm.');
    }
  };

  processor.onaudioprocess = (ev) => {
    if (stopped) return;
    const input = ev.inputBuffer.getChannelData(0);
    // Copy slice because Web Audio reuses input buffer across callbacks
    const copy = new Float32Array(input.length);
    copy.set(input);
    pcmChunks.push(copy);

    let sum = 0;
    for (let i = 0; i < input.length; i++) {
      sum += input[i] * input[i];
    }
    const rms = Math.sqrt(sum / input.length);
    const level = Math.min(1, rms * 6.0);
    options.onLevel?.(level);

    const now = Date.now();
    // Require 2 consecutive loud frames (~170ms) so brief taps or speaker echo never falsely trigger auto-send
    if (rms > 0.026) {
      voiceFrames += 1;
      if (voiceFrames >= 2 && !hasSpoken) {
        hasSpoken = true;
        options.onSpeechDetected?.();
      }
      silenceStartedAt = 0;
    } else {
      voiceFrames = 0;
      if (options.autoStopOnSilence && hasSpoken && now - startedAt > 1000) {
        if (!silenceStartedAt) {
          silenceStartedAt = now;
        } else if (now - silenceStartedAt >= silenceLimitMs) {
          finishStop('silence');
        }
      }
    }
  };

  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(audioCtx.destination);

  const maxTimer = window.setTimeout(() => {
    if (!stopped) finishStop('max');
  }, maxDurationMs);

  return {
    stopNow: () => finishStop('normal'),
    cancel: () => finishStop('cancel')
  };
}
