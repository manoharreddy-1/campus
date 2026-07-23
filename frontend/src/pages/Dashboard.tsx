import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { eventService } from '../services/eventService';
import { clubService } from '../services/clubService';
import { announcementService } from '../services/announcementService';
import { DashboardStats, Event, Club, Announcement } from '../types';
import { 
  Calendar, Users, Bell, Sparkles, ArrowRight, Bookmark, 
  MapPin, Clock, Award, CheckCircle2, QrCode, Megaphone
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recommendations, setRecommendations] = useState<Event[]>([]);
  const [registeredEvents, setRegisteredEvents] = useState<Event[]>([]);
  const [bookmarkedEvents, setBookmarkedEvents] = useState<Event[]>([]);
  const [joinedClubs, setJoinedClubs] = useState<Club[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  // QR Code Modal State
  const [selectedEventQR, setSelectedEventQR] = useState<string | null>(null);
  const [selectedEventName, setSelectedEventName] = useState<string>('');

  const loadDashboardData = async () => {
    if (user) {
      try {
        const studentStats = await dashboardService.getStudentStats();
        setStats(studentStats);
        
        const recoms = await dashboardService.getRecommendations();
        setRecommendations(recoms);

        const registered = await eventService.getRegisteredEvents();
        setRegisteredEvents(registered);

        const bookmarked = await eventService.getBookmarkedEvents();
        setBookmarkedEvents(bookmarked);

        const clubs = await clubService.getAllClubs();
        setJoinedClubs(clubs.filter(c => c.joined));

        const notices = await announcementService.getAllAnnouncements();
        setAnnouncements(notices.slice(0, 3)); // show top 3
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Greeting */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-6 rounded-3xl shadow-sm">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              Welcome back, {user?.name}! <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Roll No: {user?.rollNumber} • {user?.department} • Year {user?.year}
            </p>
          </div>
          <Link to="/profile" className="mt-4 sm:mt-0 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-500/20 transition">
            Edit Profile
          </Link>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats?.registeredEventsCount || 0}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Registered</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats?.joinedClubsCount || 0}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Clubs Joined</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Bookmark className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{bookmarkedEvents.length}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Bookmarked</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats?.unreadNotificationsCount || 0}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Unread Alerts</p>
            </div>
          </div>
        </div>

        {/* Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Event Recommendations */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500" /> Recommended Events
              </h2>
              {recommendations.length === 0 ? (
                <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-200/40 dark:border-dark-border text-center text-sm text-gray-500">
                  No custom recommendations based on your profile yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {recommendations.map(event => (
                    <div key={event.id} className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl overflow-hidden hover:shadow-md transition">
                      <img src={event.bannerUrl} alt={event.name} className="w-full h-32 object-cover" />
                      <div className="p-4">
                        <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-900/30">
                          {event.categoryName}
                        </span>
                        <h3 className="font-bold text-gray-900 dark:text-white text-base mt-2 truncate">{event.name}</h3>
                        <p className="text-xs text-gray-400 flex items-center gap-1 mt-1"><MapPin className="w-3.5 h-3.5" /> {event.venue}</p>
                        <div className="mt-4 flex justify-between items-center">
                          <span className="text-[10px] text-gray-500 font-medium">{event.conductingClubName}</span>
                          <Link to={`/events/${event.id}`} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5">
                            Details <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Registered Events */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-500" /> Registered Events
              </h2>
              {registeredEvents.length === 0 ? (
                <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-200/40 dark:border-dark-border text-center text-sm text-gray-500">
                  You haven't registered for any events yet.{' '}
                  <Link to="/events" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Explore events</Link>
                </div>
              ) : (
                <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
                  {registeredEvents.map(event => (
                    <div key={event.id} className="p-4 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-base">{event.name}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {event.venue}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {event.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {event.attendanceStatus === 'PRESENT' && (
                          <span className="px-2 py-1 bg-green-500/10 text-green-500 rounded-lg text-[10px] font-bold border border-green-500/20">
                            ATTENDED
                          </span>
                        )}
                        {event.qrCodeData && (
                          <button 
                            onClick={() => { setSelectedEventQR(event.qrCodeData); setSelectedEventName(event.name); }}
                            className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 transition"
                            title="Show QR Code"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                        )}
                        <Link to={`/events/${event.id}`} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-semibold">
                          View Pass
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bookmarked Events */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-indigo-500" /> Bookmarks
              </h2>
              {bookmarkedEvents.length === 0 ? (
                <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-200/40 dark:border-dark-border text-center text-sm text-gray-500">
                  Bookmarked events will appear here.
                </div>
              ) : (
                <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
                  {bookmarkedEvents.map(event => (
                    <div key={event.id} className="p-4 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-base">{event.name}</h3>
                        <p className="text-xs text-gray-400 flex items-center gap-1 mt-1"><Clock className="w-3.5 h-3.5" /> {event.date} • {event.conductingClubName}</p>
                      </div>
                      <Link to={`/events/${event.id}`} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                        Register Now
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Side Column */}
          <div className="space-y-8">
            
            {/* Joined Clubs */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-500" /> Joined Clubs
              </h2>
              {joinedClubs.length === 0 ? (
                <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-200/40 dark:border-dark-border text-center text-sm text-gray-500">
                  You haven't joined any clubs yet.{' '}
                  <Link to="/clubs" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Browse clubs</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {joinedClubs.map(club => (
                    <Link to={`/clubs/${club.id}`} key={club.id} className="block p-4 bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl hover:border-indigo-500/20 transition">
                      <div className="flex items-center space-x-3">
                        <img src={club.logoUrl} alt={club.name} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white text-sm">{club.name}</h3>
                          <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-2 py-0.5 rounded-full border border-indigo-100/50">
                            {club.myRoleInClub || 'MEMBER'}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Announcements */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-indigo-500" /> Recent Notices
              </h2>
              <div className="space-y-4">
                {announcements.length === 0 ? (
                  <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-200/40 dark:border-dark-border text-center text-sm text-gray-500">
                    No active announcements.
                  </div>
                ) : (
                  announcements.map(ann => (
                    <div key={ann.id} className="p-4 bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold ${ann.category === 'MEETING' ? 'bg-amber-500/10 text-amber-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
                          {ann.category}
                        </span>
                        <span className="text-[10px] text-gray-400">{ann.clubName}</span>
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">{ann.title}</h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">{ann.content}</p>
                      <Link to="/announcements" className="block text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline pt-1">
                        Read & Comment
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* QR Code Pass Modal */}
      {selectedEventQR && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-3xl p-6 max-w-sm w-full text-center space-y-6">
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">{selectedEventName}</h3>
            <p className="text-xs text-gray-400">Present this QR Code to the coordinator at the venue for scanning.</p>
            
            <div className="flex justify-center p-4 bg-white rounded-2xl w-48 h-48 mx-auto shadow-inner border border-gray-100">
              <QRCodeSVG value={selectedEventQR} size={160} />
            </div>

            <button 
              onClick={() => setSelectedEventQR(null)}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-sm transition"
            >
              Close Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
