// Hàm tư vấn dự phòng chuẩn phong thủy khi AI bị 503 / quá tải
function getFallbackReply(userText = '') {
  const text = userText.toLowerCase();

  if (text.includes('thủy') || text.includes('thuy')) {
    return `Dạ, với gia chủ **mệnh Thủy**, em gợi ý anh/chị chọn các dòng men hợp phong thủy sau ạ:
- **Men lam / xanh coban:** màu bản mệnh, giúp thu hút tài lộc và bình an.
- **Men trắng / men kem:** hành Kim (Kim sinh Thủy), rất vượng khí cho bàn thờ.
- **Men đen / men rạn cổ:** tạo vẻ trang nghiêm, cổ kính.

Anh/chị có thể tham khảo các bộ đồ thờ **Men Lam** và **Men Rạn** ngay trên website **Gốm Sứ Quyết Phương**, hoặc nhắn Zalo **0913 767 574** để bên em tư vấn kỹ theo kích thước bàn thờ nhé!`;
  }

  if (text.includes('kim')) {
    return `Dạ, gia chủ **mệnh Kim** rất hợp với các dòng men:
- **Men trắng / men kem:** tương hợp bản mệnh, thanh tịnh và sang trọng.
- **Men rạn cổ / dát vàng, vẽ vàng:** tăng vượng khí và tài lộc.

Anh/chị tham khảo các mẫu đồ thờ **Men Trắng, Men Rạn vẽ vàng** tại **Gốm Sứ Quyết Phương** hoặc liên hệ Zalo **0913 767 574** để em hỗ trợ chọn bộ phù hợp ạ!`;
  }

  if (text.includes('mộc') || text.includes('moc')) {
    return `Dạ, gia chủ **mệnh Mộc** nên ưu tiên các dòng men:
- **Men ngọc / xanh rêu / xanh lục:** màu bản mệnh, mang lại sinh khí dồi dào.
- **Men lam:** hành Thủy (Thủy sinh Mộc), cực kỳ tốt cho gia đạo.

Mời anh/chị xem thêm các bộ đồ thờ **Men Ngọc, Men Lam** trên **Gốm Sứ Quyết Phương**, hoặc gọi/Zalo **0913 767 574** để bên em tư vấn chi tiết ạ!`;
  }

  if (text.includes('hỏa') || text.includes('hoa')) {
    return `Dạ, với **mệnh Hỏa**, anh/chị có thể chọn:
- **Men đỏ / men rạn vẽ vàng:** màu bản mệnh, rực rỡ và ấm cúng.
- **Men ngọc xanh:** hành Mộc (Mộc sinh Hỏa), rất vượng tài lộc.

Anh/chị tham khảo các bộ đồ thờ tại **Gốm Sứ Quyết Phương** hoặc liên hệ Zalo **0913 767 574** để bên em tư vấn bộ chuẩn phong thủy nhé!`;
  }

  if (text.includes('thổ') || text.includes('tho')) {
    return `Dạ, gia chủ **mệnh Thổ** cực kỳ hợp với:
- **Men vàng / men nâu:** màu bản mệnh, vững chãi và sung túc.
- **Men rạn giả cổ / men đắp nổi:** tạo sự trang nghiêm, bền vững cho không gian thờ.

Mời anh/chị xem các mẫu đồ thờ **Men Rạn, Đắp Nổi** ngay trên **Gốm Sứ Quyết Phương**, hoặc nhắn Zalo **0913 767 574** để em tư vấn kích thước ạ!`;
  }

  if (text.includes('kích thước') || text.includes('kich thuoc') || text.includes('bàn thờ') || text.includes('1m')) {
    return `Dạ, tùy chiều dài bàn thờ mà anh/chị chọn bộ đồ thờ cho cân đối:
- **1m07 – 1m27:** chọn bát hương phi 14–16cm, bộ đồ thờ gọn nhẹ.
- **1m53 – 1m75:** chọn bát hương phi 16–18cm, đủ bộ cơ bản.
- **1m97 – 2m17:** chọn bát hương phi 18–20cm trở lên, có thể thêm đỉnh hạc.

Anh/chị nhắn kích thước bàn thờ chính xác qua Zalo **0913 767 574** hoặc để lại câu hỏi tại đây để bên em báo combo chuẩn nhất nhé!`;
  }

  return `Dạ, hiện em có thể tư vấn nhanh giúp anh/chị về **chọn màu men theo mệnh (Kim, Mộc, Thủy, Hỏa, Thổ)** và **kích thước bộ đồ thờ chuẩn bàn thờ (1m07 – 2m17)**. Anh/chị đang quan tâm mệnh nào hoặc cần tư vấn trực tiếp có thể nhắn Zalo **0913 767 574** để **Gốm Sứ Quyết Phương** hỗ trợ ngay ạ!`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  const { messages } = body;
  const recentMessages = (messages || []).slice(-6);
  const lastUserMessage = [...recentMessages].reverse().find((m) => m.role === 'user')?.text || '';

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(200).json({ reply: getFallbackReply(lastUserMessage), source: 'fallback' });
    }

    const systemPrompt = `Bạn là chuyên gia tư vấn phong thủy đồ thờ của "Cửa Hàng Gốm Sứ Quyết Phương" (gomsuquyetphuong.online, Zalo: 0913 767 574).
Tư vấn ngắn gọn, lịch sự, xưng "em" gọi "anh/chị", chia gạch đầu dòng dễ đọc:
- Mệnh Kim: men trắng, men kem, men rạn cổ, dát/vẽ vàng.
- Mệnh Mộc: men ngọc, xanh rêu, xanh lục, men lam.
- Mệnh Thủy: men lam, xanh coban, men đen, men trắng.
- Mệnh Hỏa: men đỏ, men rạn vẽ vàng, men ngọc xanh.
- Mệnh Thổ: men vàng, men nâu, men rạn giả cổ, đắp nổi.
- Kích thước bàn thờ: 1m07, 1m27, 1m53, 1m75, 1m97, 2m17.`;

    const historyText = recentMessages
      .map((msg) => `${msg.role === 'user' ? 'Khách' : 'Tư vấn viên'}: ${msg.text}`)
      .join('\n');

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'gemini-4-hydrogen',
          input: `${systemPrompt}\n\n${historyText}\n\nTrả lời ngắn gọn câu hỏi mới nhất của Khách.`,
        }),
      }
    );

    const data = await response.json();

    if (response.ok) {
      const reply =
        data?.outputs?.[data.outputs.length - 1]?.text ||
        data?.output?.text ||
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        data?.text;

      if (reply) {
        return res.status(200).json({ reply, source: 'gemini' });
      }
    }

    // Nếu Gemini lỗi 503/429/404 -> tự trả lời dự phòng luôn, không để khách thấy lỗi
    console.error('Gemini lỗi, chuyển sang fallback:', response.status, data?.error?.message);
    return res.status(200).json({ reply: getFallbackReply(lastUserMessage), source: 'fallback' });
  } catch (error) {
    console.error('Server Error, chuyển sang fallback:', error);
    return res.status(200).json({ reply: getFallbackReply(lastUserMessage), source: 'fallback' });
  }
};