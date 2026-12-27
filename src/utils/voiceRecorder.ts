// Cross-browser real microphone audio recorder (iOS Safari MP4 + Chrome/Android WebM)
// Includes real-time Web Audio volume meter + automatic silence detection (VAD) for hands-free calls.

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

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/aac'
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // ignore
    }
  }
  return '';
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
  if (typeof MediaRecorder === 'undefined') {
    options.onError('Thiết bị này không hỗ trợ MediaRecorder.');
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

  const chosenMime = pickSupportedMimeType();
  let recorder: MediaRecorder;
  try {
    recorder = chosenMime
      ? new MediaRecorder(stream, { mimeType: chosenMime, audioBitsPerSecond: 32000 })
      : new MediaRecorder(stream);
  } catch {
    try {
      recorder = new MediaRecorder(stream);
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      options.onError('Không khởi tạo được bộ thu âm trên trình duyệt này.');
      return null;
    }
  }

  const chunks: BlobPart[] = [];
  const startedAt = Date.now();
  let stopped = false;
  let cancelled = false;
  let stopReason: 'normal' | 'silence' | 'max' | 'cancel' = 'normal';

  // Web Audio Analyser for real-time volume animation + auto-VAD silence stop
  let audioCtx: AudioContext | null = null;
  let rafId = 0;
  let hasSpoken = false;
  let silenceStartedAt = 0;
  const silenceLimitMs = options.silenceMs ?? 1350;
  const maxDurationMs = options.maxDurationMs ?? 14000;

  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AC) {
      audioCtx = new AC();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);

      const tick = () => {
        if (stopped) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        // Normalized 0..1 visual meter
        const level = Math.min(1, rms * 5.5);
        options.onLevel?.(level);

        const now = Date.now();
        if (rms > 0.022) {
          if (!hasSpoken) {
            hasSpoken = true;
            options.onSpeechDetected?.();
          }
          silenceStartedAt = 0;
        } else if (options.autoStopOnSilence && hasSpoken && now - startedAt > 900) {
          if (!silenceStartedAt) {
            silenceStartedAt = now;
          } else if (now - silenceStartedAt >= silenceLimitMs) {
            finishStop('silence');
            return;
          }
        }

        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }
  } catch {
    // Analyser optional; MediaRecorder still works cleanly!
  }

  const maxTimer = window.setTimeout(() => {
    if (!stopped) finishStop('max');
  }, maxDurationMs);

  const cleanupHardware = () => {
    window.clearTimeout(maxTimer);
    if (rafId) window.cancelAnimationFrame(rafId);
    options.onLevel?.(0);
    // Stop mic tracks IMMEDIATELY so iPhone switches audio route back from earpiece to loudspeaker!
    stream.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {
        // ignore
      }
    });
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  const finishStop = (reason: 'normal' | 'silence' | 'max' | 'cancel') => {
    if (stopped) return;
    stopped = true;
    stopReason = reason;
    if (reason === 'cancel') cancelled = true;
    try {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      } else {
        cleanupHardware();
        options.onFinished(null, 'cancel');
      }
    } catch {
      cleanupHardware();
      options.onFinished(null, 'cancel');
    }
  };

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  recorder.onerror = () => {
    cleanupHardware();
    options.onError('Lỗi khi thu âm từ Micro.');
  };

  recorder.onstop = async () => {
    const durationMs = Date.now() - startedAt;
    cleanupHardware();

    if (cancelled) {
      options.onFinished(null, 'cancel');
      return;
    }

    const finalMime = recorder.mimeType || chosenMime || 'audio/mp4';
    const blob = new Blob(chunks, { type: finalMime });

    if (blob.size < 450 || durationMs < 250) {
      options.onFinished(null, 'empty');
      return;
    }

    try {
      const base64 = await blobToBase64(blob);
      options.onFinished(
        {
          base64,
          mimeType: finalMime,
          bytes: blob.size,
          durationMs
        },
        stopReason
      );
    } catch {
      options.onError('Không xử lý được file ghi âm.');
    }
  };

  try {
    // Calling start() without a timeslice produces the cleanest valid MP4 container on iOS Safari!
    recorder.start();
  } catch {
    cleanupHardware();
    options.onError('Không bắt đầu thu âm được trên trình duyệt này.');
    return null;
  }

  return {
    stopNow: () => finishStop('normal'),
    cancel: () => finishStop('cancel')
  };
}
