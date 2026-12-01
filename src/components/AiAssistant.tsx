import React, { useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { ChatMessage, Order } from '../types/agrirent';
import { backendApi } from '../services/api';

interface AiAssistantProps {
  farmerId: string;
  zoneId: string;
  orders: Order[];
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ farmerId, zoneId, orders }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!text) setInput('');
    setSending(true);

    try {
      const reply = await backendApi.sendAiChat(
        content,
        farmerId || 'anonymous',
        zoneId || 'default_zone'
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: err instanceof Error ? `Error: ${err.message}` : 'AI service unavailable.',
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-4 bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-3 h-fit">
        <div className="text-sm font-semibold text-[#1A211C]">Live farmer context</div>
        <div className="bg-[#F7F7F4] rounded-lg p-3 border border-[#E6E6DF] text-xs space-y-1.5 font-mono">
          <div>Farmer: {farmerId || 'Not signed in'}</div>
          <div>Zone: {zoneId || 'Unassigned'}</div>
          <div>Database orders: {orders.length}</div>
        </div>
      </div>

      <div className="lg:col-span-8 bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] flex flex-col h-[520px]">
        <div className="px-5 py-3.5 border-b border-[#E6E6DF] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#2E5E35] text-white flex items-center justify-center">
            <Bot className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#1A211C]">AI agronomy assistant</div>
            <div className="text-xs text-[#70756D]">Connected to /api/v1/ai/chat</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.length === 0 ? (
            <div className="text-center text-xs text-[#70756D] py-12">
              Ask a question to query the live AI service.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#2E5E35] text-white'
                      : 'bg-[#F7F7F4] border border-[#E6E6DF] text-[#1A211C]'
                  }`}
                >
                  <p>{m.content}</p>
                  <span
                    className={`text-[10px] font-mono block mt-1 ${
                      m.role === 'user' ? 'text-white/75' : 'text-[#70756D]'
                    }`}
                  >
                    {m.timestamp}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-3.5 border-t border-[#E6E6DF] flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void handleSend()}
            placeholder="Ask about crops, weather, or bookings"
            className="flex-1 h-9 text-xs border border-[#E6E6DF] rounded-lg px-3 focus:outline-none focus:border-[#2E5E35]"
          />
          <button
            onClick={() => void handleSend()}
            disabled={sending}
            className="h-9 px-4 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};
