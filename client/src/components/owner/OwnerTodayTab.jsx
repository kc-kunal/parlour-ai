// Aaj ki bookings ki vertical timeline with Complete, Cancel (with confirm) aur Call buttons
import { useState } from 'react';
import { CheckCircle2, XCircle, Phone, Clock } from 'lucide-react';
import ActionButton from '../ActionButton';

export default function OwnerTodayTab({ appointments, loading, onUpdateStatus }) {
  const [confirmId, setConfirmId] = useState(null);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-28 rounded-2xl bg-pink-100/60 animate-pulse" />
        ))}
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-soft border border-pink-100 text-center text-sm text-muted">
        Aaj koi booking nahi hai 🌸
      </div>
    );
  }

  return (
    <div className="space-y-3 border-l-2 border-pink-200 pl-3 ml-2">
      {appointments.map((item) => (
        <div key={item.id} className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 space-y-3 relative">
          <span className="w-3 h-3 rounded-full bg-primary absolute -left-[21px] top-5 border-2 border-background" />

          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-primary flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{item.time}</span>
              </p>
              <p className="text-sm font-semibold text-text mt-0.5">{item.customerName}</p>
              <p className="text-xs text-muted">
                {item.serviceName} • ₹{item.price}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium capitalize ${
                item.status === 'completed'
                  ? 'bg-success/15 text-success'
                  : item.status === 'cancelled'
                    ? 'bg-gray-100 text-muted'
                    : 'bg-primary-light text-primary'
              }`}
            >
              {item.status}
            </span>
          </div>

          {confirmId === item.id ? (
            <div className="rounded-2xl bg-warning/10 p-3 space-y-2">
              <p className="text-xs font-medium text-text">Kya aap sach me cancel karna chahti hain?</p>
              <div className="grid grid-cols-2 gap-2">
                <ActionButton
                  icon={XCircle}
                  label="Haan, Cancel"
                  variant="primary"
                  onClick={() => {
                    onUpdateStatus(item.id, 'cancelled');
                    setConfirmId(null);
                  }}
                />
                <ActionButton icon={CheckCircle2} label="Nahi" variant="outline" onClick={() => setConfirmId(null)} />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {item.status === 'booked' && (
                <>
                  <ActionButton
                    icon={CheckCircle2}
                    label="Complete"
                    variant="success"
                    onClick={() => onUpdateStatus(item.id, 'completed')}
                    className="px-2 text-xs"
                  />
                  <ActionButton
                    icon={XCircle}
                    label="Cancel"
                    variant="outline"
                    onClick={() => setConfirmId(item.id)}
                    className="px-2 text-xs"
                  />
                </>
              )}
              <a
                href={`tel:${item.customerPhone}`}
                className="min-h-[48px] px-2 rounded-2xl bg-primary-light text-primary text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </a>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
