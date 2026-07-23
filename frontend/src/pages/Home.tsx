import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Award, ShieldAlert, ArrowRight, Zap, Star } from 'lucide-react';
import { eventService } from '../services/eventService';
import { clubService } from '../services/clubService';
import { Event, Club } from '../types';

const Home: React.FC = () => {
  const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);
  const [clubsCount, setClubsCount] = useState(0);
  const [eventsCount, setEventsCount] = useState(0);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const events = await eventService.getAllEvents();
        setFeaturedEvents(events.slice(0, 3));
        setEventsCount(events.length);
        const clubs = await clubService.getAllClubs();
        setClubsCount(clubs.length);
      } catch (err) {
        console.error(err);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg transition-colors duration-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 lg:pt-28 lg:pb-32 bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-50 dark:to-dark-bg">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 mb-6">
            <Zap className="w-3.5 h-3.5" /> Discovery & Network Platform
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6">
            Connecting Campus Life at <br />
            <span className="text-indigo-400">CampusNexus</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-slate-300 mb-10">
            Discover upcoming student hackathons, register for cultural events, participate in tech wings, showcase placements, and download participation certificates.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/events" className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 transition flex items-center justify-center gap-2">
              Explore Events <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/clubs" className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-slate-300 border border-slate-700 hover:border-slate-500 hover:bg-slate-800/40 transition flex items-center justify-center">
              Browse Clubs
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative -mt-10 max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{eventsCount || '10+'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Scheduled Events</p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{clubsCount || '6+'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Registered Clubs</p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-gray-900 dark:text-white">100%</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Verified Attendance</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Featured Upcoming Activities</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Discover recent events conducting on campus.</p>
          </div>
          <Link to="/events" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
            View all events <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredEvents.length === 0 ? (
            <div className="col-span-3 text-center py-10 text-gray-500">
              No events scheduled yet. Check back soon!
            </div>
          ) : (
            featuredEvents.map((event) => (
              <div key={event.id} className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-indigo-500/25 transition duration-300">
                <img 
                  src={event.bannerUrl} 
                  alt={event.name} 
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                    {event.categoryName || 'Technical'}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-3 line-clamp-1">{event.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {event.date} at {event.time}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-3 line-clamp-2">{event.description}</p>
                  
                  <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">By {event.conductingClubName}</span>
                    <Link to={`/events/${event.id}`} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline">
                      Learn More <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Value Pitch */}
      <section className="py-16 bg-white dark:bg-dark-card border-t border-b border-gray-200/40 dark:border-dark-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Why Campus Connect?</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Connecting students, coordinators, and clubs in a unified academic environment.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-bg border border-gray-200/30 dark:border-dark-border">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Club Wings Integration</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">Join clubs and align with specialized wings (e.g. AI/ML, Competitive Programming) to target your exact interest path.</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-bg border border-gray-200/30 dark:border-dark-border">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Attendance & QR Passes</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">Get automatic digital QR passes upon event registration. Scan on arrival to track attendance seamlessly.</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-bg border border-gray-200/30 dark:border-dark-border">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Verified Certificates</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">Earn certificates automatically verified by faculty coordinators after attending activities. Download anytime.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
