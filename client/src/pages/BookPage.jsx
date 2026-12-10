// 4-step appointment booking screen with top progress bar
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ActionButton from '../components/ActionButton';
import ServiceStep from '../components/ServiceStep';
import { DateStep, SlotStep } from '../components/SlotStep';
import { ConfirmCard, BookingSuccess } from '../components/BookingConfirm';
import { createBooking, fetchAvailableSlots, fetchServices } from '../api/parlourApi';

const stepTitles = ['Service Chunein', 'Date Chunein', 'Time Slot', 'Confirm'];

export default function BookPage({ customer, settings }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [serviceError, setServiceError] = useState('');

  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState('');

  const [selectedTime, setSelectedTime] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Active services load karta hai aur home se aaye serviceId ko pre-select karta hai
  async function loadServices() {
    setLoadingServices(true);
    setServiceError('');
    try {
      const list = await fetchServices();
      setServices(list);
      const preselectId = location.state?.serviceId;
      if (preselectId) {
        const found = list.find((item) => item.id === preselectId);
        if (found) {
          setSelectedService(found);
          setStep(2);
        }
      }
    } catch (error) {
      setServiceError(error.message);
    } finally {
      setLoadingServices(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  // Date select hone par available slots server se laata hai
  async function loadSlotsForDate(dateStr, serviceObj) {
    setLoadingSlots(true);
    setSlotError('');
    try {
      const data = await fetchAvailableSlots(dateStr, serviceObj.id);
      setSlots(data.slots || []);
    } catch (error) {
      setSlotError(error.message);
    } finally {
      setLoadingSlots(false);
    }
  }

  // Final booking POST /api/book par bhejta hai
  async function handleConfirmBooking() {
    setIsBooking(true);
    setBookingError('');
    try {
      const result = await createBooking({
        name: customer.name,
        phone: customer.phone,
        serviceId: selectedService.id,
        startTime: `${selectedDate} ${selectedTime}`,
      });
      setConfirmedBooking(result);
    } catch (error) {
      setBookingError(error.message);
    } finally {
      setIsBooking(false);
    }
  }

  // Nayi booking ke liye saara state reset karta hai
  function resetBookingFlow() {
    setConfirmedBooking(null);
    setSelectedService(null);
    setSelectedDate('');
    setSelectedTime('');
    setStep(1);
  }

  if (confirmedBooking) {
    return (
      <BookingSuccess
        booking={confirmedBooking}
        service={selectedService}
        parlourName={settings.parlourName}
        onReset={resetBookingFlow}
        onGoHome={() => navigate('/')}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Top 4-step progress bar */}
      <div className="rounded-2xl bg-white p-4 shadow-soft border border-pink-100 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium">
          <span className="text-primary">Step {step} of 4</span>
          <span className="text-text">{stepTitles[step - 1]}</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((num) => (
            <div key={num} className={`h-2 rounded-full ${num <= step ? 'bg-primary' : 'bg-pink-100'}`} />
          ))}
        </div>
      </div>

      {step > 1 && (
        <ActionButton icon={ArrowLeft} label="Peeche Jaayein" variant="outline" onClick={() => setStep(step - 1)} />
      )}

      {step === 1 && (
        <ServiceStep
          services={services}
          loading={loadingServices}
          errorText={serviceError}
          onRetry={loadServices}
          onSelect={(service) => {
            setSelectedService(service);
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <DateStep
          closedDay={settings.closedDay}
          selectedDate={selectedDate}
          onSelectDate={(dateStr) => {
            setSelectedDate(dateStr);
            setStep(3);
            loadSlotsForDate(dateStr, selectedService);
          }}
        />
      )}

      {step === 3 && (
        <SlotStep
          slots={slots}
          loading={loadingSlots}
          errorText={slotError}
          onRetry={() => loadSlotsForDate(selectedDate, selectedService)}
          onSelectSlot={(timeStr) => {
            setSelectedTime(timeStr);
            setStep(4);
          }}
        />
      )}

      {step === 4 && (
        <ConfirmCard
          service={selectedService}
          date={selectedDate}
          time={selectedTime}
          customer={customer}
          isSaving={isBooking}
          errorText={bookingError}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}
