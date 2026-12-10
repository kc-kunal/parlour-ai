// Owner login ke liye 4-digit PIN screen with shake animation on wrong PIN
import { useRef, useState } from 'react';
import { Lock, LockOpen } from 'lucide-react';
import ActionButton from '../ActionButton';
import { ownerLogin, saveOwnerPin } from '../../api/ownerApi';

export default function OwnerPinScreen({ onSuccess }) {
  const [pin, setPin] = useState('');
  const [errorText, setErrorText] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const inputRef = useRef(null);

  // Wrong PIN par shake effect trigger karta hai
  function triggerShake(message) {
    setErrorText(message);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 400);
  }

  // 4-digit PIN server se verify karke sessionStorage me save karta hai
  async function handleSubmit(event) {
    event.preventDefault();
    if (pin.length !== 4) {
      triggerShake('Kripya 4-digit PIN daalein.');
      return;
    }

    setIsChecking(true);
    setErrorText('');
    try {
      const ok = await ownerLogin(pin);
      if (!ok) {
        setPin('');
        triggerShake('Galat PIN hai, dobara try karein.');
        return;
      }
      saveOwnerPin(pin);
      onSuccess(pin);
    } catch (error) {
      triggerShake('Server se connect nahi ho paya.');
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="min-h-screen bg-background px-5 py-10 flex flex-col justify-center">
      <div className={`rounded-2xl bg-white p-6 shadow-soft border border-pink-100 space-y-5 ${isShaking ? 'animate-shake' : ''}`}>
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-light text-primary flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-semibold text-text">Didi Dashboard</h1>
          <p className="text-sm text-muted">Apna 4-digit Owner PIN daalein</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 4 visual PIN boxes */}
          <div onClick={() => inputRef.current?.focus()} className="grid grid-cols-4 gap-3 cursor-text">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-semibold transition ${
                  pin[idx] ? 'border-primary bg-primary-light/40 text-primary' : 'border-pink-100 bg-background text-muted'
                }`}
              >
                {pin[idx] ? '•' : ''}
              </div>
            ))}
          </div>

          {/* Number-friendly PIN input */}
          <input
            ref={inputRef}
            type="tel"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            value={pin}
            onChange={(event) => {
              setErrorText('');
              setPin(event.target.value.replace(/\D/g, '').slice(0, 4));
            }}
            placeholder="4-digit PIN"
            className="w-full min-h-[48px] px-4 rounded-2xl border border-pink-100 bg-background text-center text-base tracking-[0.4em] placeholder:tracking-normal text-text focus:outline-none focus:border-primary"
          />

          {errorText && <p className="text-xs text-warning font-medium text-center">{errorText}</p>}

          <ActionButton
            type="submit"
            icon={LockOpen}
            label={isChecking ? 'Check ho raha hai...' : 'Dashboard Kholein'}
            disabled={isChecking}
            className="w-full"
          />
        </form>
      </div>
    </div>
  );
}
