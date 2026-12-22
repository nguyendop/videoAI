---
name: truyen
description: Nhà máy video - nhận tên truyện (một hoặc nhiều), tự tìm nguồn, viết kịch bản chia cảnh và dựng video dọc 9:16 có giọng đọc tiếng Việt, hình minh họa, nhạc nền, ảnh bìa và bài đăng. Dùng khi người dùng gửi /truyen "Tên truyện".
---
# Quy trình (tiết kiệm token: chỉ 1 lượt suy nghĩ, phần còn lại là script)

1. **Tìm nguồn** (tối đa 2 WebSearch standard mỗi truyện): xác định tác giả, nội dung chính, tình trạng bản quyền.
   - Truyện thuộc phạm vi công cộng (tác giả mất >70 năm, truyện dân gian, cổ tích): kể lại trung thành.
   - Truyện còn bản quyền: KHÔNG chép nguyên văn. Chỉ viết bản tóm lược kể lại bằng lời mới, ghi rõ nguồn/tác giả ở cảnh cuối, và nhắc người dùng cần xin phép nếu đăng thương mại.
2. **Viết `projects/<slug>/story.json`** (slug không dấu, gạch ngang) trong MỘT lần ghi:
   `{"title","voice":"vi-VN-HoaiMyNeural","rate":"+0%","postTitle","description","hashtags":[...],"scenes":[{"text":"lời dẫn 2-4 câu","mood":"calm|dark|warm|tense|hope|sad","art":{"setting","time","chars":[]}}]}`
   - `setting`: village, forest, palace, river, sea, mountain, room, field. `time`: day, dusk, night.
   - `chars` (tối đa 3): boy, girl, man, woman, elder, king, queen, bird, fish, buffalo. Giữ cùng một loại cho cùng một nhân vật.
   - Muốn dùng ảnh riêng: thêm `"image":"<đường dẫn trong public/>"` vào cảnh.
   - Video 60-90 giây ≈ 10-14 cảnh, mỗi cảnh ~20-30 từ tiếng Việt. Mở bằng móc câu hút người xem, kết bằng ý nghĩa/nguồn.
   - Giọng nam: `vi-VN-NamMinhNeural`.
3. **Chạy** trong thư mục gốc dự án: một truyện `node tools/build.mjs <slug>`; nhiều truyện: viết hết story.json rồi `node tools/batch.mjs <slug1> <slug2>`.
4. Báo ngắn gọn: `out/<slug>.mp4`, `out/<slug>-cover.png`, `out/<slug>.txt`, thời lượng, lưu ý bản quyền. Không tự đăng bài. Không mô tả kịch bản dài.
Sửa một cảnh: sửa story.json rồi chạy lại (giọng đọc tự cập nhật).
