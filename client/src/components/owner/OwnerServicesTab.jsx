// Owner Services tab: grouped list, inline price edit, active toggle aur add form
import { useState } from 'react';
import { Plus, Save, Power, X } from 'lucide-react';
import ActionButton from '../ActionButton';

export default function OwnerServicesTab({ services, loading, onUpdateService, onAddService }) {
  const [priceEdits, setPriceEdits] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState({ name: '', category: 'Facial', price: '', durationMin: '30', description: '' });

  // Nayi service form submit karta hai
  async function handleCreateService(event) {
    event.preventDefault();
    await onAddService(newForm);
    setNewForm({ name: '', category: 'Facial', price: '', durationMin: '30', description: '' });
    setShowAddForm(false);
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-20 rounded-2xl bg-pink-100/60 animate-pulse" />
        ))}
      </div>
    );
  }

  // Services ko category me group karta hai
  const grouped = services.reduce((acc, item) => {
    const key = item.category || 'Other';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <ActionButton
        icon={showAddForm ? X : Plus}
        label={showAddForm ? 'Band Karein' : 'Naya service'}
        variant={showAddForm ? 'outline' : 'primary'}
        onClick={() => setShowAddForm(!showAddForm)}
        className="w-full"
      />

      {showAddForm && (
        <form onSubmit={handleCreateService} className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 space-y-2.5">
          <input
            type="text"
            required
            placeholder="Service Name (e.g. Pearl Facial)"
            value={newForm.name}
            onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
            className="w-full min-h-[48px] px-3 rounded-2xl border border-pink-100 bg-background text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="Category"
              value={newForm.category}
              onChange={(e) => setNewForm({ ...newForm, category: e.target.value })}
              className="min-h-[48px] px-3 rounded-2xl border border-pink-100 bg-background text-xs"
            />
            <input
              type="number"
              required
              placeholder="Price ₹"
              value={newForm.price}
              onChange={(e) => setNewForm({ ...newForm, price: e.target.value })}
              className="min-h-[48px] px-3 rounded-2xl border border-pink-100 bg-background text-xs"
            />
            <input
              type="number"
              required
              placeholder="Min"
              value={newForm.durationMin}
              onChange={(e) => setNewForm({ ...newForm, durationMin: e.target.value })}
              className="min-h-[48px] px-3 rounded-2xl border border-pink-100 bg-background text-xs"
            />
          </div>
          <ActionButton type="submit" icon={Save} label="Service Save Karein" className="w-full" />
        </form>
      )}

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{category}</h3>
          {items.map((service) => {
            const currentPrice = priceEdits[service.id] ?? service.price;
            return (
              <div key={service.id} className="rounded-2xl bg-white p-3.5 shadow-soft border border-pink-100 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-text">{service.name}</p>
                    <p className="text-xs text-muted">{service.durationMin} min</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateService(service.id, { active: !service.active })}
                    className={`min-h-[48px] px-3 rounded-2xl text-xs font-semibold text-white flex items-center gap-1 ${
                      service.active ? 'bg-success' : 'bg-gray-400'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{service.active ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={currentPrice}
                    onChange={(e) => setPriceEdits({ ...priceEdits, [service.id]: e.target.value })}
                    className="flex-1 min-w-0 min-h-[48px] px-3 rounded-2xl border border-pink-100 bg-background text-sm"
                  />
                  <ActionButton
                    icon={Save}
                    label="Save"
                    variant="soft"
                    onClick={() => onUpdateService(service.id, { price: Number(currentPrice) })}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
