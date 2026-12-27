import { HSKLevel } from '../types';

export interface HSK30LevelSpec {
  level: HSKLevel;
  shortLabel: string;
  stageBadge: string;
  title: string;
  subtitle: string;
  wordsTotal: string;
  readChars: string;
  writeChars: string;
  grammarTotal: string;
  examNote: string;
}

// Official CLEC HSK 3.0 Syllabus (3 Stages, 9 Levels: Bands 1–3 Elementary, 4–6 Intermediate, 7–9 Advanced)
export const HSK30_LEVEL_SPECS: HSK30LevelSpec[] = [
  {
    level: 1,
    shortLabel: 'Cấp 1',
    stageBadge: 'Sơ cấp',
    title: 'HSK 3.0 · Cấp 1',
    subtitle: 'Phát âm chuẩn, chào hỏi, mua sắm & giao tiếp sinh hoạt hằng ngày',
    wordsTotal: '300 từ',
    readChars: '246 chữ đọc',
    writeChars: 'Chưa bắt buộc viết',
    grammarTotal: '66 điểm ngữ pháp',
    examNote: 'Nghe & Đọc · Đạt từ 80%'
  },
  {
    level: 2,
    shortLabel: 'Cấp 2',
    stageBadge: 'Sơ cấp',
    title: 'HSK 3.0 · Cấp 2',
    subtitle: 'Du lịch, tàu cao tốc, đặt đồ, hỏi thăm sức khỏe & giao tiếp tự nhiên',
    wordsTotal: '500 từ',
    readChars: '371 chữ đọc',
    writeChars: '100 chữ viết',
    grammarTotal: '141 điểm ngữ pháp',
    examNote: 'Nghe, Đọc & Viết cơ bản'
  },
  {
    level: 3,
    shortLabel: 'Cấp 3',
    stageBadge: 'Sơ cấp',
    title: 'HSK 3.0 · Cấp 3',
    subtitle: 'Văn hóa, công sở, thói quen, tự lập đi lại & bắt đầu thi Nói (HSKK)',
    wordsTotal: '1.000 từ',
    readChars: '655 chữ đọc',
    writeChars: '250 chữ viết',
    grammarTotal: '237 điểm ngữ pháp',
    examNote: 'Nghe, Đọc, Viết & Nói'
  },
  {
    level: 4,
    shortLabel: 'Cấp 4',
    stageBadge: 'Trung cấp',
    title: 'HSK 3.0 · Cấp 4',
    subtitle: 'Kinh nghiệm, kế hoạch, trình bày quan điểm & cảm xúc mạch lạc',
    wordsTotal: '2.000 từ',
    readChars: '1.096 chữ đọc',
    writeChars: '400 chữ viết',
    grammarTotal: '331 điểm ngữ pháp',
    examNote: 'Trung cấp · 4 kỹ năng'
  },
  {
    level: 5,
    shortLabel: 'Cấp 5',
    stageBadge: 'Trung cấp',
    title: 'HSK 3.0 · Cấp 5',
    subtitle: 'Tư duy phản biện, công nghệ, đọc báo & xem phim không phụ đề',
    wordsTotal: '3.600 từ',
    readChars: '1.527 chữ đọc',
    writeChars: '550 chữ viết',
    grammarTotal: '401 điểm ngữ pháp',
    examNote: 'Trung cấp nâng cao'
  },
  {
    level: 6,
    shortLabel: 'Cấp 6',
    stageBadge: 'Trung cấp',
    title: 'HSK 3.0 · Cấp 6',
    subtitle: 'Diễn đạt sắc sảo, thành ngữ thông dụng & giao tiếp như người bản xứ',
    wordsTotal: '5.400 từ',
    readChars: '1.940 chữ đọc',
    writeChars: '700 chữ viết',
    grammarTotal: '451 điểm ngữ pháp',
    examNote: 'Hoàn thành Trung cấp'
  },
  {
    level: 7,
    shortLabel: 'Cấp 7–9',
    stageBadge: 'Cao cấp',
    title: 'HSK 3.0 · Cấp 7–9',
    subtitle: 'Chuẩn học thuật, công nghệ, biên phiên dịch & thành ngữ tinh hoa',
    wordsTotal: '11.000 từ',
    readChars: '3.088 chữ đọc',
    writeChars: '1.200 chữ viết',
    grammarTotal: '585 điểm ngữ pháp',
    examNote: '1 kỳ thi chung xét bậc 7, 8 hoặc 9'
  }
];

export interface GrammarPoint {
  id: string;
  level: HSKLevel;
  title: string;
  pattern: string;
  explanation: string;
  tip?: string;
  examples: Array<{ cn: string; pinyin: string; vi: string }>;
}

export const HSK30_GRAMMAR: GrammarPoint[] = [
  // Cấp 1
  {
    id: 'g1-shi',
    level: 1,
    title: 'Câu chữ 是 (là...)',
    pattern: 'Chủ ngữ + 是 + Danh từ',
    explanation: 'Dùng để giới thiệu tên, nghề nghiệp, quốc tịch. Phủ định dùng 不是 (bú shì — lưu ý biến điệu!).',
    tip: 'Không dùng 是 trước tính từ! Nói 我很高兴 (Mình rất vui), KHÔNG nói 我是高兴.',
    examples: [
      { cn: '我是大学生。', pinyin: 'Wǒ shì dàxuéshēng.', vi: 'Mình là sinh viên đại học.' },
      { cn: '他不是老师，他是我的朋友。', pinyin: 'Tā bú shì lǎoshī, tā shì wǒ de péngyou.', vi: 'Anh ấy không phải giáo viên, anh ấy là bạn mình.' }
    ]
  },
  {
    id: 'g1-ma',
    level: 1,
    title: 'Câu hỏi Có/Không với 吗',
    pattern: 'Câu trần thuật + 吗？',
    explanation: 'Chỉ cần thêm 吗 (ma — thanh nhẹ) vào cuối câu khẳng định là thành câu hỏi ngay, không cần đảo ngữ!',
    examples: [
      { cn: '你每天学习汉语吗？', pinyin: 'Nǐ měitiān xuéxí Hànyǔ ma?', vi: 'Bạn có học tiếng Trung mỗi ngày không?' },
      { cn: '这里可以扫码吗？', pinyin: 'Zhèlǐ kěyǐ sǎomǎ ma?', vi: 'Ở đây có quét mã được không?' }
    ]
  },
  {
    id: 'g1-de',
    level: 1,
    title: 'Trợ từ sở hữu 的 (của)',
    pattern: 'Người / Định ngữ + 的 + Danh từ',
    explanation: 'Đặt ngược so với tiếng Việt: "của tôi" đặt TRƯỚC danh từ (我的手机 = điện thoại của tôi). Với người thân ruột thịt có thể lược bỏ 的 (我妈妈).',
    examples: [
      { cn: '这是我的手机。', pinyin: 'Zhè shì wǒ de shǒujī.', vi: 'Đây là điện thoại của mình.' },
      { cn: '妈妈做的菜很好吃。', pinyin: 'Māma zuò de cài hěn hǎochī.', vi: 'Món mẹ nấu rất ngon.' }
    ]
  },
  {
    id: 'g1-bu-mei',
    level: 1,
    title: 'Phân biệt 不 và 没',
    pattern: '不 + động từ (hiện tại/tương lai/thói quen) · 没 + động từ (quá khứ / 有)',
    explanation: 'Dùng 不 khi từ chối hoặc nói thói quen; dùng 没 khi phủ định việc đã xảy ra hoặc đi với 有 (没有 = không có).',
    tip: 'Tuyệt đối không nói 不有 — luôn phải là 没有!',
    examples: [
      { cn: '我不喝咖啡，我喝奶茶。', pinyin: 'Wǒ bù hē kāfēi, wǒ hē nǎichá.', vi: 'Mình không uống cà phê, mình uống trà sữa.' },
      { cn: '我的手机没电了。', pinyin: 'Wǒ de shǒujī méi diàn le.', vi: 'Điện thoại mình hết pin mất rồi.' }
    ]
  },
  {
    id: 'g1-xiang-yao',
    level: 1,
    title: 'Phân biệt 想 (muốn nhẹ) và 要 (muốn/order)',
    pattern: '想 / 要 + Động từ / Danh từ',
    explanation: '想 diễn tả mong muốn trong lòng (我想去中国); 要 quyết đoán hơn, chuyên dùng khi gọi món / mua hàng (我要一杯奶茶).',
    examples: [
      { cn: '我想去中国旅游。', pinyin: 'Wǒ xiǎng qù Zhōngguó lǚyóu.', vi: 'Mình muốn đi Trung Quốc du lịch.' },
      { cn: '我要一杯少冰半糖的奶茶。', pinyin: 'Wǒ yào yì bēi shǎo bīng bàn táng de nǎichá.', vi: 'Cho mình một ly trà sữa ít đá nửa đường.' }
    ]
  },
  {
    id: 'g1-zai',
    level: 1,
    title: 'Hỏi & chỉ vị trí với 在',
    pattern: 'Chủ ngữ + 在 + Nơi chốn (+ Động từ)',
    explanation: 'Khi nói "làm gì ở đâu", cụm 在 + Nơi chốn luôn đứng TRƯỚC động từ (khác tiếng Việt!).',
    tip: 'Nói 我在超市买水果 (Mình ở siêu thị mua trái cây), KHÔNG nói 我买水果在超市.',
    examples: [
      { cn: '请问，洗手间在哪儿？', pinyin: 'Qǐngwèn, xǐshǒujiān zài nǎr?', vi: 'Xin hỏi nhà vệ sinh ở đâu ạ?' },
      { cn: '我在家学习中文。', pinyin: 'Wǒ zài jiā xuéxí Zhōngwén.', vi: 'Mình học tiếng Trung ở nhà.' }
    ]
  },

  // Cấp 2
  {
    id: 'g2-le',
    level: 2,
    title: 'Trợ từ 了 (đã xong / thay đổi trạng thái)',
    pattern: 'Động từ + 了 + Tân ngữ  hoặc  Câu + 了',
    explanation: 'Đặt sau động từ để báo hành động đã hoàn thành; đặt cuối câu để báo tình huống mới thay đổi (như "rồi" trong tiếng Việt).',
    examples: [
      { cn: '我的快递已经到了。', pinyin: 'Wǒ de kuàidì yǐjīng dào le.', vi: 'Đơn hàng giao nhanh của mình đã tới rồi.' },
      { cn: '最近变冷了，小心别感冒。', pinyin: 'Zuìjìn biàn lěng le, xiǎoxīn bié gǎnmào.', vi: 'Dạo này trở lạnh rồi, cẩn thận kẻo bị cảm.' }
    ]
  },
  {
    id: 'g2-bi',
    level: 2,
    title: 'Câu so sánh hơn với 比',
    pattern: 'A + 比 + B + Tính từ (+ 一点儿 / 得多)',
    explanation: 'Đặt A 比 B trước tính từ. Không dùng 很 đứng trước tính từ trong câu chữ 比!',
    tip: 'Nói 高铁比火车快得多 (Tàu cao tốc nhanh hơn tàu thường nhiều), không nói 比火车很快.',
    examples: [
      { cn: '坐高铁比坐汽车快得多。', pinyin: 'Zuò gāotiě bǐ zuò qìchē kuài de duō.', vi: 'Đi tàu cao tốc nhanh hơn đi xe khách rất nhiều.' },
      { cn: '今天比昨天暖和一点儿。', pinyin: 'Jīntiān bǐ zuótiān nuǎnhuo yìdiǎnr.', vi: 'Hôm nay ấm hơn hôm qua một chút.' }
    ]
  },
  {
    id: 'g2-de-comp',
    level: 2,
    title: 'Bổ ngữ trình độ với 得',
    pattern: 'Động từ + 得 + 很 / 非常 + Tính từ',
    explanation: 'Dùng để nhận xét ai đó làm việc gì giỏi hay dở, nhanh hay chậm. Nếu có tân ngữ phải lặp lại động từ!',
    examples: [
      { cn: '她说汉语说得很好。', pinyin: 'Tā shuō Hànyǔ shuō de hěn hǎo.', vi: 'Cô ấy nói tiếng Trung rất giỏi.' },
      { cn: '你写汉字写得真漂亮！', pinyin: 'Nǐ xiě Hànzì xiě de zhēn piàoliang!', vi: 'Bạn viết chữ Hán đẹp thật đấy!' }
    ]
  },
  {
    id: 'g2-yinwei',
    level: 2,
    title: 'Cặp liên từ 因为……所以…… (Bởi vì... cho nên...)',
    pattern: '因为 [Nguyên nhân]，所以 [Kết quả]',
    explanation: 'Trong tiếng Trung thường dùng đủ cả hai vế 因为 và 所以 cùng lúc (rất tự nhiên, khác tiếng Việt hay lược bớt 1 vế).',
    examples: [
      { cn: '因为打八折，所以我买了两件。', pinyin: 'Yīnwèi dǎ bā zhé, suǒyǐ wǒ mǎi le liǎng jiàn.', vi: 'Vì giảm 20% nên mình mua hẳn hai cái.' },
      { cn: '因为要排队，我们早点去吧。', pinyin: 'Yīnwèi yào páiduì, wǒmen zǎodiǎn qù ba.', vi: 'Vì phải xếp hàng nên tụi mình đi sớm chút nhé.' }
    ]
  },

  // Cấp 3
  {
    id: 'g3-ba',
    level: 3,
    title: 'Câu chữ 把 (Xử lý đối tượng)',
    pattern: 'Chủ ngữ + 把 + Đối tượng + Động từ + Kết quả',
    explanation: 'Nhấn mạnh bạn làm gì đó khiến đối tượng thay đổi vị trí hoặc trạng thái (đặt xong, cất đi, học thuộc...).',
    examples: [
      { cn: '请把护照放在包里。', pinyin: 'Qǐng bǎ hùzhào fàng zài bāo lǐ.', vi: 'Hãy cất hộ chiếu vào trong túi nhé.' },
      { cn: '我把今天的生词都复习完了。', pinyin: 'Wǒ bǎ jīntiān de shēngcí dōu fùxí wán le.', vi: 'Mình đã ôn xong hết từ mới hôm nay rồi.' }
    ]
  },
  {
    id: 'g3-yue',
    level: 3,
    title: 'Cấu trúc 越来越…… (Càng ngày càng...)',
    pattern: 'Chủ ngữ + 越来越 + Tính từ / Động từ tâm lý',
    explanation: 'Diễn tả mức độ tăng tiến theo thời gian — cực hay dùng khi khen bạn bè tiến bộ!',
    examples: [
      { cn: '你的中文说得越来越自然了！', pinyin: 'Nǐ de Zhōngwén shuō de yuèláiyuè zìrán le!', vi: 'Tiếng Trung của bạn nói ngày càng tự nhiên rồi!' },
      { cn: '我越来越喜欢和大家一起打卡了。', pinyin: 'Wǒ yuèláiyuè xǐhuan hé dàjiā yìqǐ dǎkǎ le.', vi: 'Mình càng ngày càng thích check-in học chung với mọi người.' }
    ]
  },
  {
    id: 'g3-chuyi',
    level: 3,
    title: 'Cấu trúc 除了……以外，还 / 都…… (Ngoài... ra, còn/đều...)',
    pattern: '除了 A 以外，还 B (bổ sung)  /  都 B (loại trừ)',
    explanation: 'Đi với 还 là "ngoài A ra còn có B"; đi với 都 là "trừ A ra, tất cả đều...".',
    examples: [
      { cn: '除了学单词以外，我每天还练口语。', pinyin: 'Chúle xué dāncí yǐwài, wǒ měitiān hái liàn kǒuyǔ.', vi: 'Ngoài học từ vựng ra, mỗi ngày mình còn luyện nói nữa.' },
      { cn: '除了他以外，同事们都来了。', pinyin: 'Chúle tā yǐwài, tóngshìmen dōu lái le.', vi: 'Trừ anh ấy ra, các đồng nghiệp đều tới đủ rồi.' }
    ]
  },

  // Cấp 4
  {
    id: 'g4-zhiyao',
    level: 4,
    title: '只要……就…… (Chỉ cần... là sẽ...)',
    pattern: '只要 [Điều kiện đủ]，就 [Kết quả]',
    explanation: 'Diễn tả điều kiện rất dễ đạt: chỉ cần làm vế 1 là chắc chắn có kết quả ở vế 2.',
    examples: [
      { cn: '只要坚持下去，一定能成功。', pinyin: 'Zhǐyào jiānchí xiàqù, yídìng néng chénggōng.', vi: 'Chỉ cần kiên trì tiếp tục, nhất định sẽ thành công.' },
      { cn: '只要提前预约，就不用排队。', pinyin: 'Zhǐyào tíqián yùyuē, jiù búyòng páiduì.', vi: 'Chỉ cần đặt lịch trước là không cần xếp hàng.' }
    ]
  },
  {
    id: 'g4-ji-you',
    level: 4,
    title: '既……又…… (Vừa... vừa...)',
    pattern: '既 + A + 又 + B',
    explanation: 'Nối hai đặc điểm song song cùng tích cực hoặc cùng tiêu cực, nghe rất thanh thoát ở trình độ HSK 4.',
    examples: [
      { cn: '她的性格既开朗又幽默。', pinyin: 'Tā de xìnggé jì kāilǎng yòu yōumò.', vi: 'Tính cách cô ấy vừa cởi mở vừa hài hước.' },
      { cn: '这个方法既省时间又有效。', pinyin: 'Zhège fāngfǎ jì shěng shíjiān yòu yǒuxiào.', vi: 'Cách này vừa tiết kiệm thời gian vừa hiệu quả.' }
    ]
  },

  // Cấp 5
  {
    id: 'g5-suiran',
    level: 5,
    title: '尽管……还是…… (Mặc dù... vẫn...)',
    pattern: '尽管 [Sự thật/Khó khăn]，但/还是 [Kết quả trái ngược]',
    explanation: 'Mạnh và trang trọng hơn 虽然……但是……, hay gặp trong văn nói tự nhiên HSK 5 và đề đọc hiểu.',
    examples: [
      { cn: '尽管工作压力很大，他还是每天抽出时间学习。', pinyin: 'Jǐnguǎn gōngzuò yālì hěn dà, tā háishi měitiān chōuchū shíjiān xuéxí.', vi: 'Mặc dù áp lực công việc rất lớn, anh ấy vẫn dành thời gian học mỗi ngày.' }
    ]
  },
  {
    id: 'g5-yuqi',
    level: 5,
    title: '与其……不如…… (Thay vì... chi bằng...)',
    pattern: '与其 A，不如 B',
    explanation: 'Đưa ra lời khuyên so sánh hai phương án và nghiêng hẳn về phương án B tốt hơn.',
    examples: [
      { cn: '与其死记硬背，不如多开口对话。', pinyin: 'Yǔqí sǐjì yìngbèi, bùrú duō kāikǒu duìhuà.', vi: 'Thay vì học vẹt, chi bằng mở miệng hội thoại nhiều hơn.' }
    ]
  },

  // Cấp 6
  {
    id: 'g6-naying',
    level: 6,
    title: '以……为…… (Lấy... làm...)',
    pattern: '以 A 为 B',
    explanation: 'Cấu trúc súc tích đậm chất HSK 6, thường dùng trong phát biểu, viết luận và tin tức.',
    examples: [
      { cn: '我们应该以兴趣为出发点来学语言。', pinyin: 'Wǒmen yīnggāi yǐ xìngqù wéi chūfādiǎn lái xué yǔyán.', vi: 'Chúng ta nên lấy hứng thú làm điểm xuất phát để học ngoại ngữ.' }
    ]
  },

  // Cấp 7–9
  {
    id: 'g7-wulun',
    level: 7,
    title: '固然……然而…… (Quả thực là... thế nhưng...)',
    pattern: 'A 固然……，然而 B……',
    explanation: 'Cấu trúc nghị luận sắc bén bậc HSK 3.0 Cấp 7–9: thừa nhận một mặt hợp lý trước khi chuyển sang luận điểm trọng tâm.',
    examples: [
      { cn: '天赋固然重要，然而持之以恒才是脱颖而出的关键。', pinyin: 'Tiānfù gùrán zhòngyào, ránér chízhī yǐhéng cái shì tuōyǐng érchū de guānjiàn.', vi: 'Năng khiếu quả thực quan trọng, thế nhưng kiên trì bền bỉ mới là chìa khóa để nổi bật.' }
    ]
  },
  {
    id: 'g7-yu-qi',
    level: 7,
    title: '相辅相成 · 融会贯通 trong lập luận học thuật',
    pattern: 'A 与 B 相辅相成，唯有……方能……',
    explanation: 'Cặp văn viết bậc 7–9 giúp bài viết và bài thuyết trình chuyên nghiệp như người bản xứ.',
    examples: [
      { cn: '输入与输出相辅相成，唯有勤加练习方能融会贯通。', pinyin: 'Shūrù yǔ shūchū xiāngfǔ xiāngchéng, wéiyǒu qínjiā liànxí fāngnéng rónghuì guàntōng.', vi: 'Đầu vào và đầu ra bổ trợ cho nhau, chỉ khi chăm chỉ luyện tập mới có thể vận dụng nhuần nhuyễn.' }
    ]
  }
];
