// Customer home screen: greeting, open/closed badge, 3 action cards aur popular services
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, CalendarPlus, PhoneCall, Sparkles, RefreshCw } from 'lucide-react';
import ActionButton from '../components/ActionButton';
import { fetchServices } from '../api/parlourApi';

export default function HomePage({ customer, settings, settingsLoading }) {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [errorText, setErrorText] = useState('');

  // Server se popular services load karta hai
  async function loadServices() {
    setLoadingServices(true);
    setErrorText('');
    try {
      const list = await fetchServices();
      setServices(list.slice(0, 6));
    } catch (error) {
      setErrorText('Services abhi load nahi ho payi, kripya dobara try karein.');
    } finally {
      setLoadingServices(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  return (
    <div className="space-y-4">
      {/* Greeting aur open/closed status header */}
      <section className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-text">Namaste {customer.name} 🌸</h2>
          <p className="text-xs text-muted">{settings.parlourName}</p>
        </div>
        {settingsLoading ? (
          <div className="w-16 h-6 rounded-full bg-pink-100 animate-pulse" />
        ) : (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              settings.isOpenNow ? 'bg-success/15 text-success' : 'bg-gray-100 text-muted'
            }`}
          >
            {settings.isOpenNow ? 'Open' : 'Closed'}
          </span>
        )}
      </section>

      {/* 3 stacked big action cards */}
      <section className="space-y-3">
        <div className="rounded-2xl bg-primary text-white p-4 shadow-soft space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-pink-100">
            <Sparkles className="w-4 h-4" />
            <span>AI Receptionist</span>
          </div>
          <div>
            <h3 className="text-base font-semibold">Priya se baat karein</h3>
            <p className="text-xs text-pink-100">Rates poochein ya chat se slot book karein</p>
          </div>
          <ActionButton
            icon={MessageCircle}
            label="Chat Shuru Karein"
            variant="outline"
            onClick={() => navigate('/chat')}
            className="w-full text-primary border-0"
          />
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-text">Appointment book karein</h3>
            <p className="text-xs text-muted">4 simple steps me apna slot reserve karein</p>
          </div>
          <ActionButton icon={CalendarPlus} label="Book" variant="soft" onClick={() => navigate('/book')} />
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-text">Call / WhatsApp Didi</h3>
            <p className="text-xs text-muted">Direct parlour owner se baat karein</p>
          </div>
          <ActionButton icon={PhoneCall} label="Contact" variant="outline" onClick={() => navigate('/contact')} />
        </div>
      </section>

      {/* Popular services horizontal scroll */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold text-text">Popular services</h3>

        {loadingServices && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {[1, 2, 3].map((item) => (
              <div key={item} className="min-w-[140px] h-24 rounded-2xl bg-pink-100/60 animate-pulse" />
            ))}
          </div>
        )}

        {errorText && (
          <div className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 space-y-2">
            <p className="text-xs text-warning">{errorText}</p>
            <ActionButton icon={RefreshCw} label="Retry" variant="soft" onClick={loadServices} />
          </div>
        )}

        {!loadingServices && !errorText && (
          <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {services.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => navigate('/book', { state: { serviceId: service.id } })}
                className="min-w-[145px] min-h-[48px] shrink-0 text-left rounded-2xl bg-white p-3.5 shadow-soft border border-pink-100 flex flex-col justify-between gap-2 hover:bg-primary-light/30"
              >
                <span className="text-xs font-semibold text-text leading-snug">{service.name}</span>
                <span className="text-xs font-medium text-primary flex items-center gap-1">
                  <CalendarPlus aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>₹{service.price}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
