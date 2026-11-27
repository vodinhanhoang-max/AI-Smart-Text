import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const taskPrompts = {
  summary: "Hãy tóm tắt văn bản tiếng Việt sau. Giữ lại luận điểm và thông tin quan trọng, trình bày rõ ràng bằng gạch đầu dòng nếu phù hợp. Không thêm thông tin ngoài văn bản.",
  analysis: "Hãy phân tích văn bản tiếng Việt sau theo các mục: chủ đề, mục đích, luận điểm chính, các ý hỗ trợ, từ khóa quan trọng và kết luận. Chỉ dựa trên văn bản.",
  sentiment: "Hãy phân tích cảm xúc/sắc thái của văn bản tiếng Việt sau. Nêu nhãn chính (Tích cực, Tiêu cực, Trung tính hoặc Pha trộn), giải thích ngắn gọn bằng dấu hiệu cụ thể trong văn bản và lưu ý nếu có sự mỉa mai/không rõ ràng.",
  proofread: "Hãy hiệu đính văn bản tiếng Việt sau: sửa chính tả, dấu câu, ngữ pháp và diễn đạt cho tự nhiên, rõ ràng. Giữ nguyên ý nghĩa và giọng điệu. Trả về bản đã sửa trước, sau đó liệt kê ngắn những thay đổi đáng chú ý.",
  qa: "Bạn là trợ lý hỏi đáp. Hãy trả lời câu hỏi chỉ dựa trên văn bản được cung cấp. Nếu văn bản không có thông tin để trả lời, hãy nói rõ điều đó."
};

app.post("/api/process", async (req, res) => {
  try {
    const { text, task, question } = req.body || {};
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "Máy chủ chưa được cấu hình GEMINI_API_KEY. Hãy thêm API key trong Render → Environment." });
    }
    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Bạn hãy nhập văn bản trước khi thực hiện." });
    }
    if (!Object.hasOwn(taskPrompts, task)) {
      return res.status(400).json({ error: "Chức năng không hợp lệ." });
    }
    if (task === "qa" && (typeof question !== "string" || !question.trim())) {
      return res.status(400).json({ error: "Bạn hãy nhập câu hỏi." });
    }

    const instruction = task === "qa"
      ? `${taskPrompts.qa}\n\nVĂN BẢN:\n${text}\n\nCÂU HỎI:\n${question}`
      : `${taskPrompts[task]}\n\nVĂN BẢN:\n${text}`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: instruction }] }],
          generationConfig: { temperature: task === "sentiment" ? 0.2 : 0.4, maxOutputTokens: 600, thinkingConfig: { thinkingBudget: 0 } }
      })
    );

    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || `Gemini API trả về lỗi HTTP ${response.status}.`;
      return res.status(response.status).json({ error: message });
    }
    const result = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!result) return res.status(502).json({ error: "Gemini không trả về nội dung. Hãy thử lại." });
    res.json({ result });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Có lỗi máy chủ. Vui lòng thử lại sau." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`AI Text Smart running on port ${PORT}`));
