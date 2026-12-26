import { CurriculumUnit, VocabWord } from '../types';
import { VOCAB_HSK_1_TO_3 } from './vocabHSK1to3';
import { VOCAB_HSK_4_TO_6 } from './vocabHSK4to6';

export const ALL_VOCAB: VocabWord[] = [...VOCAB_HSK_1_TO_3, ...VOCAB_HSK_4_TO_6];

export const VOCAB_BY_ID: Record<string, VocabWord> = Object.fromEntries(
  ALL_VOCAB.map((w) => [w.id, w])
);

export function getVocabByLevel(level: number, customWords: VocabWord[] = []): VocabWord[] {
  const combined = [...ALL_VOCAB, ...customWords];
  if (level === 0) return combined;
  return combined.filter((w) => w.level === level);
}

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'unit-0',
    level: 0,
    badge: 'CHẶNG 0 · NHẬP MÔN',
    title: 'Pinyin & 4 Thanh Điệu Cốt Lõi',
    description: 'Dành cho người mới tinh từ con số 0 — nắm vững phát âm, 4 thanh điệu và câu chào đầu tiên.',
    colorFrom: 'from-rose-500',
    colorTo: 'to-orange-500',
    accentBg: 'bg-rose-500',
    lessons: [
      { id: 'l0-1', unitId: 'unit-0', title: '4 Thanh Điệu & Chào Hỏi', subtitle: 'mā má mǎ mà · 你好', level: 0, emoji: '🎵', wordIds: ['h1-01', 'h1-02', 'h1-03', 'h1-04', 'h1-05'], kind: 'pinyin' },
      { id: 'l0-2', unitId: 'unit-0', title: 'Làm Quen & Bạn Bè', subtitle: '名字 · 朋友 · 高兴', level: 0, emoji: '🤝', wordIds: ['h1-06', 'h1-07', 'h1-08', 'h1-09', 'h1-10'], kind: 'vocab' },
      { id: 'l0-3', unitId: 'unit-0', title: 'Hội Thoại Đầu Tiên', subtitle: 'Đóng vai làm quen bạn mới', level: 0, emoji: '💬', wordIds: ['h1-01', 'h1-06', 'h1-08', 'h1-15', 'h1-16'], kind: 'dialogue', dialogueId: 'dlg-greet' }
    ]
  },
  {
    id: 'unit-1',
    level: 1,
    badge: 'CHẶNG 1 · HSK 1',
    title: 'Gia Đình, Học Tập & Ăn Uống',
    description: 'Giao tiếp sinh hoạt hàng ngày, gọi trà sữa, nói về sở thích và thời gian.',
    colorFrom: 'from-emerald-500',
    colorTo: 'to-teal-500',
    accentBg: 'bg-emerald-500',
    lessons: [
      { id: 'l1-1', unitId: 'unit-1', title: 'Gia Đình & Tiếng Trung', subtitle: '爸爸 · 妈妈 · 学习 · 写', level: 1, emoji: '🏠', wordIds: ['h1-11', 'h1-12', 'h1-13', 'h1-14', 'h1-15', 'h1-16', 'h1-17', 'h1-18'], kind: 'vocab' },
      { id: 'l1-2', unitId: 'unit-1', title: 'Ăn Uống & Trà Sữa', subtitle: '吃 · 喝 · 茶 · 米饭 · 水果', level: 1, emoji: '🧋', wordIds: ['h1-21', 'h1-22', 'h1-23', 'h1-24', 'h1-25', 'h1-26', 'h1-27', 'h1-28'], kind: 'vocab' },
      { id: 'l1-3', unitId: 'unit-1', title: 'Thời Gian & Thời Tiết', subtitle: '今天 · 明天 · 现在 · 下雨', level: 1, emoji: '☀️', wordIds: ['h1-29', 'h1-30', 'h1-31', 'h1-32', 'h1-33', 'h1-34'], kind: 'vocab' },
      { id: 'l1-4', unitId: 'unit-1', title: 'Mua Sắm, Phim & Công Việc', subtitle: '买 · 钱 · 电影 · 工作', level: 1, emoji: '🛍️', wordIds: ['h1-35', 'h1-36', 'h1-37', 'h1-38', 'h1-39', 'h1-40', 'h1-41', 'h1-44'], kind: 'boss' }
    ]
  },
  {
    id: 'unit-2',
    level: 2,
    badge: 'CHẶNG 2 · HSK 2',
    title: 'Du Lịch, Mặc Cả & Sức Khỏe',
    description: 'Tự tin vi vu Trung Quốc, trả giá chợ đêm, hỏi thăm sức khỏe và hẹn bạn đi chơi.',
    colorFrom: 'from-sky-500',
    colorTo: 'to-blue-600',
    accentBg: 'bg-sky-500',
    lessons: [
      { id: 'l2-1', unitId: 'unit-2', title: 'Du Lịch & Khách Sạn', subtitle: '旅游 · 机场 · 火车站 · 宾馆', level: 2, emoji: '✈️', wordIds: ['h2-01', 'h2-02', 'h2-03', 'h2-04', 'h2-05', 'h2-06', 'h2-07'], kind: 'vocab' },
      { id: 'l2-2', unitId: 'unit-2', title: 'Học Hành & Giao Tiếp', subtitle: '准备 · 帮助 · 希望 · 问题', level: 2, emoji: '📚', wordIds: ['h2-08', 'h2-09', 'h2-10', 'h2-11', 'h2-12', 'h2-13', 'h2-24'], kind: 'vocab' },
      { id: 'l2-3', unitId: 'unit-2', title: 'Sức Khỏe & Cà Phê', subtitle: '身体 · 运动 · 咖啡 · 好吃', level: 2, emoji: '☕', wordIds: ['h2-14', 'h2-15', 'h2-16', 'h2-17', 'h2-18', 'h2-19', 'h2-20'], kind: 'vocab' },
      { id: 'l2-4', unitId: 'unit-2', title: 'Tổng Ôn HSK 2', subtitle: 'Thử thách vượt chặng HSK 2', level: 2, emoji: '🏆', wordIds: ['h2-21', 'h2-22', 'h2-23', 'h2-25', 'h2-26', 'h2-27', 'h2-28'], kind: 'boss' }
    ]
  },
  {
    id: 'unit-3',
    level: 3,
    badge: 'CHẶNG 3 · HSK 3',
    title: 'Văn Hóa, Thói Quen & Tự Lập',
    description: 'Nói trôi chảy câu phức, bày tỏ quan điểm, đi tàu điện và nâng cấp phản xạ nghe nói.',
    colorFrom: 'from-violet-500',
    colorTo: 'to-purple-600',
    accentBg: 'bg-violet-500',
    lessons: [
      { id: 'l3-1', unitId: 'unit-3', title: 'Văn Hóa & Quyết Định', subtitle: '文化 · 环境 · 习惯 · 决定', level: 3, emoji: '🏮', wordIds: ['h3-01', 'h3-02', 'h3-03', 'h3-04', 'h3-05', 'h3-06'], kind: 'vocab' },
      { id: 'l3-2', unitId: 'unit-3', title: 'Học Tập Nâng Cao', subtitle: '认真 · 提高 · 复习 · 清楚', level: 3, emoji: '🎓', wordIds: ['h3-07', 'h3-08', 'h3-09', 'h3-10', 'h3-11', 'h3-17'], kind: 'vocab' },
      { id: 'l3-3', unitId: 'unit-3', title: 'Thành Phố & Tàu Điện', subtitle: '方便 · 地铁 · 信用卡 · 变化', level: 3, emoji: '🚇', wordIds: ['h3-12', 'h3-13', 'h3-14', 'h3-15', 'h3-16', 'h3-21'], kind: 'vocab' },
      { id: 'l3-4', unitId: 'unit-3', title: 'Tổng Ôn HSK 3', subtitle: 'Tính cách & mối quan hệ', level: 3, emoji: '👑', wordIds: ['h3-18', 'h3-19', 'h3-20', 'h3-22', 'h3-23', 'h3-24'], kind: 'boss' }
    ]
  },
  {
    id: 'unit-4',
    level: 4,
    badge: 'CHẶNG 4 · HSK 4',
    title: 'Kinh Nghiệm, Kế Hoạch & Cảm Xúc',
    description: 'Trình độ trung cấp thực thụ — giao lưu tự nhiên, bàn kế hoạch công việc và cảm xúc sâu sắc.',
    colorFrom: 'from-amber-500',
    colorTo: 'to-orange-600',
    accentBg: 'bg-amber-500',
    lessons: [
      { id: 'l4-1', unitId: 'unit-4', title: 'Kiên Trì & Kinh Nghiệm', subtitle: '经验 · 坚持 · 鼓励 · 安排', level: 4, emoji: '🔥', wordIds: ['h4-01', 'h4-02', 'h4-03', 'h4-04', 'h4-05', 'h4-06', 'h4-10'], kind: 'vocab' },
      { id: 'l4-2', unitId: 'unit-4', title: 'Áp Lực & Thích Nghi', subtitle: '压力 · 责任 · 适应 · 性格', level: 4, emoji: '🧭', wordIds: ['h4-07', 'h4-08', 'h4-09', 'h4-11', 'h4-12', 'h4-13'], kind: 'vocab' },
      { id: 'l4-3', unitId: 'unit-4', title: 'Tổng Ôn HSK 4', subtitle: 'Tôn trọng, ấn tượng & thành công', level: 4, emoji: '🌟', wordIds: ['h4-14', 'h4-15', 'h4-16', 'h4-17', 'h4-18', 'h4-19', 'h4-20'], kind: 'boss' }
    ]
  },
  {
    id: 'unit-5',
    level: 5,
    badge: 'CHẶNG 5 · HSK 5',
    title: 'Tư Duy, Công Nghệ & Xã Hội',
    description: 'Đọc báo, xem phim không phụ đề và tranh luận về công nghệ, hiệu suất, tâm lý.',
    colorFrom: 'from-cyan-500',
    colorTo: 'to-teal-600',
    accentBg: 'bg-cyan-500',
    lessons: [
      { id: 'l5-1', unitId: 'unit-5', title: 'Hiệu Suất & Xu Hướng', subtitle: '效率 · 趋势 · 独立 · 表达', level: 5, emoji: '⚡', wordIds: ['h5-01', 'h5-02', 'h5-03', 'h5-04', 'h5-05', 'h5-06'], kind: 'vocab' },
      { id: 'l5-2', unitId: 'unit-5', title: 'Cân Bằng & Giao Tiếp Sâu', subtitle: '平衡 · 细节 · 沟通 · 现象', level: 5, emoji: '⚖️', wordIds: ['h5-07', 'h5-08', 'h5-09', 'h5-10', 'h5-11', 'h5-12'], kind: 'vocab' },
      { id: 'l5-3', unitId: 'unit-5', title: 'Tổng Ôn HSK 5', subtitle: 'Logic, trải nghiệm & sáng tạo', level: 5, emoji: '💎', wordIds: ['h5-13', 'h5-14', 'h5-15', 'h5-16', 'h5-17', 'h5-18'], kind: 'boss' }
    ]
  },
  {
    id: 'unit-6',
    level: 6,
    badge: 'CHẶNG 6 · HSK 6 ĐỈNH CAO',
    title: 'Thành Ngữ (成语) & Bậc Thầy Hán Ngữ',
    description: 'Chinh phục thành ngữ 4 chữ tinh hoa và từ vựng cao cấp như người bản xứ.',
    colorFrom: 'from-fuchsia-600',
    colorTo: 'to-rose-600',
    accentBg: 'bg-fuchsia-600',
    lessons: [
      { id: 'l6-1', unitId: 'unit-6', title: 'Thành Ngữ Học & Sống', subtitle: '一举两得 · 半途而废 · 入乡随俗', level: 6, emoji: '📜', wordIds: ['h6-01', 'h6-02', 'h6-03', 'h6-04', 'h6-05'], kind: 'vocab' },
      { id: 'l6-2', unitId: 'unit-6', title: 'Thành Ngữ Trí Tuệ', subtitle: '画蛇添足 · 雪中送炭 · 胸有成竹', level: 6, emoji: '🐉', wordIds: ['h6-06', 'h6-07', 'h6-08', 'h6-09', 'h6-10'], kind: 'vocab' },
      { id: 'l6-3', unitId: 'unit-6', title: 'Đỉnh Cao HSK 6', subtitle: '洞察 · 卓越 · 突破 · 蕴含', level: 6, emoji: '🏅', wordIds: ['h6-11', 'h6-12', 'h6-13', 'h6-14', 'h6-15', 'h6-16', 'h6-17', 'h6-18'], kind: 'boss' }
    ]
  }
];

export const ALL_LESSONS = CURRICULUM_UNITS.flatMap((u) => u.lessons);
