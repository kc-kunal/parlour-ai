// Step 2 & 3: Next 7 IST days chips aur available time slots grid dikhata hai
import { Calendar, Clock, RefreshCw } from 'lucide-react';
import ActionButton from './ActionButton';

// Asia/Kolkata me agle 7 dino ki list banata hai
function buildNextSevenDays(closedDay) {
  const days = [];
  const now = new Date();

  for (let offset = 0; offset < 7; offset += 1) {
    const dateObj = new Date(now.getTime() + offset * 86400000);
    const dateStr = dateObj.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const weekday = dateObj.toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata', weekday: 'long' });
    const shortLabel = dateObj.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    const isClosed = closedDay && weekday.toLowerCase() === closedDay.toLowerCase();
    days.push({ dateStr, shortLabel, isClosed });
  }
  return days;
}

export function DateStep({ closedDay, selectedDate, onSelectDate }) {
  const days = buildNextSevenDays(closedDay);

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">Aane wale 7 dino me se date chunein:</p>
      <div className="grid grid-cols-2 gap-2.5">
        {days.map((day) => (
          <button
            key={day.dateStr}
            type="button"
            disabled={day.isClosed}
            onClick={() => onSelectDate(day.dateStr)}
            className={`min-h-[48px] rounded-2xl px-3 py-3 text-left border flex items-center justify-between gap-2 transition ${
              day.isClosed
                ? 'bg-gray-100 text-muted border-gray-200 opacity-60 cursor-not-allowed'
                : selectedDate === day.dateStr
                  ? 'bg-primary text-white border-primary shadow-soft'
                  : 'bg-white text-text border-pink-100 shadow-soft'
            }`}
          >
            <span className="text-xs font-medium flex items-center gap-1.5">
              <Calendar className="w-4 h-4 shrink-0" />
              <span>{day.shortLabel}</span>
            </span>
            {day.isClosed && <span className="text-[10px] font-semibold">Band</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SlotStep({ slots, loading, errorText, onRetry, onSelectSlot }) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-2.5">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="h-12 rounded-2xl bg-pink-100/60 animate-pulse" />
        ))}
      </div>
    );
  }

  if (errorText) {
    return (
      <div className="rounded-2xl bg-white p-5 shadow-soft text-center space-y-3">
        <p className="text-sm text-warning">{errorText}</p>
        <ActionButton icon={RefreshCw} label="Retry" variant="soft" onClick={onRetry} />
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-5 shadow-soft text-center text-sm text-muted">
        Is din ke saare slots full hain, kripya koi aur date chunein.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {slots.map((slot) => (
        <button
          key={slot}
          type="button"
          onClick={() => onSelectSlot(slot)}
          className="min-h-[48px] rounded-2xl bg-white border border-pink-100 shadow-soft text-xs font-medium text-text flex items-center justify-center gap-1.5 hover:bg-primary hover:text-white transition"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{slot}</span>
        </button>
      ))}
    </div>
  );
}
