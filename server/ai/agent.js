// Gemini agent loop jo tools aur Firestore conversation history manage karta hai
import { GoogleGenAI, createPartFromFunctionResponse } from '@google/genai';
import { config } from '../config.js';
import { db, Timestamp } from '../lib/firebase.js';
import { buildSystemPrompt } from './prompt.js';
import { loadSettings } from './slotHelpers.js';
import { toolDeclarations } from './toolDeclarations.js';
import { executeTool } from './tools.js';

const MAX_TOOL_LOOPS = 5;
const FALLBACK_MODEL = 'gemini-3.5-flash';
const FALLBACK_REPLY = 'Maaf kijiye, abhi thoda technical issue aa raha hai. Didi aapko jaldi call back karengi 🙏';

// Primary Gemini model busy hone par fallback Flash model se retry karta hai
async function generateWithRetry(ai, requestBody) {
  try {
    return await ai.models.generateContent({ model: config.geminiModel, ...requestBody });
  } catch (error) {
    const msg = String(error?.message || '');
    if ((msg.includes('503') || msg.includes('429') || msg.includes('UNAVAILABLE')) && config.geminiModel !== FALLBACK_MODEL) {
      return await ai.models.generateContent({ model: FALLBACK_MODEL, ...requestBody });
    }
    throw error;
  }
}

// Phone ke last 10 messages laata hai (JS me sort karke composite index avoid karta hai)
async function loadRecentMessages(phone) {
  const snap = await db.collection('conversations').where('phone', '==', phone).get();
  return snap.docs
    .map((doc) => doc.data())
    .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())
    .slice(-10);
}

// Conversation message Firestore me save karta hai
async function saveConversation(phone, role, message, needsOwner = false) {
  return await db.collection('conversations').add({
    phone,
    role,
    message,
    needsOwner,
    createdAt: Timestamp.now(),
  });
}

// Customer message handle karke Gemini + tools ke saath reply deta hai
export async function runParlourAgent({ phone, name, message }) {
  const cleanPhone = String(phone).trim();
  const cleanMessage = String(message).trim();
  const settings = await loadSettings();

  // User message ko pehle conversations me save karta hai
  const userDocRef = await saveConversation(cleanPhone, 'user', cleanMessage, false);

  // Agar AI band hai to owner ko notify mark karke fixed reply deta hai
  if (settings.aiEnabled === false) {
    const pausedReply = 'Didi abhi khud reply karengi, thoda wait karein 🙏';
    await userDocRef.update({ needsOwner: true });
    await saveConversation(cleanPhone, 'assistant', pausedReply, true);
    return { reply: pausedReply, needsOwner: true };
  }

  let needsOwner = false;
  let finalReply = FALLBACK_REPLY;

  try {
    const history = await loadRecentMessages(cleanPhone);
    const contents = history.map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.message }],
    }));

    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
    const systemInstruction = buildSystemPrompt({ settings, customerName: name, customerPhone: cleanPhone });

    // Tool calls ko max 5 loops tak resolve karta hai
    for (let step = 0; step < MAX_TOOL_LOOPS; step += 1) {
      const response = await generateWithRetry(ai, {
        contents,
        config: { systemInstruction, tools: [{ functionDeclarations: toolDeclarations }] },
      });

      const calls = response.functionCalls;
      if (!calls || calls.length === 0) {
        finalReply = (response.text || '').trim() || FALLBACK_REPLY;
        break;
      }

      // Model ke tool call turn aur hamare tool results ko conversation me jodta hai
      contents.push(response.candidates[0].content);
      const toolParts = [];

      for (const call of calls) {
        const result = await executeTool(call.name, call.args || {}, { phone: cleanPhone, name, settings });
        if (call.name === 'escalate_to_owner') {
          needsOwner = true;
        }
        toolParts.push(createPartFromFunctionResponse(call.id || call.name, call.name, result));
      }

      contents.push({ role: 'user', parts: toolParts });
    }
  } catch (error) {
    console.error('Gemini agent error:', error.message);
    finalReply = FALLBACK_REPLY;
  }

  await saveConversation(cleanPhone, 'assistant', finalReply, needsOwner);
  return { reply: finalReply, needsOwner };
}
