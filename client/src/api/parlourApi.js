// Backend API calls aur localStorage customer profile helpers

const CUSTOMER_KEY = 'parlour_customer';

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
  const response = await fetch('/api/settings/public');
  if (!response.ok) {
    throw new Error('Parlour details abhi load nahi ho payi.');
  }
  return await response.json();
}

// Active services list server se laata hai
export async function fetchServices() {
  const response = await fetch('/api/services');
  if (!response.ok) {
    throw new Error('Services list load nahi ho payi, dobara try karein.');
  }
  const data = await response.json();
  return data.services || [];
}

// Selected date aur service ke available slots laata hai
export async function fetchAvailableSlots(date, serviceId) {
  const query = new URLSearchParams({ date, serviceId }).toString();
  const response = await fetch(`/api/slots?${query}`);
  if (!response.ok) {
    throw new Error('Slots load nahi ho paye, thodi der me try karein.');
  }
  return await response.json();
}

// Nayi appointment /api/book par save karta hai
export async function createBooking(payload) {
  const response = await fetch('/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Booking nahi ho payi, dobara try karein.');
  }
  return data;
}

// AI chat ke liye customer ka phone, name aur message bhejta hai
export async function sendChatMessage({ phone, name, message }) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, name, message }),
  });
  if (!response.ok) {
    throw new Error('Priya se abhi connect nahi ho paya.');
  }
  return await response.json();
}

// Owner dashboard ke liye saari bookings laata hai
export async function fetchBookings(ownerPin) {
  const response = await fetch('/api/bookings', {
    headers: { 'x-owner-pin': ownerPin },
  });
  if (!response.ok) {
    throw new Error('Bookings load nahi ho payi.');
  }
  return await response.json();
}

// Owner PIN verify karta hai dashboard unlock karne ke liye
export async function verifyOwnerPin(pin) {
  const response = await fetch('/api/owner/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });
  return response.ok;
}
