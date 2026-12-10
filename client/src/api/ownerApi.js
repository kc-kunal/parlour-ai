// Owner dashboard ke liye protected API calls aur sessionStorage PIN helpers
import { buildApiUrl, parseApiJson } from './parlourApi';

const OWNER_PIN_KEY = 'owner_pin';

// SessionStorage se saved owner PIN safely padhta hai
export function getSavedOwnerPin() {
  try {
    return sessionStorage.getItem(OWNER_PIN_KEY) || '';
  } catch (error) {
    return '';
  }
}

// Owner PIN ko sessionStorage me safely save karta hai
export function saveOwnerPin(pin) {
  try {
    sessionStorage.setItem(OWNER_PIN_KEY, pin);
  } catch (error) {
    // Storage blocked hone par ignore karta hai
  }
}

// Logout par sessionStorage se owner PIN hatata hai
export function clearOwnerPin() {
  try {
    sessionStorage.removeItem(OWNER_PIN_KEY);
  } catch (error) {
    // Ignore
  }
}

// x-owner-pin header ke saath protected request bhejta hai
async function ownerFetch(url, pin, options = {}) {
  const response = await fetch(buildApiUrl(url), {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-owner-pin': pin,
      ...(options.headers || {}),
    },
  });
  try {
    return await parseApiJson(response, 'Request fail ho gayi');
  } catch (error) {
    error.status = response.status;
    throw error;
  }
}

// Owner PIN verify karta hai
export async function ownerLogin(pin) {
  const response = await fetch(buildApiUrl('/api/owner/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });
  const contentType = response.headers.get('content-type') || '';
  return response.ok && contentType.includes('application/json');
}

export const fetchOwnerSummary = (pin) => ownerFetch('/api/owner/summary', pin);
export const fetchOwnerToday = (pin) => ownerFetch('/api/owner/today', pin);
export const updateAppointmentStatus = (pin, id, status) =>
  ownerFetch(`/api/owner/appointments/${id}`, pin, { method: 'PUT', body: JSON.stringify({ status }) });
export const fetchOwnerAttention = (pin) => ownerFetch('/api/owner/attention', pin);
export const resolveOwnerAttention = (pin, phone) =>
  ownerFetch(`/api/owner/attention/${encodeURIComponent(phone)}/resolve`, pin, { method: 'PUT' });
export const fetchOwnerChats = (pin) => ownerFetch('/api/owner/chats', pin);
export const fetchOwnerChatHistory = (pin, phone) =>
  ownerFetch(`/api/owner/chats/${encodeURIComponent(phone)}`, pin);
export const fetchOwnerServices = (pin) => ownerFetch('/api/owner/services', pin);
export const updateOwnerService = (pin, id, payload) =>
  ownerFetch(`/api/owner/services/${id}`, pin, { method: 'PUT', body: JSON.stringify(payload) });
export const addOwnerService = (pin, payload) =>
  ownerFetch('/api/owner/services', pin, { method: 'POST', body: JSON.stringify(payload) });
export const toggleOwnerAi = (pin, aiEnabled) =>
  ownerFetch('/api/owner/ai-toggle', pin, { method: 'PUT', body: JSON.stringify({ aiEnabled }) });
