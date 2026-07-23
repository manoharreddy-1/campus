import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import { clubService } from '../services/clubService';
import { Event, Club, EventCategory } from '../types';
import { 
  Calendar as CalendarIcon, MapPin, Clock, Search, Filter, Plus, 
  Grid, CalendarRange, AlertCircle, X, ChevronLeft, ChevronRight 
} from 'lucide-react';

const Events: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClub, setSelectedClub] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // View Mode: 'list' | 'calendar'
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  // Calendar Navigation States
  const [currentDate, setCurrentDate] = useState(new Date());

  // Create Event Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [newEvName, setNewEvName] = useState('');
  const [newEvDesc, setNewEvDesc] = useState('');
  const [newEvBanner, setNewEvBanner] = useState('');
  const [newEvDate, setNewEvDate] = useState('');
  const [newEvTime, setNewEvTime] = useState('');
  const [newEvVenue, setNewEvVenue] = useState('');
  const [newEvCatId, setNewEvCatId] = useState('');
  const [newEvDeadline, setNewEvDeadline] = useState('');
  const [newEvLink, setNewEvLink] = useState('');
  const [newEvMaxPart, setNewEvMaxPart] = useState(0);
  const [newEvClubId, setNewEvClubId] = useState('');

  const loadData = async () => {
    try {
      const list = await eventService.getAllEvents();
      setEvents(list);
      const orgs = await clubService.getAllClubs();
      setClubs(orgs);
      const cats = await eventService.getEventCategories();
      setCategories(cats);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch events data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await eventService.createEvent({
        name: newEvName,
        description: newEvDesc,
        bannerUrl: newEvBanner,
        date: newEvDate,
        time: newEvTime + ':00', // format to HH:MM:SS
        venue: newEvVenue,
        categoryId: Number(newEvCatId),
        registrationDeadline: newEvDeadline,
        registrationLink: newEvLink,
        maxParticipants: Number(newEvMaxPart),
        conductingClubId: Number(newEvClubId)
      });
      setModalOpen(false);
      // Reset
      setNewEvName('');
      setNewEvDesc('');
      setNewEvBanner('');
      setNewEvDate('');
      setNewEvTime('');
      setNewEvVenue('');
      setNewEvCatId('');
      setNewEvDeadline('');
      setNewEvLink('');
      setNewEvMaxPart(0);
      setNewEvClubId('');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to schedule event');
    }
  };

  // Filter logic
  const filteredEvents = events.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          e.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClub = selectedClub === '' || e.conductingClubId === Number(selectedClub);
    const matchesCat = selectedCategory === '' || e.categoryId === Number(selectedCategory);
    return matchesSearch && matchesClub && matchesCat;
  });

  // Calendar Grid builder helpers
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Build Calendar Grid Array
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  
  const calendarCells: (number | null)[] = [];
  // Fill initial blanks
  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(null);
  }
  // Fill dates
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  // Get matching events for a specific day
  const getEventsForDay = (day: number) => {
    return filteredEvents.filter(e => {
      const eDate = new Date(e.date);
      return eDate.getDate() === day && eDate.getMonth() === month && eDate.getFullYear() === year;
    });
  };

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
        
        {/* Header Title & Toggles */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Campus Calendar & Events</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Discover, bookmark, and register for campus activities.</p>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* View Mode buttons */}
            <div className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-xl p-1 flex">
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition ${viewMode === 'list' ? 'bg-indigo-500 text-white font-bold' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('calendar')}
                className={`p-2 rounded-lg transition ${viewMode === 'calendar' ? 'bg-indigo-500 text-white font-bold' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'}`}
              >
                <CalendarRange className="w-4 h-4" />
              </button>
            </div>

            {isAdmin && (
              <button 
                onClick={() => setModalOpen(true)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/25 transition flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Event
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Search & Filters */}
        <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2 relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search events by name or keyword..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-2xl pl-12 pr-4 py-2.5 text-sm text-gray-900 dark:text-white"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
            <select 
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-2xl pl-11 pr-4 py-2.5 text-xs text-gray-700 dark:text-gray-300 font-semibold appearance-none"
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="relative">
            <Filter className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
            <select 
              value={selectedClub}
              onChange={e => setSelectedClub(e.target.value)}
              className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-2xl pl-11 pr-4 py-2.5 text-xs text-gray-700 dark:text-gray-300 font-semibold appearance-none"
            >
              <option value="">All conducting Clubs</option>
              {clubs.map(club => <option key={club.id} value={club.id}>{club.name}</option>)}
            </select>
          </div>
        </div>

        {/* View Layout Switch */}
        {viewMode === 'list' ? (
          /* LIST VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.length === 0 ? (
              <div className="col-span-3 text-center py-12 text-gray-500">
                No events match your selected filters.
              </div>
            ) : (
              filteredEvents.map(event => (
                <div key={event.id} className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl overflow-hidden hover:shadow-lg transition flex flex-col justify-between">
                  <img src={event.bannerUrl} alt={event.name} className="w-full h-44 object-cover" />
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/20 px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/30">
                        {event.categoryName}
                      </span>
                      <h2 className="text-base font-bold text-gray-900 dark:text-white mt-3 line-clamp-1">{event.name}</h2>
                      
                      <div className="space-y-1.5 mt-2 text-xs text-gray-400">
                        <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {event.date} at {event.time}</p>
                        <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {event.venue}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-xs">
                      <span className="text-gray-400">By {event.conductingClubName}</span>
                      <Link to={`/events/${event.id}`} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-bold shadow-md shadow-indigo-500/10">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          /* CALENDAR VIEW */
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm">
            {/* Calendar Month Selector Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white capitalize">
                {currentDate.toLocaleString('default', { month: 'long' })} {year}
              </h2>
              <div className="flex space-x-2">
                <button onClick={handlePrevMonth} className="p-2 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50"><ChevronLeft className="w-4 h-4" /></button>
                <button onClick={handleNextMonth} className="p-2 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-gray-400 uppercase tracking-wider mb-2 border-b border-gray-100 dark:border-gray-800 pb-3">
              <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>

            <div className="grid grid-cols-7 gap-3 min-h-[400px]">
              {calendarCells.map((cell, idx) => {
                if (cell === null) {
                  return <div key={`empty-${idx}`} className="bg-gray-50/20 dark:bg-gray-900/10 rounded-2xl border border-dashed border-gray-100 dark:border-gray-800/40"></div>;
                }

                const dayEvents = getEventsForDay(cell);
                return (
                  <div key={`day-${cell}`} className="bg-slate-50/60 dark:bg-dark-bg/40 border border-gray-100 dark:border-gray-800 rounded-2xl p-2 flex flex-col justify-between min-h-[90px]">
                    <div className="text-right font-extrabold text-xs text-gray-400">{cell}</div>
                    
                    {/* Event Dots/Mini Badges */}
                    <div className="space-y-1 mt-2">
                      {dayEvents.map(ev => (
                        <Link 
                          to={`/events/${ev.id}`} 
                          key={ev.id} 
                          className="block text-[9px] font-bold text-left px-1.5 py-0.5 rounded bg-indigo-500 text-white truncate"
                          title={ev.name}
                        >
                          {ev.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Create Event Modal (Admin Only) */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-3xl p-6 max-w-md w-full relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            <h3 className="font-extrabold text-xl text-gray-900 dark:text-white mb-6">Schedule New Event</h3>
            
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Event Name</label>
                <input 
                  type="text" required value={newEvName} onChange={e => setNewEvName(e.target.value)} placeholder="ByteCraft Hackathon"
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Description</label>
                <textarea 
                  required value={newEvDesc} onChange={e => setNewEvDesc(e.target.value)} placeholder="Write details about event goals, tracks..."
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Date</label>
                  <input 
                    type="date" required value={newEvDate} onChange={e => setNewEvDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Time</label>
                  <input 
                    type="time" required value={newEvTime} onChange={e => setNewEvTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Venue</label>
                <input 
                  type="text" required value={newEvVenue} onChange={e => setNewEvVenue(e.target.value)} placeholder="Seminar Hall A"
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Category</label>
                  <select 
                    required value={newEvCatId} onChange={e => setNewEvCatId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                  >
                    <option value="">Choose category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Conducting Club</label>
                  <select 
                    required value={newEvClubId} onChange={e => setNewEvClubId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                  >
                    <option value="">Select club</option>
                    {clubs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Registration Deadline</label>
                  <input 
                    type="date" required value={newEvDeadline} onChange={e => setNewEvDeadline(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Max Capacity (0 for open)</label>
                  <input 
                    type="number" required value={newEvMaxPart} onChange={e => setNewEvMaxPart(parseInt(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Banner Image URL</label>
                <input 
                  type="url" value={newEvBanner} onChange={e => setNewEvBanner(e.target.value)} placeholder="https://..."
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition"
              >
                Schedule Event
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
