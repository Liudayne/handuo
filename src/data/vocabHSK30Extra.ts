import { VocabWord } from '../types';

// Curated HSK 3.0 expansion vocabulary:
// - Modern everyday HSK 3.0 Band 1–3 essentials (手机, 微信, 外卖, 奶茶, 高铁, 扫码, 打卡...)
// - Official HSK 3.0 Band 7–9 (Cao cấp, level: 7) academic & idiomatic expressions
export const VOCAB_HSK30_EXTRA: VocabWord[] = [
  // ===================== HSK 3.0 CẤP 1 BỔ SUNG =====================
  {
    id: 'h30-101', hanzi: '您好', pinyin: 'nín hǎo', tones: [2, 3],
    meaning: 'Xin chào (lịch sự, kính trọng)', hanViet: '', level: 1, topic: 'Chào hỏi',
    example: { cn: '老师，您好！', pinyin: 'Lǎoshī, nín hǎo!', vi: 'Em chào thầy/cô ạ!' }
  },
  {
    id: 'h30-102', hanzi: '请问', pinyin: 'qǐng wèn', tones: [3, 4],
    meaning: 'Xin hỏi', hanViet: '', level: 1, topic: 'Chào hỏi',
    example: { cn: '请问，洗手间在哪儿？', pinyin: 'Qǐngwèn, xǐshǒujiān zài nǎr?', vi: 'Xin hỏi, nhà vệ sinh ở đâu ạ?' }
  },
  {
    id: 'h30-103', hanzi: '不客气', pinyin: 'bú kè qi', tones: [2, 4, 5],
    meaning: 'Không có gì, đừng khách sáo', hanViet: '', level: 1, topic: 'Chào hỏi',
    example: { cn: '不客气，应该的！', pinyin: 'Bú kèqi, yīnggāi de!', vi: 'Không có gì đâu, việc nên làm mà!' }
  },
  {
    id: 'h30-104', hanzi: '早上好', pinyin: 'zǎo shang hǎo', tones: [3, 5, 3],
    meaning: 'Chào buổi sáng', hanViet: '', level: 1, topic: 'Chào hỏi',
    example: { cn: '大家早上好！', pinyin: 'Dàjiā zǎoshang hǎo!', vi: 'Chào buổi sáng mọi người!' }
  },
  {
    id: 'h30-105', hanzi: '手机', pinyin: 'shǒu jī', tones: [3, 1],
    meaning: 'Điện thoại di động', hanViet: '', level: 1, topic: 'Đời sống hiện đại',
    example: { cn: '我的手机没电了。', pinyin: 'Wǒ de shǒujī méi diàn le.', vi: 'Điện thoại của mình hết pin rồi.' }
  },
  {
    id: 'h30-106', hanzi: '微信', pinyin: 'Wēi xìn', tones: [1, 4],
    meaning: 'WeChat (ứng dụng nhắn tin)', hanViet: '', level: 1, topic: 'Đời sống hiện đại',
    example: { cn: '可以加你的微信吗？', pinyin: 'Kěyǐ jiā nǐ de Wēixìn ma?', vi: 'Mình kết bạn WeChat với bạn được không?' }
  },
  {
    id: 'h30-107', hanzi: '奶茶', pinyin: 'nǎi chá', tones: [3, 2],
    meaning: 'Trà sữa', hanViet: '', level: 1, topic: 'Ăn uống',
    example: { cn: '我要一杯少冰半糖的奶茶。', pinyin: 'Wǒ yào yì bēi shǎo bīng bàn táng de nǎichá.', vi: 'Cho mình 1 ly trà sữa ít đá nửa đường.' }
  },
  {
    id: 'h30-108', hanzi: '外卖', pinyin: 'wài mài', tones: [4, 4],
    meaning: 'Đồ ăn giao tận nơi (ship đồ ăn)', hanViet: '', level: 1, topic: 'Ăn uống',
    example: { cn: '今天太累了，我们点外卖吧。', pinyin: 'Jīntiān tài lèi le, wǒmen diǎn wàimài ba.', vi: 'Hôm nay mệt quá, tụi mình đặt đồ ship đi.' }
  },
  {
    id: 'h30-109', hanzi: '菜单', pinyin: 'cài dān', tones: [4, 1],
    meaning: 'Thực đơn (menu)', hanViet: '', level: 1, topic: 'Ăn uống',
    example: { cn: '服务员，请给我看一下菜单。', pinyin: 'Fúwùyuán, qǐng gěi wǒ kàn yíxià càidān.', vi: 'Nhân viên ơi, cho mình xem thực đơn một chút.' }
  },
  {
    id: 'h30-110', hanzi: '扫码', pinyin: 'sǎo mǎ', tones: [3, 3],
    meaning: 'Quét mã QR', hanViet: '', level: 1, topic: 'Mua sắm',
    example: { cn: '请问这里可以扫码付款吗？', pinyin: 'Qǐngwèn zhèlǐ kěyǐ sǎomǎ fùkuǎn ma?', vi: 'Xin hỏi ở đây quét mã thanh toán được không?' }
  },
  {
    id: 'h30-111', hanzi: '超市', pinyin: 'chāo shì', tones: [1, 4],
    meaning: 'Siêu thị', hanViet: '', level: 1, topic: 'Mua sắm',
    example: { cn: '我去楼下超市买点水果。', pinyin: 'Wǒ qù lóuxià chāoshì mǎi diǎn shuǐguǒ.', vi: 'Mình xuống siêu thị dưới nhà mua ít trái cây.' }
  },
  {
    id: 'h30-112', hanzi: '多少', pinyin: 'duō shao', tones: [1, 5],
    meaning: 'Bao nhiêu', hanViet: '', level: 1, topic: 'Mua sắm',
    example: { cn: '这杯咖啡多少钱？', pinyin: 'Zhè bēi kāfēi duōshao qián?', vi: 'Ly cà phê này bao nhiêu tiền?' }
  },
  {
    id: 'h30-113', hanzi: '便宜', pinyin: 'pián yi', tones: [2, 5],
    meaning: 'Rẻ', hanViet: '', level: 1, topic: 'Mua sắm',
    example: { cn: '太贵了，能便宜一点儿吗？', pinyin: 'Tài guì le, néng piányi yìdiǎnr ma?', vi: 'Đắt quá, bớt một chút được không?' }
  },
  {
    id: 'h30-114', hanzi: '地图', pinyin: 'dì tú', tones: [4, 2],
    meaning: 'Bản đồ', hanViet: '', level: 1, topic: 'Đi lại',
    example: { cn: '我用手机地图找地铁站。', pinyin: 'Wǒ yòng shǒujī dìtú zhǎo dìtiězhàn.', vi: 'Mình dùng bản đồ điện thoại tìm ga tàu điện.' }
  },
  {
    id: 'h30-115', hanzi: '上班', pinyin: 'shàng bān', tones: [4, 1],
    meaning: 'Đi làm', hanViet: '', level: 1, topic: 'Công việc',
    example: { cn: '我每天早上八点上班。', pinyin: 'Wǒ měitiān zǎoshang bā diǎn shàngbān.', vi: 'Mỗi sáng 8 giờ mình đi làm.' }
  },
  {
    id: 'h30-116', hanzi: '下班', pinyin: 'xià bān', tones: [4, 1],
    meaning: 'Tan làm', hanViet: '', level: 1, topic: 'Công việc',
    example: { cn: '下班以后我们一起去吃饭吧！', pinyin: 'Xiàbān yǐhòu wǒmen yìqǐ qù chīfàn ba!', vi: 'Tan làm xong tụi mình đi ăn chung nha!' }
  },
  {
    id: 'h30-117', hanzi: '电脑', pinyin: 'diàn nǎo', tones: [4, 3],
    meaning: 'Máy tính', hanViet: '', level: 1, topic: 'Đời sống hiện đại',
    example: { cn: '我用电脑学习中文。', pinyin: 'Wǒ yòng diànnǎo xuéxí Zhōngwén.', vi: 'Mình dùng máy tính để học tiếng Trung.' }
  },
  {
    id: 'h30-118', hanzi: '密码', pinyin: 'mì mǎ', tones: [4, 3],
    meaning: 'Mật khẩu', hanViet: '', level: 1, topic: 'Đời sống hiện đại',
    example: { cn: '请问Wi-Fi密码是多少？', pinyin: 'Qǐngwèn Wi-Fi mìmǎ shì duōshao?', vi: 'Xin hỏi mật khẩu Wi-Fi là gì ạ?' }
  },

  // ===================== HSK 3.0 CẤP 2 BỔ SUNG =====================
  {
    id: 'h30-201', hanzi: '高铁', pinyin: 'gāo tiě', tones: [1, 3],
    meaning: 'Tàu cao tốc', hanViet: '', level: 2, topic: 'Du lịch',
    example: { cn: '坐高铁去上海只要两个小时。', pinyin: 'Zuò gāotiě qù Shànghǎi zhǐ yào liǎng gè xiǎoshí.', vi: 'Đi tàu cao tốc tới Thượng Hải chỉ mất 2 tiếng.' }
  },
  {
    id: 'h30-202', hanzi: '护照', pinyin: 'hù zhào', tones: [4, 4],
    meaning: 'Hộ chiếu', hanViet: '', level: 2, topic: 'Du lịch',
    example: { cn: '出国旅游一定要带好护照。', pinyin: 'Chūguó lǚyóu yídìng yào dài hǎo hùzhào.', vi: 'Đi du lịch nước ngoài nhất định phải mang kỹ hộ chiếu.' }
  },
  {
    id: 'h30-203', hanzi: '打折', pinyin: 'dǎ zhé', tones: [3, 2],
    meaning: 'Giảm giá, sale', hanViet: '', level: 2, topic: 'Mua sắm',
    example: { cn: '这家店今天全部打八折！', pinyin: 'Zhè jiā diàn jīntiān quánbù dǎ bā zhé!', vi: 'Quán này hôm nay giảm 20% tất cả luôn!' }
  },
  {
    id: 'h30-204', hanzi: '快递', pinyin: 'kuài dì', tones: [4, 4],
    meaning: 'Chuyển phát nhanh / đơn hàng ship', hanViet: '', level: 2, topic: 'Đời sống hiện đại',
    example: { cn: '我的快递已经到了。', pinyin: 'Wǒ de kuàidì yǐjīng dào le.', vi: 'Đơn hàng giao nhanh của mình đã tới rồi.' }
  },
  {
    id: 'h30-205', hanzi: '打包', pinyin: 'dǎ bāo', tones: [3, 1],
    meaning: 'Gói mang về', hanViet: '', level: 2, topic: 'Ăn uống',
    example: { cn: '吃不完的话，我们打包带走吧。', pinyin: 'Chī bu wán de huà, wǒmen dǎbāo dàizǒu ba.', vi: 'Nếu ăn không hết thì tụi mình gói mang về nhé.' }
  },
  {
    id: 'h30-206', hanzi: '结账', pinyin: 'jié zhàng', tones: [2, 4],
    meaning: 'Tính tiền, thanh toán', hanViet: '', level: 2, topic: 'Ăn uống',
    example: { cn: '你好，麻烦结账！', pinyin: 'Nǐ hǎo, máfan jiézhàng!', vi: 'Bạn ơi, phiền tính tiền giúp mình!' }
  },
  {
    id: 'h30-207', hanzi: '排队', pinyin: 'pái duì', tones: [2, 4],
    meaning: 'Xếp hàng', hanViet: '', level: 2, topic: 'Đời sống',
    example: { cn: '这家网红奶茶店每天都要排队。', pinyin: 'Zhè jiā wǎnghóng nǎichádiàn měitiān dōu yào páiduì.', vi: 'Quán trà sữa hot này ngày nào cũng phải xếp hàng.' }
  },
  {
    id: 'h30-208', hanzi: '感冒', pinyin: 'gǎn mào', tones: [3, 4],
    meaning: 'Bị cảm cúm', hanViet: '', level: 2, topic: 'Sức khỏe',
    example: { cn: '最近变冷了，小心别感冒。', pinyin: 'Zuìjìn biàn lěng le, xiǎoxīn bié gǎnmào.', vi: 'Dạo này trở lạnh rồi, cẩn thận kẻo bị cảm nhé.' }
  },

  // ===================== HSK 3.0 CẤP 3 BỔ SUNG =====================
  {
    id: 'h30-301', hanzi: '打卡', pinyin: 'dǎ kǎ', tones: [3, 3],
    meaning: 'Check-in / điểm danh học mỗi ngày', hanViet: '', level: 3, topic: 'Đời sống hiện đại',
    example: { cn: '我们三个每天一起打卡学中文。', pinyin: 'Wǒmen sān gè měitiān yìqǐ dǎkǎ xué Zhōngwén.', vi: 'Ba đứa mình ngày nào cũng check-in học tiếng Trung cùng nhau.' }
  },
  {
    id: 'h30-302', hanzi: '推荐', pinyin: 'tuī jiàn', tones: [1, 4],
    meaning: 'Giới thiệu, đề xuất (recommend)', hanViet: '', level: 3, topic: 'Giao tiếp',
    example: { cn: '你有什么好看的电影推荐吗？', pinyin: 'Nǐ yǒu shénme hǎokàn de diànyǐng tuījiàn ma?', vi: 'Bạn có bộ phim hay nào giới thiệu không?' }
  },
  {
    id: 'h30-303', hanzi: '预约', pinyin: 'yù yuē', tones: [4, 1],
    meaning: 'Đặt lịch trước', hanViet: '', level: 3, topic: 'Đời sống',
    example: { cn: '去博物馆需要先在网上预约。', pinyin: 'Qù bówùguǎn xūyào xiān zài wǎngshàng yùyuē.', vi: 'Đi bảo tàng cần đặt lịch trước trên mạng.' }
  },
  {
    id: 'h30-304', hanzi: '同事', pinyin: 'tóng shì', tones: [2, 4],
    meaning: 'Đồng nghiệp', hanViet: '', level: 3, topic: 'Công việc',
    example: { cn: '我的同事们都非常友好。', pinyin: 'Wǒ de tóngshìmen dōu fēicháng yǒuhǎo.', vi: 'Các đồng nghiệp của mình đều rất thân thiện.' }
  },
  {
    id: 'h30-305', hanzi: '加班', pinyin: 'jiā bān', tones: [1, 1],
    meaning: 'Tăng ca, làm thêm giờ', hanViet: '', level: 3, topic: 'Công việc',
    example: { cn: '今晚不用加班，太好了！', pinyin: 'Jīnwǎn búyòng jiābān, tài hǎo le!', vi: 'Tối nay không phải tăng ca, tuyệt quá!' }
  },
  {
    id: 'h30-306', hanzi: '分享', pinyin: 'fēn xiǎng', tones: [1, 3],
    meaning: 'Chia sẻ', hanViet: '', level: 3, topic: 'Đời sống hiện đại',
    example: { cn: '谢谢你分享这么好的学习方法。', pinyin: 'Xièxie nǐ fēnxiǎng zhème hǎo de xuéxí fāngfǎ.', vi: 'Cảm ơn bạn đã chia sẻ cách học hay như vậy.' }
  },

  // ===================== HSK 3.0 CẤP 7–9 CAO CẤP (level: 7) =====================
  {
    id: 'h7-01', hanzi: '人工智能', pinyin: 'rén gōng zhì néng', tones: [2, 1, 4, 2],
    meaning: 'Trí tuệ nhân tạo (AI)', hanViet: '', level: 7, topic: 'Công nghệ & Xã hội',
    example: { cn: '人工智能正在深刻改变语言学习方式。', pinyin: 'Réngōng zhìnéng zhèngzài shēnkè gǎibiàn yǔyán xuéxí fāngshì.', vi: 'Trí tuệ nhân tạo đang thay đổi sâu sắc cách học ngoại ngữ.' }
  },
  {
    id: 'h7-02', hanzi: '可持续发展', pinyin: 'kě chí xù fā zhǎn', tones: [3, 2, 4, 1, 3],
    meaning: 'Phát triển bền vững', hanViet: '', level: 7, topic: 'Công nghệ & Xã hội',
    example: { cn: '绿色能源是可持续发展的关键。', pinyin: 'Lǜsè néngyuán shì kěchíxù fāzhǎn de guānjiàn.', vi: 'Năng lượng xanh là chìa khóa của phát triển bền vững.' }
  },
  {
    id: 'h7-03', hanzi: '循序渐进', pinyin: 'xún xù jiàn jìn', tones: [2, 4, 4, 4],
    meaning: 'Tiến bộ từng bước theo trình tự', hanViet: '', level: 7, topic: 'Học thuật & Thành ngữ',
    example: { cn: '学外语要循序渐进，不能急于求成。', pinyin: 'Xué wàiyǔ yào xúnxù jiànjìn, bù néng jíyú qiúchéng.', vi: 'Học ngoại ngữ cần từng bước một, không thể nóng vội.' }
  },
  {
    id: 'h7-04', hanzi: '精益求精', pinyin: 'jīng yì qiú jīng', tones: [1, 4, 2, 1],
    meaning: 'Không ngừng hoàn thiện tốt hơn nữa', hanViet: '', level: 7, topic: 'Công việc & Tư duy',
    example: { cn: '他们在产品设计上始终精益求精。', pinyin: 'Tāmen zài chǎnpǐn shèjì shàng shǐzhōng jīngyì qiújīng.', vi: 'Họ luôn không ngừng trau chuốt trong thiết kế sản phẩm.' }
  },
  {
    id: 'h7-05', hanzi: '潜移默化', pinyin: 'qián yí mò huà', tones: [2, 2, 4, 4],
    meaning: 'Thấm dần một cách tự nhiên không hay biết', hanViet: '', level: 7, topic: 'Học thuật & Thành ngữ',
    example: { cn: '每天听中文播客会产生潜移默化的效果。', pinyin: 'Měitiān tīng Zhōngwén bōkè huì chǎnshēng qiányí mòhuà de xiàoguǒ.', vi: 'Mỗi ngày nghe podcast tiếng Trung sẽ tạo hiệu quả thấm dần tự nhiên.' }
  },
  {
    id: 'h7-06', hanzi: '迎刃而解', pinyin: 'yíng rèn ér jiě', tones: [2, 4, 2, 3],
    meaning: 'Giải quyết dễ dàng như chẻ tre', hanViet: '', level: 7, topic: 'Công việc & Tư duy',
    example: { cn: '找到核心原因后，问题就迎刃而解了。', pinyin: 'Zhǎodào héxīn yuányīn hòu, wèntí jiù yíngrèn érjiě le.', vi: 'Sau khi tìm ra nguyên nhân cốt lõi, vấn đề được giải quyết dễ dàng.' }
  },
  {
    id: 'h7-07', hanzi: '相辅相成', pinyin: 'xiāng fǔ xiāng chéng', tones: [1, 3, 1, 2],
    meaning: 'Hỗ trợ và bổ sung lẫn nhau', hanViet: '', level: 7, topic: 'Học thuật & Thành ngữ',
    example: { cn: '听力和口语训练是相辅相成的。', pinyin: 'Tīnglì hé kǒuyǔ xùnliàn shì xiāngfǔ xiāngchéng de.', vi: 'Luyện nghe và luyện nói hỗ trợ bổ sung cho nhau.' }
  },
  {
    id: 'h7-08', hanzi: '一举两得', pinyin: 'yì jǔ liǎng dé', tones: [4, 3, 3, 2],
    meaning: 'Một công đôi việc', hanViet: '', level: 7, topic: 'Giao tiếp cao cấp',
    example: { cn: '看中文电影既能放松又能学词，一举两得。', pinyin: 'Kàn Zhōngwén diànyǐng jì néng fàngsōng yòu néng xuécí, yìjǔ liǎngdé.', vi: 'Xem phim Trung vừa thư giãn vừa học từ, đúng là một công đôi việc.' }
  },
  {
    id: 'h7-09', hanzi: '与时俱进', pinyin: 'yǔ shí jù jìn', tones: [3, 2, 4, 4],
    meaning: 'Tiến kịp thời đại, không ngừng đổi mới', hanViet: '', level: 7, topic: 'Công nghệ & Xã hội',
    example: { cn: '教育理念需要与时俱进。', pinyin: 'Jiàoyù lǐniàn xūyào yǔshí jùjìn.', vi: 'Tư duy giáo dục cần đổi mới theo kịp thời đại.' }
  },
  {
    id: 'h7-10', hanzi: '脱颖而出', pinyin: 'tuō yǐng ér chū', tones: [1, 3, 2, 1],
    meaning: 'Nổi bật hẳn lên giữa số đông', hanViet: '', level: 7, topic: 'Công việc & Tư duy',
    example: { cn: '凭着出色的双语能力，她在面试中脱颖而出。', pinyin: 'Píngzhe chūsè de shuāngyǔ nénglì, tā zài miànshì zhōng tuōyǐng érchū.', vi: 'Nhờ năng lực song ngữ xuất sắc, cô ấy nổi bật hẳn trong buổi phỏng vấn.' }
  },
  {
    id: 'h7-11', hanzi: '博大精深', pinyin: 'bó dà jīng shēn', tones: [2, 4, 1, 1],
    meaning: 'Rộng lớn và uyên thâm sâu sắc', hanViet: '', level: 7, topic: 'Văn hóa cao cấp',
    example: { cn: '中华饮食文化真是博大精深。', pinyin: 'Zhōnghuá yǐnshí wénhuà zhēn shì bódà jīngshēn.', vi: 'Văn hóa ẩm thực Trung Hoa quả thực rộng lớn và sâu sắc.' }
  },
  {
    id: 'h7-12', hanzi: '融会贯通', pinyin: 'róng huì guàn tōng', tones: [2, 4, 4, 1],
    meaning: 'Hiểu thấu đáo và vận dụng nhuần nhuyễn', hanViet: '', level: 7, topic: 'Học thuật & Thành ngữ',
    example: { cn: '多在真实对话中练习，才能把语法融会贯通。', pinyin: 'Duō zài zhēnshí duìhuà zhōng liànxí, cái néng bǎ yǔfǎ rónghuì guàntōng.', vi: 'Luyện nhiều trong hội thoại thực tế mới vận dụng ngữ pháp nhuần nhuyễn được.' }
  },
  {
    id: 'h7-13', hanzi: '举足轻重', pinyin: 'jǔ zú qīng zhòng', tones: [3, 2, 1, 4],
    meaning: 'Giữ vai trò cực kỳ quan trọng', hanViet: '', level: 7, topic: 'Công việc & Tư duy',
    example: { cn: '声调在汉语交流中起着举足轻重的作用。', pinyin: 'Shēngdiào zài Hànyǔ jiāoliú zhōng qǐzhe jǔzú qīngzhòng de zuòyòng.', vi: 'Thanh điệu đóng vai trò tối quan trọng trong giao tiếp tiếng Trung.' }
  },
  {
    id: 'h7-14', hanzi: '持之以恒', pinyin: 'chí zhī yǐ héng', tones: [2, 1, 3, 2],
    meaning: 'Kiên trì bền bỉ lâu dài', hanViet: '', level: 7, topic: 'Giao tiếp cao cấp',
    example: { cn: '每天坚持十五分钟，持之以恒就会看到奇迹。', pinyin: 'Měitiān jiānchí shíwǔ fēnzhōng, chízhī yǐhéng jiù huì kàndào qíjì.', vi: 'Mỗi ngày duy trì 15 phút, kiên trì bền bỉ sẽ thấy kỳ tích.' }
  },
  {
    id: 'h7-15', hanzi: '水到渠成', pinyin: 'shuǐ dào qú chéng', tones: [3, 4, 2, 2],
    meaning: 'Chín muồi tự nhiên sẽ thành công', hanViet: '', level: 7, topic: 'Giao tiếp cao cấp',
    example: { cn: '词汇积累够了，流利表达自然水到渠成。', pinyin: 'Cíhuì jīlěi gòu le, liúlì biǎodá zìrán shuǐdào qúchéng.', vi: 'Tích lũy đủ từ vựng rồi, nói trôi chảy tự khắc chín muồi.' }
  },
  {
    id: 'h7-16', hanzi: '实事求是', pinyin: 'shí shì qiú shì', tones: [2, 4, 2, 4],
    meaning: 'Thực tế, khách quan dựa trên sự thật', hanViet: '', level: 7, topic: 'Công việc & Tư duy',
    example: { cn: '评估自己的中文水平应该实事求是。', pinyin: 'Pínggū zìjǐ de Zhōngwén shuǐpíng yīnggāi shíshì qiúshì.', vi: 'Đánh giá trình độ tiếng Trung của bản thân nên khách quan thực tế.' }
  }
];
