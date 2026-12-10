// Step 1: Category ke hisaab se active parlour services dikhata hai
import { Sparkles, RefreshCw } from 'lucide-react';
import ActionButton from './ActionButton';

export default function ServiceStep({ services, loading, errorText, onRetry, onSelect }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-16 rounded-2xl bg-pink-100/60 animate-pulse" />
        ))}
      </div>
    );
  }

  if (errorText) {
    return (
      <div className="rounded-2xl bg-white p-5 shadow-soft text-center space-y-3">
        <p className="text-sm text-warning">{errorText}</p>
        <ActionButton icon={RefreshCw} label="Dobara Try Karein" variant="soft" onClick={onRetry} />
      </div>
    );
  }

  // Services ko category ke hisaab se group karta hai
  const grouped = services.reduce((acc, item) => {
    const key = item.category || 'Other';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{category}</h3>
          <div className="space-y-2">
            {items.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => onSelect(service)}
                className="w-full min-h-[48px] rounded-2xl bg-white p-3.5 shadow-soft border border-pink-100 flex items-center justify-between gap-3 text-left hover:bg-primary-light/30"
              >
                <div>
                  <p className="text-sm font-medium text-text">{service.name}</p>
                  <p className="text-xs text-muted">{service.durationMin} min</p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-primary-light text-primary text-xs font-semibold flex items-center gap-1 shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>₹{service.price}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
