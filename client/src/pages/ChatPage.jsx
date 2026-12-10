// WhatsApp-style AI chat screen with quick chips, session history aur voice mode
import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Mic, MicOff, Tag, CalendarPlus, ListChecks, Clock } from 'lucide-react';
import ActionButton from '../components/ActionButton';
import { sendChatMessage } from '../api/parlourApi';
import { useVoice } from '../hooks/useVoice';

const CHAT_SESSION_KEY = 'parlour_chat_session';

const quickChips = [
  { label: 'Price list', icon: Tag },
  { label: 'Book karna hai', icon: CalendarPlus },
  { label: 'Mere appointments', icon: ListChecks },
  { label: 'Timing', icon: Clock },
];

// Abhi ka short time string (HH:MM) banata hai
function formatNowTime() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// SessionStorage se pichli chat history padhta hai
function loadSessionMessages(customerName) {
  try {
    const raw = sessionStorage.getItem(CHAT_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (error) {
    // Fallback starter message use hoga
  }
  return [
    {
      role: 'assistant',
      text: `Namaste ${customerName}! Main Priya hoon, aapki kaise madad kar sakti hoon?`,
      time: formatNowTime(),
    },
  ];
}

export default function ChatPage({ customer }) {
  const [messages, setMessages] = useState(() => loadSessionMessages(customer.name));
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef(null);

  // Messages badalne par sessionStorage save aur auto-scroll karta hai
  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_SESSION_KEY, JSON.stringify(messages));
    } catch (error) {
      // Storage blocked hone par ignore karta hai
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  // Text ya voice transcript ko /api/chat par bhej kar reply dikhata hai
  async function sendTextMessage(text) {
    const clean = text.trim();
    if (!clean || isSending) return null;

    const userMsg = { role: 'user', text: clean, time: formatNowTime() };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsSending(true);

    try {
      const data = await sendChatMessage({ phone: customer.phone, name: customer.name, message: clean });
      const botMsg = { role: 'assistant', text: data.reply, time: formatNowTime() };
      setMessages((prev) => [...prev, botMsg]);
      return data.reply;
    } catch (error) {
      const fallback = 'Network me thodi dikkat hai, kripya dobara try karein.';
      setMessages((prev) => [...prev, { role: 'assistant', text: fallback, time: formatNowTime() }]);
      return fallback;
    } finally {
      setIsSending(false);
    }
  }

  const { isSupported, voiceState, startListening } = useVoice({ onTranscript: sendTextMessage });

  return (
    <div className="flex flex-col gap-2.5 h-[calc(100vh-168px)]">
      {/* Voice status banner */}
      {voiceState !== 'idle' && (
        <div className="rounded-2xl bg-primary-light text-primary px-3 py-2 text-xs font-medium text-center">
          {voiceState === 'listening' && 'Sun rahi hoon...'}
          {voiceState === 'thinking' && 'Soch rahi hoon...'}
          {voiceState === 'speaking' && 'Priya bol rahi hoon...'}
        </div>
      )}

      {/* WhatsApp-like message bubbles */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-primary-light text-primary flex items-center justify-center shrink-0">
                <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
              </div>
            )}
            <div
              className={`rounded-2xl px-3.5 py-2.5 text-sm shadow-soft max-w-[80%] ${
                msg.role === 'user'
                  ? 'bg-primary text-white rounded-br-sm'
                  : 'bg-white text-text border border-pink-100 rounded-bl-sm'
              }`}
            >
              <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
              <span className={`block text-[10px] mt-1 text-right ${msg.role === 'user' ? 'text-pink-100' : 'text-muted'}`}>
                {msg.time}
              </span>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary-light text-primary flex items-center justify-center">
              <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
            </div>
            <div className="rounded-2xl bg-white border border-pink-100 px-4 py-3 shadow-soft flex gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0.15s]" />
              <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0.3s]" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick chips above input */}
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {quickChips.map((chip) => {
          const Icon = chip.icon;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => sendTextMessage(chip.label)}
              disabled={isSending}
              className="min-h-[48px] px-3 rounded-2xl bg-white border border-pink-100 text-xs font-medium text-text shrink-0 flex items-center gap-1.5 shadow-soft"
            >
              <Icon aria-hidden="true" className="w-3.5 h-3.5 text-primary" />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Input bar with send and optional voice mic button */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          sendTextMessage(inputText);
        }}
        className="flex items-center gap-1.5 w-full"
      >
        <input
          type="text"
          value={inputText}
          onChange={(event) => setInputText(event.target.value)}
          placeholder="Message likhein..."
          className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-2xl bg-white border border-pink-100 text-sm text-text focus:outline-none focus:border-primary shadow-soft"
        />

        {isSupported && (
          <button
            type="button"
            onClick={startListening}
            className={`min-h-[48px] px-3 rounded-full shrink-0 flex items-center justify-center gap-1 text-xs font-medium shadow-soft transition ${
              voiceState === 'listening'
                ? 'bg-warning text-white animate-pulse'
                : 'bg-primary-light text-primary'
            }`}
          >
            {voiceState === 'listening' ? <MicOff aria-hidden="true" className="w-4 h-4" /> : <Mic aria-hidden="true" className="w-4 h-4" />}
            <span>{voiceState === 'listening' ? 'Stop' : 'Mic'}</span>
          </button>
        )}

        <ActionButton
          type="submit"
          icon={Send}
          label="Send"
          disabled={isSending || !inputText.trim()}
          className="px-3 shrink-0"
        />
      </form>
    </div>
  );
}
