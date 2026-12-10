// Parlour contact page: Call Didi, WhatsApp link, address aur timings
import { Phone, MessageCircle, MapPin, Clock } from 'lucide-react';

// 10-digit Indian phone ke aage WhatsApp ke liye 91 lagata hai
function formatWhatsAppPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export default function ContactPage({ settings, loading }) {
  const whatsappText = encodeURIComponent('Namaste, mujhe appointment ke baare me baat karni hai');
  const waPhone = formatWhatsAppPhone(settings.ownerPhone);
  const waLink = waPhone ? `https://wa.me/${waPhone}?text=${whatsappText}` : '#';

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-32 rounded-2xl bg-pink-100/60 animate-pulse" />
        <div className="h-28 rounded-2xl bg-pink-100/60 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white p-5 shadow-soft border border-pink-100 space-y-3">
        <h2 className="text-lg font-semibold text-text">{settings.parlourName}</h2>
        <p className="text-sm text-muted">
          Koi bhi sawal ya special booking ke liye Didi se seedha baat karein.
        </p>

        <div className="grid grid-cols-1 gap-3 pt-1">
          <a
            href={settings.ownerPhone ? `tel:${settings.ownerPhone}` : '#'}
            className="min-h-[48px] px-4 py-3 rounded-2xl bg-primary text-white font-medium text-sm flex items-center justify-center gap-2 shadow-soft"
          >
            <Phone className="w-5 h-5" />
            <span>Call Didi ({settings.ownerPhone || 'N/A'})</span>
          </a>

          <a
            href={waLink}
            target="_blank"
            rel="noreferrer"
            className="min-h-[48px] px-4 py-3 rounded-2xl bg-success text-white font-medium text-sm flex items-center justify-center gap-2 shadow-soft"
          >
            <MessageCircle className="w-5 h-5" />
            <span>WhatsApp Didi</span>
          </a>
        </div>
      </section>

      {/* Parlour address aur timings */}
      <section className="rounded-2xl bg-white p-5 shadow-soft border border-pink-100 space-y-3">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-medium text-muted">Address</p>
            <p className="text-sm text-text">{settings.address || 'Bhopal, Madhya Pradesh'}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-medium text-muted">Timings</p>
            <p className="text-sm text-text">
              {settings.openTime} - {settings.closeTime} ({settings.closedDay} Band)
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
