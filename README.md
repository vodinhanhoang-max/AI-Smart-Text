# AI Text Smart — bản dựng lại

Bản dựng lại từ giao diện website đang công khai tại `https://ai-text-smart.onrender.com/`. Có đủ bốn tác vụ Tóm tắt, Phân tích, Cảm xúc, Hiệu đính; thêm hỏi đáp, văn bản mẫu, xóa nội dung và sao chép kết quả.

## Chạy thử trên máy

1. Cài Node.js 20 trở lên.
2. Mở terminal trong thư mục dự án.
3. Chạy `npm install`.
4. Thiết lập biến môi trường `GEMINI_API_KEY` bằng API key của bạn.
5. Chạy `npm start` và mở `http://localhost:3000`.

## Triển khai Render

1. Đưa toàn bộ nội dung thư mục này lên một GitHub repository.
2. Trên Render chọn **New → Web Service**, kết nối repository.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Trong **Environment**, thêm biến `GEMINI_API_KEY` với API key lấy từ Google AI Studio.
6. Deploy.

**Quan trọng:** Không dán API key vào `public/app.js` hoặc bất kỳ file frontend nào. Server đọc key từ biến môi trường để tránh lộ khóa. Nếu chưa có key, giao diện vẫn mở được nhưng các tác vụ AI sẽ báo máy chủ chưa cấu hình.

Tài liệu Gemini: https://ai.google.dev/gemini-api/docs/get-started
