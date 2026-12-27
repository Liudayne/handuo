import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Brain,
  CheckCircle2,
  KeyRound,
  Lightbulb,
  Mic,
  MicOff,
  Minimize2,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  Volume2,
  X
} from 'lucide-react';
import { HSKLevel } from '../types';
import {
  playBase64Audio,
  playSFX,
  prefetchHdAudio,
  primeSpeech,
  speakChinese,
  stopSpeaking,
  TutorVoiceProvider
} from '../utils/audio';
import { RecordedVoiceClip, startVoiceRecording, VoiceRecorderController } from '../utils/voiceRecorder';

async function fetchWithClientTimeout(url: string, options: RequestInit, timeoutMs = 22000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Server AI phản hồi quá lâu (quá 22 giây). Bạn bấm thử lại hoặc kiểm tra gói API nhé!');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

interface Props {
  userName: string;
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
  compactDrawer?: boolean;
  onExpandFull?: () => void;
  onCollapseDrawer?: () => void;
  onCloseDrawer?: () => void;
}

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  streaming?: boolean;
  cnExtract?: string;
}

interface RubyChip {
  pinyin: string;
  hanzi: string;
}

interface MissionStep {
  title: string;
  hint: string;
  chips: RubyChip[];
}

interface RoleplayScenario {
  id: string;
  emoji: string;
  title: string;
  level: HSKLevel;
  opening: string;
  missions: MissionStep[];
}

const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-cafe-friend',
    emoji: '☕',
    title: 'Làm quen bạn mới ở quán cà phê',
    level: 1,
    opening: 'Chào bạn! Mình đóng vai một bạn người Trung Quốc ngồi bàn bên cạnh ở quán cà phê nhé: **你好！请问这里有人吗？** (Nǐ hǎo! Qǐngwèn zhèlǐ yǒu rén ma? — Chào bạn, cho hỏi chỗ này có ai ngồi chưa?)',
    missions: [
      {
        title: 'Chào lại & mời bạn ngồi',
        hint: '你好，没有人，请坐！(Nǐ hǎo, méiyǒu rén, qǐng zuò!)',
        chips: [
          { pinyin: 'nǐ hǎo', hanzi: '你好' },
          { pinyin: 'méiyǒu rén', hanzi: '没有人' },
          { pinyin: 'qǐng zuò', hanzi: '请坐' },
          { pinyin: 'bú kèqi', hanzi: '不客气' }
        ]
      },
      {
        title: 'Hỏi tên & làm quen',
        hint: '你叫什么名字？很高兴认识你！(Nǐ jiào shénme míngzi?)',
        chips: [
          { pinyin: 'nǐ jiào', hanzi: '你叫' },
          { pinyin: 'shénme', hanzi: '什么' },
          { pinyin: 'míngzi', hanzi: '名字' },
          { pinyin: 'hěn gāoxìng', hanzi: '很高兴' }
        ]
      },
      {
        title: 'Hỏi kết bạn WeChat',
        hint: '可以加你的微信吗？(Kěyǐ jiā nǐ de Wēixìn ma?)',
        chips: [
          { pinyin: 'kěyǐ ma', hanzi: '可以吗' },
          { pinyin: 'jiā', hanzi: '加' },
          { pinyin: 'Wēixìn', hanzi: '微信' },
          { pinyin: 'péngyou', hanzi: '朋友' }
        ]
      },
      {
        title: 'Chào tạm biệt hẹn gặp lại',
        hint: '下次见，再见！(Xià cì jiàn, zàijiàn!)',
        chips: [
          { pinyin: 'xià cì jiàn', hanzi: '下次见' },
          { pinyin: 'zàijiàn', hanzi: '再见' },
          { pinyin: 'xièxie', hanzi: '谢谢' },
          { pinyin: 'yìqǐ', hanzi: '一起' }
        ]
      }
    ]
  },
  {
    id: 'rp-milktea',
    emoji: '🧋',
    title: 'Gọi trà sữa ở quán',
    level: 1,
    opening: 'Mình đóng vai nhân viên quán trà sữa nha! **欢迎光临！请问想喝点什么？** (Huānyíng guānglín! — Chào mừng quý khách, bạn muốn uống gì?)',
    missions: [
      {
        title: 'Gọi 1 ly trà sữa',
        hint: '我要一杯奶茶 (Wǒ yào yì bēi nǎichá) · Cho mình 1 ly trà sữa',
        chips: [
          { pinyin: 'wǒ yào', hanzi: '我要' },
          { pinyin: 'yì bēi', hanzi: '一杯' },
          { pinyin: 'nǎichá', hanzi: '奶茶' },
          { pinyin: 'kāfēi', hanzi: '咖啡' }
        ]
      },
      {
        title: 'Chọn ít đá nửa đường',
        hint: '少冰，半糖 (shǎo bīng, bàn táng) · Ít đá, nửa đường',
        chips: [
          { pinyin: 'shǎo bīng', hanzi: '少冰' },
          { pinyin: 'bàn táng', hanzi: '半糖' },
          { pinyin: 'bú yào bīng', hanzi: '不要冰' },
          { pinyin: 'rè de', hanzi: '热的' }
        ]
      },
      {
        title: 'Hỏi giá bao nhiêu tiền',
        hint: '一共多少钱？(Yígòng duōshao qián?) · Tổng bao nhiêu tiền?',
        chips: [
          { pinyin: 'duōshao', hanzi: '多少' },
          { pinyin: 'qián', hanzi: '钱' },
          { pinyin: 'yígòng', hanzi: '一共' },
          { pinyin: 'kěyǐ ma', hanzi: '可以吗' }
        ]
      },
      {
        title: 'Thanh toán & cảm ơn',
        hint: '我扫码支付，谢谢！(Wǒ sǎomǎ zhīfù, xièxie!)',
        chips: [
          { pinyin: 'sǎomǎ', hanzi: '扫码' },
          { pinyin: 'xièxie', hanzi: '谢谢' },
          { pinyin: 'hǎo hē', hanzi: '好喝' },
          { pinyin: 'zàijiàn', hanzi: '再见' }
        ]
      }
    ]
  },
  {
    id: 'rp-market',
    emoji: '🏮',
    title: 'Mặc cả ở chợ đêm',
    level: 2,
    opening: 'Mình đóng vai chủ sạp chợ đêm nhé! **这件衣服很漂亮，两百块！** (Zhè jiàn yīfu hěn piàoliang, liǎngbǎi kuài! — Áo này đẹp lắm, 200 tệ!)',
    missions: [
      {
        title: 'Chê đắt & xin giảm giá',
        hint: '太贵了，能便宜一点儿吗？(Tài guì le, néng piányi yìdiǎnr ma?)',
        chips: [
          { pinyin: 'tài guì le', hanzi: '太贵了' },
          { pinyin: 'piányi', hanzi: '便宜' },
          { pinyin: 'yìdiǎnr', hanzi: '一点儿' },
          { pinyin: 'néng ma', hanzi: '能吗' }
        ]
      },
      {
        title: 'Trả giá 120 tệ',
        hint: '一百二十块可以吗？(Yìbǎi èrshí kuài kěyǐ ma?)',
        chips: [
          { pinyin: 'yìbǎi èr', hanzi: '一百二' },
          { pinyin: 'kuài', hanzi: '块' },
          { pinyin: 'kěyǐ ma', hanzi: '可以吗' },
          { pinyin: 'mǎi', hanzi: '买' }
        ]
      },
      {
        title: 'Chốt mua & cảm ơn chủ quán',
        hint: '好，我买了，谢谢老板！(Hǎo, wǒ mǎi le, xièxie lǎobǎn!)',
        chips: [
          { pinyin: 'wǒ mǎi le', hanzi: '我买了' },
          { pinyin: 'lǎobǎn', hanzi: '老板' },
          { pinyin: 'xièxie', hanzi: '谢谢' },
          { pinyin: 'piàoliang', hanzi: '漂亮' }
        ]
      }
    ]
  },
  {
    id: 'rp-subway',
    emoji: '🚇',
    title: 'Hỏi đường đi tàu điện',
    level: 3,
    opening: 'Bạn đang đi du lịch Bắc Kinh và muốn tìm ga tàu điện! Bắt chuyện hỏi đường mình nhé — cứ bắt đầu bằng **打扰一下** (Dǎrǎo yíxià — Làm phiền chút)!',
    missions: [
      {
        title: 'Hỏi ga tàu điện ngầm ở đâu',
        hint: '打扰一下，请问最近的地铁站在哪儿？',
        chips: [
          { pinyin: 'dǎrǎo yíxià', hanzi: '打扰一下' },
          { pinyin: 'qǐngwèn', hanzi: '请问' },
          { pinyin: 'dìtiězhàn', hanzi: '地铁站' },
          { pinyin: 'zài nǎr', hanzi: '在哪儿' }
        ]
      },
      {
        title: 'Hỏi đi bộ mất bao lâu',
        hint: '走路要多长时间？(Zǒulù yào duō cháng shíjiān?)',
        chips: [
          { pinyin: 'zǒulù', hanzi: '走路' },
          { pinyin: 'duō cháng', hanzi: '多长' },
          { pinyin: 'shíjiān', hanzi: '时间' },
          { pinyin: 'fāngbiàn', hanzi: '方便' }
        ]
      },
      {
        title: 'Cảm ơn sự nhiệt tình',
        hint: '太清楚了，谢谢你这么热情！',
        chips: [
          { pinyin: 'qīngchu', hanzi: '清楚' },
          { pinyin: 'rèqíng', hanzi: '热情' },
          { pinyin: 'xièxie nǐ', hanzi: '谢谢你' },
          { pinyin: 'bāngzhù', hanzi: '帮助' }
        ]
      }
    ]
  }
];

const FREE_QUICK_CHIPS = [
  '🧭 Định hướng hôm nay mình nên học gì?',
  '🧋 Hỏi tiếng Việt: Gọi trà sữa ít đá nói sao?',
  '🗣️ Mình tập nói tiếng Trung, Tiểu Mạn sửa giúp nhé',
  '👋 Dạy mình 3 câu chào hỏi hay dùng nhất'
];

const LOCAL_KEY_STORAGE = 'handuo_user_gemini_key';
const MEMORY_STORAGE = 'handuo_ai_memory_v1';
const CORRECTION_STORAGE = 'handuo_ai_correction_v1';
const VOICE_PROVIDER_STORAGE = 'handuo_ai_voice_provider_v1';

type CallPhase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused';

/** Extract pure Chinese phrases from a bilingual reply so Mandarin slow-drill plays cleanly */
function extractChineseForTTS(text: string): string {
  const matches = text.match(/[\u4e00-\u9fff0-9，。！？、]+/g);
  if (!matches) return '';
  return matches.filter((m) => /[\u4e00-\u9fff]/.test(m)).join('，');
}

/** Clean bilingual reply for natural HD Aoede speech (strip markdown & parenthesized Pinyin) */
function cleanBilingualForTTS(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/\([^)]*[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ][^)]*\)/g, '')
    .replace(/[🧭🧋🗣️👋🎯💡✨🐢🇨🇳🇻🇳📞]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 340);
}

export const AITutorView: React.FC<Props> = ({
  userName,
  soundEnabled,
  onEarnXP,
  compactDrawer = false,
  onExpandFull,
  onCollapseDrawer,
  onCloseDrawer
}) => {
  const [tabMode, setTabMode] = useState<'chat' | 'mission'>('chat');
  const [level, setLevel] = useState<HSKLevel>(1);

  // Free chat history
  const [freeMessages, setFreeMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome-free',
      role: 'assistant',
      text: `Chào ${userName}! Mình là **Tiểu Mạn (小曼)** — gia sư định hướng song ngữ Việt–Trung của bạn.\n\nBạn cứ hỏi thẳng bằng tiếng Việt (VD: *"Đi quán trà sữa gọi ít đá nói sao?"* hoặc *"Hôm nay mình nên học từ đâu?"*), mình sẽ giải thích bằng tiếng Việt, chỉ câu tiếng Trung chuẩn và dẫn từng bước để bạn tập nói lại! Bấm **📞 Gọi** để nói chuyện trực tiếp bằng giọng thật nhé!`
    }
  ]);

  // Mission Roleplay state (XieHanzi style!)
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario>(ROLEPLAY_SCENARIOS[0]);
  const [missionIdx, setMissionIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [missionMessages, setMissionMessages] = useState<ChatMsg[]>([
    { id: 'm-init', role: 'assistant', text: ROLEPLAY_SCENARIOS[0].opening }
  ]);

  // Memory & Correction strictness (XieHanzi "Mai nhớ gì"!)
  const [correctionMode, setCorrectionMode] = useState<'gentle' | 'moderate' | 'strict'>(
    () => (localStorage.getItem(CORRECTION_STORAGE) as 'gentle' | 'moderate' | 'strict') || 'moderate'
  );
  const [memoryText, setMemoryText] = useState<string>(() => localStorage.getItem(MEMORY_STORAGE) || '');
  const [showMemoryModal, setShowMemoryModal] = useState(false);

  // Input & streaming status
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  // Real-audio MediaRecorder mic (iOS Safari + Android + Desktop proof!)
  const [isListening, setIsListening] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [speechDetected, setSpeechDetected] = useState(false);
  const [autoSendSilence, setAutoSendSilence] = useState(true);
  const autoSendSilenceRef = useRef(true);
  autoSendSilenceRef.current = autoSendSilence;
  const recorderRef = useRef<VoiceRecorderController | null>(null);

  // Full-screen Hands-Free Voice Call state
  const [liveCallOpen, setLiveCallOpen] = useState(false);
  const liveCallOpenRef = useRef(false);
  liveCallOpenRef.current = liveCallOpen;
  const [callPhase, setCallPhase] = useState<CallPhase>('idle');
  const [ttsLoading, setTtsLoading] = useState(false);
  const [voiceSource, setVoiceSource] = useState<'hd' | 'fallback' | null>(null);
  const [voiceFallbackReason, setVoiceFallbackReason] = useState<string | null>(null);
  const [voiceProvider, setVoiceProvider] = useState<TutorVoiceProvider>(() => {
    const saved = localStorage.getItem(VOICE_PROVIDER_STORAGE);
    return saved === 'elevenlabs' || saved === 'ai-hd' || saved === 'native' ? saved : 'native';
  });
  const voiceProviderRef = useRef<TutorVoiceProvider>(voiceProvider);
  voiceProviderRef.current = voiceProvider;
  const [liveHeard, setLiveHeard] = useState('');
  const [liveReply, setLiveReply] = useState<{
    spokenReply?: string;
    cn: string;
    pinyin: string;
    vi: string;
    nextStep?: string;
    correction?: string;
  }>({
    spokenReply:
      'Chào bạn! Mình là Tiểu Mạn. Hôm nay bạn muốn hỏi câu tiếng Việt nào hay tập nói 你好 trước nè?',
    cn: '你好！今天想学什么？',
    pinyin: 'Nǐ hǎo! Jīntiān xiǎng xué shénme?',
    vi: 'Xin chào! Hôm nay bạn muốn học gì?',
    nextStep: 'Hỏi tiếng Việt (VD: "Gọi trà sữa ít đá nói sao?") hoặc nói thử "你好!"'
  });
  const callHistoryRef = useRef<Array<{ role: 'user' | 'assistant'; text: string }>>([]);

  // Server AI status & optional personal key
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [userKey, setUserKey] = useState<string>(() => localStorage.getItem(LOCAL_KEY_STORAGE) || '');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyDraft, setKeyDraft] = useState('');

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeMessages = tabMode === 'chat' ? freeMessages : missionMessages;
  const setActiveMessages = tabMode === 'chat' ? setFreeMessages : setMissionMessages;
  const currentMission = activeScenario.missions[missionIdx];
  const allMissionsDone = missionIdx >= activeScenario.missions.length;

  useEffect(() => {
    fetch('/api/ai-status')
      .then((r) => r.json())
      .then((d) => setServerConfigured(Boolean(d.configured)))
      .catch(() => setServerConfigured(false));

    // Pre-warm Live Call greeting with selected voice engine so clicking 📞 Gọi plays in 0ms!
    prefetchHdAudio(
      'Chào bạn! Mình là Tiểu Mạn. Hôm nay bạn muốn hỏi câu tiếng Việt nào hay tập nói 你好 trước nè?',
      'Aoede',
      voiceProviderRef.current
    );

    return () => {
      recorderRef.current?.cancel();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [freeMessages, missionMessages, isStreaming]);

  const selectScenario = (sc: RoleplayScenario) => {
    setActiveScenario(sc);
    setLevel(sc.level);
    setMissionIdx(0);
    setShowHint(false);
    setErrorMsg(null);
    setMissionMessages([{ id: `m-init-${Date.now()}`, role: 'assistant', text: sc.opening }]);
  };

  const speakMessage = (msgId: string, fullText: string, mode: 'bilingual' | 'cn' | 'slow' = 'bilingual') => {
    const key = `${msgId}-${mode}`;
    if (speakingMsgId === key) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    const textToSpeak =
      mode === 'bilingual' ? cleanBilingualForTTS(fullText) : extractChineseForTTS(fullText) || fullText;
    setSpeakingMsgId(key);
    speakChinese(textToSpeak, {
      hd: true,
      provider: voiceProviderRef.current,
      bilingual: mode === 'bilingual',
      slow: mode === 'slow',
      onEnd: () => setSpeakingMsgId((cur) => (cur === key ? null : cur))
    });
  };

  // ================= ULTRA-FAST STREAMING CHAT (SSE) =================
  const sendStreamingMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const aiMsgId = `ai-${Date.now()}`;
    const placeholder: ChatMsg = { id: aiMsgId, role: 'assistant', text: '', streaming: true };

    const historyToSend = [...activeMessages, userMsg].map((m) => ({ role: m.role, text: m.text }));
    setActiveMessages((prev) => [...prev, userMsg, placeholder]);
    setInput('');
    setIsStreaming(true);
    setErrorMsg(null);

    try {
      const res = await fetchWithClientTimeout(
        '/api/ai-chat/stream',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: historyToSend,
            level,
            mode: tabMode,
            scenario: activeScenario.title,
            missionGoal: currentMission?.title || 'Kết thúc hội thoại tự nhiên',
            correctionMode,
            memory: memoryText,
            userName,
            userKey: userKey || undefined
          })
        },
        22000
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (errData.code === 'NO_API_KEY') setShowKeyBox(true);
        setErrorMsg(errData.error || `Lỗi kết nối AI (HTTP ${res.status})`);
        setActiveMessages((prev) => prev.filter((m) => m.id !== aiMsgId));
        setIsStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('Trình duyệt không hỗ trợ streaming.');

      const decoder = new TextDecoder();
      let buf = '';
      let fullText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split('\n\n');
        buf = parts.pop() || '';

        for (const chunk of parts) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const ev = JSON.parse(line.slice(5).trim());
            if (ev.error) {
              setErrorMsg(ev.error);
            } else if (ev.delta) {
              fullText += ev.delta;
              const visible = fullText.replace(/\[MISSION_DONE\]/g, '').trim();
              setActiveMessages((prev) =>
                prev.map((m) => (m.id === aiMsgId ? { ...m, text: visible } : m))
              );
            }
          } catch {
            // ignore
          }
        }
      }

      const missionCompleted = fullText.includes('[MISSION_DONE]');
      const cleanFinal = fullText.replace(/\[MISSION_DONE\]/g, '').trim();

      setActiveMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, text: cleanFinal || '你好！', streaming: false } : m))
      );

      onEarnXP(5);

      if (tabMode === 'mission' && missionCompleted && !allMissionsDone) {
        const nextIdx = missionIdx + 1;
        setMissionIdx(nextIdx);
        setShowHint(false);
        playSFX(nextIdx >= activeScenario.missions.length ? 'complete' : 'correct', soundEnabled);
        if (nextIdx >= activeScenario.missions.length) {
          onEarnXP(25, `Hoàn thành nhập vai "${activeScenario.title}" cùng Tiểu Mạn AI!`);
        }
      }

      // Auto-read pure Chinese snippet softly in mission mode using selected accurate voice
      if (tabMode === 'mission') {
        const cn = extractChineseForTTS(cleanFinal);
        if (cn) speakChinese(cn, { hd: true, provider: voiceProviderRef.current });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kết nối mạng.');
      setActiveMessages((prev) => prev.filter((m) => m.id !== aiMsgId));
    } finally {
      setIsStreaming(false);
    }
  };

  // ================= REAL-AUDIO VOICE (MediaRecorder -> Gemini Native Audio) =================
  const beginMic = async (inLiveCall: boolean) => {
    stopSpeaking();
    recorderRef.current?.cancel();
    recorderRef.current = null;

    setErrorMsg(null);
    setSpeechDetected(false);
    setMicLevel(0);

    // Small pause after stopping TTS so iOS Safari cleanly releases playback audio session
    await new Promise((r) => window.setTimeout(r, 120));
    if (inLiveCall && !liveCallOpenRef.current) return;

    let detectedVoice = false;

    const controller = await startVoiceRecording({
      autoStopOnSilence: inLiveCall ? autoSendSilenceRef.current : false,
      silenceMs: 1350,
      maxDurationMs: inLiveCall ? 14000 : 18000,
      onLevel: (lvl) => setMicLevel(lvl),
      onSpeechDetected: () => {
        detectedVoice = true;
        setSpeechDetected(true);
      },
      onError: (msg) => {
        setIsListening(false);
        setMicLevel(0);
        setErrorMsg(msg);
        if (inLiveCall) setCallPhase('paused');
      },
      onFinished: (clip, reason) => {
        recorderRef.current = null;
        setIsListening(false);
        setMicLevel(0);
        setSpeechDetected(false);

        if (reason === 'cancel') return;

        // If hands-free timed out after 14s of total silence, pause cleanly instead of wasting a request
        if (inLiveCall && reason === 'max' && !detectedVoice) {
          if (liveCallOpenRef.current) setCallPhase('paused');
          return;
        }

        if (!clip || reason === 'empty') {
          setErrorMsg('Chưa thu được tiếng — bạn giữ lâu hơn 1 chút và nói rõ vào micro nhé!');
          if (inLiveCall && liveCallOpenRef.current) setCallPhase('paused');
          return;
        }

        if (inLiveCall) {
          sendLiveAudioTurn(clip);
        } else {
          sendChatAudioMessage(clip);
        }
      }
    });

    if (controller) {
      recorderRef.current = controller;
      setIsListening(true);
      if (inLiveCall) {
        setCallPhase('listening');
      }
    }
  };

  const sendChatAudioMessage = async (clip: RecordedVoiceClip) => {
    if (isStreaming) return;
    const userMsgId = `u-voice-${Date.now()}`;
    const aiMsgId = `ai-voice-${Date.now()}`;
    const historyToSend = activeMessages.map((m) => ({ role: m.role, text: m.text }));

    setActiveMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: '🎙️ Đang gửi giọng nói…' },
      { id: aiMsgId, role: 'assistant', text: '', streaming: true }
    ]);
    setIsStreaming(true);
    setErrorMsg(null);

    try {
      const res = await fetchWithClientTimeout(
        '/api/ai-voice',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: clip.base64,
            audioMimeType: clip.mimeType,
            messages: historyToSend,
            level,
            mode: tabMode,
            scenario: activeScenario.title,
            missionGoal: currentMission?.title || 'Kết thúc hội thoại tự nhiên',
            correctionMode,
            memory: memoryText,
            userName,
            userKey: userKey || undefined
          })
        },
        22000
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === 'NO_API_KEY') setShowKeyBox(true);
        setErrorMsg(data.error || `Lỗi AI nghe giọng nói (HTTP ${res.status})`);
        setActiveMessages((prev) => prev.filter((m) => m.id !== userMsgId && m.id !== aiMsgId));
        return;
      }

      const heardText = data.heard ? `🎙️ ${data.heard}` : '🎙️ (Tin nhắn giọng nói)';
      const replyText = String(data.replyText || '你好！').trim();

      setActiveMessages((prev) =>
        prev.map((m) => {
          if (m.id === userMsgId) return { ...m, text: heardText };
          if (m.id === aiMsgId) return { ...m, text: replyText, streaming: false };
          return m;
        })
      );

      onEarnXP(5);

      if (tabMode === 'mission' && data.missionDone && !allMissionsDone) {
        const nextIdx = missionIdx + 1;
        setMissionIdx(nextIdx);
        setShowHint(false);
        playSFX(nextIdx >= activeScenario.missions.length ? 'complete' : 'correct', soundEnabled);
        if (nextIdx >= activeScenario.missions.length) {
          onEarnXP(25, `Hoàn thành nhập vai "${activeScenario.title}" cùng Tiểu Mạn AI!`);
        }
      }

      const cn = extractChineseForTTS(replyText);
      if (cn) speakChinese(cn, { hd: true, provider: voiceProviderRef.current });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Mất kết nối tới server.');
      setActiveMessages((prev) => prev.filter((m) => m.id !== userMsgId && m.id !== aiMsgId));
    } finally {
      setIsStreaming(false);
    }
  };

  const sendLiveAudioTurn = async (clip: RecordedVoiceClip) => {
    setCallPhase('thinking');
    setErrorMsg(null);

    try {
      const res = await fetchWithClientTimeout(
        '/api/ai-voice',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: clip.base64,
            audioMimeType: clip.mimeType,
            messages: callHistoryRef.current,
            level,
            mode: 'call',
            scenario: activeScenario.title,
            correctionMode,
            memory: memoryText,
            userName,
            userKey: userKey || undefined
          })
        },
        22000
      );
      const data = await res.json().catch(() => ({}));
      if (!liveCallOpenRef.current) return;

      if (!res.ok) {
        if (data.code === 'NO_API_KEY') setShowKeyBox(true);
        setErrorMsg(data.error || `Lỗi AI (HTTP ${res.status})`);
        setCallPhase('paused');
        return;
      }

      const heard = String(data.heard || '').trim();
      const r = data.reply;
      if (heard) {
        setLiveHeard(heard);
        callHistoryRef.current = [...callHistoryRef.current, { role: 'user' as const, text: heard }].slice(-10);
      } else {
        setLiveHeard('(Chưa nghe rõ lời — bạn nói to gần micro hơn nhé!)');
      }
      callHistoryRef.current = [
        ...callHistoryRef.current,
        { role: 'assistant' as const, text: String(r.spokenReply || r.cn || '') }
      ].slice(-10);

      setLiveReply(r);
      onEarnXP(5);

      if (liveCallOpenRef.current) {
        setCallPhase('speaking');
        const afterSpeak = () => {
          if (liveCallOpenRef.current) {
            if (autoSendSilenceRef.current) {
              // 480ms cooldown after loudspeaker ends so mic never picks up speaker echo!
              window.setTimeout(() => {
                if (liveCallOpenRef.current) beginMic(true);
              }, 480);
            } else {
              setCallPhase('paused');
            }
          }
        };

        if (data.audioBase64) {
          setTtsLoading(false);
          setVoiceSource('hd');
          setVoiceFallbackReason(null);
          playBase64Audio(data.audioBase64, data.audioMimeType || 'audio/wav', {
            bilingual: true,
            fallbackText: r.spokenReply || r.cn,
            onEnd: afterSpeak
          });
        } else {
          speakChinese(r.spokenReply || r.cn, {
            hd: true,
            provider: voiceProviderRef.current,
            bilingual: true,
            onLoadingChange: (loading) => setTtsLoading(loading),
            onVoiceSource: (src, reason) => {
              setVoiceSource(src);
              setVoiceFallbackReason(reason || null);
            },
            onEnd: afterSpeak
          });
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Mất kết nối tới server.');
      setCallPhase('paused');
    }
  };

  const startLiveCall = () => {
    primeSpeech();
    setLiveCallOpen(true);
    liveCallOpenRef.current = true;
    setErrorMsg(null);
    setLiveHeard('');
    setVoiceSource(null);
    setVoiceFallbackReason(null);
    setCallPhase('speaking');
    speakChinese(liveReply.spokenReply || liveReply.cn, {
      hd: true,
      provider: voiceProviderRef.current,
      bilingual: true,
      onLoadingChange: (loading) => setTtsLoading(loading),
      onVoiceSource: (src, reason) => {
        setVoiceSource(src);
        setVoiceFallbackReason(reason || null);
      },
      onEnd: () => {
        if (liveCallOpenRef.current) {
          window.setTimeout(() => {
            if (liveCallOpenRef.current) beginMic(true);
          }, 480);
        }
      }
    });
  };

  const endLiveCall = () => {
    liveCallOpenRef.current = false;
    setLiveCallOpen(false);
    setCallPhase('idle');
    setTtsLoading(false);
    setVoiceSource(null);
    setVoiceFallbackReason(null);
    setIsListening(false);
    setMicLevel(0);
    recorderRef.current?.cancel();
    recorderRef.current = null;
    stopSpeaking();
  };

  const handleOrbTap = () => {
    primeSpeech();
    if (callPhase === 'listening') {
      recorderRef.current?.stopNow();
    } else if (callPhase === 'speaking') {
      setTtsLoading(false);
      stopSpeaking();
      beginMic(true);
    } else if (callPhase === 'paused' || callPhase === 'idle') {
      beginMic(true);
    }
  };

  const renderMarkdownLite = (text: string) => {
    // Simple bold **text** renderer for warm tutor bubbles
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((p, i) =>
      p.startsWith('**') && p.endsWith('**') ? (
        <strong key={i} className="font-extrabold text-slate-950 dark:text-white font-hanzi">
          {p.slice(2, -2)}
        </strong>
      ) : (
        <span key={i}>{p}</span>
      )
    );
  };

  const isReady = serverConfigured === true || Boolean(userKey);

  return (
    <div className={compactDrawer ? 'flex flex-col h-full' : onCloseDrawer ? 'max-w-5xl mx-auto pb-4 space-y-4' : 'max-w-5xl mx-auto pb-24 space-y-4'}>
      {/* Header */}
      {!compactDrawer && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#0f766e] shadow-md shrink-0 bg-white">
                <img src="/mascot-192.png" alt="Tiểu Mạn AI" className="w-full h-full object-cover object-top" />
                <span
                  className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 ${
                    isReady ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-extrabold">Tiểu Mạn (小曼)</h1>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    ⚡ Siêu tốc · Streaming
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Bạn đồng hành AI — nói chuyện song ngữ Việt–Trung, nhập vai nhiệm vụ & gọi thoại trực tiếp
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={startLiveCall}
                className="btn-duo-primary px-4 py-2.5 text-xs sm:text-sm flex items-center gap-1.5"
              >
                <PhoneCall className="w-4 h-4" /> Nói bằng giọng
              </button>
              <button
                onClick={() => setShowMemoryModal(true)}
                className="btn-duo-secondary px-3.5 py-2.5 text-xs flex items-center gap-1.5"
              >
                <Brain className="w-4 h-4 text-violet-500" /> Tiểu Mạn nhớ gì
              </button>
              {!serverConfigured && (
                <button
                  onClick={() => setShowKeyBox((v) => !v)}
                  className="btn-duo-amber px-3 py-2.5 text-xs flex items-center gap-1"
                >
                  <KeyRound className="w-3.5 h-3.5" /> Key
                </button>
              )}
              {onCollapseDrawer && (
                <button
                  onClick={onCollapseDrawer}
                  className="btn-duo-secondary px-3 py-2.5 text-xs flex items-center gap-1"
                  title="Thu về cửa sổ nhỏ góc màn hình"
                >
                  <Minimize2 className="w-3.5 h-3.5" /> Thu nhỏ
                </button>
              )}
              {onCloseDrawer && (
                <button
                  onClick={onCloseDrawer}
                  className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200"
                  title="Đóng Tiểu Mạn"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Mode Tabs + HSK Level */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
              <button
                onClick={() => setTabMode('chat')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                  tabMode === 'chat'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                💬 Hỏi & Trò chuyện tự do
              </button>
              <button
                onClick={() => setTabMode('mission')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                  tabMode === 'mission'
                    ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                🎯 Nhập vai nhiệm vụ
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {([1, 2, 3, 4, 5, 6, 7] as HSKLevel[]).map((lv) => (
                <button
                  key={lv}
                  onClick={() => setLevel(lv)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                    level === lv
                      ? 'bg-[#0f766e] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {lv === 7 ? 'Cấp 7–9' : `Cấp ${lv}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Optional Key setup drawer */}
      {(showKeyBox || (serverConfigured === false && !userKey)) && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800 rounded-2xl p-3.5 space-y-2 text-xs">
          <div className="font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" /> Chưa thấy `GEMINI_API_KEY` trên server
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              localStorage.setItem(LOCAL_KEY_STORAGE, keyDraft.trim());
              setUserKey(keyDraft.trim());
              setKeyDraft('');
              setShowKeyBox(false);
            }}
            className="flex gap-2"
          >
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="Dán Gemini API Key (AIzaSy...) tạm nếu muốn test ngay…"
              className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 text-xs font-mono outline-none"
            />
            <button type="submit" className="btn-duo-primary px-3.5 py-2 text-xs">
              Lưu
            </button>
          </form>
        </div>
      )}

      {/* Scenario Selector for Mission Mode */}
      {!compactDrawer && tabMode === 'mission' && (
        <div className="flex flex-wrap gap-2">
          {ROLEPLAY_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              onClick={() => selectScenario(sc)}
              className={`px-3.5 py-2 rounded-2xl border-2 text-xs font-extrabold transition ${
                activeScenario.id === sc.id
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-700 dark:text-rose-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {sc.emoji} {sc.title} · HSK{sc.level}
            </button>
          ))}
        </div>
      )}

      {/* Main Split Grid (Chat on Left, Sticky Mission Card on Right like XieHanzi!) */}
      <div className={compactDrawer ? 'flex-1 flex flex-col min-h-0' : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-start'}>
        {/* Chat Panel */}
        <div
          className={`${
            compactDrawer
              ? 'flex-1 flex flex-col min-h-0'
              : tabMode === 'mission'
              ? 'lg:col-span-8'
              : 'lg:col-span-12'
          } bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 flex flex-col shadow-sm overflow-hidden`}
        >
          {/* Compact header if drawer */}
          {compactDrawer && (
            <div className="px-4 py-3 border-b border-[#dce8e4] dark:border-slate-800 flex items-center justify-between bg-[#eef7f5] dark:bg-slate-800/60">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#0f766e] shrink-0 bg-white">
                  <img src="/mascot-192.png" alt="Tiểu Mạn AI" className="w-full h-full object-cover object-top" />
                </div>
                <div>
                  <div className="font-extrabold text-sm leading-none">Tiểu Mạn (小曼)</div>
                  <div className="text-[10px] text-[#0f766e] dark:text-teal-300 font-bold mt-0.5">⚡ Gia sư AI · Hỏi gì cũng đáp</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={startLiveCall}
                  className="px-2.5 py-1.5 rounded-xl bg-[#0f766e] text-white text-[11px] font-extrabold flex items-center gap-1"
                >
                  <PhoneCall className="w-3 h-3" /> Gọi
                </button>
                {onExpandFull && (
                  <button
                    onClick={onExpandFull}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-700 text-[11px] font-bold"
                  >
                    Mở rộng
                  </button>
                )}
                {onCloseDrawer && (
                  <button
                    onClick={onCloseDrawer}
                    className="p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-700 hover:bg-slate-300/80 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200"
                    title="Thu gọn Tiểu Mạn"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Chat Feed */}
          <div
            className={`flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 ${
              compactDrawer ? 'min-h-0' : 'min-h-[340px] max-h-[54vh]'
            }`}
          >
            {activeMessages.map((m) => {
              const hasChinese = /[\u4e00-\u9fff]/.test(m.text);
              return (
                <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  {m.role === 'user' ? (
                    <div className="max-w-[84%] rounded-3xl rounded-tr-md bg-[#0f766e] text-white px-4 py-2.5 text-sm sm:text-[15px] font-semibold font-hanzi shadow-sm">
                      {m.text}
                    </div>
                  ) : (
                    <div className="max-w-[90%] rounded-3xl rounded-tl-md bg-[#eef6f4] dark:bg-slate-800/90 border border-[#d6e6e2] dark:border-slate-700 px-4 py-3 space-y-2">
                      <div className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-100">
                        {m.text ? renderMarkdownLite(m.text) : (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:120ms]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:240ms]" />
                          </span>
                        )}
                      </div>

                      {!m.streaming && m.text && (
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            onClick={() => speakMessage(m.id, m.text, 'bilingual')}
                            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-600"
                            title="Nghe Tiểu Mạn đọc song ngữ Việt–Trung bằng giọng người thật"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {speakingMsgId === `${m.id}-bilingual` ? 'Dừng' : 'Nghe Tiểu Mạn'}
                          </button>
                          {hasChinese && (
                            <>
                              <button
                                onClick={() => speakMessage(m.id, m.text, 'cn')}
                                className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600"
                                title="Chỉ đọc phần câu tiếng Trung"
                              >
                                🇨🇳 {speakingMsgId === `${m.id}-cn` ? 'Dừng' : 'Câu Trung'}
                              </button>
                              <button
                                onClick={() => speakMessage(m.id, m.text, 'slow')}
                                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-emerald-600"
                                title="Nghe chậm riêng phần tiếng Trung"
                              >
                                🐢 Chậm
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Ruby-Pinyin Word Chips (Mission mode) OR Dynamic Prompt Chips (Free Chat mode) */}
          <div className="px-4 pt-2 pb-1 border-t border-slate-100 dark:border-slate-800 bg-[#fdfbf7] dark:bg-slate-900">
            {tabMode === 'mission' && currentMission ? (
              <div className="flex flex-wrap gap-2 mb-2">
                {currentMission.chips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInput((prev) => (prev ? `${prev}${chip.hanzi}` : chip.hanzi));
                      speakChinese(chip.hanzi);
                    }}
                    className="px-3 py-1.5 rounded-2xl bg-[#f3ede1] dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 border border-[#e3dac8] dark:border-slate-700 transition flex flex-col items-center leading-tight"
                  >
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{chip.pinyin}</span>
                    <span className="font-hanzi text-base font-bold text-slate-900 dark:text-slate-100">{chip.hanzi}</span>
                  </button>
                ))}
              </div>
            ) : (
              (!compactDrawer || activeMessages.length <= 1) && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {(compactDrawer ? FREE_QUICK_CHIPS.slice(0, 2) : FREE_QUICK_CHIPS).map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => sendStreamingMessage(q)}
                      className="px-3 py-1.5 rounded-full bg-[#f3ede1] dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )
            )}

            {errorMsg && (
              <div className="mb-2 text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-xl">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendStreamingMessage(input);
              }}
              className="flex items-center gap-2 pb-3"
            >
              <button
                type="button"
                disabled={isStreaming}
                onClick={() => {
                  primeSpeech();
                  if (isListening) recorderRef.current?.stopNow();
                  else beginMic(false);
                }}
                className={`px-3 py-2.5 rounded-xl border-b-2 transition shrink-0 flex items-center gap-1.5 text-xs font-extrabold ${
                  isListening
                    ? 'bg-rose-500 border-rose-700 text-white animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 text-rose-600'
                }`}
                title={isListening ? 'Bấm lần nữa để gửi giọng nói' : 'Bấm để nói (tự hiểu tiếng Trung & tiếng Việt)'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isListening && <span>Gửi</span>}
              </button>

              {isListening ? (
                <div className="flex-1 px-3.5 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-rose-600 dark:text-rose-300 truncate">
                    🎙️ Đang thu giọng (Việt/Trung)… nói xong bấm Gửi
                  </span>
                  <div className="flex items-end gap-0.5 h-4 shrink-0">
                    {[0.4, 0.75, 1, 0.7, 0.45].map((m, i) => (
                      <span
                        key={i}
                        className="w-1 rounded-full bg-rose-500 transition-all duration-75"
                        style={{ height: `${Math.max(4, Math.round(4 + micLevel * 12 * m))}px` }}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Nhắn cho Tiểu Mạn (Việt hoặc Trung đều được)…"
                  className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-emerald-500 font-hanzi"
                />
              )}

              {!isListening && (
                <button
                  type="submit"
                  disabled={!input.trim() || isStreaming}
                  className="btn-duo-primary px-4 py-2.5 text-sm shrink-0 disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Right Sticky Mission Card (Mission Mode — XieHanzi style!) */}
        {!compactDrawer && tabMode === 'mission' && (
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-rose-500" />
                <div>
                  <div className="text-xs font-bold text-slate-400">
                    Nhiệm vụ {Math.min(missionIdx, activeScenario.missions.length)}/{activeScenario.missions.length}
                  </div>
                  <div className="font-extrabold text-sm">
                    {allMissionsDone ? 'Hoàn thành xuất sắc! 🎉' : currentMission.title}
                  </div>
                </div>
              </div>

              {!allMissionsDone && (
                <button
                  onClick={() => setShowHint((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-extrabold flex items-center gap-1"
                >
                  <Lightbulb className="w-3.5 h-3.5" /> Gợi ý
                </button>
              )}
            </div>

            {showHint && currentMission && (
              <div className="rounded-2xl bg-[#f5f0e6] dark:bg-slate-800 p-3 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 animate-pop">
                <span className="font-hanzi">{currentMission.hint}</span>
                <button
                  onClick={() => speakChinese(extractChineseForTTS(currentMission.hint), { slow: true })}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-700 text-emerald-500 shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Full mission checklist */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {activeScenario.missions.map((ms, idx) => {
                const done = idx < missionIdx;
                const active = idx === missionIdx;
                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-2.5 text-xs p-2.5 rounded-xl ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold'
                        : active
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-200 font-extrabold border border-rose-200 dark:border-rose-900'
                        : 'text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${done ? 'text-emerald-500' : 'opacity-40'}`} />
                    <span>
                      {idx + 1}. {ms.title}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => selectScenario(activeScenario)}
              className="btn-duo-secondary w-full py-2.5 text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Chơi lại tình huống này
            </button>
          </div>
        )}
      </div>

      {/* Memory & Correction Strictness Modal ("Tiểu Mạn nhớ gì") — rendered via Portal so it is always true full-screen */}
      {showMemoryModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-5 shadow-2xl animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold flex items-center gap-2">
                <Brain className="w-5 h-5 text-violet-500" /> Tiểu Mạn nhớ gì về bạn
              </h3>
              <button onClick={() => setShowMemoryModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Cách Tiểu Mạn sửa lỗi cho bạn</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'gentle' as const, label: '🌸 Nhẹ nhàng' },
                    { id: 'moderate' as const, label: '⚖️ Vừa phải' },
                    { id: 'strict' as const, label: '🎯 Nghiêm khắc' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setCorrectionMode(opt.id);
                        localStorage.setItem(CORRECTION_STORAGE, opt.id);
                      }}
                      className={`py-2.5 rounded-xl text-xs font-bold border-2 ${
                        correctionMode === opt.id
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">
                  Ghi chú về bạn (mục tiêu, sở thích, ngành nghề…)
                </label>
                <textarea
                  rows={3}
                  value={memoryText}
                  onChange={(e) => {
                    setMemoryText(e.target.value);
                    localStorage.setItem(MEMORY_STORAGE, e.target.value);
                  }}
                  placeholder="VD: Mình đang học cùng 2 người bạn để đi du lịch Thượng Hải và thi HSK 3, thích uống trà sữa và xem phim cổ trang…"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
                />
              </div>
            </div>

            <button onClick={() => setShowMemoryModal(false)} className="btn-duo-primary w-full py-3">
              Lưu & Đóng
            </button>
          </div>
        </div>,
          document.body
        )}

      {/* Full-Screen Hands-Free Live Voice Call Overlay — rendered via Portal so it never clips inside drawer */}
      {liveCallOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-gradient-to-b from-[#0b1021] via-[#111833] to-[#0a0f1c] text-white flex flex-col justify-between p-6">
          <div className="flex items-center justify-between max-w-xl w-full mx-auto pt-2">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-emerald-400/80 shadow-lg shrink-0 bg-white">
                <img src="/mascot-192.png" alt="Tiểu Mạn AI" className="w-full h-full object-cover object-top" />
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 flex-wrap">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Live Voice · HSK {level}</span>
                </div>
                <div className="text-lg font-extrabold mt-0.5">Tiểu Mạn AI · {activeScenario.title}</div>
                <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15">
                  {ttsLoading ? (
                    <span className="text-amber-300">⏳ Đang tải giọng đọc…</span>
                  ) : voiceSource === 'fallback' ? (
                    <span className="text-amber-300">
                      {voiceFallbackReason === 'rate_limit'
                        ? '⚠️ AI TTS tạm hết lượt/phút (đang dùng giọng máy dự phòng)'
                        : '⚠️ Tạm dùng giọng máy dự phòng (mạng phản hồi chậm)'}
                    </span>
                  ) : voiceFallbackReason === 'fish' ? (
                    <span className="text-emerald-300">✨ Giọng Fish Audio HD</span>
                  ) : voiceFallbackReason === 'elevenlabs' ? (
                    <span className="text-emerald-300">🎙️ ElevenLabs Turbo v2.5 (Chậm rõ)</span>
                  ) : voiceFallbackReason === 'openai' ? (
                    <span className="text-emerald-300">✨ Giọng OpenAI HD</span>
                  ) : voiceFallbackReason === 'google-online' ? (
                    <span className="text-emerald-300">🎯 Giọng chuẩn bản xứ Việt–Trung</span>
                  ) : (
                    <span className="text-emerald-300">✨ Giọng Google HD (Aoede)</span>
                  )}
                </div>

                {/* 1-tap Live Voice Switcher */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'native' as const, label: '🎯 Chuẩn Việt–Trung' },
                      { id: 'elevenlabs' as const, label: '🎙️ ElevenLabs chậm' },
                      { id: 'ai-hd' as const, label: '✨ Fish / Gemini HD' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setVoiceProvider(opt.id);
                        voiceProviderRef.current = opt.id;
                        try {
                          localStorage.setItem(VOICE_PROVIDER_STORAGE, opt.id);
                        } catch {
                          // ignore
                        }
                        // Immediately sample the current reply in the newly picked voice!
                        primeSpeech();
                        recorderRef.current?.cancel();
                        setCallPhase('speaking');
                        speakChinese(liveReply.spokenReply || liveReply.cn, {
                          hd: true,
                          provider: opt.id,
                          bilingual: true,
                          onLoadingChange: (loading) => setTtsLoading(loading),
                          onVoiceSource: (src, reason) => {
                            setVoiceSource(src);
                            setVoiceFallbackReason(reason || null);
                          },
                          onEnd: () => {
                            if (liveCallOpenRef.current) setCallPhase('paused');
                          }
                        });
                      }}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition ${
                        voiceProvider === opt.id
                          ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                          : 'bg-white/5 border-white/15 text-white/65 hover:bg-white/15'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center max-w-xl w-full mx-auto gap-6 text-center">
            <button onClick={handleOrbTap} className="relative flex items-center justify-center focus:outline-none">
              <div
                className={`absolute w-52 h-52 rounded-full blur-2xl transition-all duration-150 ${
                  callPhase === 'listening'
                    ? 'bg-emerald-500/50'
                    : callPhase === 'speaking'
                    ? 'bg-indigo-500/50 scale-115 animate-pulse'
                    : callPhase === 'thinking'
                    ? 'bg-amber-400/35 animate-spin'
                    : 'bg-slate-500/20'
                }`}
                style={
                  callPhase === 'listening'
                    ? { transform: `scale(${1 + micLevel * 0.45})` }
                    : undefined
                }
              />
              <div
                className={`relative w-44 h-44 rounded-full flex flex-col items-center justify-center shadow-2xl border-2 border-white/25 transition-all duration-150 ${
                  callPhase === 'listening'
                    ? 'bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600'
                    : callPhase === 'speaking'
                    ? 'bg-gradient-to-br from-violet-500 via-indigo-500 to-sky-500 scale-105'
                    : callPhase === 'thinking'
                    ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500'
                    : 'bg-gradient-to-br from-slate-600 to-slate-800'
                }`}
                style={
                  callPhase === 'listening'
                    ? { transform: `scale(${1.02 + micLevel * 0.14})` }
                    : undefined
                }
              >
                {callPhase === 'listening' ? (
                  <div className="flex items-center justify-center gap-1.5 h-12">
                    {[0.45, 0.8, 1, 0.8, 0.45].map((m, i) => (
                      <span
                        key={i}
                        className="w-2 rounded-full bg-white transition-all duration-75"
                        style={{ height: `${Math.max(10, Math.round(10 + micLevel * 38 * m))}px` }}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="text-5xl">
                    {callPhase === 'speaking' ? (ttsLoading ? '⏳' : '🗣️') : callPhase === 'thinking' ? '⚡' : '🎙️'}
                  </span>
                )}
                <span className="text-[11px] font-extrabold uppercase tracking-wider mt-2 text-white/95 px-3">
                  {callPhase === 'listening' &&
                    (speechDetected ? 'Đang nghe bạn nói…' : 'Nói Việt hoặc Trung')}
                  {callPhase === 'speaking' && (ttsLoading ? 'Đang tải giọng thật…' : 'Tiểu Mạn đang nói')}
                  {callPhase === 'thinking' && 'Tiểu Mạn đang nghe…'}
                  {(callPhase === 'paused' || callPhase === 'idle') && 'Chạm để nói tiếp'}
                </span>
              </div>
            </button>

            <div className="text-xs text-white/65 -mt-2">
              {callPhase === 'listening' &&
                (autoSendSilence
                  ? 'Ngừng nói 1.3 giây sẽ tự gửi · hoặc chạm hình tròn để gửi ngay'
                  : 'Nói xong chạm hình tròn hoặc nút Gửi ngay')}
              {callPhase === 'speaking' &&
                (ttsLoading
                  ? 'Đang tạo giọng người thật Google HD (Aoede), đợi 2–4 giây nhé…'
                  : 'Chạm hình tròn bất cứ lúc nào để ngắt lời và nói tiếp')}
              {callPhase === 'thinking' && 'Gemini AI đang phân tích giọng & phát âm của bạn…'}
              {(callPhase === 'paused' || callPhase === 'idle') && 'Bấm hình tròn ở giữa để bắt đầu nói chuyện'}
            </div>

            <div className="w-full space-y-3 min-h-[140px]">
              {liveHeard && (
                <div className="inline-block px-4 py-1.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-hanzi text-sm font-bold">
                  Bạn nói: “{liveHeard}”
                </div>
              )}

              <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5 space-y-3 text-left">
                {liveReply.spokenReply && (
                  <p className="text-sm sm:text-[15px] leading-relaxed text-white/95 font-medium">
                    👩🏻‍🏫 {liveReply.spokenReply}
                  </p>
                )}

                <div className="rounded-2xl bg-black/25 border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-hanzi text-xl sm:text-2xl font-extrabold leading-snug text-white">
                      {liveReply.cn}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-cyan-300 mt-0.5">{liveReply.pinyin}</div>
                    <div className="text-xs text-white/70 mt-0.5">{liveReply.vi}</div>
                  </div>
                  <button
                    onClick={() => {
                      primeSpeech();
                      recorderRef.current?.cancel();
                      setCallPhase('speaking');
                      speakChinese(liveReply.cn, {
                        hd: true,
                        provider: voiceProviderRef.current,
                        onLoadingChange: (loading) => setTtsLoading(loading),
                        onVoiceSource: (src, reason) => {
                          setVoiceSource(src);
                          setVoiceFallbackReason(reason || null);
                        },
                        onEnd: () => {
                          if (liveCallOpenRef.current) setCallPhase('paused');
                        }
                      });
                    }}
                    className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white shrink-0"
                    title="Nghe riêng câu tiếng Trung"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>

                {liveReply.correction && (
                  <div className="text-xs text-amber-300 font-semibold">
                    💡 Sửa nhẹ: {liveReply.correction}
                  </div>
                )}

                {liveReply.nextStep && (
                  <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/35 px-3 py-2 text-xs text-emerald-200 font-bold">
                    🧭 Định hướng: {liveReply.nextStep}
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="text-xs font-bold text-rose-300 bg-rose-500/20 px-3 py-2 rounded-xl inline-block">
                  ⚠️ {errorMsg}
                </div>
              )}
            </div>
          </div>

          <div className="max-w-md w-full mx-auto pb-4 flex items-center justify-around gap-3">
            <button
              onClick={() => setAutoSendSilence((v) => !v)}
              className={`flex flex-col items-center gap-1 px-3 py-2.5 rounded-2xl text-xs font-bold min-w-[74px] ${
                autoSendSilence ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200' : 'bg-white/10'
              }`}
              title="Bật để ngừng nói tự gửi rảnh tay, tắt nếu ở nơi ồn ào"
            >
              <span className="text-xl">{autoSendSilence ? '✨' : '✋'}</span>
              <span>{autoSendSilence ? 'Rảnh tay' : 'Chạm gửi'}</span>
            </button>

            <button
              onClick={() => {
                primeSpeech();
                recorderRef.current?.cancel();
                setCallPhase('speaking');
                speakChinese(liveReply.cn, {
                  hd: true,
                  provider: voiceProviderRef.current,
                  slow: true,
                  onLoadingChange: (loading) => setTtsLoading(loading),
                  onVoiceSource: (src, reason) => {
                    setVoiceSource(src);
                    setVoiceFallbackReason(reason || null);
                  },
                  onEnd: () => {
                    if (liveCallOpenRef.current) setCallPhase('paused');
                  }
                });
              }}
              className="flex flex-col items-center gap-1 px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-bold min-w-[74px]"
            >
              <span className="text-xl">🐢</span>
              <span>Nghe chậm</span>
            </button>

            <button
              onClick={handleOrbTap}
              className={`flex flex-col items-center gap-1 px-4 py-2.5 rounded-2xl text-xs font-bold min-w-[78px] ${
                callPhase === 'listening' ? 'bg-emerald-500 text-white' : 'bg-white/15 hover:bg-white/25'
              }`}
            >
              {callPhase === 'listening' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              <span>{callPhase === 'listening' ? 'Gửi ngay' : 'Nói ngay'}</span>
            </button>

            <button
              onClick={endLiveCall}
              className="flex flex-col items-center gap-1 px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold min-w-[74px] shadow-lg"
            >
              <PhoneOff className="w-5 h-5" />
              <span>Tắt gọi</span>
            </button>
          </div>
        </div>,
          document.body
        )}
    </div>
  );
};
