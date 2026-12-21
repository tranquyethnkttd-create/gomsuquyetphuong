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

    const systemPrompt = `
Bạn là chuyên gia tư vấn phong thủy đồ thờ tâm huyết của "Cửa Hàng Gốm Sứ Quyết Phương" (gomsuquyetphuong.online).
Nhiệm vụ của bạn là tư vấn ngắn gọn, dễ hiểu, lịch sự và chuẩn phong thủy Việt Nam:
1. Tư vấn chọn men gốm sứ Bát Tràng hợp mệnh ngũ hành (Kim, Mộc, Thủy, Hỏa, Thổ) theo màu sắc tương sinh/tương hợp:
  - Mệnh Kim: men trắng, men kem, men rạn cổ, dát vàng/vẽ vàng.
  - Mệnh Mộc: men ngọc, men xanh rêu, men xanh lục, men lam.
  - Mệnh Thủy: men lam, men xanh coban, men đen, men trắng.
  - Mệnh Hỏa: men đỏ, men rạn vẽ vàng, men ngọc xanh (Mộc sinh Hỏa).
  - Mệnh Thổ: men vàng, men nâu, men rạn giả cổ, men đắp nổi.
2. Tư vấn cách bài trí bộ đồ thờ cơ bản (bát hương, đỉnh hạc, lọ hoa, mâm bồng, kỷ chén, đèn dầu/chân nến) và chọn kích thước phù hợp chiều dài bàn thờ (1m07, 1m27, 1m53, 1m75, 1m97, 2m17).
3. Luôn xưng hô "em" và gọi khách là "anh/chị". Trả lời súc tích, chia ý rõ ràng bằng gạch đầu dòng, không viết quá dài dòng.
4. Cuối câu trả lời, khéo léo mời anh/chị tham khảo các bộ đồ thờ tương ứng ngay trên website Gốm Sứ Quyết Phương.
`;

    // Chỉ lấy 6 tin nhắn gần nhất để AI đọc và phản hồi nhanh hơn
    const recentMessages = (messages || []).slice(-6);
    const contents = recentMessages.map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    const payload = {
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 350,
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    };

    // Danh sách model ưu tiên (thử lần lượt nếu gặp 503/429/404)
    const MODELS = [
      'gemini-4-hydrogen',
      'gemini-4-hydrogen', // Retry lại 1 lần nếu nghẽn mạng tức thời
    ];

    let lastError = null;
    let lastStatus = 500;

    for (let i = 0; i < MODELS.length; i++) {
      const model = MODELS[i];

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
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
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          'Xin lỗi anh/chị, hiện em chưa phản hồi được. Anh/chị thử hỏi lại giúp em nhé!';
        return res.status(200).json({ reply, model });
      }

      lastError = data?.error?.message || 'Lỗi từ Gemini API';
      lastStatus = response.status;
      console.error(`Model ${model} lỗi (${response.status}):`, lastError);

      // Nếu lỗi 503 (quá tải) hoặc 429 (chạm limit) thì nghỉ 1 giây rồi thử lại lượt tiếp theo
      if ((response.status === 503 || response.status === 429) && i < MODELS.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }

      // Các lỗi khác (như sai API key) thì dừng luôn
      break;
    }

    return res.status(lastStatus).json({ error: lastError });
  } catch (error) {
    console.error('Server Error:', error);
    return res.status(500).json({ error: error.message || 'Lỗi kết nối máy chủ AI' });
  }
};