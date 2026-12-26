import express from 'express';
import http from 'http';
import os from 'os';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';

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
app.use(express.json({ limit: '1mb' }));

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

app.get('/api/health', (req, res) => {
  res.json({ ok: true, status: 'healthy', activeRooms: rooms.size, players: Object.keys(duoBoard.players).length });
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

// Serve built production frontend if dist exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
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
