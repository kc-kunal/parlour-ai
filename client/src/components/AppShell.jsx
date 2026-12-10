// Mobile-first 480px centered layout wrapper jo header aur bottom nav rakhta hai
import { Sparkles } from 'lucide-react';
import BottomNav from './BottomNav';

export default function AppShell({ parlourName, isOpenNow, children }) {
  return (
    <div className="min-h-screen bg-pink-50/40 flex justify-center">
      <div className="w-full max-w-[480px] min-h-screen bg-background shadow-soft flex flex-col relative">
        {/* Top app header */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-pink-100 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-primary-light text-primary flex items-center justify-center">
              <Sparkles aria-hidden="true" className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-text leading-tight">{parlourName}</h1>
              <p className="text-xs text-muted">Priya • AI Receptionist</p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
              isOpenNow ? 'bg-success/15 text-success' : 'bg-gray-100 text-muted'
            }`}
          >
            {isOpenNow ? 'Open' : 'Closed'}
          </span>
        </header>

        {/* Main page content area */}
        <main className="flex-1 px-4 pt-4 pb-24">{children}</main>

        <BottomNav />
      </div>
    </div>
  );
}
