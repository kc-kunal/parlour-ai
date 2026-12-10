// Owner dashboard page: PIN gate, auto-refresh, beep+toast aur 4 sticky tabs
import { useEffect, useRef, useState } from 'react';
import { Calendar, Bell, MessageSquare, Sparkles } from 'lucide-react';
import OwnerPinScreen from '../components/owner/OwnerPinScreen';
import OwnerHeader from '../components/owner/OwnerHeader';
import OwnerTodayTab from '../components/owner/OwnerTodayTab';
import OwnerAttentionTab from '../components/owner/OwnerAttentionTab';
import OwnerChatsTab from '../components/owner/OwnerChatsTab';
import OwnerServicesTab from '../components/owner/OwnerServicesTab';
import {
  addOwnerService, clearOwnerPin, fetchOwnerAttention, fetchOwnerChats, fetchOwnerServices,
  fetchOwnerSummary, fetchOwnerToday, getSavedOwnerPin, resolveOwnerAttention,
  toggleOwnerAi, updateAppointmentStatus, updateOwnerService,
} from '../api/ownerApi';

const tabs = [
  { id: 'today', label: 'Aaj', icon: Calendar },
  { id: 'attention', label: 'Dhyan dein', icon: Bell },
  { id: 'chats', label: 'Chats', icon: MessageSquare },
  { id: 'services', label: 'Services', icon: Sparkles },
];

// Naya attention message aane par soft beep bajata hai
function playSoftBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch (error) {
    // Audio autoplay blocked hone par silently skip karta hai
  }
}

export default function OwnerPage() {
  const [pin, setPin] = useState(() => getSavedOwnerPin());
  const [activeTab, setActiveTab] = useState('today');
  const [summary, setSummary] = useState({ todayBookings: 0, newCustomersThisWeek: 0, needsAttentionCount: 0, aiEnabled: true });
  const [todayList, setTodayList] = useState([]);
  const [attentionList, setAttentionList] = useState([]);
  const [chatsList, setChatsList] = useState([]);
  const [servicesList, setServicesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingAi, setTogglingAi] = useState(false);
  const [toastText, setToastText] = useState('');
  const prevAttentionRef = useRef(null);

  // Dashboard ka saara data server se reload karta hai
  async function loadDashboardData(activePin, isBackground = false) {
    if (!activePin) return;
    if (!isBackground) setLoading(true);
    try {
      const [sumData, todayData, attData, chatData, svcData] = await Promise.all([
        fetchOwnerSummary(activePin),
        fetchOwnerToday(activePin),
        fetchOwnerAttention(activePin),
        fetchOwnerChats(activePin),
        fetchOwnerServices(activePin),
      ]);

      // Agar attention count badha ho to beep aur toast dikhata hai
      if (prevAttentionRef.current !== null && sumData.needsAttentionCount > prevAttentionRef.current) {
        playSoftBeep();
        setToastText('Naya message aapke liye');
        setTimeout(() => setToastText(''), 4000);
      }
      prevAttentionRef.current = sumData.needsAttentionCount;

      setSummary(sumData);
      setTodayList(todayData.appointments || []);
      setAttentionList(attData.items || []);
      setChatsList(chatData.chats || []);
      setServicesList(svcData.services || []);
    } catch (error) {
      if (error.status === 401) {
        clearOwnerPin();
        setPin('');
      }
    } finally {
      if (!isBackground) setLoading(false);
    }
  }

  // Initial load aur har 15 seconds me auto-refresh chalata hai
  useEffect(() => {
    if (!pin) return;
    loadDashboardData(pin);
    const timer = setInterval(() => loadDashboardData(pin, true), 15000);
    return () => clearInterval(timer);
  }, [pin]);

  if (!pin) {
    return <OwnerPinScreen onSuccess={(validPin) => setPin(validPin)} />;
  }

  return (
    <div className="min-h-screen bg-background px-4 pt-4 pb-8 space-y-4">
      {toastText && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-primary text-white px-4 py-2.5 text-xs font-medium shadow-soft">
          {toastText}
        </div>
      )}

      <OwnerHeader
        summary={summary}
        togglingAi={togglingAi}
        onToggleAi={async (nextState) => {
          setTogglingAi(true);
          try {
            await toggleOwnerAi(pin, nextState);
            await loadDashboardData(pin, true);
          } finally {
            setTogglingAi(false);
          }
        }}
        onLogout={() => {
          clearOwnerPin();
          prevAttentionRef.current = null;
          setPin('');
        }}
      />

      {/* Sticky 4 tabs bar */}
      <nav className="sticky top-2 z-20 grid grid-cols-4 gap-1 rounded-2xl bg-white p-1.5 shadow-soft border border-pink-100">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                activeTab === tab.id ? 'bg-primary text-white' : 'text-muted hover:text-text'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {activeTab === 'today' && (
        <OwnerTodayTab
          appointments={todayList}
          loading={loading}
          onUpdateStatus={async (id, status) => {
            await updateAppointmentStatus(pin, id, status);
            await loadDashboardData(pin, true);
          }}
        />
      )}

      {activeTab === 'attention' && (
        <OwnerAttentionTab
          items={attentionList}
          loading={loading}
          onResolve={async (phone) => {
            await resolveOwnerAttention(pin, phone);
            await loadDashboardData(pin, true);
          }}
        />
      )}

      {activeTab === 'chats' && <OwnerChatsTab chats={chatsList} loading={loading} pin={pin} />}

      {activeTab === 'services' && (
        <OwnerServicesTab
          services={servicesList}
          loading={loading}
          onUpdateService={async (id, payload) => {
            await updateOwnerService(pin, id, payload);
            await loadDashboardData(pin, true);
          }}
          onAddService={async (payload) => {
            await addOwnerService(pin, payload);
            await loadDashboardData(pin, true);
          }}
        />
      )}
    </div>
  );
}
