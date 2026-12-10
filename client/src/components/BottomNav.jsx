// Screen ke neeche fixed mobile bottom navigation bar (Home, Chat, Book, Contact)
import { NavLink } from 'react-router-dom';
import { Home, MessageCircle, CalendarPlus, PhoneCall } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/chat', label: 'Chat', icon: MessageCircle },
  { to: '/book', label: 'Book', icon: CalendarPlus },
  { to: '/contact', label: 'Contact', icon: PhoneCall },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/95 backdrop-blur border-t border-pink-100 shadow-soft z-30">
      <div className="grid grid-cols-4 px-2 py-1.5 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition ${
                  isActive ? 'text-primary bg-primary-light/70' : 'text-muted hover:text-text'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
