import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Meal, Service, Flight, Booking } from '../types';
import MealCard from './MealCard';
import SeatMap from './SeatMap';
import { 
  Utensils, 
  ShieldCheck, 
  Plane, 
  History, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  Plus,
  Loader2,
  Calendar,
  MapPin,
  Star,
  Zap,
  Search,
  Mic,
  MicOff,
  Sparkles,
  User
} from 'lucide-react';
import { getMealRecommendations } from '../services/geminiService';

export default function PassengerDashboard() {
  const { token, user } = useAuth();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'flights' | 'history'>('flights');
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<number | null>(null);
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [recommendations, setRecommendations] = useState<{ mealId: number; reason: string }[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    const fetchAIRecommendations = async () => {
      if (meals.length > 0 && selectedFlight) {
        setLoadingAI(true);
        const prefs = "Healthy, premium, high protein"; // This could come from user profile
        const flightInfo = `${selectedFlight.origin} to ${selectedFlight.destination}`;
        const recs = await getMealRecommendations(prefs, flightInfo, meals);
        setRecommendations(recs);
        setLoadingAI(false);
      }
    };
    if (selectedFlight) {
      fetchAIRecommendations();
    }
  }, [selectedFlight, meals]);

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
    };

    recognition.start();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fRes, mRes, sRes, bRes] = await Promise.all([
          fetch('/api/flights'),
          fetch('/api/meals'),
          fetch('/api/services'),
          fetch('/api/bookings', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setFlights(await fRes.json());
        setMeals(await mRes.json());
        setServices(await sRes.json());
        setBookings(await bRes.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleBooking = async () => {
    if (!selectedFlight) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          flight_id: selectedFlight.id,
          meal_id: selectedMeal,
          service_ids: selectedServices
        })
      });
      if (res.ok) {
        const bRes = await fetch('/api/bookings', { headers: { Authorization: `Bearer ${token}` } });
        setBookings(await bRes.json());
        setSelectedFlight(null);
        setSelectedMeal(null);
        setSelectedServices([]);
        setActiveTab('history');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMeals = meals.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest">
                Passenger Portal
              </span>
              <div className="h-[1px] w-12 bg-slate-200 dark:bg-slate-800" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Status: Elite Member
              </span>
              <div className="h-[1px] w-12 bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full">
                <Star className="w-3 h-3 fill-current" />
                <span className="text-[10px] font-black uppercase tracking-widest">
                  {user?.points || 0} SkyPoints
                </span>
              </div>
            </div>
            <h1 className="text-5xl font-black tracking-tighter">
              HELLO, <span className="text-gradient">{user?.name.split(' ')[0]}</span>
            </h1>
          </motion.div>

          <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-2xl glass border-white/20">
            <button
              onClick={() => setActiveTab('flights')}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'flights' ? 'bg-white dark:bg-slate-800 shadow-xl text-primary' : 'text-slate-500'
              }`}
            >
              <Zap className="w-4 h-4" />
              New Reservation
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'history' ? 'bg-white dark:bg-slate-800 shadow-xl text-primary' : 'text-slate-500'
              }`}
            >
              <History className="w-4 h-4" />
              My History
            </button>
          </div>
        </div>

        {activeTab === 'flights' ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
            <div className="xl:col-span-8 space-y-16">
              {/* Timeline UI */}
              <div className="relative flex justify-between max-w-2xl mx-auto mb-20">
                <div className="absolute top-1/2 left-0 w-full h-[2px] bg-slate-200 dark:bg-slate-800 -translate-y-1/2 -z-10" />
                {[
                  { icon: Plane, label: 'Flight', active: !!selectedFlight },
                  { icon: User, label: 'Seat', active: !!selectedSeat },
                  { icon: Utensils, label: 'Dining', active: !!selectedMeal },
                  { icon: ShieldCheck, label: 'Services', active: selectedServices.length > 0 },
                  { icon: CheckCircle2, label: 'Confirm', active: false },
                ].map((step, i) => (
                  <div key={i} className="flex flex-col items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                      step.active ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}>
                      <step.icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${step.active ? 'text-primary' : 'text-slate-400'}`}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Flight Selection */}
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl text-primary">
                      <Plane className="w-5 h-5" />
                    </div>
                    Select Your Journey
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {flights.map((flight) => (
                    <motion.button
                      key={flight.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedFlight(flight)}
                      className={`glass-card p-8 text-left relative overflow-hidden group ${
                        selectedFlight?.id === flight.id ? 'ring-4 ring-primary/20 border-primary' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-xs font-black tracking-widest uppercase">
                          {flight.flight_number}
                        </div>
                        <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(flight.departure_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mb-2">
                        <div className="flex-1">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Origin</p>
                          <p className="text-2xl font-black">{flight.origin.split(' ')[0]}</p>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-12 h-[2px] bg-slate-200 dark:bg-slate-800" />
                          <Plane className="w-4 h-4 text-primary rotate-90" />
                          <div className="w-12 h-[2px] bg-slate-200 dark:bg-slate-800" />
                        </div>
                        <div className="flex-1 text-right">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Destination</p>
                          <p className="text-2xl font-black">{flight.destination.split(' ')[0]}</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>

              <AnimatePresence>
                {selectedFlight && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 30 }}
                    className="space-y-20"
                  >
                    {/* Seat Selection */}
                    <section>
                      <SeatMap onSelect={setSelectedSeat} selectedSeat={selectedSeat} />
                    </section>

                    {/* Meal Selection */}
                    <section>
                      {recommendations.length > 0 && (
                        <div className="mb-12">
                          <div className="flex items-center gap-2 mb-6">
                            <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">AI Curated for You</h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {recommendations.map((rec) => {
                              const meal = meals.find(m => m.id === rec.mealId);
                              if (!meal) return null;
                              return (
                                <div key={rec.mealId} className="relative">
                                  <div className="absolute -top-3 -right-3 z-10 bg-primary text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                                    AI Choice
                                  </div>
                                  <MealCard
                                    meal={meal}
                                    isSelected={selectedMeal === meal.id}
                                    onSelect={setSelectedMeal}
                                  />
                                  <p className="mt-3 text-[10px] text-slate-500 font-bold italic px-4">
                                    "{rec.reason}"
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                          <div className="h-[1px] w-full bg-slate-100 dark:bg-slate-800 my-12" />
                        </div>
                      )}

                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                        <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-xl text-primary">
                            <Utensils className="w-5 h-5" />
                          </div>
                          Gourmet Dining
                        </h2>
                        <div className="flex items-center gap-4 w-full md:w-auto">
                          <div className="relative flex-1 md:w-72">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              placeholder="Search cuisine or dish..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="w-full pl-12 pr-4 py-3 glass rounded-2xl text-sm outline-none focus:ring-2 focus:ring-primary transition-all"
                            />
                          </div>
                          <button
                            onClick={startVoiceSearch}
                            className={`p-3 rounded-2xl transition-all ${
                              isListening 
                                ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/30' 
                                : 'glass text-slate-400 hover:text-primary'
                            }`}
                          >
                            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {filteredMeals.map((meal) => (
                          <MealCard
                            key={meal.id}
                            meal={meal}
                            isSelected={selectedMeal === meal.id}
                            onSelect={setSelectedMeal}
                          />
                        ))}
                      </div>
                    </section>

                    {/* Special Services */}
                    <section>
                      <h2 className="text-2xl font-black tracking-tight mb-8 flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl text-primary">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        Bespoke Services
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {services.map((service) => (
                          <motion.button
                            key={service.id}
                            whileHover={{ scale: 1.02 }}
                            onClick={() => {
                              setSelectedServices(prev => 
                                prev.includes(service.id) 
                                  ? prev.filter(id => id !== service.id)
                                  : [...prev, service.id]
                              )
                            }}
                            className={`p-6 glass-card flex items-center justify-between group ${
                              selectedServices.includes(service.id) ? 'ring-4 ring-primary/20 border-primary' : ''
                            }`}
                          >
                            <div className="text-left">
                              <h3 className="font-black text-lg mb-1">{service.name}</h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{service.description}</p>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-xl font-black text-primary">${service.price}</span>
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                                selectedServices.includes(service.id) ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                              }`}>
                                {selectedServices.includes(service.id) ? <CheckCircle2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                              </div>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </section>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Checkout Sidebar */}
            <div className="xl:col-span-4">
              <div className="sticky top-32 glass-card p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black tracking-tight">Reservation</h3>
                  <div className="flex items-center gap-2 text-accent">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-bold">24h left</span>
                  </div>
                </div>

                {!selectedFlight ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Plane className="w-10 h-10 text-slate-300" />
                    </div>
                    <p className="text-slate-400 font-bold text-sm">Select a flight to begin your premium experience</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                      <div className="flex items-center gap-3 mb-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span className="text-xs font-black uppercase tracking-widest text-primary">Route</span>
                      </div>
                      <p className="font-black">{selectedFlight.origin} → {selectedFlight.destination}</p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest">
                          <User className="w-3.5 h-3.5" />
                          Seat
                        </div>
                        <span className="font-black">{selectedSeat || 'Not Selected'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest">
                          <Utensils className="w-3.5 h-3.5" />
                          Dining
                        </div>
                        <span className="font-black">{selectedMeal ? meals.find(m => m.id === selectedMeal)?.name : 'None'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Services
                        </div>
                        <span className="font-black">{selectedServices.length} Selected</span>
                      </div>
                    </div>

                    <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-center mb-8">
                        <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Total Amount</span>
                        <span className="text-4xl font-black text-primary">
                          ${(
                            (meals.find(m => m.id === selectedMeal)?.price || 0) +
                            selectedServices.reduce((acc, id) => acc + (services.find(s => s.id === id)?.price || 0), 0)
                          ).toFixed(2)}
                        </span>
                      </div>
                      <button
                        onClick={handleBooking}
                        disabled={submitting}
                        className="neo-btn w-full py-5 text-lg"
                      >
                        {submitting ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Confirm Reservation'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bookings.length === 0 ? (
              <div className="col-span-full text-center py-32 glass-card">
                <History className="w-20 h-20 mx-auto mb-6 text-slate-200" />
                <p className="text-xl font-black text-slate-400">No past journeys found</p>
              </div>
            ) : (
              bookings.map((booking) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card p-8 group hover:border-primary/50"
                >
                  <div className="flex justify-between items-start mb-8">
                    <div className="p-4 bg-primary/10 text-primary rounded-2xl group-hover:rotate-12 transition-transform">
                      <Plane className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-lg text-[10px] font-black uppercase tracking-widest">
                      {booking.status}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black mb-2">{booking.flight_number}</h3>
                  <p className="text-slate-500 font-bold text-sm mb-8">
                    {booking.origin} → {booking.destination}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Meal</p>
                      <p className="text-xs font-black truncate">{booking.meal_name || 'Standard'}</p>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Services</p>
                      <p className="text-xs font-black">{JSON.parse(booking.service_ids).length} Requested</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
