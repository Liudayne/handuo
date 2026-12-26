import { DuoQuestion, LessonNode, VocabWord } from '../types';
import { ALL_VOCAB, VOCAB_BY_ID } from '../data/curriculum';

export type LessonExercise =
  | {
      id: string;
      type: 'intro';
      word: VocabWord;
    }
  | {
      id: string;
      type: 'multiple-choice';
      mode: 'hanzi-to-vi' | 'vi-to-hanzi' | 'audio-to-vi' | 'audio-to-hanzi';
      word: VocabWord;
      options: VocabWord[];
      correctId: string;
    }
  | {
      id: string;
      type: 'match-pairs';
      pairs: VocabWord[];
    }
  | {
      id: string;
      type: 'sentence-build';
      word: VocabWord;
      tokens: string[];
      correctOrder: string[];
    };

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors(target: VocabWord, pool: VocabWord[], count = 3): VocabWord[] {
  const sameLevel = pool.filter((w) => w.id !== target.id && w.level === target.level);
  const others = pool.filter((w) => w.id !== target.id && w.level !== target.level);
  return [...shuffle(sameLevel), ...shuffle(others)].slice(0, count);
}

/** Split a Chinese example sentence into clean playable chunks for Duolingo word-bank builder */
function chunkSentence(cn: string, targetHanzi: string): string[] {
  const cleaned = cn.replace(/[，。！？、,.!?]/g, '').trim();
  if (!cleaned) return [targetHanzi];
  const chunks: string[] = [];
  let rest = cleaned;
  // Keep target word intact if present
  const idx = rest.indexOf(targetHanzi);
  const splitSegment = (seg: string) => {
    const chars = Array.from(seg);
    let i = 0;
    while (i < chars.length) {
      const step = chars.length - i === 3 ? 2 : Math.min(2, chars.length - i);
      chunks.push(chars.slice(i, i + step).join(''));
      i += step;
    }
  };
  if (idx >= 0) {
    if (idx > 0) splitSegment(rest.slice(0, idx));
    chunks.push(targetHanzi);
    if (idx + targetHanzi.length < rest.length) splitSegment(rest.slice(idx + targetHanzi.length));
  } else {
    splitSegment(rest);
  }
  return chunks.filter(Boolean);
}

export function buildLessonExercises(lesson: LessonNode, customWords: VocabWord[] = []): LessonExercise[] {
  const pool = [...ALL_VOCAB, ...customWords];
  const words = lesson.wordIds.map((id) => VOCAB_BY_ID[id]).filter(Boolean);
  if (words.length === 0) return [];

  const exercises: LessonExercise[] = [];
  const focusWords = shuffle(words).slice(0, 5);

  // 1. Introduce first 2 key words with audio + Hán-Việt
  focusWords.slice(0, 2).forEach((w, idx) => {
    exercises.push({ id: `intro-${idx}-${w.id}`, type: 'intro', word: w });
  });

  // 2. Multiple choice variety (hanzi->vi, audio->hanzi, vi->hanzi, audio->vi)
  const modes: Array<'hanzi-to-vi' | 'audio-to-hanzi' | 'vi-to-hanzi' | 'audio-to-vi'> = [
    'hanzi-to-vi',
    'audio-to-hanzi',
    'vi-to-hanzi',
    'audio-to-vi',
    'hanzi-to-vi'
  ];

  focusWords.forEach((w, idx) => {
    const distractors = pickDistractors(w, pool, 3);
    exercises.push({
      id: `mc-${idx}-${w.id}`,
      type: 'multiple-choice',
      mode: modes[idx % modes.length],
      word: w,
      options: shuffle([w, ...distractors]),
      correctId: w.id
    });
  });

  // 3. Match Pairs mini-game (4 pairs)
  const matchSet = words.slice(0, Math.min(4, words.length));
  if (matchSet.length >= 3) {
    exercises.push({
      id: `match-${lesson.id}`,
      type: 'match-pairs',
      pairs: matchSet
    });
  }

  // 4. Sentence Word-Bank Builder (2 sentences)
  focusWords.slice(0, 2).forEach((w, idx) => {
    const correctOrder = chunkSentence(w.example.cn, w.hanzi);
    if (correctOrder.length >= 3 && correctOrder.length <= 8) {
      let shuffled = shuffle(correctOrder);
      if (shuffled.join('') === correctOrder.join('') && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }
      exercises.push({
        id: `sent-${idx}-${w.id}`,
        type: 'sentence-build',
        word: w,
        tokens: shuffled,
        correctOrder
      });
    }
  });

  return exercises;
}

export function generateDuoQuestions(level: number, count: number, customWords: VocabWord[] = []): DuoQuestion[] {
  const combined = [...ALL_VOCAB, ...customWords];
  const filtered = level === 0 ? combined : combined.filter((w) => w.level === level);
  const source = filtered.length >= 4 ? filtered : combined;
  const chosen = shuffle(source).slice(0, Math.min(count, source.length));

  const promptTypes: DuoQuestion['promptType'][] = ['hanzi-to-vi', 'vi-to-hanzi', 'audio-to-hanzi', 'pinyin-to-hanzi'];

  return chosen.map((word, idx) => {
    const pType = promptTypes[idx % promptTypes.length];
    const distractors = pickDistractors(word, combined, 3);
    const allOpts = shuffle([word, ...distractors]);
    const correctIndex = allOpts.findIndex((o) => o.id === word.id);

    if (pType === 'hanzi-to-vi') {
      return {
        id: `dq-${idx}-${word.id}`,
        promptType: pType,
        promptMain: word.hanzi,
        promptSub: word.pinyin,
        speakText: word.hanzi,
        options: allOpts.map((o) => ({ label: o.meaning, sub: `Hán-Việt: ${o.hanViet}` })),
        correctIndex,
        word
      };
    }

    if (pType === 'vi-to-hanzi') {
      return {
        id: `dq-${idx}-${word.id}`,
        promptType: pType,
        promptMain: word.meaning,
        promptSub: `Hán-Việt: ${word.hanViet}`,
        options: allOpts.map((o) => ({ label: o.hanzi, sub: o.pinyin })),
        correctIndex,
        word
      };
    }

    if (pType === 'audio-to-hanzi') {
      return {
        id: `dq-${idx}-${word.id}`,
        promptType: pType,
        promptMain: 'Nghe & chọn chữ Hán đúng',
        promptSub: 'Bấm loa để nghe lại',
        speakText: word.hanzi,
        options: allOpts.map((o) => ({ label: o.hanzi, sub: o.meaning })),
        correctIndex,
        word
      };
    }

    return {
      id: `dq-${idx}-${word.id}`,
      promptType: 'pinyin-to-hanzi',
      promptMain: word.pinyin,
      promptSub: `Nghĩa: ${word.meaning}`,
      speakText: word.hanzi,
      options: allOpts.map((o) => ({ label: o.hanzi })),
      correctIndex,
      word
    };
  });
}
