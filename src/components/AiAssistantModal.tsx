import { useState, type FormEvent } from 'react';
import { Bot, Send, X } from 'lucide-react';
import { api } from '../api';
import type { HistoricalFigure } from '../types';

interface AiAssistantModalProps {
  figure: HistoricalFigure;
  token: string;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
}

export function AiAssistantModal({ figure, token, onClose }: AiAssistantModalProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'intro',
      sender: 'assistant',
      text: `Assalomu alaykum! Men ${figure.name} (${figure.yearsDisplay}) hayoti, davlati va tarixiy merosi bo‘yicha savollaringizga javob berishga tayyorman.`,
    },
  ]);

  const suggestedPrompts = [
    `${figure.name}ning eng katta tarixiy xizmati nima edi?`,
    `${figure.name} davrida ilm-fan va madaniyat qanday rivojlangan?`,
    `${figure.name} haqida kam ma’lum bo‘lgan qiziqarli fakt aytib bering.`,
  ];

  const sendQuestion = async (textToAsk: string) => {
    const trimmed = textToAsk.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setLoading(true);

    try {
      const res = await api.askAiAssistant(token, figure.id, trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: res.answer,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Javob olishda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(question);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl bg-[#071B34] border border-[#F5C978]/25 rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#F5C978]/15 border border-[#F5C978]/30 flex items-center justify-center text-[#F5C978] shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                AI Yordamchi · {figure.name}
              </h3>
              <p className="text-xs text-[#94A3B8] truncate">
                Tarixiy manbalar asosida tezkor savol-javob
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-[#F5C978] text-[#031225] font-medium'
                    : 'bg-[#031225] border border-white/10 text-[#F8FAFC]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 bg-[#031225] border border-white/10 text-sm text-[#94A3B8]">
                Tarixiy ma’lumotlar tahlil qilinmoqda...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-400/30 px-4 py-3 text-xs text-red-200">
              {error}
            </div>
          )}

          {messages.length === 1 && (
            <div className="pt-2 space-y-2">
              <p className="text-xs text-[#94A3B8]">Tezkor savollar:</p>
              <div className="flex flex-col gap-2">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendQuestion(prompt)}
                    className="text-left text-xs sm:text-sm text-[#CBD5E1] hover:text-[#F5C978] bg-[#031225] hover:bg-[#0B2342] border border-white/10 hover:border-[#F5C978]/30 rounded-xl px-3.5 py-2.5 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-white/10 flex items-center gap-2.5 bg-[#031225]/60 rounded-b-2xl"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={`${figure.name} haqida savolingizni yozing...`}
            className="flex-1 h-11 px-4 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="h-11 px-4 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm inline-flex items-center gap-2 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Yuborish</span>
          </button>
        </form>
      </div>
    </div>
  );
}
