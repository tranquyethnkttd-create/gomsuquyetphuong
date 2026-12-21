import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const QUICK_QUESTIONS = [
  'Mệnh Thủy hợp men đồ thờ màu gì?',
  'Bàn thờ 1m53 dùng bát hương phi bao nhiêu?',
  'Cách sắp xếp bộ đồ thờ gia tiên chuẩn?',
];
const ZALO_CONTACT_URL = 'https://zalo.me/0913767574';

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
              width: 360,
              maxWidth: '100%',
              padding: '28px 24px 24px',
              borderRadius: 18,
              backgroundColor: '#fff',
              boxShadow: '0 12px 40px rgba(0,0,0,0.28)',
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => setIsZaloOpen(false)}
              aria-label="Đóng mã QR Zalo"
              style={{
                position: 'absolute',
                top: 10,
                right: 12,
                border: 0,
                background: 'transparent',
                color: '#666',
                fontSize: 24,
                cursor: 'pointer',
              }}
            >
              ×
            </button>
            <h2 id="zalo-contact-title" style={{ margin: '0 0 8px', color: '#173f8f', fontSize: 21 }}>
              Liên hệ Zalo
            </h2>
            <p style={{ margin: '0 0 18px', color: '#666', fontSize: 14 }}>
              Quét mã để trò chuyện với Gốm Sứ Quyết Phương
            </p>
            <div style={{ display: 'inline-block', padding: 10, border: '1px solid #e8e8e8', borderRadius: 12 }}>
              <QRCodeSVG value={ZALO_CONTACT_URL} size={220} level="M" />
            </div>
            <p style={{ margin: '16px 0 14px', color: '#333', fontWeight: 600 }}>
              Zalo: 0913 767 574
            </p>
            <a
              href={ZALO_CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                padding: '10px 20px',
                borderRadius: 8,
                backgroundColor: '#0068ff',
                color: '#fff',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Mở Zalo
            </a>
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