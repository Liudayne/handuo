import { VocabWord } from '../types';

export const VOCAB_HSK_1_TO_3: VocabWord[] = [
  // ===================== HSK 1 (48 words) =====================
  {
    id: 'h1-01', hanzi: '你好', pinyin: 'nǐ hǎo', tones: [3, 3],
    meaning: 'Xin chào', hanViet: 'Nhĩ hảo', level: 1, topic: 'Chào hỏi',
    example: { cn: '你好，很高兴认识你！', pinyin: 'Nǐ hǎo, hěn gāoxìng rènshi nǐ!', vi: 'Xin chào, rất vui được quen bạn!' }
  },
  {
    id: 'h1-02', hanzi: '谢谢', pinyin: 'xiè xie', tones: [4, 5],
    meaning: 'Cảm ơn', hanViet: 'Tạ tạ', level: 1, topic: 'Chào hỏi',
    example: { cn: '谢谢你的帮助。', pinyin: 'Xièxie nǐ de bāngzhù.', vi: 'Cảm ơn sự giúp đỡ của bạn.' }
  },
  {
    id: 'h1-03', hanzi: '对不起', pinyin: 'duì bu qǐ', tones: [4, 5, 3],
    meaning: 'Xin lỗi', hanViet: 'Đối bất khởi', level: 1, topic: 'Chào hỏi',
    example: { cn: '对不起，我来晚了。', pinyin: 'Duìbuqǐ, wǒ lái wǎn le.', vi: 'Xin lỗi, tôi đến muộn rồi.' }
  },
  {
    id: 'h1-04', hanzi: '没关系', pinyin: 'méi guān xi', tones: [2, 1, 5],
    meaning: 'Không sao đâu', hanViet: 'Vô/Mạt quan hệ (không liên quan)', level: 1, topic: 'Chào hỏi',
    example: { cn: '没关系，下次注意就好。', pinyin: 'Méi guānxi, xià cì zhùyì jiù hǎo.', vi: 'Không sao đâu, lần sau chú ý là được.' }
  },
  {
    id: 'h1-05', hanzi: '再见', pinyin: 'zài jiàn', tones: [4, 4],
    meaning: 'Tạm biệt', hanViet: 'Tái kiến', level: 1, topic: 'Chào hỏi',
    example: { cn: '明天见，再见！', pinyin: 'Míngtiān jiàn, zàijiàn!', vi: 'Ngày mai gặp lại, tạm biệt!' }
  },
  {
    id: 'h1-06', hanzi: '朋友', pinyin: 'péng you', tones: [2, 5],
    meaning: 'Bạn bè', hanViet: 'Bằng hữu', level: 1, topic: 'Chào hỏi',
    example: { cn: '他是我最好的朋友。', pinyin: 'Tā shì wǒ zuì hǎo de péngyou.', vi: 'Cậu ấy là người bạn thân nhất của tôi.' }
  },
  {
    id: 'h1-07', hanzi: '名字', pinyin: 'míng zi', tones: [2, 5],
    meaning: 'Tên', hanViet: 'Danh tự', level: 1, topic: 'Chào hỏi',
    example: { cn: '你叫什么名字？', pinyin: 'Nǐ jiào shénme míngzi?', vi: 'Bạn tên là gì?' }
  },
  {
    id: 'h1-08', hanzi: '高兴', pinyin: 'gāo xìng', tones: [1, 4],
    meaning: 'Vui vẻ, phấn khởi', hanViet: 'Cao hứng', level: 1, topic: 'Chào hỏi',
    example: { cn: '今天我非常高兴。', pinyin: 'Jīntiān wǒ fēicháng gāoxìng.', vi: 'Hôm nay tôi cực kỳ vui.' }
  },
  {
    id: 'h1-09', hanzi: '老师', pinyin: 'lǎo shī', tones: [3, 1],
    meaning: 'Thầy / cô giáo', hanViet: 'Lão sư', level: 1, topic: 'Gia đình & Người',
    example: { cn: '王老师教我们汉语。', pinyin: 'Wáng lǎoshī jiāo wǒmen Hànyǔ.', vi: 'Cô Vương dạy chúng tôi tiếng Trung.' }
  },
  {
    id: 'h1-10', hanzi: '学生', pinyin: 'xué sheng', tones: [2, 5],
    meaning: 'Học sinh, sinh viên', hanViet: 'Học sinh', level: 1, topic: 'Gia đình & Người',
    example: { cn: '我是大学生。', pinyin: 'Wǒ shì dàxuéshēng.', vi: 'Tôi là sinh viên đại học.' }
  },
  {
    id: 'h1-11', hanzi: '爸爸', pinyin: 'bà ba', tones: [4, 5],
    meaning: 'Bố, ba', hanViet: 'Ba ba', level: 1, topic: 'Gia đình & Người',
    example: { cn: '我爸爸喜欢喝茶。', pinyin: 'Wǒ bàba xǐhuan hē chá.', vi: 'Bố tôi thích uống trà.' }
  },
  {
    id: 'h1-12', hanzi: '妈妈', pinyin: 'mā ma', tones: [1, 5],
    meaning: 'Mẹ, má', hanViet: 'Ma ma', level: 1, topic: 'Gia đình & Người',
    example: { cn: '妈妈做的菜很好吃。', pinyin: 'Māma zuò de cài hěn hǎochī.', vi: 'Món mẹ nấu rất ngon.' }
  },
  {
    id: 'h1-13', hanzi: '家', pinyin: 'jiā', tones: [1],
    meaning: 'Nhà, gia đình', hanViet: 'Gia', level: 1, topic: 'Gia đình & Người',
    example: { cn: '我家有四口人。', pinyin: 'Wǒ jiā yǒu sì kǒu rén.', vi: 'Nhà tôi có bốn người.' }
  },
  {
    id: 'h1-14', hanzi: '中国', pinyin: 'Zhōng guó', tones: [1, 2],
    meaning: 'Trung Quốc', hanViet: 'Trung Quốc', level: 1, topic: 'Gia đình & Người',
    example: { cn: '我想去中国旅游。', pinyin: 'Wǒ xiǎng qù Zhōngguó lǚyóu.', vi: 'Tôi muốn đi Trung Quốc du lịch.' }
  },
  {
    id: 'h1-15', hanzi: '汉语', pinyin: 'Hàn yǔ', tones: [4, 3],
    meaning: 'Tiếng Hán / tiếng Trung', hanViet: 'Hán ngữ', level: 1, topic: 'Học tập',
    example: { cn: '我们一起学汉语吧！', pinyin: 'Wǒmen yìqǐ xué Hànyǔ ba!', vi: 'Chúng mình cùng học tiếng Trung nhé!' }
  },
  {
    id: 'h1-16', hanzi: '学习', pinyin: 'xué xí', tones: [2, 2],
    meaning: 'Học tập', hanViet: 'Học tập', level: 1, topic: 'Học tập',
    example: { cn: '你每天学习中文吗？', pinyin: 'Nǐ měitiān xuéxí Zhōngwén ma?', vi: 'Bạn có học tiếng Trung mỗi ngày không?' }
  },
  {
    id: 'h1-17', hanzi: '写', pinyin: 'xiě', tones: [3],
    meaning: 'Viết', hanViet: 'Tả', level: 1, topic: 'Học tập',
    example: { cn: '我会写这个汉字。', pinyin: 'Wǒ huì xiě zhège Hànzì.', vi: 'Tôi biết viết chữ Hán này.' }
  },
  {
    id: 'h1-18', hanzi: '读', pinyin: 'dú', tones: [2],
    meaning: 'Đọc to', hanViet: 'Độc', level: 1, topic: 'Học tập',
    example: { cn: '请跟我读这个词。', pinyin: 'Qǐng gēn wǒ dú zhège cí.', vi: 'Mời đọc từ này theo tôi.' }
  },
  {
    id: 'h1-19', hanzi: '听', pinyin: 'tīng', tones: [1],
    meaning: 'Nghe', hanViet: 'Thính', level: 1, topic: 'Học tập',
    example: { cn: '我喜欢听中文歌。', pinyin: 'Wǒ xǐhuan tīng Zhōngwén gē.', vi: 'Tôi thích nghe nhạc tiếng Trung.' }
  },
  {
    id: 'h1-20', hanzi: '说话', pinyin: 'shuō huà', tones: [1, 4],
    meaning: 'Nói chuyện', hanViet: 'Thuyết thoại', level: 1, topic: 'Học tập',
    example: { cn: '她说汉语说得很好。', pinyin: 'Tā shuō Hànyǔ shuō de hěn hǎo.', vi: 'Cô ấy nói tiếng Trung rất giỏi.' }
  },
  {
    id: 'h1-21', hanzi: '吃', pinyin: 'chī', tones: [1],
    meaning: 'Ăn', hanViet: 'Cật (ăn)', level: 1, topic: 'Ăn uống',
    example: { cn: '你想吃什么？', pinyin: 'Nǐ xiǎng chī shénme?', vi: 'Bạn muốn ăn gì?' }
  },
  {
    id: 'h1-22', hanzi: '喝', pinyin: 'hē', tones: [1],
    meaning: 'Uống', hanViet: 'Hát (uống)', level: 1, topic: 'Ăn uống',
    example: { cn: '我要喝一杯奶茶。', pinyin: 'Wǒ yào hē yì bēi nǎichá.', vi: 'Tôi muốn uống một ly trà sữa.' }
  },
  {
    id: 'h1-23', hanzi: '茶', pinyin: 'chá', tones: [2],
    meaning: 'Trà', hanViet: 'Trà', level: 1, topic: 'Ăn uống',
    example: { cn: '请喝一杯热茶。', pinyin: 'Qǐng hē yì bēi rè chá.', vi: 'Mời uống một tách trà nóng.' }
  },
  {
    id: 'h1-24', hanzi: '水', pinyin: 'shuǐ', tones: [3],
    meaning: 'Nước', hanViet: 'Thủy', level: 1, topic: 'Ăn uống',
    example: { cn: '多喝水对身体好。', pinyin: 'Duō hē shuǐ duì shēntǐ hǎo.', vi: 'Uống nhiều nước tốt cho sức khỏe.' }
  },
  {
    id: 'h1-25', hanzi: '米饭', pinyin: 'mǐ fàn', tones: [3, 4],
    meaning: 'Cơm trắng', hanViet: 'Mễ phạn', level: 1, topic: 'Ăn uống',
    example: { cn: '午饭我吃米饭和鱼。', pinyin: 'Wǔfàn wǒ chī mǐfàn hé yú.', vi: 'Bữa trưa tôi ăn cơm với cá.' }
  },
  {
    id: 'h1-26', hanzi: '水果', pinyin: 'shuǐ guǒ', tones: [3, 3],
    meaning: 'Hoa quả, trái cây', hanViet: 'Thủy quả', level: 1, topic: 'Ăn uống',
    example: { cn: '这里的水果非常新鲜。', pinyin: 'Zhèlǐ de shuǐguǒ fēicháng xīnxiān.', vi: 'Trái cây ở đây cực kỳ tươi.' }
  },
  {
    id: 'h1-27', hanzi: '苹果', pinyin: 'píng guǒ', tones: [2, 3],
    meaning: 'Quả táo', hanViet: 'Bình quả', level: 1, topic: 'Ăn uống',
    example: { cn: '我每天吃一个苹果。', pinyin: 'Wǒ měitiān chī yígè píngguǒ.', vi: 'Mỗi ngày tôi ăn một quả táo.' }
  },
  {
    id: 'h1-28', hanzi: '杯子', pinyin: 'bēi zi', tones: [1, 5],
    meaning: 'Cái cốc, ly', hanViet: 'Bôi tử', level: 1, topic: 'Ăn uống',
    example: { cn: '桌子上有一个杯子。', pinyin: 'Zhuōzi shàng yǒu yígè bēizi.', vi: 'Trên bàn có một cái cốc.' }
  },
  {
    id: 'h1-29', hanzi: '今天', pinyin: 'jīn tiān', tones: [1, 1],
    meaning: 'Hôm nay', hanViet: 'Kim thiên', level: 1, topic: 'Thời gian',
    example: { cn: '今天天气真好！', pinyin: 'Jīntiān tiānqì zhēn hǎo!', vi: 'Thời tiết hôm nay thật đẹp!' }
  },
  {
    id: 'h1-30', hanzi: '明天', pinyin: 'míng tiān', tones: [2, 1],
    meaning: 'Ngày mai', hanViet: 'Minh thiên', level: 1, topic: 'Thời gian',
    example: { cn: '明天我们去喝咖啡吧。', pinyin: 'Míngtiān wǒmen qù hē kāfēi ba.', vi: 'Ngày mai chúng mình đi uống cà phê nhé.' }
  },
  {
    id: 'h1-31', hanzi: '昨天', pinyin: 'zuó tiān', tones: [2, 1],
    meaning: 'Hôm qua', hanViet: 'Tạc thiên', level: 1, topic: 'Thời gian',
    example: { cn: '昨天我看了中国电影。', pinyin: 'Zuótiān wǒ kàn le Zhōngguó diànyǐng.', vi: 'Hôm qua tôi đã xem phim Trung Quốc.' }
  },
  {
    id: 'h1-32', hanzi: '现在', pinyin: 'xiàn zài', tones: [4, 4],
    meaning: 'Bây giờ, hiện tại', hanViet: 'Hiện tại', level: 1, topic: 'Thời gian',
    example: { cn: '现在几点了？', pinyin: 'Xiànzài jǐ diǎn le?', vi: 'Bây giờ mấy giờ rồi?' }
  },
  {
    id: 'h1-33', hanzi: '天气', pinyin: 'tiān qì', tones: [1, 4],
    meaning: 'Thời tiết', hanViet: 'Thiên khí', level: 1, topic: 'Thời gian',
    example: { cn: '今天的天气不太冷。', pinyin: 'Jīntiān de tiānqì bú tài lěng.', vi: 'Thời tiết hôm nay không quá lạnh.' }
  },
  {
    id: 'h1-34', hanzi: '下雨', pinyin: 'xià yǔ', tones: [4, 3],
    meaning: 'Trời mưa', hanViet: 'Hạ vũ', level: 1, topic: 'Thời gian',
    example: { cn: '外面下雨了，记得带伞。', pinyin: 'Wàimiàn xiàyǔ le, jìde dài sǎn.', vi: 'Ngoài trời mưa rồi, nhớ mang ô.' }
  },
  {
    id: 'h1-35', hanzi: '喜欢', pinyin: 'xǐ huan', tones: [3, 5],
    meaning: 'Thích', hanViet: 'Hỉ hoan', level: 1, topic: 'Cảm xúc',
    example: { cn: '我很喜欢和你一起学习。', pinyin: 'Wǒ hěn xǐhuan hé nǐ yìqǐ xuéxí.', vi: 'Tôi rất thích học chung cùng bạn.' }
  },
  {
    id: 'h1-36', hanzi: '爱', pinyin: 'ài', tones: [4],
    meaning: 'Yêu', hanViet: 'Ái', level: 1, topic: 'Cảm xúc',
    example: { cn: '我爱我的家人。', pinyin: 'Wǒ ài wǒ de jiārén.', vi: 'Tôi yêu gia đình của mình.' }
  },
  {
    id: 'h1-37', hanzi: '买', pinyin: 'mǎi', tones: [3],
    meaning: 'Mua', hanViet: 'Mãi', level: 1, topic: 'Mua sắm',
    example: { cn: '我想买一本词典。', pinyin: 'Wǒ xiǎng mǎi yì běn cídiǎn.', vi: 'Tôi muốn mua một cuốn từ điển.' }
  },
  {
    id: 'h1-38', hanzi: '钱', pinyin: 'qián', tones: [2],
    meaning: 'Tiền', hanViet: 'Tiền', level: 1, topic: 'Mua sắm',
    example: { cn: '这个多少钱？', pinyin: 'Zhège duōshao qián?', vi: 'Cái này bao nhiêu tiền?' }
  },
  {
    id: 'h1-39', hanzi: '漂亮', pinyin: 'piào liang', tones: [4, 5],
    meaning: 'Xinh đẹp', hanViet: 'Phiếu lượng', level: 1, topic: 'Mua sắm',
    example: { cn: '这件衣服真漂亮！', pinyin: 'Zhè jiàn yīfu zhēn piàoliang!', vi: 'Chiếc áo này đẹp thật đấy!' }
  },
  {
    id: 'h1-40', hanzi: '电影', pinyin: 'diàn yǐng', tones: [4, 3],
    meaning: 'Phim điện ảnh', hanViet: 'Điện ảnh', level: 1, topic: 'Giải trí',
    example: { cn: '周末我们去看电影吧。', pinyin: 'Zhōumò wǒmen qù kàn diànyǐng ba.', vi: 'Cuối tuần tụi mình đi xem phim nhé.' }
  },
  {
    id: 'h1-41', hanzi: '电脑', pinyin: 'diàn nǎo', tones: [4, 3],
    meaning: 'Máy tính', hanViet: 'Điện não', level: 1, topic: 'Công nghệ',
    example: { cn: '我用电脑写作业。', pinyin: 'Wǒ yòng diànnǎo xiě zuòyè.', vi: 'Tôi dùng máy tính làm bài tập.' }
  },
  {
    id: 'h1-42', hanzi: '打电话', pinyin: 'dǎ diàn huà', tones: [3, 4, 4],
    meaning: 'Gọi điện thoại', hanViet: 'Đả điện thoại', level: 1, topic: 'Giao tiếp',
    example: { cn: '晚上我给你打电话。', pinyin: 'Wǎnshang wǒ gěi nǐ dǎ diànhuà.', vi: 'Buổi tối tôi gọi điện cho bạn nhé.' }
  },
  {
    id: 'h1-43', hanzi: '医生', pinyin: 'yī shēng', tones: [1, 1],
    meaning: 'Bác sĩ', hanViet: 'Y sinh', level: 1, topic: 'Công việc',
    example: { cn: '她是一位很有名的医生。', pinyin: 'Tā shì yí wèi hěn yǒumíng de yīshēng.', vi: 'Cô ấy là một bác sĩ rất nổi tiếng.' }
  },
  {
    id: 'h1-44', hanzi: '工作', pinyin: 'gōng zuò', tones: [1, 4],
    meaning: 'Công việc, làm việc', hanViet: 'Công tác', level: 1, topic: 'Công việc',
    example: { cn: '你在哪里工作？', pinyin: 'Nǐ zài nǎlǐ gōngzuò?', vi: 'Bạn làm việc ở đâu?' }
  },

  // ===================== HSK 2 (34 words) =====================
  {
    id: 'h2-01', hanzi: '旅游', pinyin: 'lǚ yóu', tones: [3, 2],
    meaning: 'Du lịch', hanViet: 'Lữ du', level: 2, topic: 'Du lịch',
    example: { cn: '今年夏天我想去云南旅游。', pinyin: 'Jīnnián xiàtiān wǒ xiǎng qù Yúnnán lǚyóu.', vi: 'Mùa hè năm nay tôi muốn đi Vân Nam du lịch.' }
  },
  {
    id: 'h2-02', hanzi: '机场', pinyin: 'jī chǎng', tones: [1, 3],
    meaning: 'Sân bay', hanViet: 'Cơ trường', level: 2, topic: 'Du lịch',
    example: { cn: '去机场要多长时间？', pinyin: 'Qù jīchǎng yào duō cháng shíjiān?', vi: 'Đi ra sân bay mất bao lâu?' }
  },
  {
    id: 'h2-03', hanzi: '火车站', pinyin: 'huǒ chē zhàn', tones: [3, 1, 4],
    meaning: 'Ga tàu hỏa', hanViet: 'Hỏa xa trạm', level: 2, topic: 'Du lịch',
    example: { cn: '请问火车站怎么走？', pinyin: 'Qǐngwèn huǒchēzhàn zěnme zǒu?', vi: 'Xin hỏi ga tàu hỏa đi đường nào?' }
  },
  {
    id: 'h2-04', hanzi: '宾馆', pinyin: 'bīn guǎn', tones: [1, 3],
    meaning: 'Khách sạn', hanViet: 'Tân quán', level: 2, topic: 'Du lịch',
    example: { cn: '我们已经订好宾馆了。', pinyin: 'Wǒmen yǐjīng dìng hǎo bīnguǎn le.', vi: 'Chúng tôi đã đặt xong khách sạn rồi.' }
  },
  {
    id: 'h2-05', hanzi: '便宜', pinyin: 'pián yi', tones: [2, 5],
    meaning: 'Rẻ', hanViet: 'Tiện nghi (nghĩa Trung là rẻ)', level: 2, topic: 'Mua sắm',
    example: { cn: '能便宜一点儿吗？', pinyin: 'Néng piányi yìdiǎnr ma?', vi: 'Có thể rẻ hơn một chút được không?' }
  },
  {
    id: 'h2-06', hanzi: '贵', pinyin: 'guì', tones: [4],
    meaning: 'Đắt, quý', hanViet: 'Quý', level: 2, topic: 'Mua sắm',
    example: { cn: '这双鞋太贵了。', pinyin: 'Zhè shuāng xié tài guì le.', vi: 'Đôi giày này đắt quá.' }
  },
  {
    id: 'h2-07', hanzi: '卖', pinyin: 'mài', tones: [4],
    meaning: 'Bán', hanViet: 'Mại', level: 2, topic: 'Mua sắm',
    example: { cn: '这家店卖很多好吃的零食。', pinyin: 'Zhè jiā diàn mài hěn duō hǎochī de língshí.', vi: 'Tiệm này bán rất nhiều đồ ăn vặt ngon.' }
  },
  {
    id: 'h2-08', hanzi: '准备', pinyin: 'zhǔn bèi', tones: [3, 4],
    meaning: 'Chuẩn bị', hanViet: 'Chuẩn bị', level: 2, topic: 'Sinh hoạt',
    example: { cn: '你准备好参加考试了吗？', pinyin: 'Nǐ zhǔnbèi hǎo cānjiā kǎoshì le ma?', vi: 'Bạn đã chuẩn bị xong cho kỳ thi chưa?' }
  },
  {
    id: 'h2-09', hanzi: '帮助', pinyin: 'bāng zhù', tones: [1, 4],
    meaning: 'Giúp đỡ', hanViet: 'Bang trợ', level: 2, topic: 'Giao tiếp',
    example: { cn: '朋友之间应该互相帮助。', pinyin: 'Péngyou zhījiān yīnggāi hùxiāng bāngzhù.', vi: 'Bạn bè với nhau nên giúp đỡ lẫn nhau.' }
  },
  {
    id: 'h2-10', hanzi: '希望', pinyin: 'xī wàng', tones: [1, 4],
    meaning: 'Hy vọng', hanViet: 'Hy vọng', level: 2, topic: 'Cảm xúc',
    example: { cn: '我希望很快能去北京。', pinyin: 'Wǒ xīwàng hěn kuài néng qù Běijīng.', vi: 'Tôi hy vọng sẽ sớm được đến Bắc Kinh.' }
  },
  {
    id: 'h2-11', hanzi: '意思', pinyin: 'yì si', tones: [4, 5],
    meaning: 'Ý nghĩa, thú vị', hanViet: 'Ý tư', level: 2, topic: 'Học tập',
    example: { cn: '这个句子是什么意思？', pinyin: 'Zhège jùzi shì shénme yìsi?', vi: 'Câu này có nghĩa là gì?' }
  },
  {
    id: 'h2-12', hanzi: '问题', pinyin: 'wèn tí', tones: [4, 2],
    meaning: 'Câu hỏi, vấn đề', hanViet: 'Vấn đề', level: 2, topic: 'Học tập',
    example: { cn: '没问题，交给我吧！', pinyin: 'Méi wèntí, jiāo gěi wǒ ba!', vi: 'Không vấn đề gì, cứ giao cho tôi!' }
  },
  {
    id: 'h2-13', hanzi: '考试', pinyin: 'kǎo shì', tones: [3, 4],
    meaning: 'Thi cử, kỳ thi', hanViet: 'Khảo thí', level: 2, topic: 'Học tập',
    example: { cn: '下个月我要参加HSK考试。', pinyin: 'Xià gè yuè wǒ yào cānjiā HSK kǎoshì.', vi: 'Tháng sau tôi sẽ thi HSK.' }
  },
  {
    id: 'h2-14', hanzi: '身体', pinyin: 'shēn tǐ', tones: [1, 3],
    meaning: 'Cơ thể, sức khỏe', hanViet: 'Thân thể', level: 2, topic: 'Sức khỏe',
    example: { cn: '最近你身体怎么样？', pinyin: 'Zuìjìn nǐ shēntǐ zěnmeyàng?', vi: 'Dạo này sức khỏe bạn thế nào?' }
  },
  {
    id: 'h2-15', hanzi: '生病', pinyin: 'shēng bìng', tones: [1, 4],
    meaning: 'Bị ốm, đổ bệnh', hanViet: 'Sinh bệnh', level: 2, topic: 'Sức khỏe',
    example: { cn: '他生病了，今天没来上班。', pinyin: 'Tā shēngbìng le, jīntiān méi lái shàngbān.', vi: 'Anh ấy bị ốm nên hôm nay không đi làm.' }
  },
  {
    id: 'h2-16', hanzi: '运动', pinyin: 'yùn dòng', tones: [4, 4],
    meaning: 'Vận động, thể thao', hanViet: 'Vận động', level: 2, topic: 'Sức khỏe',
    example: { cn: '你喜欢做什么运动？', pinyin: 'Nǐ xǐhuan zuò shénme yùndòng?', vi: 'Bạn thích chơi môn thể thao nào?' }
  },
  {
    id: 'h2-17', hanzi: '咖啡', pinyin: 'kā fēi', tones: [1, 1],
    meaning: 'Cà phê', hanViet: 'Phiên âm "coffee"', level: 2, topic: 'Ăn uống',
    example: { cn: '早上喝一杯冰咖啡真爽。', pinyin: 'Zǎoshang hē yì bēi bīng kāfēi zhēn shuǎng.', vi: 'Sáng uống một ly cà phê đá thật sảng khoái.' }
  },
  {
    id: 'h2-18', hanzi: '好吃', pinyin: 'hǎo chī', tones: [3, 1],
    meaning: 'Ngon miệng', hanViet: 'Hảo cật (ăn ngon)', level: 2, topic: 'Ăn uống',
    example: { cn: '这家店的火锅超级好吃！', pinyin: 'Zhè jiā diàn de huǒguō chāojí hǎochī!', vi: 'Lẩu ở quán này siêu ngon!' }
  },
  {
    id: 'h2-19', hanzi: '手机', pinyin: 'shǒu jī', tones: [3, 1],
    meaning: 'Điện thoại di động', hanViet: 'Thủ cơ', level: 2, topic: 'Công nghệ',
    example: { cn: '我的手机快没电了。', pinyin: 'Wǒ de shǒujī kuài méi diàn le.', vi: 'Điện thoại của tôi sắp hết pin rồi.' }
  },
  {
    id: 'h2-20', hanzi: '时间', pinyin: 'shí jiān', tones: [2, 1],
    meaning: 'Thời gian', hanViet: 'Thời gian', level: 2, topic: 'Thời gian',
    example: { cn: '你什么时候有时间？', pinyin: 'Nǐ shénme shíhou yǒu shíjiān?', vi: 'Khi nào bạn có thời gian rảnh?' }
  },
  {
    id: 'h2-21', hanzi: '休息', pinyin: 'xiū xi', tones: [1, 5],
    meaning: 'Nghỉ ngơi', hanViet: 'Hưu tức', level: 2, topic: 'Sinh hoạt',
    example: { cn: '累了就休息一会儿吧。', pinyin: 'Lèi le jiù xiūxi yíhuìr ba.', vi: 'Mệt rồi thì nghỉ ngơi một lát đi.' }
  },
  {
    id: 'h2-22', hanzi: '唱歌', pinyin: 'chàng gē', tones: [4, 1],
    meaning: 'Ca hát', hanViet: 'Xướng ca', level: 2, topic: 'Giải trí',
    example: { cn: '她唱歌非常好听。', pinyin: 'Tā chànggē fēicháng hǎotīng.', vi: 'Cô ấy hát hay cực kỳ.' }
  },
  {
    id: 'h2-23', hanzi: '一起', pinyin: 'yì qǐ', tones: [4, 3],
    meaning: 'Cùng nhau', hanViet: 'Nhất khởi', level: 2, topic: 'Giao tiếp',
    example: { cn: '我们一起打卡学中文！', pinyin: 'Wǒmen yìqǐ dǎkǎ xué Zhōngwén!', vi: 'Tụi mình cùng điểm danh học tiếng Trung nào!' }
  },
  {
    id: 'h2-24', hanzi: '告诉', pinyin: 'gào su', tones: [4, 5],
    meaning: 'Nói cho biết, bảo', hanViet: 'Cáo tố', level: 2, topic: 'Giao tiếp',
    example: { cn: '别忘了告诉我结果。', pinyin: 'Bié wàng le gàosu wǒ jiéguǒ.', vi: 'Đừng quên báo kết quả cho tôi nhé.' }
  },
  {
    id: 'h2-25', hanzi: '快乐', pinyin: 'kuài lè', tones: [4, 4],
    meaning: 'Vui vẻ, hạnh phúc', hanViet: 'Khoái lạc', level: 2, topic: 'Cảm xúc',
    example: { cn: '祝你生日快乐！', pinyin: 'Zhù nǐ shēngrì kuàilè!', vi: 'Chúc bạn sinh nhật vui vẻ!' }
  },
  {
    id: 'h2-26', hanzi: '介绍', pinyin: 'jiè shào', tones: [4, 4],
    meaning: 'Giới thiệu', hanViet: 'Giới thiệu', level: 2, topic: 'Giao tiếp',
    example: { cn: '我来介绍一下我的好朋友。', pinyin: 'Wǒ lái jièshào yíxià wǒ de hǎo péngyou.', vi: 'Để tôi giới thiệu bạn thân của mình nhé.' }
  },
  {
    id: 'h2-27', hanzi: '已经', pinyin: 'yǐ jīng', tones: [3, 1],
    meaning: 'Đã, rồi', hanViet: 'Dĩ kinh', level: 2, topic: 'Thời gian',
    example: { cn: '我已经学了三个月中文了。', pinyin: 'Wǒ yǐjīng xué le sān gè yuè Zhōngwén le.', vi: 'Tôi đã học tiếng Trung được ba tháng rồi.' }
  },
  {
    id: 'h2-28', hanzi: '觉得', pinyin: 'jué de', tones: [2, 5],
    meaning: 'Cảm thấy, thấy rằng', hanViet: 'Giác đắc', level: 2, topic: 'Cảm xúc',
    example: { cn: '我觉得写汉字很有趣。', pinyin: 'Wǒ juéde xiě Hànzì hěn yǒuqù.', vi: 'Tôi thấy viết chữ Hán rất thú vị.' }
  },

  // ===================== HSK 3 (34 words) =====================
  {
    id: 'h3-01', hanzi: '文化', pinyin: 'wén huà', tones: [2, 4],
    meaning: 'Văn hóa', hanViet: 'Văn hóa', level: 3, topic: 'Văn hóa',
    example: { cn: '我对中国茶文化很感兴趣。', pinyin: 'Wǒ duì Zhōngguó chá wénhuà hěn gǎn xìngqù.', vi: 'Tôi rất hứng thú với văn hóa trà Trung Quốc.' }
  },
  {
    id: 'h3-02', hanzi: '环境', pinyin: 'huán jìng', tones: [2, 4],
    meaning: 'Môi trường', hanViet: 'Hoàn cảnh', level: 3, topic: 'Đời sống',
    example: { cn: '这家咖啡馆的环境很安静。', pinyin: 'Zhè jiā kāfēiguǎn de huánjìng hěn ānjìng.', vi: 'Không gian quán cà phê này rất yên tĩnh.' }
  },
  {
    id: 'h3-03', hanzi: '习惯', pinyin: 'xí guàn', tones: [2, 4],
    meaning: 'Thói quen, quen với', hanViet: 'Tập quán', level: 3, topic: 'Đời sống',
    example: { cn: '养成每天学习的好习惯。', pinyin: 'Yǎngchéng měitiān xuéxí de hǎo xíguàn.', vi: 'Xây dựng thói quen tốt học tập mỗi ngày.' }
  },
  {
    id: 'h3-04', hanzi: '决定', pinyin: 'jué dìng', tones: [2, 4],
    meaning: 'Quyết định', hanViet: 'Quyết định', level: 3, topic: 'Công việc',
    example: { cn: '我们决定今年考过HSK四级。', pinyin: 'Wǒmen juédìng jīnnián kǎoguò HSK sì jí.', vi: 'Tụi mình quyết định năm nay thi đỗ HSK 4.' }
  },
  {
    id: 'h3-05', hanzi: '选择', pinyin: 'xuǎn zé', tones: [3, 2],
    meaning: 'Lựa chọn', hanViet: 'Tuyển trạch', level: 3, topic: 'Công việc',
    example: { cn: '你做出了一个正确的选择。', pinyin: 'Nǐ zuòchū le yígè zhèngquè de xuǎnzé.', vi: 'Bạn đã đưa ra một lựa chọn đúng đắn.' }
  },
  {
    id: 'h3-06', hanzi: '影响', pinyin: 'yǐng xiǎng', tones: [3, 3],
    meaning: 'Ảnh hưởng', hanViet: 'Ảnh hưởng', level: 3, topic: 'Đời sống',
    example: { cn: '天气不会影响我们的计划。', pinyin: 'Tiānqì búhuì yǐngxiǎng wǒmen de jìhuà.', vi: 'Thời tiết sẽ không ảnh hưởng đến kế hoạch của tụi mình.' }
  },
  {
    id: 'h3-07', hanzi: '担心', pinyin: 'dān xīn', tones: [1, 1],
    meaning: 'Lo lắng', hanViet: 'Đam tâm', level: 3, topic: 'Cảm xúc',
    example: { cn: '别担心，一切都会顺利的。', pinyin: 'Bié dānxīn, yíqiè dōu huì shùnlì de.', vi: 'Đừng lo, mọi chuyện rồi sẽ suôn sẻ thôi.' }
  },
  {
    id: 'h3-08', hanzi: '认真', pinyin: 'rèn zhēn', tones: [4, 1],
    meaning: 'Nghiêm túc, chăm chỉ', hanViet: 'Nhận chân', level: 3, topic: 'Học tập',
    example: { cn: '她学习一直非常认真。', pinyin: 'Tā xuéxí yìzhí fēicháng rènzhēn.', vi: 'Cô ấy học tập lúc nào cũng cực kỳ nghiêm túc.' }
  },
  {
    id: 'h3-09', hanzi: '提高', pinyin: 'tí gāo', tones: [2, 1],
    meaning: 'Nâng cao, cải thiện', hanViet: 'Đề cao', level: 3, topic: 'Học tập',
    example: { cn: '多听多说能很快提高口语。', pinyin: 'Duō tīng duō shuō néng hěn kuài tígāo kǒuyǔ.', vi: 'Nghe nhiều nói nhiều giúp nâng cao khẩu ngữ rất nhanh.' }
  },
  {
    id: 'h3-10', hanzi: '复习', pinyin: 'fù xí', tones: [4, 2],
    meaning: 'Ôn tập', hanViet: 'Phục tập', level: 3, topic: 'Học tập',
    example: { cn: '睡前记得复习一下生词。', pinyin: 'Shuìqián jìde fùxí yíxià shēngcí.', vi: 'Trước khi ngủ nhớ ôn lại từ mới nhé.' }
  },
  {
    id: 'h3-11', hanzi: '清楚', pinyin: 'qīng chu', tones: [1, 5],
    meaning: 'Rõ ràng', hanViet: 'Thanh sở', level: 3, topic: 'Giao tiếp',
    example: { cn: '老师讲得非常清楚。', pinyin: 'Lǎoshī jiǎng de fēicháng qīngchu.', vi: 'Thầy giảng vô cùng rõ ràng.' }
  },
  {
    id: 'h3-12', hanzi: '方便', pinyin: 'fāng biàn', tones: [1, 4],
    meaning: 'Thuận tiện, tiện lợi', hanViet: 'Phương tiện', level: 3, topic: 'Giao thông',
    example: { cn: '坐地铁去市中心很方便。', pinyin: 'Zuò dìtiě qù shìzhōngxīn hěn fāngbiàn.', vi: 'Đi tàu điện ngầm vào trung tâm rất tiện.' }
  },
  {
    id: 'h3-13', hanzi: '地铁', pinyin: 'dì tiě', tones: [4, 3],
    meaning: 'Tàu điện ngầm', hanViet: 'Địa thiết', level: 3, topic: 'Giao thông',
    example: { cn: '最近的地铁站在哪儿？', pinyin: 'Zuìjìn de dìtiězhàn zài nǎr?', vi: 'Ga tàu điện ngầm gần nhất ở đâu?' }
  },
  {
    id: 'h3-14', hanzi: '信用卡', pinyin: 'xìn yòng kǎ', tones: [4, 4, 3],
    meaning: 'Thẻ tín dụng', hanViet: 'Tín dụng (thẻ)', level: 3, topic: 'Mua sắm',
    example: { cn: '请问这里可以刷信用卡吗？', pinyin: 'Qǐngwèn zhèlǐ kěyǐ shuā xìnyòngkǎ ma?', vi: 'Xin hỏi ở đây có quẹt thẻ tín dụng được không?' }
  },
  {
    id: 'h3-15', hanzi: '满意', pinyin: 'mǎn yì', tones: [3, 4],
    meaning: 'Hài lòng', hanViet: 'Mãn ý', level: 3, topic: 'Cảm xúc',
    example: { cn: '我对这次旅行非常满意。', pinyin: 'Wǒ duì zhè cì lǚxíng fēicháng mǎnyì.', vi: 'Tôi rất hài lòng với chuyến đi lần này.' }
  },
  {
    id: 'h3-16', hanzi: '变化', pinyin: 'biàn huà', tones: [4, 4],
    meaning: 'Thay đổi, biến hóa', hanViet: 'Biến hóa', level: 3, topic: 'Đời sống',
    example: { cn: '这座城市几年来变化真大。', pinyin: 'Zhè zuò chéngshì jǐ nián lái biànhuà zhēn dà.', vi: 'Thành phố này vài năm qua thay đổi thật lớn.' }
  },
  {
    id: 'h3-17', hanzi: '相信', pinyin: 'xiāng xìn', tones: [1, 4],
    meaning: 'Tin tưởng', hanViet: 'Tương tín', level: 3, topic: 'Cảm xúc',
    example: { cn: '我相信你一定能做到！', pinyin: 'Wǒ xiāngxìn nǐ yídìng néng zuòdào!', vi: 'Tôi tin chắc bạn sẽ làm được!' }
  },
  {
    id: 'h3-18', hanzi: '聪明', pinyin: 'cōng ming', tones: [1, 5],
    meaning: 'Thông minh', hanViet: 'Thông minh', level: 3, topic: 'Tính cách',
    example: { cn: '这个办法既聪明又省时间。', pinyin: 'Zhège bànfǎ jì cōngming yòu shěng shíjiān.', vi: 'Cách này vừa thông minh vừa tiết kiệm thời gian.' }
  },
  {
    id: 'h3-19', hanzi: '热情', pinyin: 'rè qíng', tones: [4, 2],
    meaning: 'Nhiệt tình', hanViet: 'Nhiệt tình', level: 3, topic: 'Tính cách',
    example: { cn: '当地人都非常热情友好。', pinyin: 'Dāngdì rén dōu fēicháng rèqíng yǒuhǎo.', vi: 'Người dân địa phương ai cũng rất nhiệt tình thân thiện.' }
  },
  {
    id: 'h3-20', hanzi: '关系', pinyin: 'guān xi', tones: [1, 5],
    meaning: 'Mối quan hệ', hanViet: 'Quan hệ', level: 3, topic: 'Giao tiếp',
    example: { cn: '我们俩的关系一直很好。', pinyin: 'Wǒmen liǎ de guānxi yìzhí hěn hǎo.', vi: 'Mối quan hệ giữa hai tụi mình luôn rất tốt.' }
  },
  {
    id: 'h3-21', hanzi: '解决', pinyin: 'jiě jué', tones: [3, 2],
    meaning: 'Giải quyết', hanViet: 'Giải quyết', level: 3, topic: 'Công việc',
    example: { cn: '咱们一起想办法解决这个问题。', pinyin: 'Zánmen yìqǐ xiǎng bànfǎ jiějué zhège wèntí.', vi: 'Tụi mình cùng nghĩ cách giải quyết vấn đề này nhé.' }
  },
  {
    id: 'h3-22', hanzi: '参加', pinyin: 'cān jiā', tones: [1, 1],
    meaning: 'Tham gia', hanViet: 'Tham gia', level: 3, topic: 'Đời sống',
    example: { cn: '你想参加双人挑战赛吗？', pinyin: 'Nǐ xiǎng cānjiā shuāngrén tiǎozhànsài ma?', vi: 'Bạn muốn tham gia thử thách đấu đôi không?' }
  },
  {
    id: 'h3-23', hanzi: '锻炼', pinyin: 'duàn liàn', tones: [4, 4],
    meaning: 'Rèn luyện, tập thể dục', hanViet: 'Đoán luyện (rèn luyện)', level: 3, topic: 'Sức khỏe',
    example: { cn: '他每天早上都去公园锻炼。', pinyin: 'Tā měitiān zǎoshang dōu qù gōngyuán duànliàn.', vi: 'Sáng nào anh ấy cũng ra công viên tập thể dục.' }
  },
  {
    id: 'h3-24', hanzi: '照顾', pinyin: 'zhào gu', tones: [4, 5],
    meaning: 'Chăm sóc', hanViet: 'Chiếu cố', level: 3, topic: 'Gia đình & Người',
    example: { cn: '在外面工作要照顾好自己。', pinyin: 'Zài wàimiàn gōngzuò yào zhàogu hǎo zìjǐ.', vi: 'Đi làm xa nhớ chăm sóc bản thân cho tốt nhé.' }
  }
];
