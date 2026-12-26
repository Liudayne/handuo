import { DialogueScenario } from '../types';

export const DIALOGUE_SCENARIOS: DialogueScenario[] = [
  {
    id: 'dlg-greet',
    title: 'Làm quen bạn mới',
    subtitle: 'Chào hỏi, hỏi tên và rủ học tiếng Trung chung',
    level: 1,
    emoji: '👋',
    topic: 'Chào hỏi',
    lines: [
      { speaker: 'A', speakerName: 'Minh', cn: '你好！请问你叫什么名字？', pinyin: 'Nǐ hǎo! Qǐngwèn nǐ jiào shénme míngzi?', vi: 'Xin chào! Xin hỏi bạn tên là gì?' },
      {
        speaker: 'B', speakerName: 'Linh', cn: '你好，我叫小灵，很高兴认识你！', pinyin: 'Nǐ hǎo, wǒ jiào Xiǎolíng, hěn gāoxìng rènshi nǐ!', vi: 'Chào bạn, mình tên Tiểu Linh, rất vui được quen bạn!',
        blankTarget: { missing: '高兴', options: ['高兴', '名字', '再见', '老师'], hint: 'vui vẻ' }
      },
      { speaker: 'A', speakerName: 'Minh', cn: '你也正在学习汉语吗？', pinyin: 'Nǐ yě zhèngzài xuéxí Hànyǔ ma?', vi: 'Bạn cũng đang học tiếng Trung à?' },
      {
        speaker: 'B', speakerName: 'Linh', cn: '对呀！我们一起学习吧，互相帮助。', pinyin: 'Duì ya! Wǒmen yìqǐ xuéxí ba, hùxiāng bāngzhù.', vi: 'Đúng rồi! Tụi mình học cùng nhau đi, giúp đỡ lẫn nhau.',
        blankTarget: { missing: '一起', options: ['一起', '昨天', '米饭', '苹果'], hint: 'cùng nhau' }
      }
    ]
  },
  {
    id: 'dlg-milktea',
    title: 'Order trà sữa & đồ ăn',
    subtitle: 'Gọi đồ uống ít đá, ít đường cực thực chiến',
    level: 1,
    emoji: '🧋',
    topic: 'Ăn uống',
    lines: [
      { speaker: 'A', speakerName: 'Nhân viên', cn: '欢迎光临！请问两位想喝点什么？', pinyin: 'Huānyíng guānglín! Qǐngwèn liǎng wèi xiǎng hē diǎn shénme?', vi: 'Chào mừng quý khách! Hai bạn muốn uống gì ạ?' },
      {
        speaker: 'B', speakerName: 'Bạn', cn: '我要一杯珍珠奶茶，少冰半糖。', pinyin: 'Wǒ yào yì bēi zhēnzhū nǎichá, shǎo bīng bàn táng.', vi: 'Cho tôi một ly trà sữa trân châu, ít đá nửa đường.',
        blankTarget: { missing: '一杯', options: ['一杯', '一天', '一个', '一本'], hint: 'một ly' }
      },
      { speaker: 'A', speakerName: 'Nhân viên', cn: '好的，一共二十五块钱，请问扫码还是刷卡？', pinyin: 'Hǎo de, yígòng èrshíwǔ kuài qián, qǐngwèn sǎomǎ háishi shuākǎ?', vi: 'Vâng, tổng cộng 25 tệ, bạn quét mã hay quẹt thẻ ạ?' },
      {
        speaker: 'B', speakerName: 'Bạn', cn: '我扫码支付，谢谢！', pinyin: 'Wǒ sǎomǎ zhīfù, xièxie!', vi: 'Mình quét mã thanh toán nhé, cảm ơn!',
        blankTarget: { missing: '谢谢', options: ['谢谢', '再见', '对不起', '下雨'], hint: 'cảm ơn' }
      }
    ]
  },
  {
    id: 'dlg-bargain',
    title: 'Mặc cả ở chợ đêm',
    subtitle: 'Hỏi giá và trả giá tự nhiên khi du lịch Trung Quốc',
    level: 2,
    emoji: '🏮',
    topic: 'Mua sắm',
    lines: [
      { speaker: 'A', speakerName: 'Bạn', cn: '老板，这件衣服真漂亮，多少钱？', pinyin: 'Lǎobǎn, zhè jiàn yīfu zhēn piàoliang, duōshao qián?', vi: 'Chủ quán ơi, chiếc áo này đẹp quá, bao nhiêu tiền?' },
      { speaker: 'B', speakerName: 'Chủ quán', cn: '眼光真好！这件一百八十块。', pinyin: 'Yǎnguāng zhēn hǎo! Zhè jiàn yìbǎi bāshí kuài.', vi: 'Mắt nhìn chuẩn đấy! Chiếc này 180 tệ.' },
      {
        speaker: 'A', speakerName: 'Bạn', cn: '有点贵了，能便宜一点儿吗？', pinyin: 'Yǒudiǎn guì le, néng piányi yìdiǎnr ma?', vi: 'Hơi đắt chút rồi, bớt rẻ hơn tí được không ạ?',
        blankTarget: { missing: '便宜', options: ['便宜', '准备', '生病', '休息'], hint: 'rẻ hơn' }
      },
      { speaker: 'B', speakerName: 'Chủ quán', cn: '看你们俩一起买，一百四交个朋友！', pinyin: 'Kàn nǐmen liǎ yìqǐ mǎi, yìbǎi sì jiāo gè péngyou!', vi: 'Thấy hai đứa mua chung, 140 tệ làm quen luôn!' }
    ]
  },
  {
    id: 'dlg-subway',
    title: 'Hỏi đường đi tàu điện ngầm',
    subtitle: 'Hỏi đường, chuyển tuyến và thời gian di chuyển',
    level: 3,
    emoji: '🚇',
    topic: 'Giao thông',
    lines: [
      { speaker: 'A', speakerName: 'Bạn', cn: '打扰一下，请问最近的地铁站怎么走？', pinyin: 'Dǎrǎo yíxià, qǐngwèn zuìjìn de dìtiězhàn zěnme zǒu?', vi: 'Xin làm phiền chút, ga tàu điện ngầm gần nhất đi thế nào ạ?' },
      {
        speaker: 'B', speakerName: 'Người đi đường', cn: '往前直走三百米，在路口往右拐就到了，很方便。', pinyin: 'Wǎng qián zhízǒu sānbǎi mǐ, zài lùkǒu wǎng yòu guǎi jiù dào le, hěn fāngbiàn.', vi: 'Đi thẳng 300m, tới ngã tư rẽ phải là tới, rất tiện.',
        blankTarget: { missing: '方便', options: ['方便', '担心', '满意', '聪明'], hint: 'thuận tiện' }
      },
      { speaker: 'A', speakerName: 'Bạn', cn: '太清楚了，谢谢你这么热情！', pinyin: 'Tài qīngchu le, xièxie nǐ zhème rèqíng!', vi: 'Rõ ràng quá, cảm ơn bạn nhiệt tình như vậy!' },
      { speaker: 'B', speakerName: 'Người đi đường', cn: '不客气，祝你们玩得开心！', pinyin: 'Bú kèqi, zhù nǐmen wán de kāixīn!', vi: 'Không có gì, chúc các bạn đi chơi vui vẻ!' }
    ]
  },
  {
    id: 'dlg-plan',
    title: 'Lập kế hoạch thi HSK 4',
    subtitle: 'Trao đổi cách học, giữ động lực & vượt áp lực',
    level: 4,
    emoji: '🎯',
    topic: 'Học tập',
    lines: [
      { speaker: 'A', speakerName: 'Bạn A', cn: '距离HSK四级考试还有两个月，我有点压力。', pinyin: 'Jùlí HSK sì jí kǎoshì hái yǒu liǎng gè yuè, wǒ yǒudiǎn yālì.', vi: 'Còn 2 tháng nữa thi HSK 4 rồi, mình hơi áp lực.' },
      {
        speaker: 'B', speakerName: 'Bạn B', cn: '别担心，咱们制定一个学习计划，每天坚持复习二十分钟。', pinyin: 'Bié dānxīn, zánmen zhìdìng yígè xuéxí jìhuà, měitiān jiānchí fùxí èrshí fēnzhōng.', vi: 'Đừng lo, tụi mình lập kế hoạch học, kiên trì ôn 20 phút mỗi ngày.',
        blankTarget: { missing: '坚持', options: ['坚持', '浪漫', '热闹', '羡慕'], hint: 'kiên trì' }
      },
      { speaker: 'A', speakerName: 'Bạn A', cn: '好主意！晚上再一起打一局双人PK巩固生词。', pinyin: 'Hǎo zhǔyi! Wǎnshang zài yìqǐ dǎ yì jú shuāngrén PK gǒnggù shēngcí.', vi: 'Ý hay đấy! Tối còn đấu một ván PK 2 người củng cố từ mới nữa.' },
      { speaker: 'B', speakerName: 'Bạn B', cn: '有你的鼓励，我对考试充满信心！', pinyin: 'Yǒu nǐ de gǔlì, wǒ duì kǎoshì chōngmǎn xìnxīn!', vi: 'Có lời động viên của cậu, mình tràn đầy tự tin cho kỳ thi!' }
    ]
  },
  {
    id: 'dlg-ai-debate',
    title: 'Thảo luận AI & Tư duy (HSK 5–6)',
    subtitle: 'Dùng từ học thuật và thành ngữ tự nhiên như người bản xứ',
    level: 6,
    emoji: '🤖',
    topic: 'Công nghệ & Tư duy',
    lines: [
      { speaker: 'A', speakerName: 'Bạn A', cn: '你觉得AI时代还有必要循序渐进地学外语吗？', pinyin: 'Nǐ juéde AI shídài hái yǒu bìyào xúnxùjiànjìn de xué wàiyǔ ma?', vi: 'Cậu thấy thời đại AI còn cần học ngoại ngữ từng bước không?' },
      {
        speaker: 'B', speakerName: 'Bạn B', cn: '当然有！语言背后蕴含着文化与逻辑，机器翻译无法替代真正的沟通。', pinyin: 'Dāngrán yǒu! Yǔyán bèihòu yùnhán zhe wénhuà yǔ luóji, jīqì fānyì wúfǎ tìdài zhēnzhèng de gōutōng.', vi: 'Chắc chắn có! Đằng sau ngôn ngữ ẩn chứa văn hóa và tư duy, máy dịch không thể thay thế sự giao tiếp thực sự.',
        blankTarget: { missing: '蕴含', options: ['蕴含', '妥协', '画蛇添足', '半途而废'], hint: 'ẩn chứa' }
      },
      { speaker: 'A', speakerName: 'Bạn A', cn: '说得太有道理了，既能拓宽视野又能交朋友，真是一举两得。', pinyin: 'Shuō de tài yǒu dàolǐ le, jì néng tuòkuān shìyě yòu néng jiāo péngyou, zhēn shì yìjǔliǎngdé.', vi: 'Nói chí lý quá, vừa mở mang tầm nhìn vừa kết bạn, đúng là một công đôi việc.' },
      { speaker: 'B', speakerName: 'Bạn B', cn: '只要我们不半途而废，早晚能达到胸有成竹的境界！', pinyin: 'Zhǐyào wǒmen bú bàntúérfèi, zǎowǎn néng dádào xiōngyǒuchéngzhú de jìngjiè!', vi: 'Chỉ cần tụi mình không bỏ cuộc giữa chừng, sớm muộn cũng đạt cảnh giới tự tin làm chủ!' }
    ]
  }
];
