import { CurriculumUnit, VocabWord } from '../types';
import { VOCAB_HSK_1_TO_3 } from './vocabHSK1to3';
import { VOCAB_HSK_4_TO_6 } from './vocabHSK4to6';
import { VOCAB_HSK30_EXTRA } from './vocabHSK30Extra';

export const ALL_VOCAB: VocabWord[] = [...VOCAB_HSK_1_TO_3, ...VOCAB_HSK_4_TO_6, ...VOCAB_HSK30_EXTRA];

export const VOCAB_BY_ID: Record<string, VocabWord> = Object.fromEntries(
  ALL_VOCAB.map((w) => [w.id, w])
);

export function getVocabByLevel(level: number, customWords: VocabWord[] = []): VocabWord[] {
  const combined = [...ALL_VOCAB, ...customWords];
  if (level === 0) return combined;
  return combined.filter((w) => w.level === level);
}

// Structured HSK 3.0 Roadmap: Band 1 (Elementary) -> Band 7–9 (Advanced)
export const CURRICULUM_UNITS: CurriculumUnit[] = [
  // ================= HSK 3.0 · CẤP 1 =================
  {
    id: 'unit-0',
    level: 1,
    badge: 'Mở màn · Giao tiếp cốt lõi',
    title: 'Phát âm chuẩn & Những câu nói đầu tiên',
    description: 'Khởi động từ con số 0: tự tin chào hỏi bạn mới, cảm ơn, xin lỗi và bắt chuyện tự nhiên.',
    colorFrom: 'from-teal-600',
    colorTo: 'to-emerald-600',
    accentBg: 'bg-teal-600',
    lessons: [
      {
        id: 'l0-1',
        unitId: 'unit-0',
        title: 'Chào hỏi lịch sự & Đáp lời tự nhiên',
        subtitle: '你好 · 您好 · 谢谢 · 对不起 · 没关系',
        level: 1,
        emoji: '👋',
        wordIds: ['h1-01', 'h30-101', 'h1-02', 'h30-103', 'h1-03', 'h1-04', 'h1-05'],
        kind: 'pinyin',
        sampleCn: '你好，很高兴认识你！',
        samplePinyin: 'Nǐ hǎo, hěn gāoxìng rènshi nǐ!',
        context: 'Gặp gỡ bạn học mới tại quán cà phê: bắt chuyện, cảm ơn khi được giúp đỡ và chào hẹn gặp lại.',
        outcomes: [
          'Phân biệt cách chào thân mật (你好) và chào kính trọng (您好).',
          'Nói lời cảm ơn, xin lỗi và phản hồi tự nhiên (不客气 / 没关系).'
        ],
        cultureTip: 'Khi cảm ơn người thân hoặc bạn bè thân thiết, người Trung ít nói 谢谢 quá trang trọng mà hay nói 谢啦 (xiè la) cho gần gũi.',
        grammarIds: ['g1-shi', 'g1-ma'],
        estimatedMins: 10
      },
      {
        id: 'l0-2',
        unitId: 'unit-0',
        title: 'Bạn tên là gì? Làm quen bạn mới',
        subtitle: '名字 · 朋友 · 高兴 · 老师 · 学生',
        level: 1,
        emoji: '🤝',
        wordIds: ['h1-06', 'h1-07', 'h1-08', 'h1-09', 'h1-10', 'h30-104'],
        kind: 'vocab',
        sampleCn: '你好，你叫什么名字？',
        samplePinyin: 'Nǐ hǎo, nǐ jiào shénme míngzi?',
        context: 'Gặp bạn học mới trong lớp tiếng Trung và giới thiệu tên, nghề nghiệp của mình.',
        outcomes: [
          'Hỏi tên và giới thiệu bản thân bằng câu chữ 是.',
          'Nói lời vui mừng khi mới làm quen (很高兴认识你).'
        ],
        cultureTip: 'Khi hỏi tên người mới quen thân mật dùng 你叫什么名字？, còn hỏi lịch sự với người lớn dùng 您贵姓？',
        grammarIds: ['g1-shi', 'g1-de'],
        estimatedMins: 10
      },
      {
        id: 'l0-3',
        unitId: 'unit-0',
        title: 'Hội thoại mở đầu · Bữa tiệc làm quen',
        subtitle: 'Thực hành phản xạ chào hỏi và kết bạn WeChat',
        level: 1,
        emoji: '💬',
        wordIds: ['h1-01', 'h1-06', 'h1-08', 'h1-15', 'h1-16', 'h30-106'],
        kind: 'dialogue',
        dialogueId: 'dlg-greet',
        sampleCn: '可以加你的微信吗？',
        samplePinyin: 'Kěyǐ jiā nǐ de Wēixìn ma?',
        context: 'Bắt chuyện với bạn người Trung Quốc và xin WeChat để giữ liên lạc.',
        outcomes: [
          'Ghép câu hỏi Có/Không với trợ từ 吗.',
          'Kết bạn WeChat tự nhiên như người bản xứ.'
        ],
        cultureTip: 'Ở Trung Quốc, hỏi xin 微信 (WeChat) là cách giữ liên lạc phổ biến nhất thay cho số điện thoại.',
        grammarIds: ['g1-ma', 'g1-de'],
        estimatedMins: 8
      }
    ]
  },
  {
    id: 'unit-1',
    level: 1,
    badge: 'Chương 1 · Đời sống hằng ngày',
    title: 'Gia đình, Học tập & Ăn uống hiện đại',
    description: 'Những tình huống dùng mỗi ngày theo chuẩn HSK 3.0: gia đình, gọi trà sữa, đặt đồ ăn ship và quét mã thanh toán.',
    colorFrom: 'from-emerald-600',
    colorTo: 'to-teal-600',
    accentBg: 'bg-emerald-600',
    lessons: [
      {
        id: 'l1-1',
        unitId: 'unit-1',
        title: 'Gia đình & Lớp học tiếng Trung',
        subtitle: '爸爸 · 妈妈 · 家 · 汉语 · 学习 · 写 · 读',
        level: 1,
        emoji: '🏠',
        wordIds: ['h1-11', 'h1-12', 'h1-13', 'h1-14', 'h1-15', 'h1-16', 'h1-17', 'h1-18'],
        kind: 'vocab',
        sampleCn: '我们一起学汉语吧！',
        samplePinyin: 'Wǒmen yìqǐ xué Hànyǔ ba!',
        context: 'Kể về gia đình mình có mấy người và thói quen học nghe, nói, đọc, viết tiếng Trung.',
        outcomes: [
          'Giới thiệu thành viên trong gia đình (我家有四口人).',
          'Nói các động từ học tập cốt lõi: 听, 说, 读, 写.'
        ],
        cultureTip: 'Với người thân ruột thịt, người Trung thường lược bỏ 的: nói 我妈妈 thay vì 我的妈妈 sẽ tự nhiên hơn.',
        grammarIds: ['g1-de', 'g1-bu-mei'],
        estimatedMins: 12
      },
      {
        id: 'l1-2',
        unitId: 'unit-1',
        title: 'Gọi trà sữa, Ăn uống & Đặt đồ ship',
        subtitle: '吃 · 喝 · 奶茶 · 外卖 · 菜单 · 水果',
        level: 1,
        emoji: '🧋',
        wordIds: ['h1-21', 'h1-22', 'h1-23', 'h30-107', 'h30-108', 'h30-109', 'h1-25', 'h1-28'],
        kind: 'vocab',
        sampleCn: '我要一杯少冰半糖的奶茶。',
        samplePinyin: 'Wǒ yào yì bēi shǎo bīng bàn táng de nǎichá.',
        context: 'Bước vào quán trà sữa hoặc quán ăn ở Trung Quốc, gọi món và chọn độ đá/đường.',
        outcomes: [
          'Phân biệt 想 (muốn nhẹ) và 要 (gọi món/mua hàng).',
          'Gọi trà sữa, xem thực đơn (菜单) và đặt đồ ship (外卖).'
        ],
        cultureTip: 'Trong quán trà sữa Trung Quốc: 少冰 (ít đá), 去冰 (không đá), 半糖 (50% đường), 三分糖 (30% đường).',
        grammarIds: ['g1-xiang-yao', 'g1-bu-mei'],
        estimatedMins: 12
      },
      {
        id: 'l1-3',
        unitId: 'unit-1',
        title: 'Thời gian, Thời tiết & Đi làm',
        subtitle: '今天 · 明天 · 现在 · 下雨 · 上班 · 下班',
        level: 1,
        emoji: '☀️',
        wordIds: ['h1-29', 'h1-30', 'h1-31', 'h1-32', 'h1-34', 'h30-115', 'h30-116'],
        kind: 'vocab',
        sampleCn: '下班以后我们一起去吃饭吧！',
        samplePinyin: 'Xiàbān yǐhòu wǒmen yìqǐ qù chīfàn ba!',
        context: 'Hẹn bạn đi ăn sau giờ tan làm và hỏi xem hôm nay trời có mưa không.',
        outcomes: [
          'Nói giờ giấc, hôm nay/ngày mai và lịch trình đi làm – tan làm.',
          'Đặt từ chỉ thời gian đúng vị trí trong câu tiếng Trung (trước động từ).'
        ],
        cultureTip: 'Tiếng Trung luôn đặt thời gian trước động từ: 我明天去 (Tôi ngày mai đi), không đặt 明天 ở cuối câu.',
        grammarIds: ['g1-zai', 'g1-ma'],
        estimatedMins: 10
      },
      {
        id: 'l1-4',
        unitId: 'unit-1',
        title: 'Mua sắm, Quét mã QR & Sống sót ngày đầu',
        subtitle: '扫码 · 手机 · 超市 · 多少 · 便宜 · 地图 · 密码',
        level: 1,
        emoji: '📱',
        wordIds: ['h30-105', 'h30-110', 'h30-111', 'h30-112', 'h30-113', 'h30-114', 'h30-117', 'h30-118'],
        kind: 'boss',
        sampleCn: '请问这里可以扫码付款吗？',
        samplePinyin: 'Qǐngwèn zhèlǐ kěyǐ sǎomǎ fùkuǎn ma?',
        context: 'Chặng tổng hợp Cấp 1 (HSK 3.0): đi siêu thị, hỏi giá, hỏi mật khẩu Wi-Fi và quét mã thanh toán.',
        outcomes: [
          'Hỏi giá tiền (多少钱), mặc cả nhẹ (便宜一点儿) và quét mã (扫码).',
          'Hỏi đường, hỏi mật khẩu Wi-Fi và dùng điện thoại bản đồ.'
        ],
        cultureTip: 'HSK 3.0 bổ sung rất nhiều từ đời sống số như 手机, 微信, 外卖, 扫码 vì ở Trung Quốc thanh toán QR gần như 100%.',
        grammarIds: ['g1-zai', 'g1-xiang-yao'],
        estimatedMins: 12
      }
    ]
  },

  // ================= HSK 3.0 · CẤP 2 =================
  {
    id: 'unit-2',
    level: 2,
    badge: 'Chương 1 · Du lịch & Giao tiếp thực tế',
    title: 'Tàu cao tốc, Mua sắm & Sức khỏe',
    description: 'Bắt đầu làm quen 100 chữ viết cốt lõi theo chuẩn HSK 3.0 Cấp 2 — tự tin du lịch, mặc cả và trò chuyện tự nhiên.',
    colorFrom: 'from-sky-600',
    colorTo: 'to-blue-600',
    accentBg: 'bg-sky-600',
    lessons: [
      {
        id: 'l2-1',
        unitId: 'unit-2',
        title: 'Du lịch, Tàu cao tốc & Hộ chiếu',
        subtitle: '旅游 · 高铁 · 护照 · 机场 · 火车站 · 宾馆',
        level: 2,
        emoji: '🚄',
        wordIds: ['h2-01', 'h30-201', 'h30-202', 'h2-02', 'h2-03', 'h2-04', 'h2-05'],
        kind: 'vocab',
        sampleCn: '坐高铁去上海只要两个小时。',
        samplePinyin: 'Zuò gāotiě qù Shànghǎi zhǐ yào liǎng gè xiǎoshí.',
        context: 'Đặt vé tàu cao tốc, nhận phòng khách sạn và di chuyển giữa các thành phố Trung Quốc.',
        outcomes: [
          'Dùng câu so sánh 比 để so phương tiện đi lại (高铁比汽车快得多).',
          'Nắm bộ từ sân bay, tàu cao tốc, hộ chiếu và khách sạn.'
        ],
        cultureTip: 'Tại Trung Quốc, khi nói số lượng "2 tiếng / 2 cái" dùng 两 (liǎng), không dùng 二 (èr)!',
        grammarIds: ['g2-bi', 'g2-le'],
        estimatedMins: 12
      },
      {
        id: 'l2-2',
        unitId: 'unit-2',
        title: 'Săn sale, Xếp hàng & Tính tiền quán ăn',
        subtitle: '打折 · 快递 · 打包 · 结账 · 排队 · 帮助',
        level: 2,
        emoji: '🛍️',
        wordIds: ['h30-203', 'h30-204', 'h30-205', 'h30-206', 'h30-207', 'h2-08', 'h2-09'],
        kind: 'vocab',
        sampleCn: '这家店今天全部打八折！',
        samplePinyin: 'Zhè jiā diàn jīntiān quánbù dǎ bā zhé!',
        context: 'Đi ăn quán hot phải xếp hàng, gói đồ thừa mang về, tính tiền và nhận đơn chuyển phát nhanh.',
        outcomes: [
          'Hiểu cách tính giảm giá kiểu Trung Quốc (打八折 = giảm 20%, trả 80%!).',
          'Nói câu nguyên nhân – kết quả với 因为……所以……'
        ],
        cultureTip: 'Cẩn thận kẻo nhầm! 打八折 (8折) là trả 80% (tức giảm 20%), còn 打两折 mới là giảm 80% nha!',
        grammarIds: ['g2-yinwei', 'g2-le'],
        estimatedMins: 12
      },
      {
        id: 'l2-3',
        unitId: 'unit-2',
        title: 'Sức khỏe, Thể thao & Quán cà phê',
        subtitle: '身体 · 感冒 · 运动 · 咖啡 · 好吃 · 舒服',
        level: 2,
        emoji: '☕',
        wordIds: ['h2-14', 'h30-208', 'h2-15', 'h2-16', 'h2-17', 'h2-18', 'h2-19'],
        kind: 'vocab',
        sampleCn: '最近变冷了，小心别感冒。',
        samplePinyin: 'Zuìjìn biàn lěng le, xiǎoxīn bié gǎnmào.',
        context: 'Hỏi thăm sức khỏe bạn bè lúc giao mùa và rủ nhau đi tập thể dục, uống cà phê.',
        outcomes: [
          'Dùng trợ từ 了 diễn tả sự thay đổi trạng thái (变冷了).',
          'Khen đồ ăn, khen bạn nói tiếng Trung giỏi với bổ ngữ 得.'
        ],
        cultureTip: 'Người Trung hay hỏi thăm nhau kiểu "多喝热水" (uống nhiều nước ấm nhé) khi nghe ai đó bị cảm hay mệt.',
        grammarIds: ['g2-de-comp', 'g2-le'],
        estimatedMins: 10
      },
      {
        id: 'l2-4',
        unitId: 'unit-2',
        title: 'Tổng ôn vượt chặng Cấp 2',
        subtitle: 'Tổng hợp từ vựng & phản xạ tình huống HSK 3.0 Cấp 2',
        level: 2,
        emoji: '🏆',
        wordIds: ['h2-21', 'h2-22', 'h2-23', 'h2-24', 'h2-25', 'h2-26', 'h2-27', 'h2-28'],
        kind: 'boss',
        sampleCn: '你写汉字写得真漂亮！',
        samplePinyin: 'Nǐ xiě Hànzì xiě de zhēn piàoliang!',
        context: 'Kiểm tra tổng hợp toàn bộ vốn từ và mẫu câu trọng tâm của HSK 3.0 Cấp 2.',
        outcomes: [
          'Phản xạ mượt các câu hỏi đáp du lịch, mua sắm và sinh hoạt.',
          'Sẵn sàng làm bài Thi thử HSK 3.0 Cấp 2.'
        ],
        grammarIds: ['g2-bi', 'g2-de-comp', 'g2-yinwei'],
        estimatedMins: 12
      }
    ]
  },

  // ================= HSK 3.0 · CẤP 3 =================
  {
    id: 'unit-3',
    level: 3,
    badge: 'Chương 1 · Tự lập, Công sở & Văn hóa',
    title: 'Đời sống đô thị, Check-in & Giao tiếp công sở',
    description: 'Hoàn thiện giai đoạn Sơ cấp HSK 3.0 (1.000 từ · 250 chữ viết) — diễn đạt ý kiến trôi chảy và bắt đầu thi nói HSKK.',
    colorFrom: 'from-violet-600',
    colorTo: 'to-purple-600',
    accentBg: 'bg-violet-600',
    lessons: [
      {
        id: 'l3-1',
        unitId: 'unit-3',
        title: 'Văn hóa, Thói quen & Check-in mỗi ngày',
        subtitle: '文化 · 环境 · 习惯 · 决定 · 打卡 · 分享',
        level: 3,
        emoji: '🏮',
        wordIds: ['h3-01', 'h3-02', 'h3-03', 'h3-04', 'h30-301', 'h30-306'],
        kind: 'vocab',
        sampleCn: '我们三个每天一起打卡学中文。',
        samplePinyin: 'Wǒmen sān gè měitiān yìqǐ dǎkǎ xué Zhōngwén.',
        context: 'Chia sẻ thói quen học nhóm mỗi ngày và tìm hiểu sự khác biệt văn hóa.',
        outcomes: [
          'Sử dụng tự nhiên cấu trúc 越来越…… (càng ngày càng...).',
          'Nói về thói quen, sở thích và cách học hiệu quả.'
        ],
        cultureTip: '打卡 (dǎkǎ) vốn là chấm công, nay cực phổ biến nghĩa là "check-in điểm danh" học tập hoặc quán đẹp!',
        grammarIds: ['g3-yue', 'g3-chuyi'],
        estimatedMins: 12
      },
      {
        id: 'l3-2',
        unitId: 'unit-3',
        title: 'Học tập hiệu quả & Công sở hiện đại',
        subtitle: '认真 · 提高 · 复习 · 同事 · 加班 · 推荐',
        level: 3,
        emoji: '💼',
        wordIds: ['h3-07', 'h3-08', 'h3-09', 'h30-304', 'h30-305', 'h30-302'],
        kind: 'vocab',
        sampleCn: '我把今天的生词都复习完了。',
        samplePinyin: 'Wǒ bǎ jīntiān de shēngcí dōu fùxí wán le.',
        context: 'Nói chuyện với đồng nghiệp về tiến độ công việc, tăng ca và gợi ý phim hay cuối tuần.',
        outcomes: [
          'Thành thạo câu chữ 把 (chủ chốt ở HSK 3!).',
          'Hỏi và gợi ý (推荐) sách, phim, quán ăn tự nhiên.'
        ],
        grammarIds: ['g3-ba', 'g3-chuyi'],
        estimatedMins: 12
      },
      {
        id: 'l3-3',
        unitId: 'unit-3',
        title: 'Tàu điện ngầm, Đặt lịch & Thành phố',
        subtitle: '方便 · 地铁 · 预约 · 信用卡 · 变化',
        level: 3,
        emoji: '🚇',
        wordIds: ['h3-12', 'h3-13', 'h30-303', 'h3-14', 'h3-15', 'h3-16'],
        kind: 'vocab',
        sampleCn: '去博物馆需要先在网上预约。',
        samplePinyin: 'Qù bówùguǎn xūyào xiān zài wǎngshàng yùyuē.',
        context: 'Tự túc di chuyển bằng tàu điện ngầm và đặt vé tham quan trực tuyến ở Bắc Kinh/Thượng Hải.',
        outcomes: [
          'Hỏi đường tàu điện và quy trình đặt lịch trước (预约).',
          'Miêu tả sự thay đổi và tiện ích trong thành phố.'
        ],
        grammarIds: ['g3-ba', 'g3-yue'],
        estimatedMins: 12
      },
      {
        id: 'l3-4',
        unitId: 'unit-3',
        title: 'Tổng ôn hoàn thành Sơ cấp (Cấp 3)',
        subtitle: 'Tính cách, mối quan hệ & phản xạ câu ghép',
        level: 3,
        emoji: '👑',
        wordIds: ['h3-18', 'h3-19', 'h3-20', 'h3-21', 'h3-22', 'h3-23', 'h3-24'],
        kind: 'boss',
        sampleCn: '除了学单词以外，我每天还练口语。',
        samplePinyin: 'Chúle xué dāncí yǐwài, wǒ měitiān hái liàn kǒuyǔ.',
        context: 'Tổng kiểm tra toàn bộ chặng Sơ cấp 1–3 trước khi bước lên Trung cấp HSK 3.0.',
        outcomes: [
          'Kết hợp mượt câu chữ 把, 越来越 và 除了……以外.',
          'Đủ nền tảng giao tiếp tự tin trong đời sống hằng ngày.'
        ],
        grammarIds: ['g3-ba', 'g3-yue', 'g3-chuyi'],
        estimatedMins: 14
      }
    ]
  },

  // ================= HSK 3.0 · CẤP 4 =================
  {
    id: 'unit-4',
    level: 4,
    badge: 'Trung cấp · HSK 3.0 Cấp 4',
    title: 'Kinh nghiệm, Kế hoạch & Cảm xúc sâu sắc',
    description: 'Bước vào giai đoạn Trung cấp HSK 3.0 (2.000 từ) — trình bày quan điểm mạch lạc và bàn kế hoạch công việc.',
    colorFrom: 'from-amber-500',
    colorTo: 'to-orange-600',
    accentBg: 'bg-amber-600',
    lessons: [
      {
        id: 'l4-1',
        unitId: 'unit-4',
        title: 'Kiên trì, Kinh nghiệm & Kế hoạch',
        subtitle: '经验 · 坚持 · 鼓励 · 安排 · 交流 · 计划 · 机会',
        level: 4,
        emoji: '🔥',
        wordIds: ['h4-01', 'h4-02', 'h4-03', 'h4-04', 'h4-05', 'h4-06', 'h4-10'],
        kind: 'vocab',
        sampleCn: '只要坚持下去，一定能成功。',
        samplePinyin: 'Zhǐyào jiānchí xiàqù, yídìng néng chénggōng.',
        context: 'Trao đổi mục tiêu nghề nghiệp, kinh nghiệm thực tế và động viên nhau học tập.',
        outcomes: [
          'Dùng cấu trúc điều kiện 只要……就…… tự nhiên.',
          'Nói về kế hoạch, cơ hội và giao lưu chuyên sâu.'
        ],
        grammarIds: ['g4-zhiyao'],
        estimatedMins: 14
      },
      {
        id: 'l4-2',
        unitId: 'unit-4',
        title: 'Áp lực, Trách nhiệm & Tính cách',
        subtitle: '压力 · 责任 · 适应 · 感觉 · 性格 · 丰富',
        level: 4,
        emoji: '🧭',
        wordIds: ['h4-07', 'h4-08', 'h4-09', 'h4-11', 'h4-12', 'h4-13'],
        kind: 'vocab',
        sampleCn: '她的性格既开朗又幽默。',
        samplePinyin: 'Tā de xìnggé jì kāilǎng yòu yōumò.',
        context: 'Tâm sự về áp lực cuộc sống, cách thích nghi môi trường mới và miêu tả tính cách.',
        outcomes: [
          'Vận dụng cấu trúc song song 既……又…….',
          'Diễn đạt cảm xúc, ấn tượng tinh tế bằng tiếng Trung.'
        ],
        grammarIds: ['g4-ji-you'],
        estimatedMins: 14
      },
      {
        id: 'l4-3',
        unitId: 'unit-4',
        title: 'Tổng ôn Cấp 4 · Ấn tượng & Thành công',
        subtitle: '尊重 · 印象 · 成功 · 浪漫 · 仔细 · 热闹',
        level: 4,
        emoji: '🌟',
        wordIds: ['h4-14', 'h4-15', 'h4-16', 'h4-17', 'h4-18', 'h4-19', 'h4-20'],
        kind: 'boss',
        sampleCn: '上海给我留下了深刻的印象。',
        samplePinyin: 'Shànghǎi gěi wǒ liúxià le shēnkè de yìnxiàng.',
        context: 'Tổng hợp từ vựng và cấu trúc trọng tâm HSK 3.0 Cấp 4.',
        outcomes: [
          'Thảo luận tự tin về trải nghiệm du lịch, con người và mục tiêu cá nhân.'
        ],
        grammarIds: ['g4-zhiyao', 'g4-ji-you'],
        estimatedMins: 15
      }
    ]
  },

  // ================= HSK 3.0 · CẤP 5 =================
  {
    id: 'unit-5',
    level: 5,
    badge: 'Trung cấp nâng cao · HSK 3.0 Cấp 5',
    title: 'Tư duy, Hiệu suất & Hiện tượng xã hội',
    description: 'Đọc báo, xem phim không phụ đề và tranh luận về công nghệ, hiệu suất, cân bằng cuộc sống.',
    colorFrom: 'from-cyan-600',
    colorTo: 'to-teal-600',
    accentBg: 'bg-cyan-600',
    lessons: [
      {
        id: 'l5-1',
        unitId: 'unit-5',
        title: 'Hiệu suất, Xu hướng & Độc lập',
        subtitle: '效率 · 趋势 · 独立 · 表达 · 态度 · 启发',
        level: 5,
        emoji: '⚡',
        wordIds: ['h5-01', 'h5-02', 'h5-03', 'h5-04', 'h5-05', 'h5-06'],
        kind: 'vocab',
        sampleCn: '与其死记硬背，不如多开口对话。',
        samplePinyin: 'Yǔqí sǐjì yìngbèi, bùrú duō kāikǒu duìhuà.',
        context: 'Thảo luận về phương pháp học tập, hiệu suất công việc và xu hướng mới.',
        outcomes: [
          'Dùng cấu trúc so sánh lựa chọn 与其……不如…….',
          'Trình bày quan điểm sắc nét bằng từ vựng bậc 5.'
        ],
        grammarIds: ['g5-yuqi'],
        estimatedMins: 15
      },
      {
        id: 'l5-2',
        unitId: 'unit-5',
        title: 'Cân bằng, Chi tiết & Giao tiếp sâu',
        subtitle: '平衡 · 细节 · 沟通 · 现象 · 心理 · 价值',
        level: 5,
        emoji: '⚖️',
        wordIds: ['h5-07', 'h5-08', 'h5-09', 'h5-10', 'h5-11', 'h5-12'],
        kind: 'vocab',
        sampleCn: '尽管工作压力很大，他还是每天抽出时间学习。',
        samplePinyin: 'Jǐnguǎn gōngzuò yālì hěn dà, tā háishi měitiān chōuchū shíjiān xuéxí.',
        context: 'Phân tích tâm lý, kỹ năng giao tiếp và cân bằng công việc – đời sống.',
        outcomes: [
          'Thành thạo cấu trúc nhượng bộ 尽管……还是…….'
        ],
        grammarIds: ['g5-suiran'],
        estimatedMins: 15
      },
      {
        id: 'l5-3',
        unitId: 'unit-5',
        title: 'Tổng ôn Cấp 5 · Logic & Sáng tạo',
        subtitle: 'Tổng hợp vốn từ học thuật & đời sống Cấp 5',
        level: 5,
        emoji: '💎',
        wordIds: ['h5-13', 'h5-14', 'h5-15', 'h5-16', 'h5-17', 'h5-18'],
        kind: 'boss',
        sampleCn: '细节往往决定成败。',
        samplePinyin: 'Xìjié wǎngwǎng juédìng chéngbài.',
        context: 'Hoàn thiện đọc hiểu và diễn đạt trình độ HSK 3.0 Cấp 5.',
        outcomes: [
          'Đọc hiểu bài báo ngắn và trình bày lập luận rõ ràng.'
        ],
        grammarIds: ['g5-suiran', 'g5-yuqi'],
        estimatedMins: 15
      }
    ]
  },

  // ================= HSK 3.0 · CẤP 6 =================
  {
    id: 'unit-6',
    level: 6,
    badge: 'Hoàn thành Trung cấp · HSK 3.0 Cấp 6',
    title: 'Thành ngữ (成语) & Diễn đạt bản xứ',
    description: 'Chinh phục 5.400 từ chuẩn HSK 3.0 Cấp 6 với các thành ngữ 4 chữ tinh tế và cách nói tự nhiên như người bản xứ.',
    colorFrom: 'from-fuchsia-600',
    colorTo: 'to-rose-600',
    accentBg: 'bg-fuchsia-600',
    lessons: [
      {
        id: 'l6-1',
        unitId: 'unit-6',
        title: 'Thành ngữ Học tập & Cuộc sống',
        subtitle: '一举两得 · 半途而废 · 入乡随俗',
        level: 6,
        emoji: '📜',
        wordIds: ['h6-01', 'h6-02', 'h6-03', 'h6-04', 'h6-05'],
        kind: 'vocab',
        sampleCn: '学外语最怕半途而废。',
        samplePinyin: 'Xué wàiyǔ zuì pà bàntú érfèi.',
        context: 'Ứng dụng thành ngữ 4 chữ giúp câu nói súc tích và ấn tượng hơn hẳn.',
        outcomes: [
          'Dùng đúng ngữ cảnh các thành ngữ hay xuất hiện nhất trong đề HSK 6.'
        ],
        grammarIds: ['g6-naying'],
        estimatedMins: 15
      },
      {
        id: 'l6-2',
        unitId: 'unit-6',
        title: 'Thành ngữ Trí tuệ & Nghệ thuật sống',
        subtitle: '画蛇添足 · 雪中送炭 · 胸有成竹',
        level: 6,
        emoji: '🐉',
        wordIds: ['h6-06', 'h6-07', 'h6-08', 'h6-09', 'h6-10'],
        kind: 'vocab',
        sampleCn: '提前准备充分，考试时才能胸有成竹。',
        samplePinyin: 'Tíqián zhǔnbèi chōngfèn, kǎoshì shí cái néng xiōngyǒu chéngzhú.',
        context: 'Hiểu sắc thái khen/chê tinh tế của thành ngữ Trung Hoa.',
        outcomes: [
          'Phân biệt thành ngữ mang nghĩa tích cực và phê phán nhẹ nhàng.'
        ],
        grammarIds: ['g6-naying'],
        estimatedMins: 15
      },
      {
        id: 'l6-3',
        unitId: 'unit-6',
        title: 'Đỉnh cao Trung cấp HSK 3.0 Cấp 6',
        subtitle: '洞察 · 卓越 · 突破 · 蕴含',
        level: 6,
        emoji: '🏅',
        wordIds: ['h6-11', 'h6-12', 'h6-13', 'h6-14', 'h6-15', 'h6-16', 'h6-17', 'h6-18'],
        kind: 'boss',
        sampleCn: '我们应该以兴趣为出发点来学语言。',
        samplePinyin: 'Wǒmen yīnggāi yǐ xìngqù wéi chūfādiǎn lái xué yǔyán.',
        context: 'Chặng tổng hợp Cấp 6 trước khi bước lên bậc Cao cấp 7–9.',
        outcomes: [
          'Sẵn sàng cho kỳ thi HSK 6 và giao tiếp công việc chuyên nghiệp.'
        ],
        grammarIds: ['g6-naying'],
        estimatedMins: 16
      }
    ]
  },

  // ================= HSK 3.0 · CẤP 7–9 CAO CẤP =================
  {
    id: 'unit-7',
    level: 7,
    badge: 'Cao cấp · HSK 3.0 Cấp 7–9',
    title: 'Học thuật, Công nghệ & Tinh hoa thành ngữ',
    description: 'Bậc cao nhất của hệ thống HSK 3.0 (11.000 từ · 1.200 chữ viết) — dành cho chuyên gia, du học thạc sĩ và biên phiên dịch.',
    colorFrom: 'from-slate-800',
    colorTo: 'to-zinc-900',
    accentBg: 'bg-slate-800',
    lessons: [
      {
        id: 'l7-1',
        unitId: 'unit-7',
        title: 'Công nghệ, Xã hội & Phát triển bền vững',
        subtitle: '人工智能 · 可持续发展 · 与时俱进 · 精益求精',
        level: 7,
        emoji: '🤖',
        wordIds: ['h7-01', 'h7-02', 'h7-04', 'h7-09', 'h7-10', 'h7-16'],
        kind: 'vocab',
        sampleCn: '人工智能正在深刻改变语言学习方式。',
        samplePinyin: 'Réngōng zhìnéng zhèngzài shēnkè gǎibiàn yǔyán xuéxí fāngshì.',
        context: 'Thảo luận các chủ đề thời sự, AI, đổi mới sáng tạo và quản trị theo chuẩn đề thi HSK 7–9.',
        outcomes: [
          'Dùng nhuần nhuyễn cặp nghị luận 固然……然而…….',
          'Nắm các thuật ngữ cốt lõi trong bài đọc và bài dịch bậc 7–9.'
        ],
        cultureTip: 'HSK 3.0 Cấp 7–9 gộp thành 1 kỳ thi chung duy nhất — tùy tổng điểm Nghe, Đọc, Viết, Dịch và Nói mà cấp bằng bậc 7, 8 hoặc 9.',
        grammarIds: ['g7-wulun'],
        estimatedMins: 16
      },
      {
        id: 'l7-2',
        unitId: 'unit-7',
        title: 'Tư duy học thuật & Thành ngữ Cao cấp',
        subtitle: '循序渐进 · 潜移默化 · 迎刃而解 · 相辅相成 · 融会贯通',
        level: 7,
        emoji: '🏛️',
        wordIds: ['h7-03', 'h7-05', 'h7-06', 'h7-07', 'h7-08', 'h7-11', 'h7-12', 'h7-13', 'h7-14', 'h7-15'],
        kind: 'boss',
        sampleCn: '输入与输出相辅相成，唯有勤加练习方能融会贯通。',
        samplePinyin: 'Shūrù yǔ shūchū xiāngfǔ xiāngchéng, wéiyǒu qínjiā liànxí fāngnéng rónghuì guàntōng.',
        context: 'Chinh phục nhóm thành ngữ văn viết đỉnh cao dùng trong thuyết trình và tiểu luận.',
        outcomes: [
          'Vận dụng 10 thành ngữ học thuật chuẩn xác vào văn nói và văn viết.',
          'Hoàn thiện đỉnh cao hệ thống HSK 3.0.'
        ],
        grammarIds: ['g7-wulun', 'g7-yu-qi'],
        estimatedMins: 18
      }
    ]
  }
];

export const ALL_LESSONS = CURRICULUM_UNITS.flatMap((u) => u.lessons);
