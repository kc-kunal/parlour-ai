// Dhyan dein tab: escalated customers list with Call, WhatsApp aur Ho gaya buttons
import { Phone, MessageCircle, Check } from 'lucide-react';
import ActionButton from '../ActionButton';

// 10-digit phone ke aage WhatsApp ke liye 91 lagata hai
function formatWaPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

export default function OwnerAttentionTab({ items, loading, onResolve }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((n) => (
          <div key={n} className="h-28 rounded-2xl bg-pink-100/60 animate-pulse" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-soft border border-pink-100 text-center text-sm text-muted">
        Sab theek hai, koi pending nahi ✨
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.phone} className="rounded-2xl bg-white p-4 shadow-soft border border-warning/30 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-text">{item.customerName}</p>
            <span className="text-xs text-muted">{item.phone}</span>
          </div>
          <p className="text-xs text-text bg-warning/10 rounded-xl p-2.5">{item.lastMessage}</p>

          <div className="grid grid-cols-3 gap-2">
            <a
              href={`tel:${item.phone}`}
              className="min-h-[48px] px-2 rounded-2xl bg-primary-light text-primary text-xs font-medium flex items-center justify-center gap-1.5"
            >
              <Phone className="w-4 h-4" />
              <span>Call</span>
            </a>

            <a
              href={`https://wa.me/${formatWaPhone(item.phone)}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[48px] px-2 rounded-2xl bg-success text-white text-xs font-medium flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            <ActionButton
              icon={Check}
              label="Ho gaya"
              variant="outline"
              onClick={() => onResolve(item.phone)}
              className="px-1.5 text-xs whitespace-nowrap"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
