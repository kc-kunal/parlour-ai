// Backend API calls aur localStorage customer profile helpers

const CUSTOMER_KEY = 'parlour_customer';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Relative API path ko VITE_API_URL ke saath jodta hai
export function buildApiUrl(path) {
  return `${API_BASE}${path}`;
}

// Response JSON hai ya HTML fallback (jaise static host par) check karke parse karta hai
export async function parseApiJson(response, defaultError) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Backend server se JSON response nahi mila. Kripya API URL check karein.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || defaultError);
  }
  return data;
}

// Saved customer profile ko localStorage se safely padhta hai
export function getSavedCustomer() {
  try {
    const raw = localStorage.getItem(CUSTOMER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.name && /^\d{10}$/.test(parsed?.phone)) {
      return parsed;
    }
    return null;
  } catch (error) {
    return null;
  }
}

// Customer name aur phone ko localStorage me safely save karta hai
export function saveCustomer(customer) {
  try {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
  } catch (error) {
    // Storage blocked hone par app bina crash ke chalega
  }
}

// Parlour ki public settings aur isOpenNow status server se laata hai
export async function fetchPublicSettings() {
  const response = await fetch(buildApiUrl('/api/settings/public'));
  return await parseApiJson(response, 'Parlour details abhi load nahi ho payi.');
}

// Active services list server se laata hai
export async function fetchServices() {
  const response = await fetch(buildApiUrl('/api/services'));
  const data = await parseApiJson(response, 'Services list load nahi ho payi, dobara try karein.');
  return data.services || [];
}

// Selected date aur service ke available slots laata hai
export async function fetchAvailableSlots(date, serviceId) {
  const query = new URLSearchParams({ date, serviceId }).toString();
  const response = await fetch(buildApiUrl(`/api/slots?${query}`));
  return await parseApiJson(response, 'Slots load nahi ho paye, thodi der me try karein.');
}

// Nayi appointment /api/book par save karta hai
export async function createBooking(payload) {
  const response = await fetch(buildApiUrl('/api/book'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return await parseApiJson(response, 'Booking nahi ho payi, dobara try karein.');
}

// AI chat ke liye customer ka phone, name aur message bhejta hai
export async function sendChatMessage({ phone, name, message }) {
  const response = await fetch(buildApiUrl('/api/chat'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, name, message }),
  });
  return await parseApiJson(response, 'Priya se abhi connect nahi ho paya.');
}
