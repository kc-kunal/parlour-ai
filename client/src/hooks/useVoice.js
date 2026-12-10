// Web Speech API (hi-IN) aur speechSynthesis ke liye custom voice hook
import { useEffect, useRef, useState } from 'react';

// Bolne se pehle reply text me se emojis aur extra symbols hatata hai
function stripEmojis(text) {
  return String(text || '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Hindi female voice prefer karta hai, warna hi-IN ya en-IN voice chunta hai
function pickBestHindiVoice(voices) {
  const hindiVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('hi'));
  const femaleHint = /female|lekha|swara|heera|kalpana|google हिन्दी|neerja/i;
  const hindiFemale = hindiVoices.find((v) => femaleHint.test(v.name));
  if (hindiFemale) return hindiFemale;
  if (hindiVoices[0]) return hindiVoices[0];

  const indianEnglish = voices.find((v) => v.lang.toLowerCase().includes('en-in'));
  return indianEnglish || voices[0] || null;
}

export function useVoice({ onTranscript }) {
  const SpeechRecognitionApi =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionApi && typeof window !== 'undefined' && 'speechSynthesis' in window);
  const [voiceState, setVoiceState] = useState('idle');
  const recognitionRef = useRef(null);

  // Cleanup par recognition aur speechSynthesis band karta hai
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Reply text ko Hindi female voice me bolkar sunata hai
  function speakReply(text) {
    if (!isSupported) return;
    const cleanText = stripEmojis(text);
    if (!cleanText) {
      setVoiceState('idle');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();
    const chosenVoice = pickBestHindiVoice(voices);
    if (chosenVoice) utterance.voice = chosenVoice;
    utterance.lang = chosenVoice?.lang || 'hi-IN';
    utterance.rate = 0.98;

    setVoiceState('speaking');
    utterance.onend = () => setVoiceState('idle');
    utterance.onerror = () => setVoiceState('idle');
    window.speechSynthesis.speak(utterance);
  }

  // Mic sunna shuru karta hai aur transcript aane par /api/chat flow chalata hai
  function startListening() {
    if (!isSupported) return;
    if (voiceState === 'listening' && recognitionRef.current) {
      recognitionRef.current.stop();
      setVoiceState('idle');
      return;
    }

    window.speechSynthesis.cancel();
    const recognition = new SpeechRecognitionApi();
    recognition.lang = 'hi-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    setVoiceState('listening');

    recognition.onresult = async (event) => {
      const spokenText = event.results?.[0]?.[0]?.transcript?.trim();
      if (!spokenText) {
        setVoiceState('idle');
        return;
      }

      setVoiceState('thinking');
      try {
        const replyText = await onTranscript(spokenText);
        if (replyText) {
          speakReply(replyText);
        } else {
          setVoiceState('idle');
        }
      } catch (error) {
        setVoiceState('idle');
      }
    };

    recognition.onerror = () => setVoiceState('idle');
    recognition.onend = () => {
      setVoiceState((current) => (current === 'listening' ? 'idle' : current));
    };

    recognition.start();
  }

  return { isSupported, voiceState, startListening };
}
