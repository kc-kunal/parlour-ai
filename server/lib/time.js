// Asia/Kolkata timezone me dates aur times parse aur format karne ke helpers

const IST_ZONE = 'Asia/Kolkata';

// Abhi ka date, time aur weekday IST me return karta hai
export function getIstNow() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-CA', { timeZone: IST_ZONE });
  const timeStr = now.toLocaleTimeString('en-GB', {
    timeZone: IST_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const dayName = now.toLocaleDateString('en-US', {
    timeZone: IST_ZONE,
    weekday: 'long',
  });

  return { now, dateStr, timeStr, dayName };
}

// YYYY-MM-DD aur HH:MM ko IST Date object me badalta hai
export function parseIstDateTime(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00+05:30`);
}

// Kisi bhi ISO ya "YYYY-MM-DD HH:MM" string ko IST Date me parse karta hai
export function parseFlexibleIst(inputStr) {
  const clean = String(inputStr || '').trim();
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(clean)) {
    const normalized = clean.replace(' ', 'T');
    const withSeconds = normalized.length === 16 ? `${normalized}:00` : normalized;
    return new Date(`${withSeconds}+05:30`);
  }
  return new Date(clean);
}

// Date object ko IST YYYY-MM-DD aur HH:MM strings me format karta hai
export function formatIstParts(dateObj) {
  const date = dateObj.toLocaleDateString('en-CA', { timeZone: IST_ZONE });
  const time = dateObj.toLocaleTimeString('en-GB', {
    timeZone: IST_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return { date, time };
}

// Kisi date string (YYYY-MM-DD) ke IST start aur end timestamps deta hai
export function getIstDayBounds(dateStr) {
  return {
    dayStart: new Date(`${dateStr}T00:00:00+05:30`),
    dayEnd: new Date(`${dateStr}T23:59:59.999+05:30`),
    dayName: new Date(`${dateStr}T12:00:00+05:30`).toLocaleDateString('en-US', {
      timeZone: IST_ZONE,
      weekday: 'long',
    }),
  };
}
