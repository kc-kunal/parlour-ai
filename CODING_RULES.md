# Coding Rules (follow in every file)

## Style
- Simple, beginner-friendly code. No over-engineering.
- Small components (max ~150 lines). One component = one job.
- Clear names: bookAppointment, not bkApt.
- async/await only, no .then chains.
- Plain JavaScript (no TypeScript).

## Comments
- Short comments in simple Hinglish, 1 line each.
- Put a 1-line comment at the top of every file saying what it does.
- Comment above each function and each important block.
- No long paragraphs, no JSDoc blocks, don't comment obvious lines.

Example:
  // Customer ka chat history DB se laata hai (last 10 messages)
  async function getChatHistory(phone) { ... }

  // Agar slot pehle se booked hai to skip karo
  if (isBooked) continue;

## Folder structure
- client/src/pages     → full screens
- client/src/components → reusable UI pieces
- client/src/api       → backend calls
- server/routes        → API routes
- server/ai            → Gemini + tools logic