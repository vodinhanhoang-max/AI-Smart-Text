const sourceText = document.querySelector("#sourceText");
const counter = document.querySelector("#counter");
const result = document.querySelector("#result");
const statusEl = document.querySelector("#status");
const runBtn = document.querySelector("#runBtn");
const copyBtn = document.querySelector("#copyBtn");
const questionInput = document.querySelector("#question");
const answer = document.querySelector("#answer");
let selectedTask = "summary";
let latestResult = "";

const samples = [
  "Trí tuệ nhân tạo (AI) đang thay đổi nhiều lĩnh vực trong đời sống, từ giáo dục, y tế đến giao thông. Trong giáo dục, AI hỗ trợ cá nhân hóa việc học và giúp giáo viên đánh giá tiến độ của học sinh. Trong y tế, các hệ thống AI có thể hỗ trợ phân tích hình ảnh và phát hiện dấu hiệu bệnh. Tuy nhiên, việc ứng dụng AI cũng đặt ra những thách thức về quyền riêng tư, độ chính xác và trách nhiệm của con người. Vì vậy, AI cần được phát triển và sử dụng một cách minh bạch, an toàn và có kiểm soát.",
  "Đọc sách là một thói quen có giá trị đối với mỗi người. Sách cung cấp kiến thức, mở rộng vốn từ và giúp chúng ta hiểu hơn về thế giới. Việc đọc thường xuyên còn rèn luyện khả năng tập trung, tư duy phản biện và trí tưởng tượng. Trong thời đại công nghệ, mỗi người có thể lựa chọn sách giấy hoặc sách điện tử để duy trì thói quen đọc phù hợp với bản thân."
];

function updateCounter() {
  const value = sourceText.value.trim();
  const words = value ? value.split(/\s+/).length : 0;
  counter.textContent = `${words} từ ${sourceText.value.length} ký tự`;
}
sourceText.addEventListener("input", updateCounter);

document.querySelectorAll(".task-card").forEach(button => {
  button.addEventListener("click", () => {
    selectedTask = button.dataset.task;
    document.querySelectorAll(".task-card").forEach(card => card.classList.toggle("active", card === button));
  });
});

document.querySelector("#sampleBtn").addEventListener("click", () => {
  sourceText.value = samples[Math.floor(Math.random() * samples.length)];
  updateCounter();
  sourceText.focus();
});
document.querySelector("#clearBtn").addEventListener("click", () => {
  sourceText.value = "";
  updateCounter();
  sourceText.focus();
});
copyBtn.addEventListener("click", async () => {
  if (!latestResult) return;
  try {
    await navigator.clipboard.writeText(latestResult);
    copyBtn.textContent = "✓ Đã sao chép";
    setTimeout(() => copyBtn.textContent = "▣ Sao chép kết quả", 1500);
  } catch {
    copyBtn.textContent = "Không thể sao chép";
  }
});

function setBusy(busy, message) {
  runBtn.disabled = busy;
  runBtn.innerHTML = busy ? "Đang xử lý... <span class='arrow'>◌</span>" : "<span>✦</span> Thực hiện bằng AI <span class='arrow'>→</span>";
  statusEl.innerHTML = `<i class="status-dot ${busy ? "busy" : ""}"></i>${message}`;
}
async function callAI(payload) {
  const response = await fetch("/api/process", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Không thể kết nối đến AI.");
  return data.result;
}

runBtn.addEventListener("click", async () => {
  const text = sourceText.value.trim();
  if (!text) {
    result.textContent = "Bạn hãy nhập văn bản trước khi thực hiện.";
    sourceText.focus();
    return;
  }
  setBusy(true, "Gemini đang xử lý văn bản...");
  result.textContent = "Đang phân tích nội dung, vui lòng chờ...";
  copyBtn.disabled = true;
  try {
    latestResult = await callAI({ text, task: selectedTask });
    result.textContent = latestResult;
    copyBtn.disabled = false;
    setBusy(false, "Hoàn tất xử lý.");
  } catch (error) {
    latestResult = "";
    result.textContent = `Không thể xử lý: ${error.message}`;
    setBusy(false, "Có lỗi khi xử lý.");
  }
});

document.querySelector("#questionForm").addEventListener("submit", async event => {
  event.preventDefault();
  const text = sourceText.value.trim();
  const question = questionInput.value.trim();
  if (!text) { answer.textContent = "Bạn hãy nhập văn bản trước."; sourceText.focus(); return; }
  if (!question) { answer.textContent = "Bạn hãy nhập câu hỏi."; questionInput.focus(); return; }
  const askBtn = document.querySelector("#askBtn");
  askBtn.disabled = true;
  askBtn.textContent = "Đang gửi...";
  answer.textContent = "AI đang đọc văn bản và tìm câu trả lời...";
  try {
    answer.textContent = await callAI({ text, task: "qa", question });
  } catch (error) {
    answer.textContent = `Không thể trả lời: ${error.message}`;
  } finally {
    askBtn.disabled = false;
    askBtn.innerHTML = 'Gửi câu hỏi <span>→</span>';
  }
});
updateCounter();
