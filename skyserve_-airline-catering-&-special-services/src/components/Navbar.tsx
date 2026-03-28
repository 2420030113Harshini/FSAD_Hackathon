import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Plane, Sun, Moon, LogOut, User as UserIcon, LayoutDashboard, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, logout, token } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = React.useState<any[]>([]);
  const [showNotifications, setShowNotifications] = React.useState(false);

  React.useEffect(() => {
    if (user && token) {
      fetch('/api/notifications', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(setNotifications)
        .catch(console.error);
    }
  }, [user, token]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAsRead = async (id: number) => {
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id })
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-5xl">
      <nav className="glass rounded-[2rem] px-8 py-4 flex items-center justify-between border-white/30 dark:border-slate-700/50">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="p-2 bg-primary rounded-xl group-hover:rotate-12 transition-transform duration-500 shadow-lg shadow-primary/30">
            <Plane className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-tighter text-slate-900 dark:text-white">
            SKY<span className="text-primary">SERVE</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all duration-300"
          >
            {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>

          {user && (
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all duration-300 relative"
              >
                <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-80 glass-card p-4 shadow-2xl overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-4 px-2">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Notifications</h4>
                      <span className="text-[10px] font-bold text-primary">{unreadCount} New</span>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
                      {notifications.length === 0 ? (
                        <p className="text-center py-8 text-xs text-slate-500 font-bold">No notifications yet</p>
                      ) : (
                        notifications.map(n => (
                          <button
                            key={n.id}
                            onClick={() => markAsRead(n.id)}
                            className={`w-full text-left p-3 rounded-xl transition-all ${
                              n.is_read ? 'opacity-50' : 'bg-primary/5 border border-primary/10'
                            }`}
                          >
                            <p className="text-xs font-bold mb-1">{n.message}</p>
                            <p className="text-[10px] text-slate-400">{new Date(n.created_at).toLocaleDateString()}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all font-bold text-sm"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-700 mx-2 hidden md:block" />
              <div className="flex items-center gap-3 pl-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold shadow-lg">
                  {user.name[0]}
                </div>
                <div className="hidden lg:block">
                  <p className="text-xs font-bold leading-none mb-1">{user.name}</p>
                  <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 p-2.5 text-slate-400 hover:text-accent transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-5 py-2.5 text-sm font-bold hover:text-primary transition-colors">
                Login
              </Link>
              <Link
                to="/register"
                className="neo-btn text-sm"
              >
                Join Now
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
