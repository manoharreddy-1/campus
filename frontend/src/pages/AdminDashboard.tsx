import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import { eventService } from '../services/eventService';
import { clubService } from '../services/clubService';
import { achievementService } from '../services/achievementService';
import { announcementService } from '../services/announcementService';
import { DashboardStats, Event, Registration, Club, Achievement, Announcement } from '../types';
import { 
  Users, Award, Calendar, Bell, ShieldCheck, Check, X, AlertCircle, 
  Settings, Trash2, Megaphone, Trophy, BarChart3, HelpCircle 
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'attendance' | 'organizations' | 'notices' | 'awards' | 'analytics'>('attendance');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Attendance Tab states
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | ''>('');
  const [registrations, setRegistrations] = useState<Registration[]>([]);

  // Other tabs lists
  const [clubs, setClubs] = useState<Club[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const loadAdminData = async () => {
    try {
      const adminStats = await dashboardService.getAdminStats();
      setStats(adminStats);
      
      const evList = await eventService.getAllEvents();
      setEvents(evList);

      const clubList = await clubService.getAllClubs();
      setClubs(clubList);

      const achList = await achievementService.getAllAchievements();
      setAchievements(achList);

      const noticeList = await announcementService.getAllAnnouncements();
      setAnnouncements(noticeList);
    } catch (err) {
      console.error(err);
      setError('Failed to load admin logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Fetch registrations when event is selected
  useEffect(() => {
    const fetchRegs = async () => {
      if (selectedEventId !== '') {
        try {
          const list = await eventService.getEventRegistrations(selectedEventId);
          setRegistrations(list);
        } catch (err) {
          console.error(err);
        }
      } else {
        setRegistrations([]);
      }
    };
    fetchRegs();
  }, [selectedEventId]);

  const handleToggleAttendance = async (regUserId: number, currentStatus: string) => {
    if (selectedEventId === '') return;
    try {
      const nextStatus = currentStatus === 'PRESENT' ? 'ABSENT' : 'PRESENT';
      await eventService.markAttendance(selectedEventId, regUserId, nextStatus);
      // Reload list
      const list = await eventService.getEventRegistrations(selectedEventId);
      setRegistrations(list);
      loadAdminData(); // update stats
    } catch (err) {
      setError('Failed to modify attendance status');
    }
  };

  const handleDeleteClub = async (clubId: number) => {
    if (!window.confirm('Are you sure you want to delete this club? All wings and members will be removed.')) return;
    try {
      await clubService.deleteClub(clubId);
      loadAdminData();
    } catch (err) {
      setError('Failed to delete club');
    }
  };

  const handleDeleteNotice = async (noticeId: number) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    try {
      await announcementService.deleteAnnouncement(noticeId);
      loadAdminData();
    } catch (err) {
      setError('Failed to delete notice');
    }
  };

  const handleDeleteAchievement = async (achId: number) => {
    if (!window.confirm('Are you sure you want to delete this achievement?')) return;
    try {
      await achievementService.deleteAchievement(achId);
      loadAdminData();
    } catch (err) {
      setError('Failed to delete achievement');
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
        
        {/* Header Title */}
        <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-6 rounded-3xl shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-indigo-500" /> Admin Command Dashboard
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage events attendance, clubs wings, circular notices, and analytics.</p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Totals Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats?.totalUsers || 0}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Users</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats?.totalClubs || 0}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Clubs</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats?.totalEvents || 0}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Events</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats?.totalRegistrations || 0}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Registrations</p>
            </div>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 space-x-6 text-sm">
          <button onClick={() => setActiveTab('attendance')} className={`pb-3 font-bold border-b-2 transition ${activeTab === 'attendance' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}>Attendance Tracking</button>
          <button onClick={() => setActiveTab('organizations')} className={`pb-3 font-bold border-b-2 transition ${activeTab === 'organizations' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}>Manage Clubs</button>
          <button onClick={() => setActiveTab('notices')} className={`pb-3 font-bold border-b-2 transition ${activeTab === 'notices' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}>Manage Notices</button>
          <button onClick={() => setActiveTab('awards')} className={`pb-3 font-bold border-b-2 transition ${activeTab === 'awards' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}>Manage Awards</button>
          <button onClick={() => setActiveTab('analytics')} className={`pb-3 font-bold border-b-2 transition ${activeTab === 'analytics' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}>Leagues & Depts</button>
        </div>

        {/* Tab panels */}
        {activeTab === 'attendance' && (
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Track Registrations & Mark Attendance</h3>
            <div className="max-w-md">
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Select Event pass</label>
              <select
                value={selectedEventId}
                onChange={e => setSelectedEventId(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-gray-700 dark:text-gray-300 font-semibold appearance-none"
              >
                <option value="">Choose scheduled event</option>
                {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name} ({ev.date})</option>)}
              </select>
            </div>

            {selectedEventId !== '' && (
              <div className="overflow-x-auto border border-gray-100 dark:border-gray-800 rounded-2xl">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                      <th className="p-4">Student</th>
                      <th className="p-4">Roll Number</th>
                      <th className="p-4">Department / Year</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {registrations.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-xs text-gray-400">No students registered for this activity yet.</td>
                      </tr>
                    ) : (
                      registrations.map(reg => (
                        <tr key={reg.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                          <td className="p-4 font-bold text-gray-900 dark:text-white">{reg.userName}</td>
                          <td className="p-4 text-gray-500 dark:text-gray-400">{reg.userRollNumber}</td>
                          <td className="p-4 text-gray-500 dark:text-gray-400">{reg.userDepartment} • Year {reg.userYear}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${reg.attendanceStatus === 'PRESENT' ? 'bg-green-500/10 text-green-500' : 'bg-rose-500/10 text-rose-500'}`}>
                              {reg.attendanceStatus}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleToggleAttendance(reg.userId, reg.attendanceStatus)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${reg.attendanceStatus === 'PRESENT' ? 'bg-rose-500/10 text-rose-500' : 'bg-green-500/10 text-green-500'}`}
                            >
                              {reg.attendanceStatus === 'PRESENT' ? 'Mark Absent' : 'Mark Present'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'organizations' && (
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Active Organizations / Clubs</h3>
            <div className="overflow-x-auto border border-gray-100 dark:border-gray-800 rounded-2xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                    <th className="p-4">Logo</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Coordinator</th>
                    <th className="p-4">Members</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {clubs.map(club => (
                    <tr key={club.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                      <td className="p-4"><img src={club.logoUrl} className="w-8 h-8 rounded object-cover" /></td>
                      <td className="p-4 font-bold text-gray-900 dark:text-white">{club.name}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{club.facultyCoordinator}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{club.membersCount}</td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDeleteClub(club.id)} className="text-xs font-bold text-rose-500 hover:underline flex items-center gap-0.5 justify-end ml-auto">
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'notices' && (
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Notices & Announcements</h3>
            <div className="overflow-x-auto border border-gray-100 dark:border-gray-800 rounded-2xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                    <th className="p-4">Title</th>
                    <th className="p-4">Club</th>
                    <th className="p-4">Author</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {announcements.map(ann => (
                    <tr key={ann.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                      <td className="p-4 font-bold text-gray-900 dark:text-white line-clamp-1">{ann.title}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{ann.clubName}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{ann.createdByName}</td>
                      <td className="p-4"><span className="px-2 py-0.5 rounded text-[9px] bg-indigo-500/10 text-indigo-500">{ann.category}</span></td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDeleteNotice(ann.id)} className="text-xs font-bold text-rose-500 hover:underline flex items-center gap-0.5 justify-end ml-auto">
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'awards' && (
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Active logged Awards</h3>
            <div className="overflow-x-auto border border-gray-100 dark:border-gray-800 rounded-2xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                    <th className="p-4">Title</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Roll</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {achievements.map(ach => (
                    <tr key={ach.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                      <td className="p-4 font-bold text-gray-900 dark:text-white">{ach.title}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{ach.studentName}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{ach.studentRollNumber}</td>
                      <td className="p-4"><span className="px-2 py-0.5 rounded text-[9px] bg-amber-500/10 text-amber-500">{ach.category}</span></td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDeleteAchievement(ach.id)} className="text-xs font-bold text-rose-500 hover:underline flex items-center gap-0.5 justify-end ml-auto">
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Club Ranking */}
            <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1"><Trophy className="w-5 h-5 text-amber-500" /> Active Club Ranking</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                      <th className="p-3">Rank</th>
                      <th className="p-3">Club</th>
                      <th className="p-3">Members</th>
                      <th className="p-3">Events</th>
                      <th className="p-3 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {stats?.clubStatistics?.map((cStat: any) => (
                      <tr key={cStat.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                        <td className="p-3 font-extrabold">{cStat.rank}</td>
                        <td className="p-3 font-bold text-gray-900 dark:text-white">{cStat.name}</td>
                        <td className="p-3">{cStat.membersCount}</td>
                        <td className="p-3">{cStat.eventsCount}</td>
                        <td className="p-3 text-right font-bold text-indigo-600 dark:text-indigo-400">{cStat.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Department Distribution */}
            <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1"><BarChart3 className="w-5 h-5 text-indigo-500" /> Department Distribution</h3>
              <div className="space-y-4">
                {stats?.departmentStatistics?.map((dStat: any) => (
                  <div key={dStat.department} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-700 dark:text-gray-300">{dStat.department}</span>
                      <span className="text-gray-500">{dStat.studentsCount} Students</span>
                    </div>
                    {/* Progress bar */}
                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-600 h-full rounded-full" 
                        style={{ width: `${Math.min(100, (dStat.studentsCount / (stats.totalUsers || 1)) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
