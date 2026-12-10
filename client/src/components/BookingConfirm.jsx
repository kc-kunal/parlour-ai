// Step 4: Booking confirm card aur success calendar summary screen dikhata hai
import { CalendarCheck, CheckCircle2, CalendarPlus, Home } from 'lucide-react';
import ActionButton from './ActionButton';

// Booking ke liye .ics calendar file download karta hai
function downloadCalendarEvent(booking, service, parlourName) {
  const cleanDate = booking.date.replace(/-/g, '');
  const cleanTime = booking.time.replace(':', '') + '00';
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${service.name} at ${parlourName}`,
    `DTSTART;TZID=Asia/Kolkata:${cleanDate}T${cleanTime}`,
    `DESCRIPTION:Appointment confirmed at ${parlourName}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `parlour-${booking.date}.ics`;
  link.click();
}

export function ConfirmCard({ service, date, time, customer, isSaving, errorText, onConfirm }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-soft border border-pink-100 space-y-4">
      <h3 className="text-base font-semibold text-text">Details Confirm Karein</h3>

      <div className="rounded-2xl bg-background p-4 space-y-2 text-sm border border-pink-100">
        <p><span className="text-muted">Service:</span> <strong>{service.name}</strong> (₹{service.price})</p>
        <p><span className="text-muted">Date &amp; Time:</span> <strong>{date}</strong> • <strong>{time}</strong></p>
        <p><span className="text-muted">Customer:</span> {customer.name} ({customer.phone})</p>
      </div>

      {errorText && <p className="text-xs text-warning font-medium">{errorText}</p>}

      <ActionButton
        icon={CalendarCheck}
        label={isSaving ? 'Book ho raha hai...' : 'Booking Confirm Karein'}
        onClick={onConfirm}
        disabled={isSaving}
        className="w-full"
      />
    </div>
  );
}

export function BookingSuccess({ booking, service, parlourName, onReset, onGoHome }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft border border-pink-100 text-center space-y-4">
      <div className="w-16 h-16 mx-auto rounded-full bg-success/15 text-success flex items-center justify-center">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-text">Booking Pakki Ho Gayi!</h3>
        <p className="text-sm text-muted mt-1">
          {service.name} • {booking.date} at {booking.time}
        </p>
      </div>

      <div className="rounded-2xl bg-primary-light/50 p-3.5 text-xs text-text">
        Ghar pe calendar me add karein taaki time yaad rahe.
      </div>

      <ActionButton
        icon={CalendarPlus}
        label="Calendar me Add Karein"
        variant="soft"
        onClick={() => downloadCalendarEvent(booking, service, parlourName)}
        className="w-full"
      />

      <div className="grid grid-cols-2 gap-3">
        <ActionButton icon={CalendarCheck} label="Aur Book" variant="outline" onClick={onReset} />
        <ActionButton icon={Home} label="Home" onClick={onGoHome} />
      </div>
    </div>
  );
}
