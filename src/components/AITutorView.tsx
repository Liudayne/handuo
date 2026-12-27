import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Eye,
  EyeOff,
  KeyRound,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { HSKLevel } from '../types';
import { playSFX, speakChinese, stopSpeaking } from '../utils/audio';

interface Props {
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
}

interface AISuggestion {
  cn: string;
  pinyin: string;
  vi: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  cn?: string;
  pinyin?: string;
  vi?: string;
  correction?: string;
  suggestions?: AISuggestion[];
}

interface ScenarioOption {
  id: string;
  emoji: string;
  label: string;
  greeting: { cn: string; pinyin: string; vi: string; suggestions: AISuggestion[] };
}

const AI_SCENARIOS: ScenarioOption[] = [
  {
    id: 'free',
    emoji: '☕',
    label: 'Trò chuyện bạn bè',
    greeting: {
      cn: '你好！我是小曼，很高兴和你聊天！你今天过得怎么样？',
      pinyin: 'Nǐ hǎo! Wǒ shì Xiǎomàn, hěn gāoxìng hé nǐ liáotiān! Nǐ jīntiān guò de zěnmeyàng?',
      vi: 'Xin chào! Mình là Tiểu Mạn, rất vui được nói chuyện với bạn! Hôm nay của bạn thế nào?',
      suggestions: [
        { cn: '你好小曼！我今天很开心。', pinyin: 'Nǐ hǎo Xiǎomàn! Wǒ jīntiān hěn kāixīn.', vi: 'Chào Tiểu Mạn! Hôm nay mình rất vui.' },
        { cn: '我刚开始学中文，请多指教！', pinyin: 'Wǒ gāng kāishǐ xué Zhōngwén, qǐng duō zhǐjiào!', vi: 'Mình mới bắt đầu học tiếng Trung, nhờ bạn chỉ giáo!' }
      ]
    }
  },
  {
    id: 'milktea',
    emoji: '🧋',
    label: 'Order trà sữa',
    greeting: {
      cn: '欢迎光临！请问今天想喝点什么奶茶呀？',
      pinyin: 'Huānyíng guānglín! Qǐngwèn jīntiān xiǎng hē diǎn shénme nǎichá ya?',
      vi: 'Chào mừng quý khách! Hôm nay bạn muốn uống trà sữa gì ạ?',
      suggestions: [
        { cn: '我要一杯珍珠奶茶，少冰半糖。', pinyin: 'Wǒ yào yì bēi zhēnzhū nǎichá, shǎo bīng bàn táng.', vi: 'Cho mình một ly trà sữa trân châu, ít đá nửa đường.' },
        { cn: '请问你们有什么推荐的？', pinyin: 'Qǐngwèn nǐmen yǒu shénme tuījiàn de?', vi: 'Xin hỏi quán bạn có món nào gợi ý không?' }
      ]
    }
  },
  {
    id: 'travel',
    emoji: '✈️',
    label: 'Du lịch & Hỏi đường',
    greeting: {
      cn: '你好！欢迎来到上海，请问你想去哪里玩？',
      pinyin: 'Nǐ hǎo! Huānyíng láidào Shànghǎi, qǐngwèn nǐ xiǎng qù nǎlǐ wán?',
      vi: 'Xin chào! Chào mừng đến Thượng Hải, bạn muốn đi đâu chơi ạ?',
      suggestions: [
        { cn: '请问最近的地铁站在哪儿？', pinyin: 'Qǐngwèn zuìjìn de dìtiězhàn zài nǎr?', vi: 'Xin hỏi ga tàu điện ngầm gần nhất ở đâu?' },
        { cn: '我想去外滩看夜景。', pinyin: 'Wǒ xiǎng qù Wàitān kàn yèjǐng.', vi: 'Tôi muốn đi Bến Thượng Hải ngắm cảnh đêm.' }
      ]
    }
  },
  {
    id: 'market',
    emoji: '🏮',
    label: 'Mặc cả chợ đêm',
    greeting: {
      cn: '来来来，随便看看！这件衣服很适合你，只要两百块！',
      pinyin: 'Lái lái lái, suíbiàn kànkan! Zhè jiàn yīfu hěn shìhé nǐ, zhǐyào liǎngbǎi kuài!',
      vi: 'Vào xem tự nhiên đi! Chiếc áo này hợp với bạn lắm, chỉ 200 tệ thôi!',
      suggestions: [
        { cn: '太贵了，能便宜一点儿吗？', pinyin: 'Tài guì le, néng piányi yìdiǎnr ma?', vi: 'Đắt quá, bớt rẻ hơn chút được không?' },
        { cn: '一百块可以吗？', pinyin: 'Yìbǎi kuài kěyǐ ma?', vi: '100 tệ được không ạ?' }
      ]
    }
  },
  {
    id: 'work',
    emoji: '💼',
    label: 'Công việc & Phỏng vấn',
    greeting: {
      cn: '你好，请先用中文简单介绍一下你自己吧！',
      pinyin: 'Nǐ hǎo, qǐng xiān yòng Zhōngwén jiǎndān jièshào yíxià nǐ zìjǐ ba!',
      vi: 'Xin chào, mời bạn giới thiệu ngắn gọn về bản thân bằng tiếng Trung trước nhé!',
      suggestions: [
        { cn: '你好，我来自越南，目前正在努力学习中文。', pinyin: 'Nǐ hǎo, wǒ láizì Yuènán, mùqián zhèngzài nǔlì xuéxí Zhōngwén.', vi: 'Xin chào, tôi đến từ Việt Nam, hiện đang nỗ lực học tiếng Trung.' },
        { cn: '我喜欢团队合作，也很愿意学习新技能。', pinyin: 'Wǒ xǐhuan tuánduì hézuò, yě hěn yuànyì xuéxí xīn jìnéng.', vi: 'Tôi thích làm việc nhóm và rất sẵn lòng học kỹ năng mới.' }
      ]
    }
  }
];

const LOCAL_KEY_STORAGE = 'handuo_user_gemini_key';

interface SpeechRecEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: SpeechRecEvent) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type CallPhase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused';

export const AITutorView: React.FC<Props> = ({ soundEnabled, onEarnXP }) => {
  const [scenario, setScenario] = useState<ScenarioOption>(AI_SCENARIOS[0]);
  const [level, setLevel] = useState<HSKLevel>(1);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeGreeting(AI_SCENARIOS[0])]);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showPinyin, setShowPinyin] = useState(true);
  const [showVi, setShowVi] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);

  // Voice mic recognition
  const [isListening, setIsListening] = useState(false);
  const [micLang, setMicLang] = useState<'zh-CN' | 'vi-VN'>('zh-CN');
  const micLangRef = useRef<'zh-CN' | 'vi-VN'>('zh-CN');
  micLangRef.current = micLang;
  const [micSupported, setMicSupported] = useState(true);
  const recRef = useRef<SpeechRecInstance | null>(null);

  // Hands-Free Full-Screen Voice Call Mode (like ChatGPT Voice / Gemini Live!)
  const [liveCallOpen, setLiveCallOpen] = useState(false);
  const liveCallOpenRef = useRef(false);
  liveCallOpenRef.current = liveCallOpen;
  const [callPhase, setCallPhase] = useState<CallPhase>('idle');
  const [liveHeardText, setLiveHeardText] = useState('');

  // Server Gemini key status + optional personal key
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [userKey, setUserKey] = useState<string>(() => localStorage.getItem(LOCAL_KEY_STORAGE) || '');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyDraft, setKeyDraft] = useState('');

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setMicSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));

    fetch('/api/ai-status')
      .then((r) => r.json())
      .then((d) => setServerConfigured(Boolean(d.configured)))
      .catch(() => setServerConfigured(false));

    return () => {
      recRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  function makeGreeting(sc: ScenarioOption): ChatMessage {
    return {
      id: `greet-${sc.id}-${Date.now()}`,
      role: 'assistant',
      text: sc.greeting.cn,
      cn: sc.greeting.cn,
      pinyin: sc.greeting.pinyin,
      vi: sc.greeting.vi,
      suggestions: sc.greeting.suggestions
    };
  }

  const switchScenario = (sc: ScenarioOption) => {
    setScenario(sc);
    setErrorMsg(null);
    const greet = makeGreeting(sc);
    setMessages([greet]);
    if (autoSpeak) speakChinese(sc.greeting.cn);
  };

  const resetChat = () => {
    setErrorMsg(null);
    setMessages([makeGreeting(scenario)]);
  };

  // Start browser SpeechRecognition for 1 spoken turn
  const beginSpeechRecognition = (inLiveCall: boolean) => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setErrorMsg('Trình duyệt này chưa hỗ trợ Micro — bạn mở bằng Safari (iPhone) hoặc Chrome nhé!');
      if (inLiveCall) setCallPhase('paused');
      return;
    }

    try {
      stopSpeaking();
      recRef.current?.stop();

      const rec = new SR();
      rec.lang = micLangRef.current;
      rec.interimResults = true;
      rec.continuous = false;

      let finalTranscript = '';
      rec.onresult = (ev) => {
        let combined = '';
        for (let i = 0; i < ev.results.length; i++) {
          combined += ev.results[i][0].transcript;
        }
        finalTranscript = combined;
        if (inLiveCall) {
          setLiveHeardText(combined);
        } else {
          setInput(combined);
        }
      };

      rec.onerror = (ev) => {
        setIsListening(false);
        if (inLiveCall && liveCallOpenRef.current) {
          if (ev?.error === 'no-speech') {
            setCallPhase('paused');
          } else {
            setCallPhase('paused');
            setErrorMsg('Chưa nghe rõ — bấm vào quả cầu để nói lại nhé!');
          }
        }
      };

      rec.onend = () => {
        setIsListening(false);
        const spoken = finalTranscript.trim();
        if (spoken) {
          sendMessage(spoken, inLiveCall);
        } else if (inLiveCall && liveCallOpenRef.current) {
          setCallPhase('paused');
        }
      };

      recRef.current = rec;
      setIsListening(true);
      setErrorMsg(null);
      if (inLiveCall) {
        setLiveHeardText('');
        setCallPhase('listening');
      }
      rec.start();
    } catch {
      setIsListening(false);
      if (inLiveCall) setCallPhase('paused');
      setErrorMsg('Không bật được Micro. Hãy cho phép quyền Micro trên trình duyệt!');
    }
  };

  const sendMessage = async (rawText: string, fromLiveCall = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed
    };

    const nextHistory = [...messagesRef.current, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsSending(true);
    setErrorMsg(null);
    if (fromLiveCall) setCallPhase('thinking');

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          level,
          scenario: scenario.label,
          userKey: userKey || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'NO_API_KEY') {
          setShowKeyBox(true);
          if (fromLiveCall) endLiveCall();
        } else if (fromLiveCall) {
          setCallPhase('paused');
        }
        setErrorMsg(data.error || 'AI chưa trả lời được, thử lại nhé!');
        setIsSending(false);
        return;
      }

      const reply = data.reply;
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: reply.cn,
        cn: reply.cn,
        pinyin: reply.pinyin,
        vi: reply.vi,
        correction: reply.correction,
        suggestions: reply.suggestions || []
      };
      setMessages((prev) => [...prev, aiMsg]);
      onEarnXP(5);

      if (fromLiveCall && liveCallOpenRef.current) {
        setCallPhase('speaking');
        speakChinese(reply.cn, {
          onEnd: () => {
            // Automatically re-open mic for continuous hands-free conversation!
            if (liveCallOpenRef.current) {
              setTimeout(() => {
                if (liveCallOpenRef.current) {
                  beginSpeechRecognition(true);
                }
              }, 350);
            }
          }
        });
      } else {
        playSFX('correct', soundEnabled);
        if (autoSpeak && reply.cn) {
          speakChinese(reply.cn);
        }
      }
    } catch {
      setErrorMsg('Không kết nối được tới server AI. Kiểm tra mạng rồi thử lại nhé!');
      if (fromLiveCall) setCallPhase('paused');
    } finally {
      setIsSending(false);
    }
  };

  // Start Full-Screen Hands-Free Voice Call (ChatGPT Voice / Gemini Live style!)
  const startLiveCall = () => {
    setLiveCallOpen(true);
    liveCallOpenRef.current = true;
    setErrorMsg(null);
    setLiveHeardText('');
    setCallPhase('speaking');

    // Unlock audio on iOS Safari via user gesture & speak opening greeting, then auto-listen!
    const latest = [...messagesRef.current].reverse().find((m) => m.role === 'assistant');
    const opening = latest?.cn || scenario.greeting.cn;
    speakChinese(opening, {
      onEnd: () => {
        if (liveCallOpenRef.current) {
          setTimeout(() => {
            if (liveCallOpenRef.current) beginSpeechRecognition(true);
          }, 300);
        }
      }
    });
  };

  const endLiveCall = () => {
    liveCallOpenRef.current = false;
    setLiveCallOpen(false);
    setCallPhase('idle');
    setIsListening(false);
    recRef.current?.stop();
    stopSpeaking();
  };

  const handleOrbTap = () => {
    if (callPhase === 'listening') {
      recRef.current?.stop();
    } else if (callPhase === 'speaking') {
      // Barge-in: interrupt Tiểu Mạn and start speaking immediately!
      stopSpeaking();
      beginSpeechRecognition(true);
    } else if (callPhase === 'paused' || callPhase === 'idle') {
      beginSpeechRecognition(true);
    }
  };

  const toggleChatMic = () => {
    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
    } else {
      beginSpeechRecognition(false);
    }
  };

  const savePersonalKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keyDraft.trim();
    localStorage.setItem(LOCAL_KEY_STORAGE, cleaned);
    setUserKey(cleaned);
    setKeyDraft('');
    setShowKeyBox(false);
    setErrorMsg(null);
  };

  const latestAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
  const isReady = serverConfigured === true || Boolean(userKey);

  return (
    <div className="max-w-4xl mx-auto pb-24 flex flex-col gap-4">
      {/* Top Tutor Header with Prominent Live Voice Call CTA */}
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-3xl p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shadow-inner">
              🤖
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold">Gia Sư Tiểu Mạn (小曼 AI)</h1>
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                    isReady ? 'bg-emerald-400/30 text-emerald-100' : 'bg-amber-400/30 text-amber-100'
                  }`}
                >
                  {isReady ? '✨ Gemini 3.8 Flash Online' : '🔑 Chưa gắn Gemini Key'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-white/85 mt-0.5">
                Gọi nói chuyện rảnh tay liên tục như ChatGPT Voice / Gemini Live, hoặc chat gõ chữ bên dưới!
              </p>
            </div>
          </div>

          <button
            onClick={startLiveCall}
            className="btn-duo bg-emerald-400 hover:bg-emerald-300 text-emerald-950 border-b-4 border-emerald-600 px-5 py-3 text-sm flex items-center gap-2 shadow-lg w-full sm:w-auto justify-center"
          >
            <PhoneCall className="w-4 h-4" /> 📞 Gọi nói chuyện trực tiếp
          </button>
        </div>

        {/* Quick controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {AI_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                onClick={() => switchScenario(sc)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  scenario.id === sc.id ? 'bg-white text-indigo-700 shadow' : 'bg-black/20 text-white hover:bg-black/30'
                }`}
              >
                {sc.emoji} {sc.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-0.5 bg-black/20 p-1 rounded-xl">
              {([1, 2, 3, 4, 5, 6] as HSKLevel[]).map((lv) => (
                <button
                  key={lv}
                  onClick={() => setLevel(lv)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-extrabold ${
                    level === lv ? 'bg-white text-indigo-700' : 'text-white/80 hover:text-white'
                  }`}
                >
                  HSK{lv}
                </button>
              ))}
            </div>
            <button
              onClick={() => setAutoSpeak((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-xs font-bold flex items-center gap-1"
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setShowPinyin((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-xs font-bold flex items-center gap-1"
            >
              {showPinyin ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} Pinyin
            </button>
            <button
              onClick={() => setShowVi((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-xs font-bold flex items-center gap-1"
            >
              {showVi ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} Dịch
            </button>
            {!serverConfigured && (
              <button
                onClick={() => setShowKeyBox((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-amber-950 text-xs font-extrabold flex items-center gap-1"
              >
                <KeyRound className="w-3.5 h-3.5" /> Key
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Optional API Key Setup Drawer */}
      {(showKeyBox || (serverConfigured === false && !userKey)) && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800 rounded-3xl p-4 space-y-3 text-xs sm:text-sm">
          <div className="font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" /> Kích hoạt Gia sư AI miễn phí (chỉ mất 20 giây!)
          </div>
          <p className="text-amber-900/85 dark:text-amber-200/85 leading-relaxed">
            Lấy 1 khóa <strong>Gemini API Key miễn phí</strong> tại{' '}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="underline font-bold text-indigo-600 dark:text-indigo-300"
            >
              aistudio.google.com/apikey
            </a>{' '}
            rồi gắn vào <code className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 font-bold">GEMINI_API_KEY</code> trên Render hoặc dán tạm bên dưới:
          </p>
          <form onSubmit={savePersonalKey} className="flex gap-2">
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="Dán Gemini API Key (AIzaSy...) vào đây…"
              className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-xs font-mono outline-none"
            />
            <button type="submit" disabled={!keyDraft.trim()} className="btn-duo-primary px-4 py-2 text-xs disabled:opacity-40">
              Lưu Key
            </button>
          </form>
        </div>
      )}

      {/* Chat Conversation Feed */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 min-h-[300px] max-h-[48vh] overflow-y-auto shadow-sm">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
          <span className="font-bold">
            {scenario.emoji} {scenario.label} · Cấp độ HSK {level}
          </span>
          <button onClick={resetChat} className="inline-flex items-center gap-1 hover:text-emerald-600 font-bold">
            <RotateCcw className="w-3.5 h-3.5" /> Làm mới
          </button>
        </div>

        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            {m.role === 'user' ? (
              <div className="max-w-[85%] sm:max-w-[75%] rounded-3xl rounded-tr-md bg-emerald-500 text-white px-4 py-3 font-medium text-sm sm:text-base shadow-sm">
                <span className="font-hanzi">{m.text}</span>
              </div>
            ) : (
              <div className="max-w-[92%] sm:max-w-[82%] space-y-2">
                {m.correction && (
                  <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
                    <strong>💡 Tiểu Mạn góp ý:</strong> {m.correction}
                  </div>
                )}

                <div className="rounded-3xl rounded-tl-md bg-slate-50 dark:bg-slate-800/80 border-2 border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-hanzi text-lg sm:text-xl font-bold leading-relaxed text-slate-900 dark:text-slate-100">
                      {m.cn || m.text}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => speakChinese(m.cn || m.text)}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-emerald-500 hover:scale-105 transition"
                        title="Nghe chuẩn"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => speakChinese(m.cn || m.text, { slow: true })}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs hover:scale-105 transition"
                        title="Nghe cực chậm"
                      >
                        🐢
                      </button>
                    </div>
                  </div>

                  {showPinyin && m.pinyin && (
                    <div className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-300">{m.pinyin}</div>
                  )}
                  {showVi && m.vi && <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{m.vi}</div>}
                </div>
              </div>
            )}
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-500 px-2">
            <Bot className="w-4 h-4 animate-bounce" /> Tiểu Mạn đang trả lời…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Reply Suggestions */}
      {latestAssistant?.suggestions && latestAssistant.suggestions.length > 0 && !isSending && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-slate-400 px-1">💬 Gợi ý câu trả lời (bấm loa nghe mẫu, bấm thẻ để gửi):</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {latestAssistant.suggestions.map((sg, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-400 p-3 flex items-center justify-between gap-2 transition"
              >
                <button onClick={() => sendMessage(sg.cn)} className="text-left flex-1 min-w-0">
                  <div className="font-hanzi font-bold text-sm truncate">{sg.cn}</div>
                  {showPinyin && <div className="text-[11px] text-indigo-600 dark:text-indigo-400 truncate">{sg.pinyin}</div>}
                  <div className="text-[11px] text-slate-500 truncate">{sg.vi}</div>
                </button>
                <button
                  onClick={() => speakChinese(sg.cn, { slow: true })}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-500 hover:bg-emerald-100 shrink-0"
                  title="Nghe mẫu trước khi nói"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {errorMsg && !liveCallOpen && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-xs font-bold text-rose-600 dark:text-rose-300">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Voice + Text Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-2.5 flex items-center gap-2 shadow-sm"
      >
        {micSupported && (
          <>
            <button
              type="button"
              onClick={() => setMicLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
              className="px-2.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold shrink-0"
              title="Đổi ngôn ngữ Micro (Tiếng Trung / Tiếng Việt)"
            >
              {micLang === 'zh-CN' ? '🇨🇳' : '🇻🇳'}
            </button>
            <button
              type="button"
              onClick={toggleChatMic}
              className={`p-3 rounded-2xl border-b-4 transition shrink-0 ${
                isListening
                  ? 'bg-rose-500 border-rose-700 text-white animate-pulse'
                  : 'bg-indigo-500 hover:bg-indigo-400 border-indigo-700 text-white'
              }`}
              title={isListening ? 'Dừng ghi âm' : 'Bấm để nói'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </>
        )}

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isListening
              ? micLang === 'zh-CN'
                ? 'Đang nghe tiếng Trung…'
                : 'Đang nghe tiếng Việt…'
              : 'Nhắn tiếng Trung, Pinyin hoặc hỏi tiếng Việt…'
          }
          className="flex-1 bg-transparent px-2 py-2 text-sm sm:text-base outline-none font-hanzi"
        />

        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className="btn-duo-primary px-4 py-3 flex items-center gap-1.5 text-sm shrink-0 disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* ================== FULL-SCREEN HANDS-FREE LIVE VOICE CALL OVERLAY ================== */}
      {liveCallOpen && (
        <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#0b1021] via-[#111833] to-[#0a0f1c] text-white flex flex-col justify-between p-6">
          {/* Top Call Bar */}
          <div className="flex items-center justify-between max-w-xl w-full mx-auto pt-2">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Live Voice · HSK {level}
              </div>
              <div className="text-lg font-extrabold mt-0.5">
                {scenario.emoji} Tiểu Mạn AI · {scenario.label}
              </div>
            </div>
            <button
              onClick={() => setShowVi((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
            >
              {showVi ? 'Ẩn dịch Việt' : 'Hiện dịch Việt'}
            </button>
          </div>

          {/* Center Animated Voice Orb + Live Subtitles */}
          <div className="flex-1 flex flex-col items-center justify-center max-w-xl w-full mx-auto gap-7 text-center">
            <button
              onClick={handleOrbTap}
              className="relative flex items-center justify-center focus:outline-none group"
              title="Bấm để nói hoặc ngắt lời"
            >
              {/* Outer Pulse Rings */}
              <div
                className={`absolute w-52 h-52 rounded-full blur-2xl transition-all duration-500 ${
                  callPhase === 'listening'
                    ? 'bg-emerald-500/45 scale-110 animate-pulse'
                    : callPhase === 'speaking'
                    ? 'bg-indigo-500/50 scale-115 animate-pulse'
                    : callPhase === 'thinking'
                    ? 'bg-amber-400/35 scale-100 animate-spin'
                    : 'bg-slate-500/20 scale-95'
                }`}
              />
              {/* Main Glowing Orb */}
              <div
                className={`relative w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-2xl border-2 border-white/25 transition-all duration-300 ${
                  callPhase === 'listening'
                    ? 'bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 scale-105'
                    : callPhase === 'speaking'
                    ? 'bg-gradient-to-br from-violet-500 via-indigo-500 to-sky-500 scale-105'
                    : callPhase === 'thinking'
                    ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500'
                    : 'bg-gradient-to-br from-slate-600 to-slate-800'
                }`}
              >
                <span className="text-5xl">
                  {callPhase === 'listening'
                    ? '🎙️'
                    : callPhase === 'speaking'
                    ? '🗣️'
                    : callPhase === 'thinking'
                    ? '✨'
                    : '👆'}
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider mt-2 text-white/95">
                  {callPhase === 'listening' && (micLang === 'zh-CN' ? 'Đang nghe tiếng Trung' : 'Đang nghe tiếng Việt')}
                  {callPhase === 'speaking' && 'Tiểu Mạn đang nói'}
                  {callPhase === 'thinking' && 'Đang suy nghĩ…'}
                  {(callPhase === 'paused' || callPhase === 'idle') && 'Chạm để nói tiếp'}
                </span>
              </div>
            </button>

            {/* Live Subtitle Card */}
            <div className="w-full space-y-3 min-h-[140px]">
              {callPhase === 'listening' && liveHeardText && (
                <div className="inline-block px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-hanzi text-lg font-bold">
                  “{liveHeardText}”
                </div>
              )}

              {latestAssistant && (
                <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-1.5">
                  <div className="font-hanzi text-2xl sm:text-3xl font-extrabold leading-snug">
                    {latestAssistant.cn || latestAssistant.text}
                  </div>
                  {showPinyin && latestAssistant.pinyin && (
                    <div className="text-sm font-semibold text-cyan-300">{latestAssistant.pinyin}</div>
                  )}
                  {showVi && latestAssistant.vi && (
                    <div className="text-sm text-white/75">{latestAssistant.vi}</div>
                  )}
                  {latestAssistant.correction && (
                    <div className="pt-2 mt-2 border-t border-white/10 text-xs text-amber-300 font-semibold">
                      💡 {latestAssistant.correction}
                    </div>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="text-xs font-bold text-rose-300 bg-rose-500/20 px-3 py-2 rounded-xl inline-block">
                  ⚠️ {errorMsg}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Call Controls */}
          <div className="max-w-md w-full mx-auto pb-4 flex items-center justify-around gap-3">
            <button
              onClick={() => setMicLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
              className="flex flex-col items-center gap-1 px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-bold min-w-[74px]"
            >
              <span className="text-xl">{micLang === 'zh-CN' ? '🇨🇳' : '🇻🇳'}</span>
              <span>{micLang === 'zh-CN' ? 'Nói Trung' : 'Nói Việt'}</span>
            </button>

            <button
              onClick={() => {
                if (latestAssistant?.cn) {
                  recRef.current?.stop();
                  setCallPhase('speaking');
                  speakChinese(latestAssistant.cn, {
                    slow: true,
                    onEnd: () => {
                      if (liveCallOpenRef.current) setCallPhase('paused');
                    }
                  });
                }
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
        </div>
      )}
    </div>
  );
};
