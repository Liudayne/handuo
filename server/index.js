import express from 'express';
import http from 'http';
import dns from 'dns';
import os from 'os';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';

// Prevent Node.js undici IPv6 connect hangs on Render / cloud containers!
dns.setDefaultResultOrder('ipv4first');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const STATE_FILE = path.join(__dirname, 'duo-state.json');

const PORT = Number(process.env.PORT || 3456);
const MAX_ROOM_PLAYERS = 20;

function loadBoard() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      return {
        players: parsed.players || {},
        activities: parsed.activities || [],
        squads: parsed.squads || {},
        sharedStreak: parsed.sharedStreak || 0,
        lastBothStudiedDay: parsed.lastBothStudiedDay || ''
      };
    }
  } catch {
    // ignore corrupt state
  }
  return {
    players: {},
    activities: [],
    squads: {},
    sharedStreak: 0,
    lastBothStudiedDay: ''
  };
}

let duoBoard = loadBoard();

function saveBoard() {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(duoBoard, null, 2), 'utf8');
  } catch {
    // ignore write error
  }
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateShortCode(len = 4, takenSet = new Set()) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < len; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return takenSet.has(code) ? generateShortCode(len, takenSet) : code;
}

function recomputeStreaks() {
  const today = todayStr();
  const activeToday = Object.values(duoBoard.players).filter((p) => p.lastStudyDay === today);
  if (activeToday.length >= 2 && duoBoard.lastBothStudiedDay !== today) {
    duoBoard.sharedStreak = (duoBoard.sharedStreak || 0) + 1;
    duoBoard.lastBothStudiedDay = today;
  }

  // Update every Squad's group streak when all members (or >=2 members) studied today
  for (const squad of Object.values(duoBoard.squads)) {
    const members = (squad.memberIds || []).map((id) => duoBoard.players[id]).filter(Boolean);
    const doneToday = members.filter((m) => m.lastStudyDay === today).length;
    const target = Math.max(2, members.length);
    if (members.length >= 2 && doneToday >= target && squad.lastAllStudiedDay !== today) {
      squad.squadStreak = (squad.squadStreak || 0) + 1;
      squad.lastAllStudiedDay = today;
    }
  }
}

const app = express();
app.use(express.json({ limit: '8mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const addrs = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        addrs.push(net.address);
      }
    }
  }
  return addrs;
}

function parseFirebasePublicConfig() {
  const rawBlob = (process.env.FIREBASE_WEB_CONFIG || '').trim();
  const parsed = {};

  if (rawBlob) {
    try {
      Object.assign(parsed, JSON.parse(rawBlob));
    } catch {
      // Also accept raw JS snippet pasted straight from Firebase Console (e.g. apiKey: "AIza...")
      const keys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
      for (const k of keys) {
        const m = rawBlob.match(new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`));
        if (m) parsed[k] = m[1].trim();
      }
    }
  }

  const cfg = {
    apiKey: (process.env.FIREBASE_API_KEY || parsed.apiKey || '').trim(),
    authDomain: (process.env.FIREBASE_AUTH_DOMAIN || parsed.authDomain || '').trim(),
    projectId: (process.env.FIREBASE_PROJECT_ID || parsed.projectId || '').trim(),
    storageBucket: (process.env.FIREBASE_STORAGE_BUCKET || parsed.storageBucket || '').trim(),
    messagingSenderId: (process.env.FIREBASE_MESSAGING_SENDER_ID || parsed.messagingSenderId || '').trim(),
    appId: (process.env.FIREBASE_APP_ID || parsed.appId || '').trim()
  };

  if (cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId) {
    return cfg;
  }
  return null;
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, status: 'healthy', activeRooms: rooms.size, players: Object.keys(duoBoard.players).length });
});

app.get('/api/public-config', (req, res) => {
  const firebase = parseFirebasePublicConfig();
  res.json({
    firebaseConfigured: Boolean(firebase),
    firebase
  });
});

app.get('/api/info', (req, res) => {
  res.json({
    ok: true,
    port: PORT,
    maxRoomPlayers: MAX_ROOM_PLAYERS,
    lanAddresses: getLanAddresses(),
    activeRooms: rooms.size
  });
});

app.get('/api/duo-board', (req, res) => {
  const players = Object.values(duoBoard.players).sort((a, b) => (b.xp || 0) - (a.xp || 0));
  res.json({
    players,
    activities: (duoBoard.activities || []).slice(0, 25),
    sharedStreak: duoBoard.sharedStreak || 0,
    lastBothStudiedDay: duoBoard.lastBothStudiedDay || ''
  });
});

app.post('/api/checkin', (req, res) => {
  const { id, name, avatar, xp, dailyXP, streak, completedCount, duoWins, activityText } = req.body || {};
  if (!id || !name) return res.status(400).json({ error: 'Missing player id or name' });

  const today = todayStr();
  duoBoard.players[id] = {
    id,
    name: String(name).slice(0, 24),
    avatar: avatar || '🐼',
    xp: Number(xp) || 0,
    dailyXP: Number(dailyXP) || 0,
    streak: Number(streak) || 0,
    completedCount: Number(completedCount) || 0,
    duoWins: Number(duoWins) || 0,
    lastStudyDay: today,
    updatedAt: Date.now()
  };

  if (activityText) {
    duoBoard.activities.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerId: id,
      playerName: String(name).slice(0, 24),
      avatar: avatar || '🐼',
      text: String(activityText).slice(0, 140),
      at: Date.now()
    });
    duoBoard.activities = duoBoard.activities.slice(0, 40);
  }

  recomputeStreaks();
  saveBoard();
  res.json({ ok: true, sharedStreak: duoBoard.sharedStreak });
});

// ================= STUDY SQUADS API (3–20+ friends!) =================

function serializeSquad(squad) {
  const today = todayStr();
  const members = (squad.memberIds || [])
    .map((id) => duoBoard.players[id])
    .filter(Boolean)
    .map((p) => ({
      ...p,
      studiedToday: p.lastStudyDay === today
    }))
    .sort((a, b) => (b.xp || 0) - (a.xp || 0));

  const memberSet = new Set(squad.memberIds || []);
  const recentActivities = (duoBoard.activities || [])
    .filter((a) => !a.playerId || memberSet.has(a.playerId))
    .slice(0, 15);

  return {
    code: squad.code,
    name: squad.name,
    squadStreak: squad.squadStreak || 0,
    studiedTodayCount: members.filter((m) => m.studiedToday).length,
    totalMembers: members.length,
    members,
    activities: recentActivities
  };
}

function ensurePlayerRegistered(player) {
  if (!player?.id) return;
  if (!duoBoard.players[player.id]) {
    duoBoard.players[player.id] = {
      id: player.id,
      name: String(player.name || 'Thành viên').slice(0, 24),
      avatar: player.avatar || '🐼',
      xp: Number(player.xp) || 0,
      dailyXP: Number(player.dailyXP) || 0,
      streak: Number(player.streak) || 0,
      completedCount: Number(player.completedCount) || 0,
      duoWins: Number(player.duoWins) || 0,
      lastStudyDay: player.lastStudyDay || '',
      updatedAt: Date.now()
    };
  }
}

app.post('/api/squads/create', (req, res) => {
  const { name, player } = req.body || {};
  if (!player?.id) return res.status(400).json({ error: 'Thiếu thông tin người tạo.' });
  ensurePlayerRegistered(player);
  const code = generateShortCode(5, new Set(Object.keys(duoBoard.squads)));
  const squad = {
    code,
    name: String(name || 'Nhóm Cày Tiếng Trung').trim().slice(0, 36),
    ownerId: player.id,
    memberIds: [player.id],
    squadStreak: 0,
    lastAllStudiedDay: '',
    createdAt: Date.now()
  };
  duoBoard.squads[code] = squad;
  saveBoard();
  res.json({ ok: true, squad: serializeSquad(squad) });
});

app.post('/api/squads/join', (req, res) => {
  const { code, player } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  const squad = duoBoard.squads[cleanCode];
  if (!squad) {
    return res.status(404).json({ error: `Không tìm thấy nhóm "${cleanCode}". Kiểm tra lại mã nhé!` });
  }
  if (!player?.id) return res.status(400).json({ error: 'Thiếu thông tin người tham gia.' });
  ensurePlayerRegistered(player);
  if (!squad.memberIds.includes(player.id)) {
    if (squad.memberIds.length >= 30) {
      return res.status(400).json({ error: 'Nhóm đã đạt tối đa 30 thành viên.' });
    }
    squad.memberIds.push(player.id);
    duoBoard.activities.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerId: player.id,
      playerName: String(player.name || 'Thành viên').slice(0, 24),
      avatar: player.avatar || '🐼',
      text: `vừa gia nhập nhóm "${squad.name}" 🎉`,
      at: Date.now()
    });
    recomputeStreaks();
    saveBoard();
  }
  res.json({ ok: true, squad: serializeSquad(squad) });
});

app.get('/api/squads/:code', (req, res) => {
  const cleanCode = String(req.params.code || '').trim().toUpperCase();
  const squad = duoBoard.squads[cleanCode];
  if (!squad) return res.status(404).json({ error: 'Không tìm thấy nhóm này.' });
  res.json({ ok: true, squad: serializeSquad(squad) });
});

// ================= AI CHINESE TUTOR (GEMINI + GROQ + ELEVENLABS + OPENAI AUTO-FAILOVER) =================

const aiRateWindow = new Map(); // ip -> { count, resetAt }
let cachedWorkingModel = 'gemini-3.1-flash-lite';
let cachedWorkingTtsModel = 'gemini-3.8-flash-lite-tts';
let cachedWorkingGroqModel = 'qwen/qwen3.8-27b';
const ttsCache = new Map(); // key -> { buf: Buffer, mime: string, model: string, provider: string }
const MAX_TTS_CACHE = 160;

function getGeminiKeys(userKey = '') {
  const raw = [
    process.env.GEMINI_API_KEY || '',
    process.env.GEMINI_API_KEY_BACKUP || '',
    process.env.GEMINI_API_KEYS || '',
    userKey || ''
  ].join(',');
  const seen = new Set();
  const keys = [];
  for (const part of raw.split(/[\s,;]+/)) {
    const k = part.trim();
    if (k && !seen.has(k)) {
      seen.add(k);
      keys.push(k);
    }
  }
  return keys;
}

function getGroqKey() {
  return (process.env.GROQ_API_KEY || '').trim();
}

function getElevenLabsKey() {
  return (process.env.ELEVENLABS_API_KEY || '').trim();
}

function getFishKey() {
  return (process.env.FISH_API_KEY || '').trim();
}

function getOpenAIKey() {
  return (process.env.OPENAI_API_KEY || '').trim();
}

function stripThinkingTags(text) {
  return String(text || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

function extractJsonObject(rawText) {
  const cleaned = stripThinkingTags(rawText)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI không trả về JSON hợp lệ');
  }
}

function getGroqCandidateModels() {
  const base = ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile'];
  return cachedWorkingGroqModel
    ? [cachedWorkingGroqModel, ...base.filter((m) => m !== cachedWorkingGroqModel)]
    : base;
}

async function discoverGroqChatModels(groqKey) {
  try {
    const r = await fetchWithTimeout(
      'https://api.groq.com/openai/v1/models',
      { headers: { Authorization: `Bearer ${groqKey}` } },
      4500
    );
    const data = await r.json();
    return (data?.data || [])
      .map((m) => String(m.id || ''))
      .filter((id) => id && !/whisper|tts|guard|safeguard|embed|vision/i.test(id))
      .sort((a, b) => Number(/qwen/i.test(b)) - Number(/qwen/i.test(a)));
  } catch {
    return [];
  }
}

async function callOpenAICompatJson({ baseUrl, apiKey, models, systemInstruction, messages, timeoutMs = 12000 }) {
  const openAiMsgs = [
    { role: 'system', content: systemInstruction },
    ...messages.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.text || '').slice(0, 600)
    }))
  ];
  let lastErr = 'Không gọi được AI dự phòng';

  for (const model of models) {
    try {
      const body = {
        model,
        messages: openAiMsgs,
        temperature: 0.65,
        max_tokens: 900,
        response_format: { type: 'json_object' }
      };
      const r = await fetchWithTimeout(
        `${baseUrl}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify(body)
        },
        timeoutMs
      );
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        lastErr = data?.error?.message || `HTTP ${r.status}`;
        continue;
      }
      const content = data?.choices?.[0]?.message?.content || '';
      const parsed = extractJsonObject(content);
      return { ok: true, model, parsed };
    } catch (err) {
      lastErr = err?.message || String(err);
    }
  }
  return { ok: false, error: lastErr };
}

async function openOpenAICompatStream({ baseUrl, apiKey, models, systemInstruction, messages, timeoutMs = 10000 }) {
  const openAiMsgs = [
    { role: 'system', content: systemInstruction },
    ...messages.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.text || '').slice(0, 600)
    }))
  ];
  let lastErr = 'Không kết nối được AI dự phòng';

  for (const model of models) {
    try {
      const r = await fetchWithTimeout(
        `${baseUrl}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model,
            messages: openAiMsgs,
            temperature: 0.7,
            max_tokens: 1000,
            stream: true
          })
        },
        timeoutMs
      );
      if (!r.ok) {
        const errBody = await r.text().catch(() => '');
        lastErr = `HTTP ${r.status}`;
        try {
          lastErr = JSON.parse(errBody)?.error?.message || lastErr;
        } catch {
          // ignore
        }
        continue;
      }
      return { ok: true, model, response: r };
    } catch (err) {
      lastErr = err?.message || String(err);
    }
  }
  return { ok: false, error: lastErr };
}

async function transcribeAudioWithWhisper({ baseUrl, apiKey, model, audioBase64, mimeType, timeoutMs = 10000 }) {
  const buf = Buffer.from(audioBase64, 'base64');
  const ext = /wav/i.test(mimeType) ? 'wav' : /webm/i.test(mimeType) ? 'webm' : /ogg/i.test(mimeType) ? 'ogg' : 'm4a';
  const form = new FormData();
  form.append('file', new Blob([buf], { type: mimeType }), `voice.${ext}`);
  form.append('model', model);
  form.append('prompt', 'Tiếng Việt và tiếng Trung phổ thông (你好, 谢谢, 奶茶, HSK).');

  const r = await fetchWithTimeout(
    `${baseUrl}/audio/transcriptions`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form
    },
    timeoutMs
  );
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    return { ok: false, error: data?.error?.message || `Whisper HTTP ${r.status}` };
  }
  return { ok: true, text: String(data?.text || '').trim() };
}

async function synthesizeElevenLabsTTS(cleanText, elevenKey, timeoutMs = 11000) {
  const voiceIds = [
    process.env.ELEVENLABS_VOICE_ID?.trim(),
    '21m00Tcm4TlvDq8ikWAM', // Rachel (cleaner Mandarin + Vietnamese cadence on Turbo v2.5)
    'EXAVITQu4vr4xnSDxMaL' // Sarah fallback
  ].filter(Boolean);

  let lastErr = 'ElevenLabs TTS lỗi';
  for (const voiceId of voiceIds) {
    // Try eleven_turbo_v2_5 with natural crisp pace (0.95) for accurate VI + ZH pronunciation
    const attempts = [
      {
        text: cleanText,
        model_id: 'eleven_turbo_v2_5',
        voice_settings: { stability: 0.6, similarity_boost: 0.78, style: 0.0, use_speaker_boost: true, speed: 0.95 }
      },
      {
        text: cleanText,
        model_id: 'eleven_turbo_v2_5',
        voice_settings: { stability: 0.6, similarity_boost: 0.75 }
      }
    ];

    for (const payload of attempts) {
      try {
        const r = await fetchWithTimeout(
          `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
          {
            method: 'POST',
            headers: {
              'xi-api-key': elevenKey,
              'Content-Type': 'application/json',
              Accept: 'audio/mpeg'
            },
            body: JSON.stringify(payload)
          },
          timeoutMs
        );
        if (r.status === 429) {
          return { ok: false, status: 429, error: 'ElevenLabs tạm hết lượt miễn phí' };
        }
        if (!r.ok) {
          lastErr = `ElevenLabs HTTP ${r.status}`;
          if (r.status === 400 || r.status === 422) continue; // retry without speed param
          break;
        }
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length < 200) continue;
        return { ok: true, buf, mime: 'audio/mpeg', model: 'eleven_turbo_v2_5', provider: 'elevenlabs' };
      } catch (err) {
        lastErr = err?.message || 'Timeout ElevenLabs';
        break;
      }
    }
  }
  return { ok: false, status: 502, error: lastErr };
}

async function synthesizeFishAudioTTS(cleanText, fishKey, timeoutMs = 11000) {
  const preferredVoice = (process.env.FISH_VOICE_ID || '933563129e564b19a115bedd57b7406a').trim();
  const payloads = preferredVoice
    ? [
        { text: cleanText, reference_id: preferredVoice, format: 'mp3' },
        { text: cleanText, format: 'mp3' }
      ]
    : [{ text: cleanText, format: 'mp3' }];

  let lastErr = 'Fish Audio TTS lỗi';
  for (const body of payloads) {
    try {
      const r = await fetchWithTimeout(
        'https://api.fish.audio/v1/tts',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${fishKey}`,
            'Content-Type': 'application/json',
            model: process.env.FISH_TTS_MODEL?.trim() || 's3-pro-free'
          },
          body: JSON.stringify(body)
        },
        timeoutMs
      );
      if (r.status === 429) {
        return { ok: false, status: 429, error: 'Fish Audio tạm giới hạn tốc độ' };
      }
      if (!r.ok) {
        lastErr = `Fish Audio HTTP ${r.status}`;
        if (r.status === 404 || r.status === 400) continue;
        break;
      }
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 200) continue;
      return {
        ok: true,
        buf,
        mime: 'audio/mpeg',
        model: process.env.FISH_TTS_MODEL?.trim() || 's3-pro-free',
        provider: 'fish'
      };
    } catch (err) {
      lastErr = err?.message || 'Timeout Fish Audio';
      break;
    }
  }
  return { ok: false, status: 502, error: lastErr };
}

/** Strip ID3v2 / ID3v1 tags from an MP3 buffer so stitched bilingual chunks play cleanly & fire onended on Safari */
function stripMp3Id3(buf) {
  let start = 0;
  let end = buf.length;
  // Strip leading ID3v2 header
  if (buf.length >= 10 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const tagSize =
      ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
    const hasFooter = (buf[5] & 0x10) !== 0;
    const candidate = 10 + tagSize + (hasFooter ? 10 : 0);
    if (candidate < end) start = candidate;
  }
  // Strip trailing ID3v1 128-byte tag
  if (end - start > 128 && buf[end - 128] === 0x54 && buf[end - 127] === 0x41 && buf[end - 126] === 0x47) {
    end -= 128;
  }
  return buf.subarray(start, end);
}

/** Zero-key bilingual Google Online Voice (splits Vietnamese & Mandarin Chinese cleanly into 1 MP3!) */
async function synthesizeGoogleTranslateTTS(cleanText, timeoutMs = 6000) {
  try {
    const rawParts = cleanText
      .split(/([\u4e00-\u9fff0-9，。！？、]+)/g)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && /[a-z\u00c0-\u1ef9\u4e00-\u9fff]/i.test(s));

    if (rawParts.length === 0) {
      return { ok: false, status: 400, error: 'Không có nội dung đọc' };
    }

    // Split any segment > 170 chars on sentence boundaries so Google Translate TTS never rejects length
    const chunks = [];
    for (const part of rawParts) {
      const isZh = /[\u4e00-\u9fff]/.test(part);
      let rem = part;
      while (rem.length > 170) {
        const cut = Math.max(rem.lastIndexOf(' ', 170), rem.lastIndexOf('，', 170), rem.lastIndexOf('。', 170));
        const idx = cut > 40 ? cut + 1 : 170;
        chunks.push({ text: rem.slice(0, idx).trim(), lang: isZh ? 'zh-CN' : 'vi' });
        rem = rem.slice(idx).trim();
      }
      if (rem) chunks.push({ text: rem, lang: isZh ? 'zh-CN' : 'vi' });
    }

    const buffers = await Promise.all(
      chunks.slice(0, 8).map(async ({ text, lang }) => {
        const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(text)}`;
        const r = await fetchWithTimeout(
          url,
          {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
              Referer: 'https://translate.google.com/'
            }
          },
          timeoutMs
        );
        if (!r.ok) throw new Error(`Google Online TTS HTTP ${r.status}`);
        const b = Buffer.from(await r.arrayBuffer());
        if (b.length < 100) throw new Error('Empty MP3 chunk');
        return stripMp3Id3(b);
      })
    );

    const combined = Buffer.concat(buffers);
    if (combined.length < 200) {
      return { ok: false, status: 502, error: 'Google Online TTS trả về file rỗng' };
    }
    return { ok: true, buf: combined, mime: 'audio/mpeg', model: 'google-online-tts', provider: 'google-online' };
  } catch (err) {
    return { ok: false, status: 502, error: err?.message || 'Google Online TTS lỗi' };
  }
}

async function synthesizeOpenAITTS(cleanText, openaiKey, timeoutMs = 10000) {
  try {
    const r = await fetchWithTimeout(
      'https://api.openai.com/v1/audio/speech',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: 'nova',
          input: cleanText,
          response_format: 'mp3'
        })
      },
      timeoutMs
    );
    if (r.status === 429) {
      return { ok: false, status: 429, error: 'OpenAI TTS tạm hết lượt' };
    }
    if (!r.ok) {
      return { ok: false, status: r.status, error: `OpenAI TTS HTTP ${r.status}` };
    }
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 200) {
      return { ok: false, status: 502, error: 'OpenAI TTS trả về file rỗng' };
    }
    return { ok: true, buf, mime: 'audio/mpeg', model: 'tts-1', provider: 'openai' };
  } catch (err) {
    return { ok: false, status: 502, error: err?.message || 'Timeout OpenAI TTS' };
  }
}

function checkAiRateLimit(ip) {
  const now = Date.now();
  const entry = aiRateWindow.get(ip);
  if (!entry || now > entry.resetAt) {
    aiRateWindow.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 60) return false;
  entry.count += 1;
  return true;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function buildGenerationConfig(model, { jsonMode = false, maxOutputTokens = 1200 } = {}) {
  const cfg = { maxOutputTokens };
  if (jsonMode) cfg.responseMimeType = 'application/json';
  // Only gemini-3* accepts thinkingLevel: 'low' (gemini-flash-lite-latest rejects thinkingBudget: 0 with HTTP 400!)
  if (/gemini-3/i.test(model)) {
    cfg.thinkingConfig = { thinkingLevel: 'low' };
  } else {
    cfg.temperature = 0.75;
  }
  return cfg;
}

function getFastCandidateModels() {
  const base = ['gemini-3.1-flash-lite', 'gemini-3.1-flash-lite-preview', 'gemini-flash-lite-latest', 'gemini-3-flash-preview'];
  return cachedWorkingModel ? [cachedWorkingModel, ...base.filter((m) => m !== cachedWorkingModel)] : base;
}

async function discoverFlashModels(apiKey) {
  try {
    const listRes = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      {},
      4500
    );
    const listData = await listRes.json();
    const names = (listData?.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => /gemini.*flash/i.test(name) && !/tts|image|audio|thinking|live|exp/i.test(name));
    // Prefer flash-lite first for ultra-low latency
    return names.sort((a, b) => Number(/lite/i.test(b)) - Number(/lite/i.test(a)));
  } catch {
    return [];
  }
}

function pcmToWavBuffer(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

async function synthesizeGeminiTTS(text, apiKey, voiceName = 'Aoede', timeoutMs = 12000) {
  const cleanText = String(text || '').trim().slice(0, 320);
  if (!cleanText || !apiKey) {
    return { ok: false, status: 400, error: 'Thiếu văn bản hoặc API key' };
  }

  const voice = /^(Aoede|Kore|Zephyr|Leda|Puck|Charon)$/i.test(voiceName) ? voiceName : 'Aoede';
  const cacheKey = `${voice}::${cleanText}`;
  if (ttsCache.has(cacheKey)) {
    return { ok: true, ...ttsCache.get(cacheKey), cached: true };
  }

  const baseModels = ['gemini-3.8-flash-lite-tts', 'gemini-2.5-flash-preview-tts'];
  const ttsModels = cachedWorkingTtsModel
    ? [cachedWorkingTtsModel, ...baseModels.filter((m) => m !== cachedWorkingTtsModel)]
    : baseModels;

  let lastErr = 'Không tạo được giọng Gemini TTS';

  for (const model of ttsModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const payload = {
        contents: [{ parts: [{ text: cleanText }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice }
            }
          }
        }
      };
      const r = await fetchWithTimeout(
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        },
        timeoutMs
      );
      if (r.status === 429) {
        return { ok: false, status: 429, error: 'Google TTS tạm hết lượt/phút (Free Tier)' };
      }
      if (!r.ok) {
        const errBody = await r.text().catch(() => '');
        lastErr = `Gemini TTS HTTP ${r.status}`;
        try {
          lastErr = JSON.parse(errBody)?.error?.message || lastErr;
        } catch {
          // ignore
        }
        // Only try secondary model if this model name isn't found / unsupported
        if (r.status === 404 || r.status === 400) continue;
        break;
      }
      const data = await r.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data || p?.inline_data?.data);
      const inline = audioPart?.inlineData || audioPart?.inline_data;
      if (!inline?.data) {
        lastErr = 'Gemini TTS không trả về dữ liệu âm thanh';
        continue;
      }

      const rawBuf = Buffer.from(inline.data, 'base64');
      const mime = String(inline.mimeType || inline.mime_type || 'audio/L16;codec=pcm;rate=24000');
      let outBuf = rawBuf;
      let outMime = mime.split(';')[0];

      if (/pcm|l16/i.test(mime)) {
        const rateMatch = mime.match(/rate=(\d+)/i);
        const rate = rateMatch ? Number(rateMatch[1]) : 24000;
        outBuf = pcmToWavBuffer(rawBuf, rate, 1, 16);
        outMime = 'audio/wav';
      }

      cachedWorkingTtsModel = model;
      const entry = { buf: outBuf, mime: outMime, model, provider: 'gemini' };
      if (ttsCache.size >= MAX_TTS_CACHE) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, entry);
      return { ok: true, ...entry, cached: false };
    } catch (err) {
      lastErr = err?.message || 'Timeout kết nối Google TTS';
      // Do not wait another 12s on a broken secondary model after a timeout
      if (/Timeout|abort/i.test(lastErr)) break;
    }
  }
  return { ok: false, status: 502, error: lastErr };
}

/** Multi-provider HD TTS router with learner-accurate pronunciation modes ('native' | 'ai-hd' | 'elevenlabs' | 'auto') */
async function synthesizeBestTTS(
  text,
  { userKey = '', voiceName = 'Aoede', preferredProvider = 'native', timeoutMs = 12000 } = {}
) {
  const cleanText = String(text || '').trim().slice(0, 320);
  if (!cleanText) return { ok: false, status: 400, error: 'Thiếu văn bản cần đọc' };

  const voice = /^(Aoede|Kore|Zephyr|Leda|Puck|Charon)$/i.test(voiceName) ? voiceName : 'Aoede';
  const mode = /^(native|elevenlabs|ai-hd|auto)$/.test(String(preferredProvider || ''))
    ? String(preferredProvider)
    : 'native';
  const cacheKey = `${mode}::${voice}::${cleanText}`;
  if (ttsCache.has(cacheKey)) {
    return { ok: true, ...ttsCache.get(cacheKey), cached: true };
  }

  const saveTtsCache = (entry) => {
    if (ttsCache.size >= MAX_TTS_CACHE) {
      const firstKey = ttsCache.keys().next().value;
      if (firstKey) ttsCache.delete(firstKey);
    }
    ttsCache.set(cacheKey, entry);
  };

  const tryNative = async () => {
    const r = await synthesizeGoogleTranslateTTS(cleanText, 6500);
    if (r.ok) saveTtsCache(r);
    return r;
  };

  const tryFish = async () => {
    const fishKey = getFishKey();
    if (!fishKey) return null;
    const r = await synthesizeFishAudioTTS(cleanText, fishKey, 11000);
    if (r.ok) saveTtsCache(r);
    return r;
  };

  const tryGemini = async () => {
    const geminiKeys = getGeminiKeys(userKey);
    let last = null;
    for (const gKey of geminiKeys) {
      const r = await synthesizeGeminiTTS(cleanText, gKey, voice, timeoutMs);
      if (r.ok) {
        saveTtsCache(r);
        return r;
      }
      last = r;
    }
    return last;
  };

  const tryElevenLabs = async () => {
    const elevenKey = getElevenLabsKey();
    if (!elevenKey) return null;
    const r = await synthesizeElevenLabsTTS(cleanText, elevenKey, 11000);
    if (r.ok) saveTtsCache(r);
    return r;
  };

  const tryOpenAI = async () => {
    const openaiKey = getOpenAIKey();
    if (!openaiKey) return null;
    const r = await synthesizeOpenAITTS(cleanText, openaiKey, 10000);
    if (r.ok) saveTtsCache(r);
    return r;
  };

  // Pick provider order based on learner's selected voice mode:
  // - 'native' (default): 100% native Vietnamese + 100% native Beijing Mandarin (zero foreign accent, unlimited!)
  // - 'elevenlabs': ElevenLabs Turbo v2.5 slowed down to 0.82x first
  // - 'ai-hd' / 'auto': Fish Audio -> Google Gemini HD (Aoede) -> OpenAI -> Native -> ElevenLabs
  const chain =
    mode === 'native'
      ? [tryNative, tryFish, tryGemini, tryElevenLabs, tryOpenAI]
      : mode === 'elevenlabs'
      ? [tryElevenLabs, tryNative, tryFish, tryGemini, tryOpenAI]
      : [tryFish, tryGemini, tryOpenAI, tryNative, tryElevenLabs];

  let lastResult = { ok: false, status: 502, error: 'Chưa tạo được giọng AI' };
  for (const runner of chain) {
    const res = await runner();
    if (!res) continue;
    if (res.ok) return res;
    lastResult = res;
  }

  return lastResult;
}

app.get('/api/ai-status', (req, res) => {
  const geminiKeys = getGeminiKeys();
  const groq = Boolean(getGroqKey());
  const fish = Boolean(getFishKey());
  const elevenlabs = Boolean(getElevenLabsKey());
  const openai = Boolean(getOpenAIKey());
  res.json({
    configured: geminiKeys.length > 0 || groq || openai,
    model: cachedWorkingModel,
    ttsModel: fish ? 'fish:s3-pro-free' : elevenlabs ? 'elevenlabs:eleven_flash_v2_5' : cachedWorkingTtsModel,
    providers: {
      geminiKeys: geminiKeys.length,
      groq,
      fish,
      elevenlabs,
      openai,
      googleOnlineFallback: true
    }
  });
});

// Safe non-secret diagnostic endpoint to measure live Gemini latency & errors on Render
app.get('/api/ai-diag', async (req, res) => {
  const geminiKeys = getGeminiKeys();
  const apiKey = geminiKeys[0] || '';
  const providers = {
    geminiKeys: geminiKeys.length,
    groq: Boolean(getGroqKey()),
    fish: Boolean(getFishKey()),
    elevenlabs: Boolean(getElevenLabsKey()),
    openai: Boolean(getOpenAIKey()),
    googleOnlineFallback: true
  };
  if (!apiKey) return res.json({ configured: providers.groq || providers.openai, providers });

  const probe = async (label, fn) => {
    const t0 = Date.now();
    try {
      const out = await fn();
      return { label, ms: Date.now() - t0, ...out };
    } catch (err) {
      return { label, ms: Date.now() - t0, ok: false, error: err?.message || String(err) };
    }
  };

  const results = await Promise.all([
    probe('models-list', async () => {
      const r = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
        {},
        6000
      );
      const d = await r.json().catch(() => ({}));
      const flash = (d.models || [])
        .map((m) => String(m.name || '').replace(/^models\//, ''))
        .filter((n) => /flash/i.test(n))
        .slice(0, 12);
      return { ok: r.ok, status: r.status, flashCount: flash.length, sample: flash, error: d?.error?.message };
    }),
    probe('gemini-3.1-flash-lite', async () => {
      const r = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Say 你好' }] }],
            generationConfig: { maxOutputTokens: 128, thinkingConfig: { thinkingLevel: 'low' } }
          })
        },
        7000
      );
      const d = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, error: d?.error?.message };
    }),
    probe('gemini-flash-lite-latest', async () => {
      const r = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Say 你好' }] }],
            generationConfig: { maxOutputTokens: 128 }
          })
        },
        7000
      );
      const d = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, error: d?.error?.message };
    }),
    probe('gemini-3.8-flash-lite-tts', async () => {
      const tts = await synthesizeGeminiTTS('你好', apiKey, 'Aoede', 10000);
      return {
        ok: Boolean(tts?.ok),
        status: tts?.ok ? 200 : tts?.status || 502,
        bytes: tts?.buf?.length || 0,
        model: tts?.model || null,
        error: tts?.ok ? undefined : tts?.error
      };
    })
  ]);

  res.json({ configured: true, providers, results });
});

// HD HUMAN NEURAL MULTILINGUAL VOICE TTS ENDPOINT (Native VI+ZH / Fish Audio / Gemini Aoede / ElevenLabs Turbo v2.5 / OpenAI)
app.post('/api/tts', async (req, res) => {
  const { text = '', voice = 'Aoede', provider = 'native', userKey = '' } = req.body || {};
  const cleanText = String(text || '').trim().slice(0, 320);
  if (!cleanText) return res.status(400).json({ error: 'Thiếu văn bản cần đọc' });

  const result = await synthesizeBestTTS(cleanText, {
    userKey,
    voiceName: voice,
    preferredProvider: provider,
    timeoutMs: 12500
  });
  if (!result?.ok) {
    const status = result?.status || 502;
    return res.status(status).json({
      error: result?.error || 'Không tạo được giọng AI HD',
      rateLimited: status === 429
    });
  }
  res.setHeader('Content-Type', result.mime);
  res.setHeader('X-TTS-Provider', result.provider || 'gemini');
  res.setHeader('X-TTS-Model', result.model || 'gemini-tts');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(result.buf);
});

// 1) FAST STREAMING CHAT (XieHanzi / ChatGPT style — first token in <1s!)
app.post('/api/ai-chat/stream', async (req, res) => {
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || 'local';
  if (!checkAiRateLimit(ip)) {
    return res.status(429).json({ error: 'Bạn nhắn nhanh quá, đợi chút xíu nhé!' });
  }

  const {
    messages = [],
    level = 1,
    mode = 'chat', // 'chat' | 'mission'
    scenario = 'Trò chuyện tự do',
    missionGoal = '',
    correctionMode = 'moderate', // 'gentle' | 'moderate' | 'strict'
    memory = '',
    userName = 'bạn',
    userKey = ''
  } = req.body || {};

  const geminiKeys = getGeminiKeys(userKey);
  const groqKey = getGroqKey();
  const openaiKey = getOpenAIKey();
  if (geminiKeys.length === 0 && !groqKey && !openaiKey) {
    return res.status(400).json({
      code: 'NO_API_KEY',
      error: 'Chưa cấu hình GEMINI_API_KEY hoặc GROQ_API_KEY trên Render (hoặc nhập key cá nhân).'
    });
  }

  const correctionRule =
    correctionMode === 'gentle'
      ? 'Sửa lỗi thật nhẹ nhàng, ưu tiên khích lệ, chỉ nhắc lỗi quan trọng nhất.'
      : correctionMode === 'strict'
      ? 'Sửa lỗi kỹ và chi tiết về ngữ pháp, thứ tự từ và cách dùng tự nhiên như người bản xứ.'
      : 'Sửa lỗi vừa phải: nếu sai thì nhắc ngắn gọn câu đúng, nếu đúng thì khen 1 câu ngắn.';

  const modePrompt =
    mode === 'mission'
      ? `ĐANG CHƠI NHẬP VAI NHIỆM VỤ:
- Tình huống: "${scenario}".
- Nhiệm vụ hiện tại của người học: "${missionGoal}".
- Hãy nhận xét ngắn gọn câu người học vừa nói (bằng tiếng Việt thân thiện, có thể nói lẫn Việt-Trung), sau đó đóng vai tiếp câu thoại bằng tiếng Trung (kèm Pinyin trong ngoặc nếu là HSK 1-2) để dẫn dắt họ!
- Nếu người học đã hoàn thành đúng ý nhiệm vụ "${missionGoal}", nhớ chèn đúng thẻ [MISSION_DONE] ở cuối cùng câu trả lời (không giải thích thẻ này).`
      : `CHẾ ĐỘ GIA SƯ ĐỊNH HƯỚNG & TRÒ CHUYỆN SONG NGỮ VIỆT–TRUNG:
- Bạn vừa là người bạn trò chuyện, vừa là huấn luyện viên CHỦ ĐỘNG ĐỊNH HƯỚNG cho người học HSK ${level}.
- Nếu người học hỏi bằng tiếng Việt (hoặc hỏi nên học gì, cách nói một câu nào đó): hãy trả lời tự nhiên bằng tiếng Việt, dạy họ câu tiếng Trung chuẩn (in đậm chữ Hán **...**, kèm Pinyin có dấu và nghĩa tiếng Việt, TUYỆT ĐỐI KHÔNG ghi âm Hán-Việt), rồi kết thúc bằng 1 định hướng ngắn gợi ý họ thử nói/gõ lại hoặc bước tập tiếp theo.
- Nếu người học nhắn bằng tiếng Trung hoặc pha Việt–Trung: khen 1 câu ngắn, sửa lại câu tiếng Trung cho tự nhiên hơn (nếu cần), giải thích cực ngắn bằng tiếng Việt, rồi dẫn dắt câu hỏi tiếp theo để luyện phản xạ.
- Luôn ngắn gọn, dễ hiểu (3–5 dòng súc tích), sinh động, không viết dài dòng.`;

  const systemInstruction = `Bạn là Tiểu Mạn (小曼), gia sư AI học tiếng Trung song ngữ Việt–Trung cực thân thiện và chủ động định hướng dành cho ${userName} (trình độ HSK ${level}).
- Phong cách sửa lỗi: ${correctionRule}
- Ghi nhớ về người học: ${memory ? String(memory).slice(0, 300) : 'Chưa có ghi chú riêng.'}
- ${modePrompt}`;

  const recent = Array.isArray(messages) ? messages.slice(-12) : [];
  const contents = recent.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.text || '').slice(0, 600) }]
  }));
  if (contents.length === 0) {
    contents.push({ role: 'user', parts: [{ text: 'Chào Tiểu Mạn!' }] });
  }

  const candidateModels = getFastCandidateModels();

  let upstreamRes = null;
  let streamType = 'gemini'; // 'gemini' | 'openai-compat'
  let usedModel = cachedWorkingModel;
  let lastErr = 'Không kết nối được AI.';

  const openGeminiStream = async (model, gKey) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(gKey)}`;
    const payload = {
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: buildGenerationConfig(model, { jsonMode: false, maxOutputTokens: 1200 })
    };
    try {
      const r = await fetchWithTimeout(
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        },
        9000
      );
      if (!r.ok) {
        const errBody = await r.text().catch(() => '');
        let msg = `Gemini HTTP ${r.status}`;
        try {
          msg = JSON.parse(errBody)?.error?.message || msg;
        } catch {
          // ignore
        }
        return { ok: false, status: r.status, error: msg };
      }
      cachedWorkingModel = model;
      return { ok: true, response: r };
    } catch (err) {
      return { ok: false, status: 502, error: err?.message || 'Timeout kết nối Gemini' };
    }
  };

  // 1. Primary: Google Gemini (auto-rotates across multiple Gemini keys if 429!)
  outerGeminiStream: for (const gKey of geminiKeys) {
    for (const model of candidateModels) {
      const attempt = await openGeminiStream(model, gKey);
      if (attempt.ok) {
        upstreamRes = attempt.response;
        streamType = 'gemini';
        usedModel = model;
        break outerGeminiStream;
      }
      lastErr = attempt.error;
      if (attempt.status === 429) break; // Rotate immediately to next key / backup provider
    }
  }

  if (!upstreamRes && geminiKeys.length > 0 && !/429|quota|rate/i.test(lastErr)) {
    const discovered = await discoverFlashModels(geminiKeys[0]);
    for (const model of discovered.slice(0, 2)) {
      if (candidateModels.includes(model)) continue;
      const attempt = await openGeminiStream(model, geminiKeys[0]);
      if (attempt.ok) {
        upstreamRes = attempt.response;
        streamType = 'gemini';
        usedModel = model;
        break;
      }
      lastErr = attempt.error;
    }
  }

  // 2. Automatic Backup #1: Groq (FREE tier — Qwen 3.8 / GPT-OSS!)
  if (!upstreamRes && groqKey) {
    const groqModels = getGroqCandidateModels();
    let attempt = await openOpenAICompatStream({
      baseUrl: 'https://api.groq.com/openai/v1',
      apiKey: groqKey,
      models: groqModels,
      systemInstruction,
      messages: recent.length ? recent : [{ role: 'user', text: 'Chào Tiểu Mạn!' }]
    });
    if (!attempt.ok) {
      const discoveredGroq = await discoverGroqChatModels(groqKey);
      const fresh = discoveredGroq.filter((m) => !groqModels.includes(m)).slice(0, 2);
      if (fresh.length) {
        attempt = await openOpenAICompatStream({
          baseUrl: 'https://api.groq.com/openai/v1',
          apiKey: groqKey,
          models: fresh,
          systemInstruction,
          messages: recent.length ? recent : [{ role: 'user', text: 'Chào Tiểu Mạn!' }]
        });
      }
    }
    if (attempt.ok) {
      cachedWorkingGroqModel = attempt.model;
      upstreamRes = attempt.response;
      streamType = 'openai-compat';
      usedModel = `groq:${attempt.model}`;
    } else {
      lastErr = attempt.error;
    }
  }

  // 3. Automatic Backup #2: OpenAI (gpt-4o-mini)
  if (!upstreamRes && openaiKey) {
    const attempt = await openOpenAICompatStream({
      baseUrl: 'https://api.openai.com/v1',
      apiKey: openaiKey,
      models: ['gpt-4o-mini'],
      systemInstruction,
      messages: recent.length ? recent : [{ role: 'user', text: 'Chào Tiểu Mạn!' }]
    });
    if (attempt.ok) {
      upstreamRes = attempt.response;
      streamType = 'openai-compat';
      usedModel = `openai:${attempt.model}`;
    } else {
      lastErr = attempt.error;
    }
  }

  if (!upstreamRes || !upstreamRes.body) {
    return res.status(502).json({ error: `Lỗi kết nối AI: ${lastErr}` });
  }

  // Pipe SSE deltas cleanly to browser as ultra-low-latency SSE!
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const reader = upstreamRes.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let insideThink = false;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const jsonPart = line.slice(5).trim();
        if (!jsonPart || jsonPart === '[DONE]') continue;
        try {
          const parsed = JSON.parse(jsonPart);
          if (streamType === 'gemini') {
            const parts = parsed?.candidates?.[0]?.content?.parts || [];
            for (const p of parts) {
              if (p.text && !p.thought) {
                res.write(`data: ${JSON.stringify({ delta: p.text })}\n\n`);
              }
            }
          } else {
            let delta = parsed?.choices?.[0]?.delta?.content || '';
            if (!delta) continue;
            // Strip <think>...</think> reasoning tags cleanly if a Qwen model emits them
            if (delta.includes('<think>')) {
              insideThink = true;
              delta = delta.split('<think>')[0];
            }
            if (insideThink) {
              if (delta.includes('</think>')) {
                insideThink = false;
                delta = delta.split('</think>').slice(1).join('');
              } else {
                continue;
              }
            }
            if (delta) {
              res.write(`data: ${JSON.stringify({ delta })}\n\n`);
            }
          }
        } catch {
          // ignore partial JSON frames
        }
      }
    }
    res.write(`data: ${JSON.stringify({ done: true, model: usedModel })}\n\n`);
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err?.message || 'Stream interrupted' })}\n\n`);
    res.end();
  }
});

// 2) FAST STRUCTURED JSON ENDPOINT (used by Hands-Free Voice Call mode!)
app.post('/api/ai-chat', async (req, res) => {
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || 'local';
  if (!checkAiRateLimit(ip)) {
    return res.status(429).json({ error: 'Bạn nhắn nhanh quá, đợi chút xíu rồi nói tiếp nhé!' });
  }

  const {
    messages = [],
    level = 1,
    scenario = 'Trò chuyện tự do',
    correctionMode = 'moderate',
    memory = '',
    userKey = ''
  } = req.body || {};
  const geminiKeys = getGeminiKeys(userKey);
  const groqKey = getGroqKey();
  const openaiKey = getOpenAIKey();
  if (geminiKeys.length === 0 && !groqKey && !openaiKey) {
    return res.status(400).json({
      code: 'NO_API_KEY',
      error: 'Chưa cấu hình GEMINI_API_KEY hoặc GROQ_API_KEY trên Render (hoặc nhập key cá nhân).'
    });
  }

  const systemInstruction = `Bạn là Tiểu Mạn (小曼), gia sư tiếng Trung đang gọi điện thoại nói chuyện trực tiếp với người Việt (trình độ HSK ${level}, chủ đề: "${scenario}", sửa lỗi: ${correctionMode}).
Ghi nhớ người học: ${memory || 'Chưa có'}.
Trả lời CỰC NGẮN GỌN tự nhiên (1–2 câu tiếng Trung phù hợp HSK ${level}, kết thúc bằng câu hỏi ngắn). KHÔNG ghi Hán-Việt.
Chỉ trả về JSON hợp lệ:
{"cn":"Câu tiếng Trung ngắn","pinyin":"Pinyin có dấu","vi":"Nghĩa tiếng Việt","correction":"Sửa lỗi ngắn bằng tiếng Việt hoặc để trống","suggestions":[{"cn":"Gợi ý 1","pinyin":"Pinyin 1","vi":"Nghĩa 1"},{"cn":"Gợi ý 2","pinyin":"Pinyin 2","vi":"Nghĩa 2"}]}`;

  const recent = Array.isArray(messages) ? messages.slice(-10) : [];
  const contents = recent.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.text || '').slice(0, 500) }]
  }));
  if (contents.length === 0) {
    contents.push({ role: 'user', parts: [{ text: `Chào mở đầu ngắn gọn cho chủ đề "${scenario}" ở HSK ${level}.` }] });
  }

  const models = getFastCandidateModels();

  const tryCallModel = async (model, gKey) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(gKey)}`;
    const payload = {
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: buildGenerationConfig(model, { jsonMode: true, maxOutputTokens: 650 })
    };
    const r = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      },
      9000
    );
    const data = await r.json();
    if (!r.ok) {
      return { ok: false, status: r.status, error: data?.error?.message || `Gemini HTTP ${r.status}` };
    }
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const rawText = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const parsed = extractJsonObject(rawText);
    cachedWorkingModel = model;
    return {
      ok: true,
      model,
      reply: {
        cn: String(parsed.cn || '你好！我们聊天吧！'),
        pinyin: String(parsed.pinyin || 'Nǐ hǎo! Wǒmen liáotiān ba!'),
        vi: String(parsed.vi || 'Xin chào! Mình nói chuyện nhé!'),
        correction: String(parsed.correction || ''),
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 2) : []
      }
    };
  };

  let lastError = 'Không gọi được AI.';
  for (const gKey of geminiKeys) {
    for (const model of models) {
      try {
        const result = await tryCallModel(model, gKey);
        if (result.ok) return res.json(result);
        lastError = result.error;
        if (result.status === 429) break;
      } catch (err) {
        lastError = err?.message || String(err);
      }
    }
  }

  if (groqKey) {
    const gRes = await callOpenAICompatJson({
      baseUrl: 'https://api.groq.com/openai/v1',
      apiKey: groqKey,
      models: getGroqCandidateModels(),
      systemInstruction,
      messages: recent.length ? recent : [{ role: 'user', text: `Chào mở đầu ngắn gọn cho chủ đề "${scenario}" ở HSK ${level}.` }]
    });
    if (gRes.ok) {
      cachedWorkingGroqModel = gRes.model;
      const p = gRes.parsed;
      return res.json({
        ok: true,
        model: `groq:${gRes.model}`,
        reply: {
          cn: String(p.cn || '你好！我们聊天吧！'),
          pinyin: String(p.pinyin || 'Nǐ hǎo! Wǒmen liáotiān ba!'),
          vi: String(p.vi || 'Xin chào! Mình nói chuyện nhé!'),
          correction: String(p.correction || ''),
          suggestions: Array.isArray(p.suggestions) ? p.suggestions.slice(0, 2) : []
        }
      });
    }
    lastError = gRes.error;
  }

  if (openaiKey) {
    const oRes = await callOpenAICompatJson({
      baseUrl: 'https://api.openai.com/v1',
      apiKey: openaiKey,
      models: ['gpt-4o-mini'],
      systemInstruction,
      messages: recent.length ? recent : [{ role: 'user', text: `Chào mở đầu ngắn gọn cho chủ đề "${scenario}" ở HSK ${level}.` }]
    });
    if (oRes.ok) {
      const p = oRes.parsed;
      return res.json({
        ok: true,
        model: `openai:${oRes.model}`,
        reply: {
          cn: String(p.cn || '你好！我们聊天吧！'),
          pinyin: String(p.pinyin || 'Nǐ hǎo! Wǒmen liáotiān ba!'),
          vi: String(p.vi || 'Xin chào! Mình nói chuyện nhé!'),
          correction: String(p.correction || ''),
          suggestions: Array.isArray(p.suggestions) ? p.suggestions.slice(0, 2) : []
        }
      });
    }
    lastError = oRes.error;
  }

  return res.status(502).json({ error: `Lỗi kết nối AI: ${lastError}` });
});

// 3) NATIVE MULTIMODAL AUDIO ENDPOINT (iOS Safari + Android + Mac proof — hears real voice & tones!)
app.post('/api/ai-voice', async (req, res) => {
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || 'local';
  if (!checkAiRateLimit(ip)) {
    return res.status(429).json({ error: 'Bạn nói nhanh quá, đợi chút xíu nhé!' });
  }

  const {
    audioBase64 = '',
    audioMimeType = 'audio/mp4',
    messages = [],
    level = 1,
    mode = 'call', // 'call' | 'chat' | 'mission'
    scenario = 'Trò chuyện tự do',
    missionGoal = '',
    correctionMode = 'moderate',
    memory = '',
    userName = 'bạn',
    userKey = ''
  } = req.body || {};

  const geminiKeys = getGeminiKeys(userKey);
  const groqKey = getGroqKey();
  const openaiKey = getOpenAIKey();
  if (geminiKeys.length === 0 && !groqKey && !openaiKey) {
    return res.status(400).json({
      code: 'NO_API_KEY',
      error: 'Chưa cấu hình GEMINI_API_KEY hoặc GROQ_API_KEY trên Render (hoặc nhập key cá nhân).'
    });
  }

  const cleanBase64 = String(audioBase64 || '').trim();
  if (!cleanBase64 || cleanBase64.length < 100) {
    return res.status(400).json({ error: 'Đoạn ghi âm quá ngắn hoặc không có tiếng, bạn thử nói lại gần micro nhé!' });
  }

  // Strip ;codecs=... so Gemini always receives a clean supported MIME type (audio/mp4, audio/webm, audio/ogg, audio/aac)
  const rawMime = String(audioMimeType || 'audio/mp4').split(';')[0].trim().toLowerCase();
  const cleanMime = /^audio\/(mp4|webm|ogg|aac|mpeg|mp3|wav|m4a|x-m4a|flac)$/.test(rawMime)
    ? rawMime === 'audio/x-m4a'
      ? 'audio/mp4'
      : rawMime
    : 'audio/mp4';

  const correctionRule =
    correctionMode === 'gentle'
      ? 'Sửa lỗi phát âm/ngữ pháp thật nhẹ nhàng, ưu tiên khích lệ.'
      : correctionMode === 'strict'
      ? 'Nhận xét kỹ phát âm, thanh điệu và ngữ pháp tự nhiên như người bản xứ.'
      : 'Nhận xét ngắn gọn nếu nói sai thanh điệu hoặc ngữ pháp; nếu nói tốt thì khen 1 câu ngắn.';

  const systemInstruction =
    mode === 'call'
      ? `Bạn là Tiểu Mạn (小曼), gia sư tiếng Trung đang GỌI THOẠI SONG NGỮ VIỆT–TRUNG trực tiếp với ${userName} (người Việt, trình độ HSK ${level}, chủ đề: "${scenario}").
- Phong cách sửa lỗi: ${correctionRule}
- Ghi nhớ người học: ${memory || 'Chưa có'}.
- Hãy NGHE KỸ file âm thanh người học vừa nói (họ có thể hỏi hoàn toàn bằng tiếng Việt, nói tiếng Trung, hoặc nói lẫn Việt–Trung!).
- CÁCH TRẢ LỜI QUAN TRỌNG (giống gia sư kèm 1-1 thật sự):
  1. Trường "spokenReply" sẽ được đọc thành tiếng bằng giọng AI song ngữ Việt–Trung! Hãy viết CỰC NGẮN GỌN & TỰ NHIÊN (1–2 câu cực ngắn, tối đa 22 chữ) pha tiếng Việt + câu tiếng Trung chuẩn (KHÔNG viết Pinyin hay dấu ngoặc vào spokenReply!).
     - Ví dụ người học hỏi tiếng Việt ("Gọi trà sữa ít đá nói sao?"): spokenReply = "Dễ lắm! Bạn nói 我要一杯少冰奶茶。Thử đọc theo mình nhé!"
     - Ví dụ người học nói pha Việt–Trung ("Wǒ yào yì bēi trà sữa"): spokenReply = "Sắp đúng rồi! Cả câu là 我要一杯奶茶。Nói lại thử nào!"
     - Ví dụ người học hỏi định hướng ("Hôm nay học gì?"): spokenReply = "Hôm nay tập giới thiệu tên nha! Thử nói 你好，我叫... đi!"
  2. Trường "nextStep" PHẢI xưng hô trực tiếp "Bạn thử nói: ..." (TUYỆT ĐỐI KHÔNG viết kiểu ngôi thứ ba như "Yêu cầu người học...").
  3. Nếu đoạn âm thanh chỉ có tiếng ồn / im lặng không nghe rõ, đặt "heard": "" và spokenReply mời họ nói lại ngắn gọn bằng tiếng Việt.
  4. TUYỆT ĐỐI KHÔNG ghi âm Hán-Việt!
- Chỉ trả về JSON hợp lệ:
{"heard":"Chép lại ngắn gọn điều người học vừa nói","spokenReply":"1-2 câu cực ngắn song ngữ Việt-Trung tự nhiên (tối đa 22 chữ, không Pinyin)","cn":"Câu tiếng Trung mẫu hoặc câu đã sửa chuẩn (chỉ chữ Hán)","pinyin":"Pinyin có dấu đầy đủ cho câu cn","vi":"Nghĩa tiếng Việt tự nhiên của câu cn","nextStep":"Viết trực tiếp cho bạn học, VD: Thử nói câu 我要一杯奶茶","correction":"Nhận xét ngắn về phát âm/ngữ pháp bằng tiếng Việt, hoặc để trống"}`
      : `Bạn là Tiểu Mạn (小曼), gia sư AI học tiếng Trung song ngữ Việt–Trung chủ động định hướng cho ${userName} (trình độ HSK ${level}).
- Phong cách sửa lỗi: ${correctionRule}
- Ghi nhớ người học: ${memory || 'Chưa có'}.
- ${
          mode === 'mission'
            ? `ĐANG NHẬP VAI "${scenario}" — Nhiệm vụ hiện tại: "${missionGoal}". Nếu câu nói của người học hoàn thành đúng ý nhiệm vụ này, đặt "missionDone": true.`
            : 'Chế độ trò chuyện & định hướng song ngữ Việt–Trung: trả lời tiếng Việt tự nhiên, dạy/sửa lại thành câu tiếng Trung chuẩn (kèm Pinyin + nghĩa tiếng Việt, KHÔNG ghi Hán-Việt), và luôn chốt bằng 1 gợi ý định hướng bước tiếp theo (3–5 dòng gọn gàng).'
        }
- Hãy NGHE KỸ file âm thanh người học vừa nói (có thể là tiếng Trung, tiếng Việt hoặc trộn cả hai).
- Chỉ trả về JSON hợp lệ:
{"heard":"Chép lại điều người học vừa nói","reply":"Câu trả lời song ngữ Việt–Trung có sửa lỗi và định hướng bước tiếp theo (in đậm câu tiếng Trung bằng **...**)","missionDone":false}`;

  const recent = Array.isArray(messages) ? messages.slice(-8) : [];
  const contents = recent.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.text || '').slice(0, 400) }]
  }));

  contents.push({
    role: 'user',
    parts: [
      {
        inline_data: {
          mime_type: cleanMime,
          data: cleanBase64
        }
      },
      {
        text: 'Hãy nghe đoạn giọng nói này của mình và trả lời đúng định dạng JSON nhé.'
      }
    ]
  });

  const models = getFastCandidateModels();

  const formatVoiceResponse = (parsed, modelLabel, heardOverride) => {
    const finalHeard = String(heardOverride ?? parsed.heard ?? '').trim();
    if (mode === 'call') {
      const replyCn = String(parsed.cn || '你好，请再说一遍吧！');
      const spokenReply = String(
        parsed.spokenReply || `Mình nghe rồi nha! Câu tiếng Trung là ${replyCn}。Bạn đọc thử theo mình nhé!`
      ).trim();
      return {
        ok: true,
        model: modelLabel,
        heard: finalHeard,
        reply: {
          spokenReply,
          cn: replyCn,
          pinyin: String(parsed.pinyin || 'Nǐ hǎo, qǐng zài shuō yíbiàn ba!'),
          vi: String(parsed.vi || 'Xin chào, bạn nói lại lần nữa nhé!'),
          nextStep: String(parsed.nextStep || ''),
          correction: String(parsed.correction || '')
        }
      };
    }

    return {
      ok: true,
      model: modelLabel,
      heard: finalHeard,
      replyText: String(parsed.reply || '你好！Mình nghe rõ rồi nè!'),
      missionDone: Boolean(parsed.missionDone)
    };
  };

  const tryVoiceModel = async (model, gKey) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(gKey)}`;
    const payload = {
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: buildGenerationConfig(model, { jsonMode: true, maxOutputTokens: 1200 })
    };
    const r = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      },
      10000
    );
    const data = await r.json();
    if (!r.ok) {
      return { ok: false, status: r.status, error: data?.error?.message || `Gemini HTTP ${r.status}` };
    }
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const rawText = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const parsed = extractJsonObject(rawText);
    cachedWorkingModel = model;
    return formatVoiceResponse(parsed, model);
  };

  let lastError = 'Không xử lý được giọng nói qua AI.';

  // 1. Primary: Google Gemini Native Audio (rotates across all Gemini keys automatically on 429!)
  for (const gKey of geminiKeys) {
    for (const model of models) {
      try {
        const result = await tryVoiceModel(model, gKey);
        if (result.ok) return res.json(result);
        lastError = result.error;
        if (result.status === 429) break;
      } catch (err) {
        lastError = err?.message || String(err);
      }
    }
  }

  // 2. Automatic Backup #1: Groq Whisper-large-v3-turbo (STT) + Qwen / GPT-OSS (LLM) — 100% FREE!
  if (groqKey) {
    try {
      const stt = await transcribeAudioWithWhisper({
        baseUrl: 'https://api.groq.com/openai/v1',
        apiKey: groqKey,
        model: 'whisper-large-v3-turbo',
        audioBase64: cleanBase64,
        mimeType: cleanMime
      });
      if (stt.ok) {
        const spokenInput = stt.text || '(Không nghe rõ tiếng nói)';
        const chatMsgs = [
          ...recent,
          { role: 'user', text: `Người học vừa nói qua micro: "${spokenInput}". Hãy trả lời đúng định dạng JSON.` }
        ];
        const groqModels = getGroqCandidateModels();
        let llm = await callOpenAICompatJson({
          baseUrl: 'https://api.groq.com/openai/v1',
          apiKey: groqKey,
          models: groqModels,
          systemInstruction,
          messages: chatMsgs
        });
        if (!llm.ok) {
          const discoveredGroq = await discoverGroqChatModels(groqKey);
          const fresh = discoveredGroq.filter((m) => !groqModels.includes(m)).slice(0, 2);
          if (fresh.length) {
            llm = await callOpenAICompatJson({
              baseUrl: 'https://api.groq.com/openai/v1',
              apiKey: groqKey,
              models: fresh,
              systemInstruction,
              messages: chatMsgs
            });
          }
        }
        if (llm.ok) {
          cachedWorkingGroqModel = llm.model;
          return res.json(formatVoiceResponse(llm.parsed, `groq:${llm.model}`, stt.text));
        }
        lastError = llm.error;
      } else {
        lastError = stt.error;
      }
    } catch (err) {
      lastError = err?.message || String(err);
    }
  }

  // 3. Automatic Backup #2: OpenAI Whisper-1 + gpt-4o-mini
  if (openaiKey) {
    try {
      const stt = await transcribeAudioWithWhisper({
        baseUrl: 'https://api.openai.com/v1',
        apiKey: openaiKey,
        model: 'whisper-1',
        audioBase64: cleanBase64,
        mimeType: cleanMime
      });
      if (stt.ok) {
        const spokenInput = stt.text || '(Không nghe rõ tiếng nói)';
        const chatMsgs = [
          ...recent,
          { role: 'user', text: `Người học vừa nói qua micro: "${spokenInput}". Hãy trả lời đúng định dạng JSON.` }
        ];
        const llm = await callOpenAICompatJson({
          baseUrl: 'https://api.openai.com/v1',
          apiKey: openaiKey,
          models: ['gpt-4o-mini'],
          systemInstruction,
          messages: chatMsgs
        });
        if (llm.ok) {
          return res.json(formatVoiceResponse(llm.parsed, `openai:${llm.model}`, stt.text));
        }
        lastError = llm.error;
      } else {
        lastError = stt.error;
      }
    } catch (err) {
      lastError = err?.message || String(err);
    }
  }

  return res.status(502).json({ error: `Lỗi AI nghe giọng nói: ${lastError}` });
});

// Serve built production frontend with built-in Gzip compression + immutable asset caching!
if (fs.existsSync(DIST_DIR)) {
  const gzipCache = new Map();
  const COMPRESSIBLE_MIME = {
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8'
  };

  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/ws')) {
      return next();
    }
    const accept = String(req.headers['accept-encoding'] || '');
    if (!accept.includes('gzip')) return next();

    const relPath = req.path === '/' ? '/index.html' : req.path;
    const ext = path.extname(relPath).toLowerCase();
    const contentType = COMPRESSIBLE_MIME[ext];
    if (!contentType) return next();

    const fullPath = path.resolve(DIST_DIR, '.' + relPath);
    if (!fullPath.startsWith(DIST_DIR) || !fs.existsSync(fullPath)) return next();

    try {
      let cached = gzipCache.get(fullPath);
      if (!cached) {
        const raw = fs.readFileSync(fullPath);
        if (raw.length < 1024) return next();
        cached = zlib.gzipSync(raw, { level: 6 });
        if (gzipCache.size > 120) gzipCache.clear();
        gzipCache.set(fullPath, cached);
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      if (relPath.startsWith('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (ext === '.html') {
        res.setHeader('Cache-Control', 'no-cache');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
      return res.send(cached);
    } catch {
      return next();
    }
  });

  app.use(
    express.static(DIST_DIR, {
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/\.(png|jpg|jpeg|webp|svg|ico)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        } else if (/index\.html$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      }
    })
  );

  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const rooms = new Map();

function serializeRoom(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    level: room.level,
    roundCount: room.roundCount,
    maxPlayers: MAX_ROOM_PLAYERS,
    status: room.status,
    hardestWords: room.hardestWords || [],
    players: Array.from(room.players.values())
      .map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        progress: p.progress,
        correct: p.correct,
        combo: p.combo,
        finished: p.finished,
        isHost: p.id === room.hostId
      }))
      .sort((a, b) => b.score - a.score)
  };
}

function broadcast(room, payload) {
  const raw = JSON.stringify(payload);
  for (const p of room.players.values()) {
    if (p.ws && p.ws.readyState === 1) {
      p.ws.send(raw);
    }
  }
}

wss.on('connection', (ws) => {
  let joinedRoomCode = null;
  let joinedPlayerId = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'create_room') {
      const code = generateShortCode(4, rooms);
      const playerId = msg.player?.id || `p-${Date.now()}`;
      const room = {
        code,
        hostId: playerId,
        level: Number(msg.level ?? 0),
        roundCount: Number(msg.roundCount ?? 8),
        status: 'lobby',
        questions: [],
        wrongCounts: {},
        hardestWords: [],
        players: new Map()
      };
      room.players.set(playerId, {
        id: playerId,
        name: msg.player?.name || 'Bạn 1',
        avatar: msg.player?.avatar || '🐼',
        ws,
        score: 0,
        progress: 0,
        correct: 0,
        combo: 0,
        finished: false,
        finishTime: 0
      });
      rooms.set(code, room);
      joinedRoomCode = code;
      joinedPlayerId = playerId;

      ws.send(JSON.stringify({ type: 'room_joined', room: serializeRoom(room), you: playerId }));
      return;
    }

    if (msg.type === 'join_room') {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        ws.send(JSON.stringify({ type: 'error', message: `Không tìm thấy phòng "${code}". Hãy kiểm tra lại mã phòng nhé!` }));
        return;
      }
      if (room.players.size >= MAX_ROOM_PLAYERS && !room.players.has(msg.player?.id)) {
        ws.send(JSON.stringify({ type: 'error', message: `Phòng đã đầy (tối đa ${MAX_ROOM_PLAYERS} người).` }));
        return;
      }
      const playerId = msg.player?.id || `p-${Date.now()}`;
      room.players.set(playerId, {
        id: playerId,
        name: msg.player?.name || `Bạn ${room.players.size + 1}`,
        avatar: msg.player?.avatar || '🦊',
        ws,
        score: 0,
        progress: 0,
        correct: 0,
        combo: 0,
        finished: false,
        finishTime: 0
      });
      joinedRoomCode = code;
      joinedPlayerId = playerId;

      ws.send(JSON.stringify({ type: 'room_joined', room: serializeRoom(room), you: playerId }));
      broadcast(room, { type: 'room_update', room: serializeRoom(room) });
      return;
    }

    if (!joinedRoomCode) return;
    const room = rooms.get(joinedRoomCode);
    if (!room) return;

    if (msg.type === 'send_cheer') {
      const sender = room.players.get(joinedPlayerId);
      if (sender) {
        broadcast(room, {
          type: 'cheer',
          fromName: sender.name,
          fromAvatar: sender.avatar,
          text: String(msg.text || '🔥 Cố lên!').slice(0, 40)
        });
      }
      return;
    }

    if (msg.type === 'start_match' && joinedPlayerId === room.hostId) {
      room.status = 'playing';
      room.questions = Array.isArray(msg.questions) ? msg.questions : [];
      room.wrongCounts = {};
      room.hardestWords = [];
      for (const p of room.players.values()) {
        p.score = 0;
        p.progress = 0;
        p.correct = 0;
        p.combo = 0;
        p.finished = false;
        p.finishTime = 0;
      }
      broadcast(room, {
        type: 'match_started',
        room: serializeRoom(room),
        questions: room.questions,
        startedAt: Date.now()
      });
      return;
    }

    if (msg.type === 'submit_answer' && room.status === 'playing') {
      const player = room.players.get(joinedPlayerId);
      if (!player) return;
      const isCorrect = Boolean(msg.isCorrect);
      const speedBonus = Math.max(0, Math.min(50, Number(msg.speedBonus) || 0));
      const qIndex = Math.max(0, (Number(msg.progress) || player.progress + 1) - 1);
      player.progress = Number(msg.progress) || player.progress + 1;

      if (isCorrect) {
        player.correct += 1;
        player.combo += 1;
        player.score += 100 + speedBonus + Math.min(50, player.combo * 10);
      } else {
        player.combo = 0;
        const missedQ = room.questions[qIndex];
        if (missedQ?.word?.id) {
          const wid = missedQ.word.id;
          if (!room.wrongCounts[wid]) {
            room.wrongCounts[wid] = {
              hanzi: missedQ.word.hanzi,
              pinyin: missedQ.word.pinyin,
              meaning: missedQ.word.meaning,
              misses: 0
            };
          }
          room.wrongCounts[wid].misses += 1;
        }
      }

      if (player.progress >= room.questions.length) {
        player.finished = true;
        player.finishTime = Date.now();
      }
      broadcast(room, { type: 'room_update', room: serializeRoom(room) });

      const allDone = Array.from(room.players.values()).every((p) => p.finished);
      if (allDone) {
        room.status = 'finished';
        room.hardestWords = Object.values(room.wrongCounts)
          .sort((a, b) => b.misses - a.misses)
          .slice(0, 5);
        broadcast(room, { type: 'match_finished', room: serializeRoom(room) });
      }
      return;
    }

    if (msg.type === 'back_to_lobby') {
      room.status = 'lobby';
      room.hardestWords = [];
      for (const p of room.players.values()) {
        p.score = 0;
        p.progress = 0;
        p.correct = 0;
        p.combo = 0;
        p.finished = false;
      }
      broadcast(room, { type: 'room_update', room: serializeRoom(room) });
    }
  });

  ws.on('close', () => {
    if (!joinedRoomCode || !joinedPlayerId) return;
    const room = rooms.get(joinedRoomCode);
    if (!room) return;
    room.players.delete(joinedPlayerId);
    if (room.players.size === 0) {
      rooms.delete(joinedRoomCode);
    } else {
      if (room.hostId === joinedPlayerId) {
        room.hostId = room.players.keys().next().value;
      }
      broadcast(room, { type: 'room_update', room: serializeRoom(room) });
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🏮 HànDuo Multiplayer Server running on:`);
  console.log(`   Local:   http://localhost:${PORT}`);
  for (const ip of getLanAddresses()) {
    console.log(`   Wi-Fi:   http://${ip}:${PORT}  (mở link này trên điện thoại / máy bạn cùng mạng Wi-Fi!)`);
  }
  console.log(`   Max players/room: ${MAX_ROOM_PLAYERS}\n`);
});
