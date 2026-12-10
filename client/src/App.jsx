// Root App component jo customer routes aur owner route alag shell me render karta hai
import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import AppShell from './components/AppShell';
import WelcomeScreen from './components/WelcomeScreen';
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import BookPage from './pages/BookPage';
import ContactPage from './pages/ContactPage';
import OwnerPage from './pages/OwnerPage';
import QrPage from './pages/QrPage';
import { fetchPublicSettings, getSavedCustomer } from './api/parlourApi';

export default function App() {
  const location = useLocation();
  const isOwnerRoute = location.pathname.startsWith('/owner');
  const defaultName = import.meta.env.VITE_APP_NAME || 'Glow Parlour AI';
  const [customer, setCustomer] = useState(() => getSavedCustomer());
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settings, setSettings] = useState({
    parlourName: defaultName,
    openTime: '10:00',
    closeTime: '20:00',
    closedDay: 'Tuesday',
    address: 'Arera Colony, Bhopal, Madhya Pradesh',
    ownerPhone: '',
    isOpenNow: true,
  });

  // Server se public parlour settings aur isOpenNow status load karta hai
  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await fetchPublicSettings();
        setSettings(data);
        if (data.parlourName) {
          document.title = data.parlourName;
        }
      } catch (error) {
        // Fallback settings use hoti rahengi
      } finally {
        setSettingsLoading(false);
      }
    }
    loadSettings();
  }, []);

  // Owner route par customer Welcome ya bottom nav nahi dikhata
  if (isOwnerRoute) {
    return (
      <div className="min-h-screen bg-pink-50/40 flex justify-center">
        <div className="w-full max-w-[480px] min-h-screen bg-background shadow-soft">
          <OwnerPage />
        </div>
      </div>
    );
  }

  if (!customer) {
    return <WelcomeScreen parlourName={settings.parlourName} onComplete={setCustomer} />;
  }

  return (
    <AppShell parlourName={settings.parlourName} isOpenNow={settings.isOpenNow}>
      <Routes>
        <Route path="/" element={<HomePage customer={customer} settings={settings} settingsLoading={settingsLoading} />} />
        <Route path="/chat" element={<ChatPage customer={customer} />} />
        <Route path="/book" element={<BookPage customer={customer} settings={settings} />} />
        <Route path="/contact" element={<ContactPage settings={settings} loading={settingsLoading} />} />
        <Route path="/qr" element={<QrPage parlourName={settings.parlourName} />} />
      </Routes>
    </AppShell>
  );
}
