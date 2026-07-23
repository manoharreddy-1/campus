import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationService } from '../services/notificationService';
import { Notification } from '../types';
import { 
  Sun, Moon, Bell, LogOut, User as UserIcon, 
  LayoutDashboard, Megaphone, Award, Calendar, 
  Menu, X, Shield, BookOpen
} from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    if (user) {
      try {
        const notifs = await notificationService.getUserNotifications();
        setNotifications(notifs.slice(0, 5)); // show top 5
        const count = await notificationService.getUnreadCount();
        setUnreadCount(count);
      } catch (err) {
        console.error('Error fetching notifications', err);
      }
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 transition-colors duration-200 border-b border-gray-200/20 dark:border-gray-800/40 bg-white/70 dark:bg-dark-bg/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-extrabold text-2xl tracking-tight">
              <BookOpen className="w-7 h-7" />
              <span>Campus<span className="text-gray-900 dark:text-white font-medium">Nexus</span></span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            <Link to="/events" className="px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition">Events</Link>
            <Link to="/clubs" className="px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition">Clubs</Link>
            <Link to="/announcements" className="px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition">Announcements</Link>
            <Link to="/achievements" className="px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition">Achievements</Link>
            
            {user && (
              <Link to="/dashboard" className="px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition flex items-center gap-1">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            )}

            {isAdmin && (
              <Link to="/admin" className="px-3 py-2 rounded-lg text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition flex items-center gap-1">
                <Shield className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
          </div>

          {/* Action Icons (Theme, Notifications, Profile) */}
          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notifications Popover */}
            {user && (
              <div className="relative">
                <button 
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition relative"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 bg-white dark:bg-dark-card overflow-hidden z-50">
                    <div className="p-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                      <span className="font-semibold text-sm text-gray-900 dark:text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-gray-500 dark:text-gray-400">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div 
                            key={n.id} 
                            onClick={() => !n.read && handleMarkAsRead(n.id)}
                            className={`p-3 text-xs transition cursor-pointer ${n.read ? 'opacity-65 hover:bg-gray-50 dark:hover:bg-gray-900/20' : 'bg-indigo-50/40 dark:bg-indigo-950/10 hover:bg-indigo-50/60'}`}
                          >
                            <div className="font-semibold text-gray-900 dark:text-white flex justify-between items-center">
                              <span>{n.title}</span>
                              {!n.read && <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>}
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 mt-0.5">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile / Login Button */}
            {user ? (
              <div className="flex items-center space-x-3">
                <Link to="/profile" className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                  <img 
                    src={user.profile?.profilePicUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} 
                    alt={user.name} 
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-indigo-500/20"
                  />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 hidden lg:inline-block max-w-[100px] truncate">{user.name}</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-gray-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 transition">Log In</Link>
                <Link to="/signup" className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-500/20 transition">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden space-x-2">
            <button onClick={toggleTheme} className="p-2 text-gray-500 dark:text-gray-400">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200/20 dark:border-gray-800/40 bg-white dark:bg-dark-bg px-4 pt-2 pb-4 space-y-1">
          <Link to="/events" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-gray-700 dark:text-gray-300">Events</Link>
          <Link to="/clubs" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-gray-700 dark:text-gray-300">Clubs</Link>
          <Link to="/announcements" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-gray-700 dark:text-gray-300">Announcements</Link>
          <Link to="/achievements" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-gray-700 dark:text-gray-300">Achievements</Link>
          {user && (
            <>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-gray-700 dark:text-gray-300">Dashboard</Link>
              <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-gray-700 dark:text-gray-300">My Profile</Link>
            </>
          )}
          {isAdmin && (
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-indigo-600 dark:text-indigo-400">Admin Panel</Link>
          )}
          {user ? (
            <button 
              onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
              className="w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-rose-500"
            >
              Log Out
            </button>
          ) : (
            <div className="pt-4 flex flex-col space-y-2 border-t border-gray-100 dark:border-gray-800">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2 text-base font-semibold text-gray-700 dark:text-gray-300">Log In</Link>
              <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="text-center py-2 rounded-lg text-base font-semibold text-white bg-indigo-600">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
