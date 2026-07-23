import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Unit } from '../types';
import { Send, Sparkles, User, RefreshCw, Lightbulb } from 'lucide-react';
import { generateGeminiText } from '../services/gemini';

interface AiAssistantProps {
  currentUnit?: Unit;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ currentUnit }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Xin chào bé! Mình là Trợ lý Easy English (Ms Hien) 🐶 - Đồng hành cùng bạn học Tiếng Anh Lớp 4! ${
        currentUnit
          ? `Bạn đang học Unit ${currentUnit.unit}: "${currentUnit.topic}". Cần cô Hằng/cô Hiền giải thích từ vựng hay cho ví dụ đặt câu gì không?`
          : 'Bạn có thắc mắc gì về 20 Unit Tiếng Anh Lớp 4 Global Success không? Hãy nhắn cho mình nhé!'
      }`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const systemInstruction = `Bạn là "Easy English - Ms Hien" - Ứng dụng trợ lý học tập thông minh, thân thiện, chuyên hỗ trợ học sinh tiểu học (lớp 4) học từ vựng Tiếng Anh theo chương trình Sách giáo khoa Global Success.
Giọng văn: Vui vẻ, khích lệ, kiên nhẫn, sử dụng biểu tượng cảm xúc (emoji) đáng yêu, và DỄ HIỂU ĐỐI VỚI TRẺ EM.
Nhiệm vụ: Giải thích từ vựng Lớp 4, tạo ví dụ đơn giản, sửa lỗi chính tả nhẹ nhàng, đặt câu hỏi đố vui ngắn, khen ngợi động viên khi các bé trả lời đúng hoặc hỏi bài.
Tránh trả lời dài dòng phức tạp. Sử dụng từ ngữ tiếng Việt gần gũi, phối hợp Tiếng Anh đơn giản.`;

      const fullPrompt = `${systemInstruction}\n\n[Ngữ cảnh: Học sinh đang xem ${
        currentUnit ? `Unit ${currentUnit.unit} (${currentUnit.topic})` : 'Danh sách Unit Tiếng Anh 4'
      }]\nHọc sinh hỏi: "${text.trim()}"`;

      const replyText = await generateGeminiText(fullPrompt);

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: replyText || "EduWord 4 đã nhận câu hỏi! Hãy cùng chăm chỉ luyện tập nhé 🌟",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          text: "EduWord 4 rất sẵn sàng giải thích từ vựng và đặt câu giúp bé! Bạn hãy thử hỏi từ vựng như 'doctor', 'swim', hoặc xin câu ví dụ nhé! 🌟",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    currentUnit ? `Cho ví dụ câu tiếng Anh với từ trong Unit ${currentUnit.unit}` : "Cách nói xin chào và giới thiệu tên?",
    "Giải thích cấu trúc 'I can cook' nghĩa là gì?",
    "Mẹo nhớ từ vựng Tiếng Anh Lớp 4 lâu?",
    "Động viên tớ học bài đi EduWord 4!"
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">
      
      {/* Assistant Header Card */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 rounded-3xl p-6 text-white shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl border border-white/30 shrink-0">
            🐶
          </div>
          <div>
            <h3 className="text-lg font-black tracking-tight">Trợ Lý Thông Minh EduWord 4</h3>
            <p className="text-xs text-purple-100 mt-0.5">
              Hỏi đáp từ vựng • Đặt câu tiếng Anh • Giải thích bài học Lớp 4
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Luôn sẵn sàng 24/7</span>
        </div>
      </div>

      {/* Chat Conversation Box */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs h-[450px] flex flex-col overflow-hidden">
        
        {/* Messages List */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${
                m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-purple-600 text-white'
                }`}
              >
                {m.sender === 'user' ? <User className="w-4 h-4" /> : '🐶'}
              </div>

              <div
                className={`max-w-[80%] p-4 rounded-2xl text-xs sm:text-sm space-y-1 shadow-2xs ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                }`}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                <div className={`text-[10px] text-right ${m.sender === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {m.time}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-purple-600 font-semibold bg-purple-50 p-3 rounded-xl max-w-xs">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>EduWord 4 đang suy nghĩ câu trả lời...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-2.5 bg-slate-100 border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 ml-2" />
          {quickPrompts.map((p, i) => (
            <button
              key={i}
              onClick={() => handleSend(p)}
              className="px-3 py-1 bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 text-xs font-semibold rounded-full border border-slate-200 shrink-0 transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Message Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi hoặc từ vựng muốn nhờ EduWord 4 giải thích..."
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Gửi</span>
          </button>
        </form>

      </div>

    </div>
  );
};
