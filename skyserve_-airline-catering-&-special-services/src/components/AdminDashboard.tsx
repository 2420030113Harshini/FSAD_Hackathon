import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Booking, Meal, Service } from '../types';
import { 
  BarChart3, 
  Users, 
  Utensils, 
  ShieldCheck, 
  TrendingUp, 
  Search,
  MoreVertical,
  Loader2,
  Plus,
  Trash2,
  Sparkles,
  Activity
} from 'lucide-react';
import { getAdminInsights } from '../services/geminiService';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [aiInsights, setAiInsights] = useState<{ title: string; description: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'bookings' | 'meals' | 'analytics'>('bookings');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bRes, mRes, aRes] = await Promise.all([
          fetch('/api/bookings', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/meals'),
          fetch('/api/analytics', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        const bData = await bRes.json();
        const mData = await mRes.json();
        const aData = await aRes.json();
        setBookings(bData);
        setMeals(mData);
        setAnalytics(aData);
        
        // Fetch AI Insights
        const insights = await getAdminInsights(aData);
        setAiInsights(insights);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold mb-2">Airline Control Center</h1>
          <p className="text-slate-500">Real-time logistics and service management</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {[
            { id: 'bookings', icon: Users, label: 'Bookings' },
            { id: 'meals', icon: Utensils, label: 'Menu' },
            { id: 'analytics', icon: BarChart3, label: 'Analytics' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab.id ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-slate-500'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Passenger Requests</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search bookings..."
                className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div className="glass-panel rounded-3xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Passenger</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Flight</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Meal Selection</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Services</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold">{booking.user_name}</div>
                      <div className="text-xs text-slate-500">ID: #{booking.user_id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold">{booking.flight_number}</div>
                      <div className="text-xs text-slate-500">{booking.origin} → {booking.destination}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm">{booking.meal_name || 'Standard'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded">
                        {JSON.parse(booking.service_ids).length} requested
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold px-2 py-1 bg-green-100 text-green-700 rounded-full uppercase">
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'meals' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Menu Management</h2>
            <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all">
              <Plus className="w-4 h-4" />
              Add Menu Item
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {meals.map((meal) => (
              <div key={meal.id} className="glass-panel rounded-3xl overflow-hidden group">
                <div className="relative h-48 overflow-hidden">
                  <img src={meal.image_url} alt={meal.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button className="p-2 bg-white/90 dark:bg-slate-900/90 text-red-500 rounded-xl shadow-lg hover:bg-red-500 hover:text-white transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{meal.name}</h3>
                    <span className="text-primary font-bold">${meal.price}</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-4 line-clamp-2">{meal.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded uppercase text-slate-400">
                      {meal.category}
                    </span>
                    <button className="text-sm font-bold text-primary hover:underline">Edit Details</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && analytics && (
        <div className="space-y-8">
          {/* AI Insights Section */}
          {aiInsights.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {aiInsights.map((insight, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6 border-primary/20 bg-primary/5 relative overflow-hidden"
                >
                  <div className="absolute -top-4 -right-4 opacity-10">
                    <Sparkles className="w-24 h-24 text-primary" />
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">AI Insight</h4>
                  </div>
                  <h3 className="font-black text-sm mb-2">{insight.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{insight.description}</p>
                </motion.div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Total Bookings', value: bookings.length, icon: Users, trend: '+12%' },
              { label: 'Active Menu Items', value: meals.length, icon: Utensils, trend: 'Stable' },
              { label: 'Revenue (Est.)', value: `$${bookings.length * 45}`, icon: TrendingUp, trend: '+8%' }
            ].map((stat, i) => (
              <div key={i} className="glass-panel p-6 rounded-3xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-green-500">{stat.trend}</span>
                </div>
                <h3 className="text-slate-500 text-sm font-medium">{stat.label}</h3>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-panel p-8 rounded-3xl">
              <h3 className="text-lg font-bold mb-6">Meal Popularity</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.mealPopularity}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      cursor={{ fill: 'rgba(30, 58, 138, 0.05)' }}
                    />
                    <Bar dataKey="count" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-3xl">
              <h3 className="text-lg font-bold mb-6">Booking Trends</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.bookingTrends}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Heatmap Section */}
          <div className="glass-panel p-8 rounded-3xl">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold flex items-center gap-3">
                <Activity className="w-5 h-5 text-primary" />
                Meal Demand Heatmap
              </h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-primary/10" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Low</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-primary" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">High</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-2">
              {Array.from({ length: 48 }).map((_, i) => {
                const intensity = Math.random();
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.01 }}
                    className="aspect-square rounded-lg cursor-help relative group"
                    style={{ 
                      backgroundColor: `rgba(30, 58, 138, ${0.1 + intensity * 0.9})`,
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-[8px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      Flight SK{100 + i} • {Math.floor(intensity * 100)}% Demand
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
