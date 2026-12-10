// Owner header, Priya AI ON/OFF toggle card aur 3 summary stat cards dikhata hai
import { LogOut, Power, Sparkles } from 'lucide-react';
import ActionButton from '../ActionButton';

// Aaj ki date Asia/Kolkata me format karta hai
function getTodayIstLabel() {
  return new Date().toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function OwnerHeader({ summary, togglingAi, onToggleAi, onLogout }) {
  const aiOn = summary.aiEnabled;
  const attentionCount = summary.needsAttentionCount || 0;

  return (
    <div className="space-y-3">
      {/* Top greeting header */}
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-text">Namaste Didi 👋</h1>
          <p className="text-xs text-muted">{getTodayIstLabel()}</p>
        </div>
        <ActionButton icon={LogOut} label="Logout" variant="outline" onClick={onLogout} className="px-3 py-2 text-xs" />
      </header>

      {/* Big Priya AI toggle card */}
      <section className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-text flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Priya (AI Receptionist)</span>
          </p>
          <p className="text-xs text-muted">
            {aiOn ? 'Priya khud replies aur bookings handle karegi' : 'AI ruki hai, aap khud reply karengi'}
          </p>
        </div>
        <button
          type="button"
          disabled={togglingAi}
          onClick={() => onToggleAi(!aiOn)}
          className={`min-h-[48px] px-4 rounded-2xl text-xs font-semibold text-white flex items-center gap-1.5 shrink-0 transition shadow-soft ${
            aiOn ? 'bg-success' : 'bg-gray-400'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>{aiOn ? 'ON' : 'OFF'}</span>
        </button>
      </section>

      {/* 3 stat cards in a row */}
      <section className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-white p-3 shadow-soft border border-pink-100 text-center">
          <p className="text-xl font-bold text-primary">{summary.todayBookings}</p>
          <p className="text-[11px] text-muted leading-tight mt-0.5">Aaj ki bookings</p>
        </div>

        <div className="rounded-2xl bg-white p-3 shadow-soft border border-pink-100 text-center">
          <p className="text-xl font-bold text-text">{summary.newCustomersThisWeek}</p>
          <p className="text-[11px] text-muted leading-tight mt-0.5">Naye customers (hafte me)</p>
        </div>

        <div
          className={`rounded-2xl p-3 shadow-soft border text-center ${
            attentionCount > 0
              ? 'bg-warning/15 border-warning/40 text-warning animate-pulse'
              : 'bg-white border-pink-100 text-muted'
          }`}
        >
          <p className="text-xl font-bold">{attentionCount}</p>
          <p className="text-[11px] font-medium leading-tight mt-0.5">Dhyan dein</p>
        </div>
      </section>
    </div>
  );
}
