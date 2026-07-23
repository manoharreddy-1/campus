import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { clubService } from '../services/clubService';
import { Club } from '../types';
import { 
  Users, Award, Plus, Globe, Sparkles, AlertCircle, X, ChevronRight 
} from 'lucide-react';

const Clubs: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal Creation Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [newClubName, setNewClubName] = useState('');
  const [newClubDesc, setNewClubDesc] = useState('');
  const [newClubCoord, setNewClubCoord] = useState('');
  const [newClubLogo, setNewClubLogo] = useState('');
  const [wingsInput, setWingsInput] = useState('');

  const loadClubs = async () => {
    try {
      const list = await clubService.getAllClubs();
      // Sort by members count descending to represent ranking
      list.sort((a, b) => b.membersCount - a.membersCount);
      setClubs(list);
    } catch (err) {
      console.error(err);
      setError('Failed to load clubs list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClubs();
  }, [user]);

  const handleJoin = async (clubId: number) => {
    if (!user) {
      setError('Please log in to join clubs');
      return;
    }
    try {
      await clubService.joinClub(clubId);
      loadClubs();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to join club');
    }
  };

  const handleLeave = async (clubId: number) => {
    try {
      await clubService.leaveClub(clubId);
      loadClubs();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to leave club');
    }
  };

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const wingsList = wingsInput.split(',').map(w => w.trim()).filter(w => w.length > 0).map(name => ({ name, description: `Division track for ${name}` }));
    
    try {
      await clubService.createClub({
        name: newClubName,
        description: newClubDesc,
        facultyCoordinator: newClubCoord,
        logoUrl: newClubLogo || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=150',
        wings: wingsList as any
      });
      setModalOpen(false);
      setNewClubName('');
      setNewClubDesc('');
      setNewClubCoord('');
      setNewClubLogo('');
      setWingsInput('');
      loadClubs();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create club');
    }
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
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">College Clubs & Leagues</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Explore wings, contact coordinators, and join specialized organizations.</p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setModalOpen(true)}
              className="mt-4 sm:mt-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/25 transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Create Club
            </button>
          )}
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Clubs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {clubs.length === 0 ? (
            <div className="col-span-3 text-center py-12 text-gray-500">
              No campus clubs created yet.
            </div>
          ) : (
            clubs.map((club, index) => (
              <div key={club.id} className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl overflow-hidden hover:shadow-lg transition flex flex-col justify-between">
                
                {/* Upper Body */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={club.logoUrl} 
                      alt={club.name} 
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/10"
                    />
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{club.name}</h2>
                      <div className="flex items-center space-x-1.5 mt-0.5 text-xs text-gray-400 font-semibold uppercase tracking-wider">
                        <Award className="w-4 h-4 text-amber-500" />
                        <span>Rank #{index + 1}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 leading-relaxed">{club.description}</p>
                  
                  {/* Wings List */}
                  {club.wings && club.wings.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {club.wings.map(wing => (
                        <span key={wing.id} className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-2.5 py-1 rounded-full border border-indigo-100/50 dark:border-indigo-900/30">
                          {wing.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Details */}
                <div className="px-6 pb-6 pt-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/10 flex items-center justify-between">
                  <span className="text-xs text-gray-400 flex items-center gap-1"><Users className="w-4 h-4" /> {club.membersCount} Members</span>
                  
                  <div className="flex items-center space-x-2">
                    {user && (
                      <button 
                        onClick={() => club.joined ? handleLeave(club.id) : handleJoin(club.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${club.joined ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'}`}
                      >
                        {club.joined ? 'Leave' : 'Join'}
                      </button>
                    )}
                    <Link to={`/clubs/${club.id}`} className="p-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-semibold flex items-center">
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

              </div>
            ))
          )}
        </div>

      </div>

      {/* Create Club Modal (Admin Only) */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-3xl p-6 max-w-md w-full relative">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-extrabold text-xl text-gray-900 dark:text-white mb-6">Create New Club</h3>
            
            <form onSubmit={handleCreateClub} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Club Name</label>
                <input 
                  type="text" 
                  required
                  value={newClubName}
                  onChange={(e) => setNewClubName(e.target.value)}
                  placeholder="Coding Club"
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Description</label>
                <textarea 
                  required
                  value={newClubDesc}
                  onChange={(e) => setNewClubDesc(e.target.value)}
                  placeholder="Write a brief overview of club objectives..."
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white h-24"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Faculty Coordinator</label>
                <input 
                  type="text" 
                  required
                  value={newClubCoord}
                  onChange={(e) => setNewClubCoord(e.target.value)}
                  placeholder="Dr. Rajesh Kumar"
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Logo URL (Optional)</label>
                <input 
                  type="url" 
                  value={newClubLogo}
                  onChange={(e) => setNewClubLogo(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Wings (Comma Separated)</label>
                <input 
                  type="text" 
                  value={wingsInput}
                  onChange={(e) => setWingsInput(e.target.value)}
                  placeholder="AI Wing, Web Dev Wing, Embedded Wing"
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition"
              >
                Create Organization
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clubs;
