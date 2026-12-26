export interface PinyinSymbol {
  symbol: string;
  sampleHanzi: string;
  samplePinyin: string;
  viTip: string;
  group: string;
}

export interface ToneInfo {
  tone: 1 | 2 | 3 | 4 | 5;
  name: string;
  mark: string;
  contour: string;
  colorClass: string;
  hex: string;
  viDesc: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleVi: string;
  svgPath: string;
}

export interface ToneDrillGroup {
  base: string;
  items: { hanzi: string; pinyin: string; tone: 1 | 2 | 3 | 4; vi: string }[];
}

export const TONE_INFOS: ToneInfo[] = [
  {
    tone: 1,
    name: 'Thanh 1 (Âm bình)',
    mark: 'ā',
    contour: '55 · Ngang cao',
    colorClass: 'tone-1',
    hex: '#ef4444',
    viDesc: 'Đọc cao, đều và kéo dài, cao hơn thanh ngang tiếng Việt một chút.',
    exampleHanzi: '妈',
    examplePinyin: 'mā',
    exampleVi: 'mẹ',
    svgPath: 'M 10 18 L 90 18'
  },
  {
    tone: 2,
    name: 'Thanh 2 (Dương bình)',
    mark: 'á',
    contour: '35 · Đi lên',
    colorClass: 'tone-2',
    hex: '#10b981',
    viDesc: 'Đọc vút lên nhanh từ giữa lên cao, gần giống dấu sắc tiếng Việt khi hỏi "hả?".',
    exampleHanzi: '麻',
    examplePinyin: 'má',
    exampleVi: 'tê / cây gai',
    svgPath: 'M 10 56 Q 48 40 90 16'
  },
  {
    tone: 3,
    name: 'Thanh 3 (Thượng thanh)',
    mark: 'ǎ',
    contour: '214 · Xuống rồi lên',
    colorClass: 'tone-3',
    hex: '#3b82f6',
    viDesc: 'Hạ giọng trầm xuống đáy rồi mới uốn nhẹ lên (khi nói nhanh thường chỉ giữ phần trầm).',
    exampleHanzi: '马',
    examplePinyin: 'mǎ',
    exampleVi: 'con ngựa',
    svgPath: 'M 10 46 Q 45 78 90 34'
  },
  {
    tone: 4,
    name: 'Thanh 4 (Khứ thanh)',
    mark: 'à',
    contour: '51 · Rơi dứt khoát',
    colorClass: 'tone-4',
    hex: '#a855f7',
    viDesc: 'Đọc mạnh, gắt và rơi thẳng từ cao xuống thấp dứt khoát (như khi quát "không!").',
    exampleHanzi: '骂',
    examplePinyin: 'mà',
    exampleVi: 'mắng',
    svgPath: 'M 10 16 L 90 70'
  },
  {
    tone: 5,
    name: 'Thanh nhẹ (Khinh thanh)',
    mark: 'a',
    contour: 'Ngắn · Nhẹ',
    colorClass: 'tone-5',
    hex: '#64748b',
    viDesc: 'Không có dấu, đọc ngắn, nhẹ và lướt nhanh sau âm tiết đứng trước.',
    exampleHanzi: '吗',
    examplePinyin: 'ma',
    exampleVi: 'không? (trợ từ hỏi)',
    svgPath: 'M 42 46 A 6 6 0 1 0 54 46 A 6 6 0 1 0 42 46'
  }
];

export const PINYIN_INITIALS: PinyinSymbol[] = [
  { symbol: 'b', sampleHanzi: '爸', samplePinyin: 'bà', viTip: 'Đọc như "p" nhẹ, KHÔNG bật hơi', group: 'Âm môi' },
  { symbol: 'p', sampleHanzi: '怕', samplePinyin: 'pà', viTip: 'Đọc như "p" BẬT HƠI mạnh', group: 'Âm môi' },
  { symbol: 'm', sampleHanzi: '妈', samplePinyin: 'mā', viTip: 'Giống "m" tiếng Việt', group: 'Âm môi' },
  { symbol: 'f', sampleHanzi: '发', samplePinyin: 'fā', viTip: 'Giống "ph" tiếng Việt', group: 'Âm môi' },
  { symbol: 'd', sampleHanzi: '大', samplePinyin: 'dà', viTip: 'Đọc như "t" tiếng Việt, KHÔNG bật hơi', group: 'Đầu lưỡi' },
  { symbol: 't', sampleHanzi: '他', samplePinyin: 'tā', viTip: 'Đọc như "th" tiếng Việt, bật hơi mạnh', group: 'Đầu lưỡi' },
  { symbol: 'n', sampleHanzi: '你', samplePinyin: 'nǐ', viTip: 'Giống "n" tiếng Việt', group: 'Đầu lưỡi' },
  { symbol: 'l', sampleHanzi: '来', samplePinyin: 'lái', viTip: 'Giống "l" tiếng Việt', group: 'Đầu lưỡi' },
  { symbol: 'g', sampleHanzi: '哥', samplePinyin: 'gē', viTip: 'Đọc như "c/k" tiếng Việt, không bật hơi', group: 'Cuống lưỡi' },
  { symbol: 'k', sampleHanzi: '看', samplePinyin: 'kàn', viTip: 'Đọc như "kh" bật hơi mạnh từ cuống họng', group: 'Cuống lưỡi' },
  { symbol: 'h', sampleHanzi: '好', samplePinyin: 'hǎo', viTip: 'Giữa "h" và "kh" nhẹ', group: 'Cuống lưỡi' },
  { symbol: 'j', sampleHanzi: '家', samplePinyin: 'jiā', viTip: 'Đọc giống "ch" ép mặt lưỡi, kéo khóe miệng', group: 'Mặt lưỡi' },
  { symbol: 'q', sampleHanzi: '去', samplePinyin: 'qù', viTip: 'Như "ch" bật hơi mạnh, kéo khóe miệng', group: 'Mặt lưỡi' },
  { symbol: 'x', sampleHanzi: '谢', samplePinyin: 'xiè', viTip: 'Đọc như "x" nhẹ, đầu lưỡi chạm răng dưới', group: 'Mặt lưỡi' },
  { symbol: 'zh', sampleHanzi: '中', samplePinyin: 'zhōng', viTip: 'Cong lưỡi đọc "tr" không bật hơi', group: 'Cong lưỡi' },
  { symbol: 'ch', sampleHanzi: '吃', samplePinyin: 'chī', viTip: 'Cong lưỡi đọc "tr" BẬT HƠI mạnh', group: 'Cong lưỡi' },
  { symbol: 'sh', sampleHanzi: '是', samplePinyin: 'shì', viTip: 'Cong lưỡi đọc "s" nặng tiếng Việt', group: 'Cong lưỡi' },
  { symbol: 'r', sampleHanzi: '人', samplePinyin: 'rén', viTip: 'Cong lưỡi đọc gần giống "d/r" không rung', group: 'Cong lưỡi' },
  { symbol: 'z', sampleHanzi: '在', samplePinyin: 'zài', viTip: 'Đầu lưỡi thẳng, đọc "ch/tr" nhẹ không bật hơi', group: 'Âm răng' },
  { symbol: 'c', sampleHanzi: '菜', samplePinyin: 'cài', viTip: 'Đầu lưỡi thẳng, đọc "ts" bật hơi mạnh', group: 'Âm răng' },
  { symbol: 's', sampleHanzi: '三', samplePinyin: 'sān', viTip: 'Giống "x" tiếng Việt, xì hơi qua kẽ răng', group: 'Âm răng' }
];

export const PINYIN_FINALS: PinyinSymbol[] = [
  { symbol: 'a', sampleHanzi: '啊', samplePinyin: 'ā', viTip: 'Giống "a" mở rộng miệng', group: 'Đơn' },
  { symbol: 'o', sampleHanzi: '哦', samplePinyin: 'ō', viTip: 'Giống "ua/ô" tròn môi', group: 'Đơn' },
  { symbol: 'e', sampleHanzi: '饿', samplePinyin: 'è', viTip: 'Đọc gần như "ưa" hoặc "ơ"', group: 'Đơn' },
  { symbol: 'i', sampleHanzi: '一', samplePinyin: 'yī', viTip: 'Giống "i" (sau z/c/s/zh/ch/sh/r đọc thành "ư")', group: 'Đơn' },
  { symbol: 'u', sampleHanzi: '五', samplePinyin: 'wǔ', viTip: 'Giống "u" tròn môi', group: 'Đơn' },
  { symbol: 'ü', sampleHanzi: '女', samplePinyin: 'nǚ', viTip: 'Tròn môi như chữ "u" nhưng phát âm "i"', group: 'Đơn' },
  { symbol: 'ai', sampleHanzi: '爱', samplePinyin: 'ài', viTip: 'Giống "ai" tiếng Việt', group: 'Kép' },
  { symbol: 'ei', sampleHanzi: '杯', samplePinyin: 'bēi', viTip: 'Giống "ây" tiếng Việt', group: 'Kép' },
  { symbol: 'ao', sampleHanzi: '好', samplePinyin: 'hǎo', viTip: 'Giống "ao" tiếng Việt', group: 'Kép' },
  { symbol: 'ou', sampleHanzi: '口', samplePinyin: 'kǒu', viTip: 'Giống "âu" tiếng Việt', group: 'Kép' },
  { symbol: 'an', sampleHanzi: '安', samplePinyin: 'ān', viTip: 'Giống "an" tiếng Việt', group: 'Âm mũi' },
  { symbol: 'en', sampleHanzi: '门', samplePinyin: 'mén', viTip: 'Giống "ân" tiếng Việt', group: 'Âm mũi' },
  { symbol: 'ang', sampleHanzi: '忙', samplePinyin: 'máng', viTip: 'Giống "ang" vang mũi', group: 'Âm mũi' },
  { symbol: 'eng', sampleHanzi: '冷', samplePinyin: 'lěng', viTip: 'Giống "âng" vang mũi', group: 'Âm mũi' },
  { symbol: 'ong', sampleHanzi: '东', samplePinyin: 'dōng', viTip: 'Giống "ung" tròn môi', group: 'Âm mũi' },
  { symbol: 'er', sampleHanzi: '二', samplePinyin: 'èr', viTip: 'Đọc "ơ" rồi uốn cong đầu lưỡi lên', group: 'Đặc biệt' }
];

export const TONE_DRILL_GROUPS: ToneDrillGroup[] = [
  {
    base: 'ma',
    items: [
      { hanzi: '妈', pinyin: 'mā', tone: 1, vi: 'Mẹ' },
      { hanzi: '麻', pinyin: 'má', tone: 2, vi: 'Tê / gai' },
      { hanzi: '马', pinyin: 'mǎ', tone: 3, vi: 'Con ngựa' },
      { hanzi: '骂', pinyin: 'mà', tone: 4, vi: 'Mắng' }
    ]
  },
  {
    base: 'ba',
    items: [
      { hanzi: '八', pinyin: 'bā', tone: 1, vi: 'Số 8' },
      { hanzi: '拔', pinyin: 'bá', tone: 2, vi: 'Nhổ lên' },
      { hanzi: '把', pinyin: 'bǎ', tone: 3, vi: 'Cầm / chiếc' },
      { hanzi: '爸', pinyin: 'bà', tone: 4, vi: 'Bố' }
    ]
  },
  {
    base: 'shu',
    items: [
      { hanzi: '书', pinyin: 'shū', tone: 1, vi: 'Sách' },
      { hanzi: '熟', pinyin: 'shú', tone: 2, vi: 'Quen / chín' },
      { hanzi: '数', pinyin: 'shǔ', tone: 3, vi: 'Đếm' },
      { hanzi: '树', pinyin: 'shù', tone: 4, vi: 'Cái cây' }
    ]
  },
  {
    base: 'tang',
    items: [
      { hanzi: '汤', pinyin: 'tāng', tone: 1, vi: 'Canh / súp' },
      { hanzi: '糖', pinyin: 'táng', tone: 2, vi: 'Đường / kẹo' },
      { hanzi: '躺', pinyin: 'tǎng', tone: 3, vi: 'Nằm xuống' },
      { hanzi: '烫', pinyin: 'tàng', tone: 4, vi: 'Nóng bỏng' }
    ]
  },
  {
    base: 'shi',
    items: [
      { hanzi: '师', pinyin: 'shī', tone: 1, vi: 'Thầy / sư' },
      { hanzi: '十', pinyin: 'shí', tone: 2, vi: 'Số 10' },
      { hanzi: '使', pinyin: 'shǐ', tone: 3, vi: 'Khiến / dùng' },
      { hanzi: '是', pinyin: 'shì', tone: 4, vi: 'Là / đúng' }
    ]
  },
  {
    base: 'mai / wen / shui',
    items: [
      { hanzi: '买', pinyin: 'mǎi', tone: 3, vi: 'Mua' },
      { hanzi: '卖', pinyin: 'mài', tone: 4, vi: 'Bán' },
      { hanzi: '吻', pinyin: 'wěn', tone: 3, vi: 'Hôn' },
      { hanzi: '问', pinyin: 'wèn', tone: 4, vi: 'Hỏi' }
    ]
  },
  {
    base: 'yi',
    items: [
      { hanzi: '一', pinyin: 'yī', tone: 1, vi: 'Số 1' },
      { hanzi: '姨', pinyin: 'yí', tone: 2, vi: 'Dì' },
      { hanzi: '椅', pinyin: 'yǐ', tone: 3, vi: 'Cái ghế' },
      { hanzi: '亿', pinyin: 'yì', tone: 4, vi: 'Một trăm triệu' }
    ]
  },
  {
    base: 'hua',
    items: [
      { hanzi: '花', pinyin: 'huā', tone: 1, vi: 'Bông hoa' },
      { hanzi: '滑', pinyin: 'huá', tone: 2, vi: 'Trơn trượt' },
      { hanzi: '华', pinyin: 'huá', tone: 2, vi: 'Trung Hoa' },
      { hanzi: '画', pinyin: 'huà', tone: 4, vi: 'Vẽ / bức tranh' }
    ]
  }
];
