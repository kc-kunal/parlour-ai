// Walk-in QR code aur quick share screen customers ke liye
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Copy, Check, MessageCircle } from 'lucide-react';
import ActionButton from '../components/ActionButton';

export default function QrPage({ parlourName }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const appUrl = window.location.origin;

  // App ka URL clipboard me copy karta hai
  async function handleCopyLink() {
    await navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white p-6 shadow-soft text-center space-y-4">
        <div className="w-32 h-32 mx-auto rounded-2xl bg-primary-light text-primary flex items-center justify-center">
          <QrCode className="w-20 h-20" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-text">Scan &amp; Connect</h2>
          <p className="text-sm text-muted mt-1">
            Share {parlourName} link with walk-in customers for instant chat &amp; booking.
          </p>
        </div>

        <div className="rounded-2xl bg-background border border-pink-100 p-3 text-xs text-muted break-all">
          {appUrl}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            icon={copied ? Check : Copy}
            label={copied ? 'Copied' : 'Copy Link'}
            variant="soft"
            onClick={handleCopyLink}
          />
          <ActionButton
            icon={MessageCircle}
            label="Open Chat"
            onClick={() => navigate('/chat')}
          />
        </div>
      </section>
    </div>
  );
}
