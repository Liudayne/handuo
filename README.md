# HànDuo (汉双) — App Học Tiếng Trung Kiểu Duolingo Cho 2 Người (0 → HSK 6)

Web App / PWA học tiếng Trung toàn diện cho 2 người cùng học, chạy mượt trên **Mac, Windows, iPhone và Android**.

## Tính năng nổi bật
- **Lộ trình 0 → HSK 6 kiểu Duolingo:** Đường đua 7 chặng (từ Nhập môn Pinyin & 4 Thanh điệu đến Thành ngữ HSK 6), XP, Chuỗi Streak, 5 Tim, hỗ trợ **Mở khóa nhảy cóc** nếu bạn đã biết cơ bản.
- **Trình làm bài tương tác đa dạng:** Từ mới kèm âm Hán-Việt + nghe chuẩn/nghe chậm 🐢, trắc nghiệm nghe/đọc, ghép cặp chữ Hán – nghĩa, sắp xếp từ thành câu hoàn chỉnh.
- **Flashcard SM-2 SRS & Kho từ HSK 1–6:** Pinyin tô màu chuẩn 4 thanh điệu, lật thẻ 3D, lên lịch ôn tự động, tra từ điển nhanh và **tự thêm bộ từ riêng**.
- **Tập viết chữ Hán từng nét (`hanzi-writer`):** Ô chữ điền (米字格), xem mẫu thứ tự nét chuẩn, tự vẽ chấm điểm từng nét, ẩn nét mờ để tập nhớ mặt chữ.
- **Phòng luyện Pinyin & 4 Thanh điệu:** Bảng âm thanh Thanh mẫu/Vận mẫu tương tác, đồ thị cao độ 4 thanh + 3 quy tắc biến điệu và mini-game nghe phân biệt thanh điệu.
- **Hội thoại giao tiếp theo chủ đề (HSK 1–6):** 6 kịch bản thực tế (Làm quen, Order trà sữa, Mặc cả chợ đêm, Hỏi đường tàu điện, Lập kế hoạch HSK 4, Tranh luận AI), đóng vai A/B và điền từ vào chỗ trống.
- **Đấu trường 2 người thời gian thực (WebSocket):** Tạo phòng mã 4 ký tự, gửi link mời bạn vào cùng đấu Quiz tốc độ live, thả reaction cổ vũ nhau, đấu với Bot Tiểu Long AI, và **Bảng điểm + Duo Streak chung**.

## Cách chạy trên máy của bạn
```bash
cd ~/Downloads/HanDuo
npm run build
npm start
```
- Mở trên máy bạn: `http://localhost:3456`
- Cho bạn học cùng trên điện thoại / máy khác cùng Wi-Fi: mở địa chỉ **Wi-Fi IP** hiện trên Terminal (VD: `http://192.168.1.x:3456`).
- **Cài như app thật lên iPhone/Android (PWA):** Mở link trên Safari (iPhone) → nút Chia sẻ → *Thêm vào MH chính (Add to Home Screen)*.

## Deploy miễn phí online (để 2 đứa ở khác nhà đấu chung 24/7)
Push thư mục `HanDuo` lên GitHub rồi kết nối **Render.com** hoặc **Railway.app** (Web Service):
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
