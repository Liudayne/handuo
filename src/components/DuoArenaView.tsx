import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Flame,
  Play,
  RefreshCw,
  Swords,
  Trophy,
  Users,
  Volume2,
  Wifi,
  WifiOff
} from 'lucide-react';
import { DuoQuestion, UserProfile } from '../types';
import { generateDuoQuestions } from '../utils/questionGenerator';
import { playSFX, speakChinese } from '../utils/audio';

interface Props {
  profile: UserProfile;
  initialRoomCode?: string;
  initialSquadCode?: string;
  onRecordMatch: (won: boolean, score: number, opponentName: string) => void;
}

interface RoomPlayer {
  id: string;
  name: string;
  avatar: string;
  score: number;
  progress: number;
  correct: number;
  combo: number;
  finished: boolean;
  isHost: boolean;
}

interface HardestWord {
  hanzi: string;
  pinyin: string;
  meaning: string;
  misses: number;
}

interface RoomState {
  code: string;
  hostId: string;
  level: number;
  roundCount: number;
  maxPlayers?: number;
  status: 'lobby' | 'playing' | 'finished';
  hardestWords?: HardestWord[];
  players: RoomPlayer[];
}

interface SquadMember {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  dailyXP: number;
  streak: number;
  completedCount: number;
  duoWins: number;
  studiedToday: boolean;
}

interface SquadData {
  code: string;
  name: string;
  squadStreak: number;
  studiedTodayCount: number;
  totalMembers: number;
  members: SquadMember[];
  activities: Array<{ id: string; playerName: string; avatar: string; text: string; at: number }>;
}

const CHEERS = ['🔥 Cố lên!', '⚡ Nhanh tay!', '👏 Đỉnh quá!', '😂 Hú hồn!', '🏆 Gánh team!'];
const SQUAD_STORAGE_KEY = 'handuo_squad_code_v1';

export const DuoArenaView: React.FC<Props> = ({
  profile,
  initialRoomCode,
  initialSquadCode,
  onRecordMatch
}) => {
  const [subMode, setSubMode] = useState<'online' | 'squad' | 'bot'>(
    initialSquadCode ? 'squad' : 'online'
  );

  // Server LAN info
  const [lanAddresses, setLanAddresses] = useState<string[]>([]);
  const [serverPort, setServerPort] = useState<number>(3456);

  // Online WebSocket room state (up to 20 players!)
  const wsRef = useRef<WebSocket | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [joinCodeInput, setJoinCodeInput] = useState(initialRoomCode || '');
  const [roomError, setRoomError] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<number>(0);
  const [roundCount, setRoundCount] = useState<number>(8);
  const [cheerToast, setCheerToast] = useState<string | null>(null);

  // Study Squad state
  const [squad, setSquad] = useState<SquadData | null>(null);
  const [squadNameInput, setSquadNameInput] = useState('');
  const [squadCodeInput, setSquadCodeInput] = useState(initialSquadCode || '');
  const [squadError, setSquadError] = useState<string | null>(null);
  const [copiedSquadLink, setCopiedSquadLink] = useState(false);

  // Active Match state
  const [questions, setQuestions] = useState<DuoQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [qStartTime, setQStartTime] = useState(Date.now());
  const [lockedAnswer, setLockedAnswer] = useState<number | null>(null);

  // Bot Duel local state
  const [botPlaying, setBotPlaying] = useState(false);
  const [botFinished, setBotFinished] = useState(false);
  const [myBotScore, setMyBotScore] = useState(0);
  const [myBotCorrect, setMyBotCorrect] = useState(0);
  const [myBotCombo, setMyBotCombo] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [aiProgress, setAiProgress] = useState(0);
  const botTimerRef = useRef<number | null>(null);

  const publicOrigin = () =>
    lanAddresses.length > 0 && window.location.hostname === 'localhost'
      ? `http://${lanAddresses[0]}:${serverPort}`
      : window.location.origin;

  const loadSquad = (code: string) => {
    if (!code) return;
    fetch(`/api/squads/${encodeURIComponent(code)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.squad) {
          setSquad(d.squad);
          setSquadError(null);
          localStorage.setItem(SQUAD_STORAGE_KEY, d.squad.code);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetch('/api/info')
      .then((r) => r.json())
      .then((d) => {
        if (d.lanAddresses) setLanAddresses(d.lanAddresses);
        if (d.port) setServerPort(d.port);
      })
      .catch(() => {});

    // Auto-load saved squad or URL invite squad
    const savedSquad = initialSquadCode || localStorage.getItem(SQUAD_STORAGE_KEY) || '';
    if (savedSquad) {
      if (initialSquadCode) {
        joinSquadByCode(initialSquadCode);
      } else {
        loadSquad(savedSquad);
      }
    }

    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const wsURL = `${proto}://${window.location.host}/ws`;
    let ws: WebSocket;
    try {
      ws = new WebSocket(wsURL);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        setRoomError(null);
      };
      ws.onclose = () => setWsConnected(false);
      ws.onerror = () => setWsConnected(false);

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'error') {
            setRoomError(msg.message);
          } else if (msg.type === 'room_joined' || msg.type === 'room_update') {
            setRoom(msg.room);
            setRoomError(null);
          } else if (msg.type === 'cheer') {
            playSFX('cheer', profile.soundEnabled);
            setCheerToast(`${msg.fromAvatar} ${msg.fromName}: ${msg.text}`);
            setTimeout(() => setCheerToast(null), 2600);
          } else if (msg.type === 'match_started') {
            setRoom(msg.room);
            setQuestions(msg.questions || []);
            setQIdx(0);
            setLockedAnswer(null);
            setQStartTime(Date.now());
            if (msg.questions?.[0]?.speakText) {
              speakChinese(msg.questions[0].speakText);
            }
          } else if (msg.type === 'match_finished') {
            setRoom(msg.room);
            playSFX('complete', profile.soundEnabled);
            const sorted = [...msg.room.players].sort((a: RoomPlayer, b: RoomPlayer) => b.score - a.score);
            const me = msg.room.players.find((p: RoomPlayer) => p.id === profile.id);
            if (me) {
              const won = sorted[0]?.id === profile.id;
              const oppLabel =
                msg.room.players.length > 2
                  ? `phòng ${msg.room.players.length} người`
                  : msg.room.players.find((p: RoomPlayer) => p.id !== profile.id)?.name || 'nhóm bạn';
              onRecordMatch(won, me.score, oppLabel);
              const sc = localStorage.getItem(SQUAD_STORAGE_KEY);
              if (sc) loadSquad(sc);
            }
          }
        } catch {
          // ignore
        }
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      if (botTimerRef.current) window.clearInterval(botTimerRef.current);
      wsRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendWS = (payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  // ================= MULTIPLAYER ROOM HANDLERS =================

  const handleCreateRoom = () => {
    sendWS({
      type: 'create_room',
      level: selectedLevel,
      roundCount,
      player: { id: profile.id, name: profile.name, avatar: profile.avatar }
    });
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    sendWS({
      type: 'join_room',
      code: joinCodeInput.trim().toUpperCase(),
      player: { id: profile.id, name: profile.name, avatar: profile.avatar }
    });
  };

  const handleStartOnlineMatch = () => {
    if (!room) return;
    const qs = generateDuoQuestions(room.level, room.roundCount, profile.customWords);
    sendWS({ type: 'start_match', questions: qs });
  };

  const handleOnlineAnswer = (optIdx: number) => {
    if (lockedAnswer !== null || !questions[qIdx]) return;
    const q = questions[qIdx];
    const isCorrect = optIdx === q.correctIndex;
    const elapsedSec = (Date.now() - qStartTime) / 1000;
    const speedBonus = isCorrect ? Math.max(0, Math.round(50 - elapsedSec * 5)) : 0;

    setLockedAnswer(optIdx);
    playSFX(isCorrect ? 'correct' : 'wrong', profile.soundEnabled);
    speakChinese(q.word.hanzi);

    sendWS({
      type: 'submit_answer',
      isCorrect,
      speedBonus,
      progress: qIdx + 1
    });

    setTimeout(() => {
      if (qIdx + 1 < questions.length) {
        const nextIdx = qIdx + 1;
        setQIdx(nextIdx);
        setLockedAnswer(null);
        setQStartTime(Date.now());
        if (questions[nextIdx]?.speakText) {
          speakChinese(questions[nextIdx].speakText);
        }
      }
    }, 680);
  };

  const copyInviteLink = () => {
    if (!room) return;
    const link = `${publicOrigin()}/?room=${room.code}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  // ================= STUDY SQUAD HANDLERS =================

  const handleCreateSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    setSquadError(null);
    try {
      const res = await fetch('/api/squads/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: squadNameInput.trim() || 'Nhóm Cày HSK',
          player: {
            id: profile.id,
            name: profile.name,
            avatar: profile.avatar,
            xp: profile.xp,
            dailyXP: profile.dailyXP,
            streak: profile.streak,
            completedCount: Object.keys(profile.completedLessons).length,
            duoWins: profile.duoWins,
            lastStudyDay: profile.lastStudyDay
          }
        })
      });
      const data = await res.json();
      if (data.ok && data.squad) {
        setSquad(data.squad);
        setSquadNameInput('');
        localStorage.setItem(SQUAD_STORAGE_KEY, data.squad.code);
      } else {
        setSquadError(data.error || 'Không tạo được nhóm.');
      }
    } catch {
      setSquadError('Chưa kết nối được server.');
    }
  };

  const joinSquadByCode = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return;
    setSquadError(null);
    try {
      const res = await fetch('/api/squads/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: clean,
          player: {
            id: profile.id,
            name: profile.name,
            avatar: profile.avatar,
            xp: profile.xp,
            dailyXP: profile.dailyXP,
            streak: profile.streak,
            completedCount: Object.keys(profile.completedLessons).length,
            duoWins: profile.duoWins,
            lastStudyDay: profile.lastStudyDay
          }
        })
      });
      const data = await res.json();
      if (data.ok && data.squad) {
        setSquad(data.squad);
        setSquadCodeInput('');
        localStorage.setItem(SQUAD_STORAGE_KEY, data.squad.code);
      } else {
        setSquadError(data.error || 'Không tìm thấy mã nhóm.');
      }
    } catch {
      setSquadError('Chưa kết nối được server.');
    }
  };

  const copySquadInvite = () => {
    if (!squad) return;
    const link = `${publicOrigin()}/?squad=${squad.code}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopiedSquadLink(true);
    setTimeout(() => setCopiedSquadLink(false), 2000);
  };

  // ================= BOT SPEED DUEL =================

  const startBotMatch = () => {
    if (botTimerRef.current) window.clearInterval(botTimerRef.current);
    const qs = generateDuoQuestions(selectedLevel, roundCount, profile.customWords);
    setQuestions(qs);
    setQIdx(0);
    setLockedAnswer(null);
    setQStartTime(Date.now());
    setMyBotScore(0);
    setMyBotCorrect(0);
    setMyBotCombo(0);
    setAiScore(0);
    setAiProgress(0);
    setBotFinished(false);
    setBotPlaying(true);
    if (qs[0]?.speakText) speakChinese(qs[0].speakText);

    let aiStep = 0;
    botTimerRef.current = window.setInterval(() => {
      aiStep += 1;
      if (aiStep > qs.length) {
        if (botTimerRef.current) window.clearInterval(botTimerRef.current);
        return;
      }
      setAiProgress(aiStep);
      if (Math.random() < 0.78) {
        setAiScore((s) => s + 110 + Math.floor(Math.random() * 35));
      }
    }, 3400);
  };

  const handleBotAnswer = (optIdx: number) => {
    if (lockedAnswer !== null || !questions[qIdx]) return;
    const q = questions[qIdx];
    const isCorrect = optIdx === q.correctIndex;
    const elapsedSec = (Date.now() - qStartTime) / 1000;
    const speedBonus = isCorrect ? Math.max(0, Math.round(50 - elapsedSec * 5)) : 0;

    setLockedAnswer(optIdx);
    playSFX(isCorrect ? 'correct' : 'wrong', profile.soundEnabled);
    speakChinese(q.word.hanzi);

    let nextScore = myBotScore;
    if (isCorrect) {
      const nextCombo = myBotCombo + 1;
      setMyBotCombo(nextCombo);
      setMyBotCorrect((c) => c + 1);
      nextScore = myBotScore + 100 + speedBonus + Math.min(50, nextCombo * 10);
      setMyBotScore(nextScore);
    } else {
      setMyBotCombo(0);
    }

    setTimeout(() => {
      if (qIdx + 1 >= questions.length) {
        if (botTimerRef.current) window.clearInterval(botTimerRef.current);
        setBotPlaying(false);
        setBotFinished(true);
        playSFX('complete', profile.soundEnabled);
        onRecordMatch(nextScore >= aiScore, nextScore, 'Bot Tiểu Long 🐉');
      } else {
        const nextIdx = qIdx + 1;
        setQIdx(nextIdx);
        setLockedAnswer(null);
        setQStartTime(Date.now());
        if (questions[nextIdx]?.speakText) speakChinese(questions[nextIdx].speakText);
      }
    }, 650);
  };

  const currentQ = questions[qIdx];
  const isHost = room?.hostId === profile.id;
  const meInRoom = room?.players.find((p) => p.id === profile.id);

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6">
      {cheerToast && (
        <div className="fixed top-20 right-4 z-40 bg-amber-400 text-amber-950 font-extrabold px-4 py-2.5 rounded-2xl shadow-xl border-2 border-amber-500 animate-pop">
          {cheerToast}
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-3xl p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase bg-black/20 px-3 py-1 rounded-full mb-2">
              <Swords className="w-3.5 h-3.5" /> Multiplayer · Tối đa 20 người/phòng
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Học Nhóm & Đấu Trường PK</h1>
            <p className="text-sm text-white/90 mt-1">
              Nhóm 3 đứa hay cả lớp 20 người đều vào chung phòng đấu kiểu Kahoot & giữ chuỗi Squad Streak hàng ngày!
            </p>
          </div>

          <div className="flex items-center gap-2 bg-black/20 px-3.5 py-2 rounded-2xl text-xs font-bold">
            {wsConnected ? (
              <>
                <Wifi className="w-4 h-4 text-emerald-200" /> Server Realtime Online
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-amber-200" /> Đang kết nối…
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {[
            { id: 'online' as const, label: '⚔️ Phòng Đấu Nhiều Người (20P)' },
            { id: 'squad' as const, label: '🔥 Nhóm Học (Study Squad)' },
            { id: 'bot' as const, label: '🐉 Đấu Tốc Độ Bot AI' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSubMode(t.id);
                if (t.id === 'squad' && squad) loadSquad(squad.code);
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                subMode === t.id ? 'bg-white text-emerald-700 shadow' : 'bg-black/20 text-white hover:bg-black/30'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================== TAB 1: MULTIPLAYER KAHOOT ROOM (UP TO 20P) ================== */}
      {subMode === 'online' && (
        <div className="space-y-5">
          {!room && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Create Room */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-500" /> Tạo Phòng Đấu (tới 20 người)
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1.5">Cấp độ câu hỏi</label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { v: 0, l: 'Tổng hợp' },
                        { v: 1, l: 'HSK 1' },
                        { v: 2, l: 'HSK 2' },
                        { v: 3, l: 'HSK 3' },
                        { v: 4, l: 'HSK 4' },
                        { v: 5, l: 'HSK 5' },
                        { v: 6, l: 'HSK 6' }
                      ].map((lv) => (
                        <button
                          key={lv.v}
                          onClick={() => setSelectedLevel(lv.v)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold ${
                            selectedLevel === lv.v
                              ? 'bg-emerald-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {lv.l}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1.5">Số câu mỗi ván</label>
                    <div className="flex gap-2">
                      {[6, 8, 12, 15].map((n) => (
                        <button
                          key={n}
                          onClick={() => setRoundCount(n)}
                          className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                            roundCount === n
                              ? 'bg-amber-400 text-amber-950'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {n} câu
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button onClick={handleCreateRoom} disabled={!wsConnected} className="btn-duo-primary w-full py-3.5 disabled:opacity-40">
                  Tạo phòng đấu ngay
                </button>
              </div>

              {/* Join Room */}
              <form
                onSubmit={handleJoinRoom}
                className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-3">
                  <h2 className="text-lg font-extrabold flex items-center gap-2">
                    <Users className="w-5 h-5 text-sky-500" /> Vào Phòng Bằng Mã
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nhập mã phòng 4 ký tự từ bạn bè để vào chiến cùng nhóm (hỗ trợ tối đa 20 người cùng lúc!).
                  </p>
                  <input
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    maxLength={6}
                    placeholder="VD: AB12"
                    className="w-full text-center tracking-[0.35em] text-2xl font-black uppercase py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 focus:border-sky-500 outline-none"
                  />
                  {roomError && <div className="text-xs font-bold text-rose-500">{roomError}</div>}
                </div>

                <button
                  type="submit"
                  disabled={!wsConnected || !joinCodeInput.trim()}
                  className="btn-duo-amber w-full py-3.5 disabled:opacity-40"
                >
                  Tham gia phòng →
                </button>
              </form>
            </div>
          )}

          {!room && lanAddresses.length > 0 && window.location.hostname === 'localhost' && (
            <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/30 border-2 border-sky-200 dark:border-sky-800/60 p-4 text-xs sm:text-sm text-sky-900 dark:text-sky-200">
              <strong>💡 Chơi chung Wi-Fi:</strong> Gửi link{' '}
              <code className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 font-bold select-all">
                http://{lanAddresses[0]}:{serverPort}
              </code>{' '}
              cho nhóm bạn. Nếu ở khác nhà, deploy lên mạng theo hướng dẫn Bước 1!
            </div>
          )}

          {/* Room Lobby (Multi-player grid!) */}
          {room && room.status === 'lobby' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Mã phòng · {room.players.length}/{room.maxPlayers || 20} người
                  </div>
                  <div className="text-4xl font-black tracking-[0.25em] text-emerald-600 dark:text-emerald-400 mt-1">
                    {room.code}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={copyInviteLink} className="btn-duo-secondary px-4 py-2.5 text-xs flex items-center gap-1.5">
                    <Copy className="w-4 h-4" /> {copiedInvite ? 'Đã copy link mời!' : 'Copy link mời cả nhóm'}
                  </button>
                  <button
                    onClick={() => {
                      wsRef.current?.close();
                      window.location.reload();
                    }}
                    className="btn-duo-secondary px-3 py-2.5 text-xs text-rose-500"
                  >
                    Rời phòng
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {room.players.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-200 dark:border-emerald-900 flex items-center gap-2.5"
                  >
                    <div className="text-2xl">{p.avatar}</div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm truncate flex items-center gap-1">
                        {p.name}
                        {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">Sẵn sàng</div>
                    </div>
                  </div>
                ))}
                <div className="p-3.5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-400 text-center">
                  + Mời thêm bằng mã {room.code}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400">Cổ vũ:</span>
                {CHEERS.map((c) => (
                  <button
                    key={c}
                    onClick={() => sendWS({ type: 'send_cheer', text: c })}
                    className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold hover:scale-105 transition"
                  >
                    {c}
                  </button>
                ))}
              </div>

              {isHost ? (
                <button onClick={handleStartOnlineMatch} className="btn-duo-primary w-full py-4 text-base flex items-center justify-center gap-2">
                  <Play className="w-5 h-5 fill-current" /> Bắt đầu ngay ({room.players.length} người · {room.roundCount} câu)
                </button>
              ) : (
                <div className="text-center py-3 text-sm font-bold text-amber-500">
                  Đang chờ chủ phòng bấm bắt đầu…
                </div>
              )}
            </div>
          )}

          {/* Active Realtime Multiplayer Race */}
          {room && room.status === 'playing' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-4 space-y-2 max-h-[210px] overflow-y-auto">
                {room.players.map((p, idx) => {
                  const pct = questions.length > 0 ? Math.round((p.progress / questions.length) * 100) : 0;
                  const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                  return (
                    <div key={p.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>
                          {medal} {p.avatar} {p.name}{' '}
                          {p.combo >= 2 && <span className="text-amber-500">🔥x{p.combo}</span>}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {p.score}đ ({p.progress}/{questions.length})
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            p.id === profile.id ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {meInRoom?.finished ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-8 text-center">
                  <div className="text-4xl mb-2">🏁</div>
                  <div className="text-xl font-extrabold">Bạn đã về đích với {meInRoom.score} điểm!</div>
                  <div className="text-sm text-slate-500 mt-1">Đang chờ các thành viên còn lại hoàn thành…</div>
                </div>
              ) : (
                currentQ && renderQuestionCard(currentQ, qIdx, questions.length, lockedAnswer, handleOnlineAnswer)
              )}
            </div>
          )}

          {/* Multiplayer Podium + Hardest Words Review */}
          {room && room.status === 'finished' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6 animate-pop">
              <Trophy className="w-14 h-14 text-amber-400 mx-auto" />
              <h2 className="text-2xl sm:text-3xl font-extrabold">Bục Vinh Quang 🏆</h2>

              {/* Top 3 Visual Podium if >= 2 players */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
                {room.players.slice(0, 3).map((p, rank) => (
                  <div
                    key={p.id}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-1 ${
                      rank === 0
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 shadow-md sm:scale-105'
                        : rank === 1
                        ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700'
                        : 'bg-orange-50/70 dark:bg-orange-950/30 border-orange-300 dark:border-orange-800'
                    }`}
                  >
                    <span className="text-3xl">{rank === 0 ? '🥇' : rank === 1 ? '🥈' : '🥉'}</span>
                    <span className="text-3xl mt-1">{p.avatar}</span>
                    <div className="font-extrabold text-sm mt-1 truncate max-w-full">{p.name}</div>
                    <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">{p.score}đ</div>
                    <div className="text-[11px] text-slate-500">Đúng {p.correct}/{questions.length}</div>
                  </div>
                ))}
              </div>

              {/* Remaining ranks (4th+) */}
              {room.players.length > 3 && (
                <div className="max-w-md mx-auto space-y-2">
                  {room.players.slice(3).map((p, i) => (
                    <div
                      key={p.id}
                      className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between text-sm"
                    >
                      <span className="font-bold">
                        #{i + 4} {p.avatar} {p.name}
                      </span>
                      <span className="font-extrabold text-emerald-600">{p.score}đ</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Hardest Words for the Group */}
              {room.hardestWords && room.hardestWords.length > 0 && (
                <div className="max-w-xl mx-auto text-left rounded-2xl bg-rose-50 dark:bg-rose-950/30 border-2 border-rose-200 dark:border-rose-900 p-4 space-y-2.5">
                  <div className="font-extrabold text-sm text-rose-700 dark:text-rose-300">
                    📌 Từ cả nhóm hay nhầm nhất ván vừa rồi (bấm để nghe ôn ngay!):
                  </div>
                  <div className="space-y-1.5">
                    {room.hardestWords.map((hw, i) => (
                      <button
                        key={i}
                        onClick={() => speakChinese(hw.hanzi)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-between hover:bg-rose-100/50 transition text-left"
                      >
                        <div>
                          <span className="font-hanzi text-lg font-black mr-2">{hw.hanzi}</span>
                          <span className="text-xs font-bold text-emerald-600 mr-2">{hw.pinyin}</span>
                          <span className="text-xs text-slate-600 dark:text-slate-300">{hw.meaning}</span>
                        </div>
                        <span className="text-[11px] font-bold text-rose-500 shrink-0">
                          Sai {hw.misses} lần 🔊
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isHost ? (
                <button onClick={handleStartOnlineMatch} className="btn-duo-primary px-8 py-3.5">
                  Chơi ván mới ngay! ⚔️
                </button>
              ) : (
                <button onClick={() => sendWS({ type: 'back_to_lobby' })} className="btn-duo-secondary px-6 py-3">
                  Quay lại phòng chờ
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================== TAB 2: STUDY SQUAD (3–30 FRIENDS!) ================== */}
      {subMode === 'squad' && (
        <div className="space-y-5">
          {!squad ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <form
                onSubmit={handleCreateSquad}
                className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm"
              >
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" /> Tạo Nhóm Học Mới (3–30 người)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tạo nhóm riêng cho hội bạn thân để theo dõi ai đã học hôm nay, giữ chuỗi Squad Streak và xem bảng xếp hạng chung!
                </p>
                <input
                  value={squadNameInput}
                  onChange={(e) => setSquadNameInput(e.target.value)}
                  placeholder="VD: Nhóm 3 Đứa Cày HSK"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 font-bold text-sm outline-none focus:border-emerald-500"
                />
                <button type="submit" className="btn-duo-primary w-full py-3.5">
                  Tạo Nhóm Học
                </button>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  joinSquadByCode(squadCodeInput);
                }}
                className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-3">
                  <h2 className="text-lg font-extrabold flex items-center gap-2">
                    <Users className="w-5 h-5 text-sky-500" /> Vào Nhóm Bằng Mã Mời
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nhập mã nhóm 5 ký tự mà trưởng nhóm gửi cho bạn.
                  </p>
                  <input
                    value={squadCodeInput}
                    onChange={(e) => setSquadCodeInput(e.target.value.toUpperCase())}
                    maxLength={6}
                    placeholder="VD: HSK9A"
                    className="w-full text-center tracking-[0.3em] text-2xl font-black uppercase py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 focus:border-sky-500 outline-none"
                  />
                  {squadError && <div className="text-xs font-bold text-rose-500">{squadError}</div>}
                </div>
                <button type="submit" disabled={!squadCodeInput.trim()} className="btn-duo-amber w-full py-3.5 disabled:opacity-40">
                  Gia nhập nhóm →
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Squad Summary Banner */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-500 bg-orange-50 dark:bg-orange-950/50 px-3 py-1 rounded-full mb-1.5">
                      <Flame className="w-3.5 h-3.5 fill-orange-500" /> Squad Streak: {squad.squadStreak} ngày
                    </div>
                    <h2 className="text-2xl font-extrabold">{squad.name}</h2>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Mã nhóm: <strong className="text-emerald-600 tracking-widest">{squad.code}</strong> · {squad.totalMembers} thành viên
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button onClick={copySquadInvite} className="btn-duo-primary px-4 py-2.5 text-xs flex items-center gap-1.5">
                      <Copy className="w-4 h-4" /> {copiedSquadLink ? 'Đã copy link nhóm!' : 'Copy link mời vào nhóm'}
                    </button>
                    <button onClick={() => loadSquad(squad.code)} className="btn-duo-secondary px-3 py-2.5 text-xs">
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        localStorage.removeItem(SQUAD_STORAGE_KEY);
                        setSquad(null);
                      }}
                      className="btn-duo-secondary px-3 py-2.5 text-xs text-slate-500"
                    >
                      Đổi nhóm
                    </button>
                  </div>
                </div>

                {/* Daily Group Check-in Progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>
                      Điểm danh hôm nay:{' '}
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {squad.studiedTodayCount}/{squad.totalMembers} bạn đã học
                      </strong>
                    </span>
                    {squad.studiedTodayCount < squad.totalMembers && (
                      <span className="text-amber-500">
                        Còn {squad.totalMembers - squad.studiedTodayCount} đứa chưa học — réo ngay!
                      </span>
                    )}
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-400 to-emerald-500 transition-all"
                      style={{
                        width: `${Math.round((squad.studiedTodayCount / Math.max(1, squad.totalMembers)) * 100)}%`
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Members & Activity Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h3 className="font-extrabold text-base">🏆 Bảng Xếp Hạng Nhóm</h3>
                  {squad.members.map((m, idx) => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-black text-base w-6 text-center">
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                        </span>
                        <span className="text-2xl">{m.avatar}</span>
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm truncate">{m.name}</div>
                          <div className="text-[11px] flex items-center gap-1.5">
                            {m.studiedToday ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-0.5">
                                <CheckCircle2 className="w-3 h-3" /> Đã học hôm nay
                              </span>
                            ) : (
                              <span className="text-amber-500 font-bold inline-flex items-center gap-0.5">
                                <Clock className="w-3 h-3" /> Chưa học hôm nay
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-black text-emerald-600 dark:text-emerald-400">{m.xp} XP</div>
                        <div className="text-[10px] text-slate-400">🔥 {m.streak} ngày</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h3 className="font-extrabold text-base">📣 Hoạt Động Cả Nhóm</h3>
                  {squad.activities.length > 0 ? (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {squad.activities.map((a) => (
                        <div key={a.id} className="text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-2.5">
                          <span className="text-lg leading-none">{a.avatar}</span>
                          <div>
                            <span className="font-extrabold">{a.playerName}</span>{' '}
                            <span className="text-slate-600 dark:text-slate-300">{a.text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 py-8 text-center">
                      Học 1 bài hoặc đấu 1 ván PK để cập nhật lên bảng tin nhóm!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================== TAB 3: BOT SPEED DUEL ================== */}
      {subMode === 'bot' && (
        <div className="space-y-5">
          {!botPlaying && !botFinished && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 text-center space-y-5">
              <div className="text-5xl">🐉</div>
              <div>
                <h2 className="text-xl font-extrabold">Đấu Tốc Độ Với Bot Tiểu Long</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Luyện phản xạ nhanh 1v1 mọi lúc khi nhóm bạn đang bận!
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6].map((lv) => (
                  <button
                    key={lv}
                    onClick={() => setSelectedLevel(lv)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      selectedLevel === lv ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    {lv === 0 ? 'Tổng hợp' : `HSK ${lv}`}
                  </button>
                ))}
              </div>
              <button onClick={startBotMatch} className="btn-duo-primary px-8 py-3.5 text-base">
                Bắt đầu đấu ({roundCount} câu) ⚔️
              </button>
            </div>
          )}

          {botPlaying && currentQ && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>
                      {profile.avatar} {profile.name}
                    </span>
                    <span className="text-emerald-600">{myBotScore}đ</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.round(((qIdx + 1) / questions.length) * 100)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>🐉 Bot Tiểu Long</span>
                    <span className="text-amber-500">{aiScore}đ</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all"
                      style={{ width: `${Math.round((aiProgress / questions.length) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
              {renderQuestionCard(currentQ, qIdx, questions.length, lockedAnswer, handleBotAnswer)}
            </div>
          )}

          {botFinished && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-8 text-center space-y-5 animate-pop">
              <div className="text-5xl">{myBotScore >= aiScore ? '🏆' : '💪'}</div>
              <h2 className="text-2xl font-extrabold">
                {myBotScore >= aiScore ? 'Bạn thắng Bot Tiểu Long rồi!' : 'Suýt thắng rồi — phục thù ngay!'}
              </h2>
              <div className="flex justify-center gap-6 text-lg font-extrabold">
                <div className="text-emerald-600">
                  {profile.avatar} Bạn: {myBotScore}đ ({myBotCorrect}/{questions.length})
                </div>
                <div className="text-amber-500">🐉 Bot: {aiScore}đ</div>
              </div>
              <button onClick={startBotMatch} className="btn-duo-primary px-8 py-3">
                Chơi lại ⚔️
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function renderQuestionCard(
  q: DuoQuestion,
  qIdx: number,
  total: number,
  lockedAnswer: number | null,
  onSelect: (idx: number) => void
) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm animate-pop">
      <div className="flex items-center justify-between text-xs font-bold text-slate-400">
        <span>
          Câu {qIdx + 1} / {total} · HSK {q.word.level}
        </span>
        {q.speakText && (
          <button
            onClick={() => speakChinese(q.speakText!)}
            className="btn-duo-secondary px-3 py-1.5 text-xs flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-500" /> Nghe lại
          </button>
        )}
      </div>

      <div className="text-center py-2">
        <div className={`${q.promptType === 'hanzi-to-vi' ? 'font-hanzi text-5xl' : 'text-2xl sm:text-3xl'} font-black`}>
          {q.promptMain}
        </div>
        {q.promptSub && <div className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">{q.promptSub}</div>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {q.options.map((opt, idx) => {
          const isPicked = lockedAnswer === idx;
          const isRight = idx === q.correctIndex;
          const stateCls =
            lockedAnswer === null
              ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
              : isRight
              ? 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-500 text-emerald-900 dark:text-emerald-100'
              : isPicked
              ? 'bg-rose-100 dark:bg-rose-950/70 border-rose-500 text-rose-800 dark:text-rose-200 animate-shake'
              : 'opacity-45 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700';

          return (
            <button
              key={idx}
              disabled={lockedAnswer !== null}
              onClick={() => onSelect(idx)}
              className={`p-4 rounded-2xl border-2 border-b-4 text-left transition-all ${stateCls}`}
            >
              <div className="font-hanzi text-xl font-extrabold">{opt.label}</div>
              {opt.sub && <div className="text-xs opacity-75 mt-0.5">{opt.sub}</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
