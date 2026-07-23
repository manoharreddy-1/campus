import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { achievementService } from '../services/achievementService';
import { authService } from '../services/authService';
import { eventService } from '../services/eventService';
import { clubService } from '../services/clubService';
import { Achievement, User } from '../types';
import { 
  Award, Trophy, Calendar, Plus, AlertCircle, Sparkles, Flame, UserCheck 
} from 'lucide-react';

interface LeaderboardUser extends User {
  points: number;
}

const Achievements: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState('HACKATHON');
  const [newName, setNewName] = useState('');
  const [newRoll, setNewRoll] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newImage, setNewImage] = useState('');

  const loadData = async () => {
    try {
      const list = await achievementService.getAllAchievements();
      setAchievements(list);

      // Load leaderboard
      const students = await authService.getAllStudents();
      const events = await eventService.getAllEvents();
      const clubs = await clubService.getAllClubs();

      // Use the exact points calculated by the backend
      const ranked: LeaderboardUser[] = students.map(student => ({
        ...student,
        points: student.points ?? 100
      }));

      // Sort by points descending
      ranked.sort((a, b) => b.points - a.points);
      setLeaderboard(ranked);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch achievements data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await achievementService.createAchievement({
        title: newTitle,
        description: newDesc,
        category: newCat,
        studentName: newName,
        studentRollNumber: newRoll,
        date: newDate,
        imageUrl: newImage
      });
      setModalOpen(false);
      setNewTitle('');
      setNewDesc('');
      setNewName('');
      setNewRoll('');
      setNewDate('');
      setNewImage('');
      loadData();
    } catch (err) {
      setError('Failed to log achievement');
    }
  };

  const filteredAchievements = achievements.filter(ach => 
    activeCategory === 'ALL' || ach.category === activeCategory
  );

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
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-8 h-8 text-yellow-500" /> Achievements & Board
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Celebrating hackathon victories, placement reports, and student leaders.</p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setModalOpen(true)}
              className="mt-4 sm:mt-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/25 transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Achievement
            </button>
          )}
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Categories strip */}
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {['ALL', 'HACKATHON', 'PLACEMENT', 'CERTIFICATION', 'CLUB', 'SPORTS'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl border transition ${activeCategory === cat ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-dark-card border-gray-200 dark:border-dark-border text-gray-500 hover:bg-gray-50'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Split Section: Wall vs Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Wall of Fame */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-gray-950 dark:text-white">Wall of Fame</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredAchievements.length === 0 ? (
                <div className="col-span-2 text-center py-10 text-gray-500">
                  No achievements matching selection category.
                </div>
              ) : (
                filteredAchievements.map(ach => (
                  <div key={ach.id} className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl overflow-hidden hover:shadow-md transition">
                    <img src={ach.imageUrl} alt={ach.title} className="w-full h-44 object-cover" />
                    <div className="p-5 space-y-3">
                      <span className="text-[9px] font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        {ach.category}
                      </span>
                      <h3 className="font-extrabold text-gray-900 dark:text-white text-base leading-snug line-clamp-2">{ach.title}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">{ach.description}</p>
                      
                      <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-[10px] text-gray-400">
                        <span className="font-bold text-gray-700 dark:text-gray-300">{ach.studentName} ({ach.studentRollNumber})</span>
                        <span>{ach.date}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Gamified Leaderboard */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-950 dark:text-white flex items-center gap-1.5">
                <Flame className="w-5 h-5 text-rose-500 fill-current" /> student Leaderboard
              </h2>
              <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-2.5 py-1 rounded-full border border-indigo-100/50">
                Weekly Reset
              </span>
            </div>

            <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-4 divide-y divide-gray-100 dark:divide-gray-800 shadow-sm">
              {leaderboard.length === 0 ? (
                <div className="p-4 text-center text-xs text-gray-500">No active students on register.</div>
              ) : (
                leaderboard.slice(0, 10).map((student, idx) => (
                  <div key={student.id} className="py-3 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <span className={`w-6 h-6 rounded-full font-black text-xs flex items-center justify-center ${idx === 0 ? 'bg-yellow-500 text-white shadow-md' : idx === 1 ? 'bg-slate-300 text-slate-800' : idx === 2 ? 'bg-amber-600 text-white' : 'text-gray-400'}`}>
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-xs text-gray-900 dark:text-white">{student.name}</div>
                        <div className="text-[10px] text-gray-400 font-medium">{student.department} • Year {student.year}</div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">{student.points} pts</span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Add Achievement Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-3xl p-6 max-w-md w-full relative max-h-[90vh] overflow-y-auto">
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-4">Log Achievement</h3>
            <form onSubmit={handleAddAchievement} className="space-y-4">
              <input 
                type="text" required placeholder="Achievement Title" value={newTitle} onChange={e => setNewTitle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
              />
              
              <select
                value={newCat} onChange={e => setNewCat(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
              >
                <option value="HACKATHON">HACKATHON</option>
                <option value="PLACEMENT">PLACEMENT</option>
                <option value="CERTIFICATION">CERTIFICATION</option>
                <option value="CLUB">CLUB</option>
                <option value="SPORTS">SPORTS</option>
              </select>

              <textarea 
                required placeholder="Description details..." value={newDesc} onChange={e => setNewDesc(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white h-20"
              />

              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="text" required placeholder="Student Name" value={newName} onChange={e => setNewName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
                <input 
                  type="text" required placeholder="Roll Number" value={newRoll} onChange={e => setNewRoll(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="date" required value={newDate} onChange={e => setNewDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
                <input 
                  type="url" placeholder="Banner Image URL" value={newImage} onChange={e => setNewImage(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div className="flex space-x-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold">Log Award</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Achievements;
