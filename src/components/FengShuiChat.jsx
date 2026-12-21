import React, { useState, useRef, useEffect } from 'react';

const QUICK_QUESTIONS = [
  'Mệnh Thủy hợp men đồ thờ màu gì?',
  'Bàn thờ 1m53 dùng bát hương phi bao nhiêu?',
  'Cách sắp xếp bộ đồ thờ gia tiên chuẩn?',
];

export default function FengShuiChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isZaloOpen, setIsZaloOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Chào anh/chị! Em là trợ lý phong thủy của Gốm Sứ Quyết Phương. Anh/chị cần tư vấn chọn men theo mệnh hay kích thước bộ đồ thờ ạ?',
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!isZaloOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsZaloOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isZaloOpen]);

  const sendMessage = async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const updatedMessages = [...messages, { role: 'user', text }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Có lỗi xảy ra');
      }

      setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: 'Hiện hệ thống tư vấn đang bận một chút, anh/chị vui lòng thử lại sau nhé!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9999, fontFamily: 'sans-serif' }}>
      {isZaloOpen && (
        <div
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsZaloOpen(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="zalo-contact-title"
            style={{
              position: 'relative',
              width: 430,
              maxWidth: 'calc(100vw - 32px)',
              maxHeight: 'calc(100vh - 32px)',
              overflowY: 'auto',
              padding: 26,
              border: '1px solid rgba(109, 59, 30, 0.12)',
              borderRadius: 24,
              background: 'linear-gradient(180deg, #fff 0%, #fffdfa 100%)',
              boxShadow: '0 24px 80px rgba(24, 16, 12, 0.3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div>
                <div style={{ marginBottom: 6, color: '#a27a45', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em' }}>
                  KẾT NỐI TRỰC TIẾP
                </div>
                <h2 id="zalo-contact-title" style={{ margin: 0, color: '#3e2418', fontSize: 24, lineHeight: 1.25 }}>
                  Liên hệ qua Zalo
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsZaloOpen(false)}
                aria-label="Đóng mã QR Zalo"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: '0 0 36px',
                  width: 36,
                  height: 36,
                  border: 0,
                  borderRadius: '50%',
                  backgroundColor: '#f5f1ed',
                  color: '#6d3b1e',
                  fontSize: 23,
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            </div>
            <p style={{ margin: '10px 0 0', color: '#75665e', fontSize: 14, lineHeight: 1.5 }}>
              Quét mã bằng ứng dụng Zalo để kết bạn và nhận tư vấn nhanh.
            </p>
            <div
              style={{
                width: 'fit-content',
                maxWidth: '100%',
                margin: '18px auto 0',
                padding: 9,
                border: '1px solid #e3eaf5',
                borderRadius: 20,
                background: 'linear-gradient(135deg, #edf4ff, #f8faff)',
                boxShadow: '0 8px 24px rgba(42, 87, 150, 0.08)',
              }}
            >
              <img
                src="/images/zalo-qr-card.png"
                alt="Mã QR Zalo cá nhân của Mai Trần"
                style={{
                  display: 'block',
                  width: 330,
                  maxWidth: 'calc(100vw - 96px)',
                  maxHeight: 'min(54vh, 480px)',
                  objectFit: 'contain',
                  borderRadius: 14,
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginTop: 16,
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: '#faf6f1',
                color: '#705848',
                fontSize: 13,
              }}
            >
              <span style={{ color: '#a27a45', fontSize: 17 }} aria-hidden="true">⌁</span>
              <span>Mở Zalo → Cá nhân → Quét mã QR</span>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div
          style={{
            width: 340,
            maxWidth: 'calc(100vw - 40px)',
            height: 460,
            backgroundColor: '#fff',
            borderRadius: 12,
            boxShadow: '0 8px 28px rgba(0,0,0,0.2)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            marginBottom: 12,
            border: '1px solid #e5d5c5',
          }}
        >
          {/* Header */}
          <div
            style={{
              backgroundColor: '#6d3b1e',
              color: '#fff',
              padding: '12px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontWeight: 'bold', fontSize: 15 }}>Tư Vấn Phong Thủy AI</div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>Gốm Sứ Quyết Phương</div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#fff',
                fontSize: 20,
                cursor: 'pointer',
              }}
              aria-label="Đóng"
            >
              ×
            </button>
          </div>

          {/* Nội dung chat */}
          <div
            style={{
              flex: 1,
              padding: 12,
              overflowY: 'auto',
              backgroundColor: '#faf7f4',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: msg.role === 'user' ? '#6d3b1e' : '#ffffff',
                  color: msg.role === 'user' ? '#fff' : '#333',
                  padding: '8px 12px',
                  borderRadius: 10,
                  maxWidth: '85%',
                  fontSize: 13.5,
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                  boxShadow: msg.role === 'model' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {msg.text}
              </div>
            ))}

            {messages.length === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {QUICK_QUESTIONS.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    style={{
                      textAlign: 'left',
                      fontSize: 12.5,
                      padding: '6px 10px',
                      borderRadius: 8,
                      border: '1px solid #d4b89c',
                      backgroundColor: '#fff',
                      color: '#6d3b1e',
                      cursor: 'pointer',
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div style={{ fontSize: 12.5, color: '#777', fontStyle: 'italic' }}>
                Đang tư vấn...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Ô nhập tin nhắn */}
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              borderTop: '1px solid #e5d5c5',
              padding: 8,
              backgroundColor: '#fff',
              gap: 8,
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về mệnh, màu men, kích thước..."
              style={{
                flex: 1,
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid #d4b89c',
                fontSize: 13.5,
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                backgroundColor: '#6d3b1e',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '0 14px',
                fontSize: 13.5,
                cursor: 'pointer',
                opacity: loading || !input.trim() ? 0.6 : 1,
              }}
            >
              Gửi
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
        <button
          type="button"
          onClick={() => setIsZaloOpen(true)}
          aria-label="Mở mã QR liên hệ Zalo"
          title="Liên hệ Zalo"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            border: 'none',
            borderRadius: 999,
            backgroundColor: '#0068ff',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
          }}
        >
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none">
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3.5A7.5 7.5 0 1 1 20 11.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          Zalo liên hệ
        </button>

        {/* Nút bong bóng mở chat */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          type="button"
          aria-label={isOpen ? 'Đóng tư vấn' : 'Tư vấn phong thủy AI'}
          title={isOpen ? 'Đóng tư vấn' : 'Tư vấn phong thủy AI'}
          style={{
            backgroundColor: '#6d3b1e',
            color: '#fff',
            border: 'none',
            borderRadius: '50%',
            width: 56,
            height: 56,
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
          }}
        >
          {isOpen ? (
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3.5A7.5 7.5 0 1 1 20 11.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}