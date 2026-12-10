// Pehli baar aane par customer ka naam aur 10-digit phone save karta hai
import { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import ActionButton from './ActionButton';
import { saveCustomer } from '../api/parlourApi';

export default function WelcomeScreen({ parlourName, onComplete }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorText, setErrorText] = useState('');

  // Form validate karke localStorage me customer details save karta hai
  function handleSubmit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setErrorText('Kripya apna sahi naam likhein.');
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setErrorText('Kripya 10-digit mobile number daalein.');
      return;
    }

    const customer = { name: cleanName, phone: cleanPhone };
    saveCustomer(customer);
    onComplete(customer);
  }

  return (
    <div className="min-h-screen bg-pink-50/40 flex justify-center">
      <div className="w-full max-w-[480px] min-h-screen bg-background px-6 py-10 flex flex-col justify-center">
        <div className="rounded-2xl bg-white p-6 shadow-soft border border-pink-100 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-light text-primary flex items-center justify-center">
              <Sparkles className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-semibold text-text">{parlourName}</h1>
            <p className="text-sm text-muted">
              Swagat hai! Shuru karne ke liye apna naam aur number daalein.
            </p>
          </div>

          {errorText && (
            <div className="rounded-2xl bg-warning/15 text-warning text-xs font-medium px-3 py-2.5">
              {errorText}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Aapka Naam</label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Jaise: Priya Sharma"
                className="w-full min-h-[48px] px-4 rounded-2xl border border-pink-100 bg-background text-sm text-text focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1">10-Digit Mobile Number</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(event) => setPhone(event.target.value.replace(/\D/g, ''))}
                placeholder="9876543210"
                className="w-full min-h-[48px] px-4 rounded-2xl border border-pink-100 bg-background text-sm text-text focus:outline-none focus:border-primary"
              />
            </div>

            <ActionButton type="submit" icon={ArrowRight} label="Aage Badhein" className="w-full" />
          </form>
        </div>
      </div>
    </div>
  );
}
