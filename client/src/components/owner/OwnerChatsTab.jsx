// Owner Chats tab: customer list aur tap karne par read-only conversation bubbles
import { useState } from 'react';
import { ArrowLeft, MessageSquare, Sparkles } from 'lucide-react';
import ActionButton from '../ActionButton';
import { fetchOwnerChatHistory } from '../../api/ownerApi';

export default function OwnerChatsTab({ chats, loading, pin }) {
  const [selectedChat, setSelectedChat] = useState(null);
  const [loadingThread, setLoadingThread] = useState(false);

  // Customer ki poori conversation history server se laata hai
  async function openCustomerChat(phone) {
    setLoadingThread(true);
    try {
      const data = await fetchOwnerChatHistory(pin, phone);
      setSelectedChat(data);
    } finally {
      setLoadingThread(false);
    }
  }

  if (loading || loadingThread) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-16 rounded-2xl bg-pink-100/60 animate-pulse" />
        ))}
      </div>
    );
  }

  if (selectedChat) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <ActionButton icon={ArrowLeft} label="Peeche" variant="outline" onClick={() => setSelectedChat(null)} />
          <div className="text-right">
            <p className="text-sm font-semibold text-text">{selectedChat.customerName}</p>
            <p className="text-xs text-muted">{selectedChat.phone}</p>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl bg-background p-3 border border-pink-100 max-h-[420px] overflow-y-auto">
          {selectedChat.messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-primary-light text-primary flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-sm shadow-soft max-w-[82%] ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-br-sm'
                    : 'bg-white text-text border border-pink-100 rounded-bl-sm'
                }`}
              >
                <p className={`text-[10px] font-semibold mb-0.5 ${msg.role === 'user' ? 'text-pink-100' : 'text-primary'}`}>
                  {msg.role === 'user' ? 'Customer' : 'Priya (AI)'}
                </p>
                <p className="leading-relaxed whitespace-pre-line">{msg.message}</p>
                <span className={`block text-[10px] mt-1 text-right ${msg.role === 'user' ? 'text-pink-100' : 'text-muted'}`}>
                  {msg.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-soft border border-pink-100 text-center text-sm text-muted">
        Abhi koi customer chat nahi hai.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {chats.map((chat) => (
        <button
          key={chat.phone}
          type="button"
          onClick={() => openCustomerChat(chat.phone)}
          className="w-full min-h-[48px] rounded-2xl bg-white p-3.5 shadow-soft border border-pink-100 text-left flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-primary shrink-0" />
              <span className="truncate">{chat.customerName} ({chat.phone})</span>
            </p>
            <p className="text-xs text-muted truncate mt-0.5">{chat.lastMessage}</p>
          </div>
          <span className="text-[10px] text-muted shrink-0">{chat.lastMessageTime}</span>
        </button>
      ))}
    </div>
  );
}
