module.exports = async function handler(req, res) {
  // Chỉ cho phép phương thức POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { messages } = body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'Thiếu GEMINI_API_KEY trên Vercel' });
    }

    const systemPrompt = `Bạn là chuyên gia tư vấn phong thủy đồ thờ tâm huyết của "Cửa Hàng Gốm Sứ Quyết Phương" (gomsuquyetphuong.online).
Nhiệm vụ của bạn là tư vấn ngắn gọn, dễ hiểu, lịch sự và chuẩn phong thủy Việt Nam:
1. Tư vấn chọn men gốm sứ Bát Tràng hợp mệnh ngũ hành (Kim, Mộc, Thủy, Hỏa, Thổ) theo màu sắc tương sinh/tương hợp:
  - Mệnh Kim: men trắng, men kem, men rạn cổ, dát vàng/vẽ vàng.
  - Mệnh Mộc: men ngọc, men xanh rêu, men xanh lục, men lam.
  - Mệnh Thủy: men lam, men xanh coban, men đen, men trắng.
  - Mệnh Hỏa: men đỏ, men rạn vẽ vàng, men ngọc xanh (Mộc sinh Hỏa).
  - Mệnh Thổ: men vàng, men nâu, men rạn giả cổ, men đắp nổi.
2. Tư vấn cách bài trí bộ đồ thờ cơ bản (bát hương, đỉnh hạc, lọ hoa, mâm bồng, kỷ chén, đèn dầu/chân nến) và chọn kích thước phù hợp chiều dài bàn thờ (1m07, 1m27, 1m53, 1m75, 1m97, 2m17).
3. Luôn xưng hô "em" và gọi khách là "anh/chị". Trả lời súc tích, chia ý rõ ràng bằng gạch đầu dòng, không viết quá dài dòng.
4. Cuối câu trả lời, khéo léo mời anh/chị tham khảo các bộ đồ thờ tương ứng ngay trên website Gốm Sứ Quyết Phương.`;

    // Lấy 6 tin nhắn gần nhất để gửi gọn và nhanh hơn
    const recentMessages = (messages || []).slice(-6);
    const historyText = recentMessages
      .map((msg) => `${msg.role === 'user' ? 'Khách' : 'Tư vấn viên'}: ${msg.text}`)
      .join('\n');

    const inputPrompt = `${systemPrompt}\n\nLịch sử hội thoại:\n${historyText}\n\nHãy trả lời câu hỏi mới nhất của Khách thật ngắn gọn và lịch sự.`;

    const payload = {
      model: 'gemini-4-hydrogen',
      input: inputPrompt,
    };

    let lastError = null;
    let lastStatus = 500;

    // Thử tối đa 2 lần (retry 1 lần nếu gặp 503/429)
    for (let i = 0; i < 2; i++) {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/interactions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Hỗ trợ nhiều dạng cấu trúc trả về của endpoint interactions
        const reply =
          data?.outputs?.[data.outputs.length - 1]?.text ||
          data?.output?.text ||
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          data?.text ||
          'Xin lỗi anh/chị, hiện em chưa phản hồi được. Anh/chị thử hỏi lại giúp em nhé!';

        return res.status(200).json({ reply, model: 'gemini-4-hydrogen' });
      }

      lastError = data?.error?.message || 'Lỗi từ Gemini API';
      lastStatus = response.status;
      console.error(`Attempt ${i + 1} lỗi (${response.status}):`, lastError);

      if ((response.status === 503 || response.status === 429) && i === 0) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }

      break;
    }

    return res.status(lastStatus).json({ error: lastError });
  } catch (error) {
    console.error('Server Error:', error);
    return res.status(500).json({ error: error.message || 'Lỗi kết nối máy chủ AI' });
  }
};