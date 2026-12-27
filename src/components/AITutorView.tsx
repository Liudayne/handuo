import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Eye,
  EyeOff,
  KeyRound,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { HSKLevel } from '../types';
import { playSFX, speakChinese } from '../utils/audio';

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
  text: string; // raw text sent to Gemini history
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
      cn: '你好！我是小曼，很高兴和你一起练中文！你今天过得怎么样？',
      pinyin: 'Nǐ hǎo! Wǒ shì Xiǎomàn, hěn gāoxìng hé nǐ yìqǐ liàn Zhōngwén! Nǐ jīntiān guò de zěnmeyàng?',
      vi: 'Xin chào! Mình là Tiểu Mạn, rất vui được luyện tiếng Trung cùng bạn! Hôm nay của bạn thế nào?',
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

// Minimal typing for browser Web Speech Recognition
interface SpeechRecEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: SpeechRecEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const AITutorView: React.FC<Props> = ({ soundEnabled, onEarnXP }) => {
  const [scenario, setScenario] = useState<ScenarioOption>(AI_SCENARIOS[0]);
  const [level, setLevel] = useState<HSKLevel>(1);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeGreeting(AI_SCENARIOS[0])]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showPinyin, setShowPinyin] = useState(true);
  const [showVi, setShowVi] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);

  // Voice mic recognition
  const [isListening, setIsListening] = useState(false);
  const [micLang, setMicLang] = useState<'zh-CN' | 'vi-VN'>('zh-CN');
  const [micSupported, setMicSupported] = useState(true);
  const recRef = useRef<SpeechRecInstance | null>(null);

  // Server Gemini key status + optional personal fallback key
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

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsSending(true);
    setErrorMsg(null);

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
      playSFX('correct', soundEnabled);
      onEarnXP(5);
      if (autoSpeak && reply.cn) {
        speakChinese(reply.cn);
      }
    } catch {
      setErrorMsg('Không kết nối được tới server AI. Kiểm tra mạng rồi thử lại nhé!');
    } finally {
      setIsSending(false);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setErrorMsg('Trình duyệt này chưa hỗ trợ ghi âm giọng nói — bạn gõ chữ hoặc Pinyin đều được nhé!');
      return;
    }

    try {
      window.speechSynthesis?.cancel();
      const rec = new SR();
      rec.lang = micLang;
      rec.interimResults = true;
      rec.continuous = false;

      let finalTranscript = '';
      rec.onresult = (ev) => {
        let combined = '';
        for (let i = 0; i < ev.results.length; i++) {
          combined += ev.results[i][0].transcript;
        }
        finalTranscript = combined;
        setInput(combined);
      };
      rec.onerror = () => {
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
        if (finalTranscript.trim()) {
          sendMessage(finalTranscript.trim());
        }
      };

      recRef.current = rec;
      setIsListening(true);
      setErrorMsg(null);
      rec.start();
    } catch {
      setIsListening(false);
      setErrorMsg('Không bật được Micro. Hãy cấp quyền Micro cho trình duyệt nhé!');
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
      {/* Top Tutor Header */}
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
                  {isReady ? '✨ Gemini AI Sẵn Sàng' : '🔑 Chưa gắn Gemini Key'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-white/85 mt-0.5">
                Bấm Micro nói tiếng Trung (hoặc hỏi bằng tiếng Việt) — AI sẽ trả lời, đọc to và sửa lỗi giúp bạn!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setAutoSpeak((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-xs font-bold flex items-center gap-1"
              title="Tự động đọc câu trả lời của AI"
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              {autoSpeak ? 'Tự đọc' : 'Tắt tự đọc'}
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
                title="Nhập Gemini API Key"
              >
                <KeyRound className="w-3.5 h-3.5" /> Key
              </button>
            )}
          </div>
        </div>

        {/* Scenario + HSK Level Bar */}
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

          <div className="flex items-center gap-1 bg-black/20 p-1 rounded-xl">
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
        </div>
      </div>

      {/* Optional API Key Setup Drawer (shown if Render doesn't have GEMINI_API_KEY yet) */}
      {(showKeyBox || serverConfigured === false && !userKey) && (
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
            </a>
            . Để <strong>cả nhóm dùng chung không cần nhập lại</strong>, dán vào mục{' '}
            <code className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 font-bold">Environment → GEMINI_API_KEY</code> trên Render — hoặc dán nhanh bên dưới để test ngay trên máy này:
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
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 min-h-[340px] max-h-[52vh] overflow-y-auto shadow-sm">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
          <span className="font-bold">
            {scenario.emoji} {scenario.label} · Cấp độ HSK {level}
          </span>
          <button onClick={resetChat} className="inline-flex items-center gap-1 hover:text-emerald-600 font-bold">
            <RotateCcw className="w-3.5 h-3.5" /> Làm mới cuộc trò chuyện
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
                    <div className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                      {m.pinyin}
                    </div>
                  )}
                  {showVi && m.vi && (
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{m.vi}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-500 px-2">
            <Bot className="w-4 h-4 animate-bounce" /> Tiểu Mạn đang nghĩ câu trả lời…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Reply Suggestions (Super helpful for beginners!) */}
      {latestAssistant?.suggestions && latestAssistant.suggestions.length > 0 && !isSending && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-slate-400 px-1">💬 Gợi ý câu trả lời (bấm loa để tập đọc, bấm thẻ để gửi):</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {latestAssistant.suggestions.map((sg, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-400 p-3 flex items-center justify-between gap-2 transition"
              >
                <button
                  onClick={() => sendMessage(sg.cn)}
                  className="text-left flex-1 min-w-0"
                >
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

      {errorMsg && (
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
        {/* Mic language quick toggle */}
        {micSupported && (
          <>
            <button
              type="button"
              onClick={() => setMicLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
              className="px-2.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold shrink-0"
              title="Đổi ngôn ngữ nhận diện Micro (Tiếng Trung / Tiếng Việt)"
            >
              {micLang === 'zh-CN' ? '🇨🇳' : '🇻🇳'}
            </button>
            <button
              type="button"
              onClick={toggleMic}
              className={`p-3 rounded-2xl border-b-4 transition shrink-0 ${
                isListening
                  ? 'bg-rose-500 border-rose-700 text-white animate-pulse'
                  : 'bg-indigo-500 hover:bg-indigo-400 border-indigo-700 text-white'
              }`}
              title={isListening ? 'Dừng ghi âm' : `Bấm để nói (${micLang === 'zh-CN' ? 'Tiếng Trung' : 'Tiếng Việt'})`}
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
                ? 'Đang nghe tiếng Trung… hãy nói vào micro!'
                : 'Đang nghe tiếng Việt… hãy nói vào micro!'
              : 'Nói bằng Mic hoặc gõ tiếng Trung / Pinyin / hỏi bằng tiếng Việt…'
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
    </div>
  );
};
