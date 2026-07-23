import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { clubService } from '../services/clubService';
import { announcementService } from '../services/announcementService';
import { Club, ClubMember, ClubWing, Announcement, Comment } from '../types';
import { 
  Users, Plus, AlertCircle, Heart, MessageSquare, Globe
} from 'lucide-react';

const ClubDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const clubId = Number(id);
  const { user, isAdmin } = useAuth();
  
  const [club, setClub] = useState<Club | null>(null);
  const [members, setMembers] = useState<ClubMember[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'roster' | 'notices'>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Wing Form State
  const [wingModalOpen, setWingModalOpen] = useState(false);
  const [newWingName, setNewWingName] = useState('');
  const [newWingDesc, setNewWingDesc] = useState('');

  // New Notice Form State
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('ANNOUNCEMENT');
  const [noticeImage, setNoticeImage] = useState('');

  // Comments drawer states
  const [commentsMap, setCommentsMap] = useState<Record<number, Comment[]>>({});
  const [newCommentText, setNewCommentText] = useState<Record<number, string>>({});

  const isClubLead = user ? members.some(m => m.userId === user.id && m.roleInClub === 'LEAD') : false;
  const canManage = isAdmin || isClubLead;

  const loadData = async () => {
    try {
      const details = await clubService.getClubById(clubId);
      setClub(details);
      
      const roster = await clubService.getClubMembers(clubId);
      setMembers(roster);
      
      const notices = await announcementService.getAnnouncementsByClub(clubId);
      setAnnouncements(notices);
    } catch (err) {
      console.error(err);
      setError('Failed to load club details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [clubId, user]);

  const handleAddWing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await clubService.addClubWing(clubId, { name: newWingName, description: newWingDesc });
      setWingModalOpen(false);
      setNewWingName('');
      setNewWingDesc('');
      loadData();
    } catch (err) {
      setError('Failed to add wing');
    }
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await announcementService.createAnnouncement({
        clubId,
        title: noticeTitle,
        content: noticeContent,
        category: noticeCategory,
        imageUrl: noticeImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'
      });
      setNoticeModalOpen(false);
      setNoticeTitle('');
      setNoticeContent('');
      setNoticeImage('');
      loadData();
    } catch (err) {
      setError('Failed to post announcement');
    }
  };

  const handleJoinLeave = async () => {
    if (!club) return;
    try {
      if (club.joined) {
        await clubService.leaveClub(club.id);
      } else {
        await clubService.joinClub(club.id);
      }
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const handlePromoteDemote = async (memberUserId: number, currentRole: string) => {
    try {
      const nextRole = currentRole === 'LEAD' ? 'MEMBER' : 'LEAD';
      await clubService.promoteMember(clubId, memberUserId, nextRole);
      loadData();
    } catch (err) {
      setError('Failed to modify member role');
    }
  };

  const handleLike = async (annId: number, liked: boolean) => {
    try {
      if (liked) {
        await announcementService.unlikeAnnouncement(annId);
      } else {
        await announcementService.likeAnnouncement(annId);
      }
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const loadComments = async (annId: number) => {
    try {
      const list = await announcementService.getComments(annId);
      setCommentsMap(prev => ({ ...prev, [annId]: list }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (annId: number) => {
    const text = newCommentText[annId];
    if (!text || text.trim().length === 0) return;
    try {
      await announcementService.addComment(annId, text);
      setNewCommentText(prev => ({ ...prev, [annId]: '' }));
      loadComments(annId);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-bg flex items-center justify-center p-4">
        <div className="text-center text-gray-500">Club not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Banner Details */}
        <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 shadow-sm">
          <img src={club.logoUrl} alt={club.name} className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl object-cover ring-4 ring-indigo-500/10" />
          <div className="flex-1 text-center md:text-left space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">{club.name}</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">{club.description}</p>
            <div className="text-xs text-gray-400">
              Coordinator: <span className="font-bold text-gray-700 dark:text-gray-300">{club.facultyCoordinator}</span>
            </div>
            
            {/* Social Links */}
            <div className="flex justify-center md:justify-start space-x-3 pt-2">
              {club.facebookLink && <a href={club.facebookLink} target="_blank" className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 text-xs"><Globe className="w-4 h-4" /> Facebook</a>}
              {club.twitterLink && <a href={club.twitterLink} target="_blank" className="p-2 text-gray-400 hover:text-indigo-400 flex items-center gap-1 text-xs"><Globe className="w-4 h-4" /> Twitter</a>}
              {club.instagramLink && <a href={club.instagramLink} target="_blank" className="p-2 text-gray-400 hover:text-rose-500 flex items-center gap-1 text-xs"><Globe className="w-4 h-4" /> Instagram</a>}
              {club.linkedinLink && <a href={club.linkedinLink} target="_blank" className="p-2 text-gray-400 hover:text-indigo-500 flex items-center gap-1 text-xs"><Globe className="w-4 h-4" /> LinkedIn</a>}
            </div>
          </div>
          {user && (
            <button 
              onClick={handleJoinLeave}
              className={`w-full md:w-auto px-6 py-3 rounded-2xl font-bold text-sm shadow-md transition ${club.joined ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20'}`}
            >
              {club.joined ? 'Joined (Leave)' : 'Join Club'}
            </button>
          )}
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 space-x-6 text-sm">
          <button 
            onClick={() => setActiveTab('overview')} 
            className={`pb-3 font-bold border-b-2 transition ${activeTab === 'overview' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}
          >
            Overview & Wings
          </button>
          <button 
            onClick={() => setActiveTab('roster')} 
            className={`pb-3 font-bold border-b-2 transition ${activeTab === 'roster' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}
          >
            Members ({members.length})
          </button>
          <button 
            onClick={() => setActiveTab('notices')} 
            className={`pb-3 font-bold border-b-2 transition ${activeTab === 'notices' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500'}`}
          >
            Notice Board ({announcements.length})
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Active Specializations / Wings</h2>
                {canManage && (
                  <button 
                    onClick={() => setWingModalOpen(true)}
                    className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 flex items-center gap-1 text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Wing
                  </button>
                )}
              </div>

              {club.wings.length === 0 ? (
                <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-200/40 text-center text-sm text-gray-500">
                  No divisions added yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {club.wings.map(wing => (
                    <div key={wing.id} className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border p-5 rounded-2xl shadow-sm space-y-2">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">{wing.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{wing.description || 'Division operations target track.'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'roster' && (
          <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                    <th className="p-4">Student</th>
                    <th className="p-4">Roll No</th>
                    <th className="p-4">Department / Year</th>
                    <th className="p-4">Club Role</th>
                    {isAdmin && <th className="p-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {members.map(member => (
                    <tr key={member.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                      <td className="p-4 font-bold text-gray-900 dark:text-white">{member.userName}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{member.rollNumber}</td>
                      <td className="p-4 text-gray-500 dark:text-gray-400">{member.department} • Year {member.year}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${member.roleInClub === 'LEAD' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                          {member.roleInClub}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => handlePromoteDemote(member.userId, member.roleInClub)}
                            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {member.roleInClub === 'LEAD' ? 'Demote' : 'Promote to Lead'}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'notices' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Notices & Meetings</h2>
              {canManage && (
                <button 
                  onClick={() => setNoticeModalOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Post Notice
                </button>
              )}
            </div>

            <div className="space-y-6 max-w-3xl">
              {announcements.length === 0 ? (
                <div className="bg-white dark:bg-dark-card p-8 rounded-2xl border border-gray-200/40 text-center text-sm text-gray-500">
                  No active notices on the board.
                </div>
              ) : (
                announcements.map(ann => {
                  const comments = commentsMap[ann.id] || [];
                  return (
                    <div key={ann.id} className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-4">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-indigo-500/10 text-indigo-500">{ann.category}</span>
                        <span className="text-[10px] text-gray-400">Posted by {ann.createdByName}</span>
                      </div>
                      
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{ann.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">{ann.content}</p>
                      
                      {ann.imageUrl && (
                        <img src={ann.imageUrl} alt={ann.title} className="w-full max-h-64 object-cover rounded-2xl border border-gray-100 dark:border-gray-800" />
                      )}

                      {/* Likes & Comments Toggles */}
                      <div className="flex items-center space-x-4 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500">
                        <button 
                          onClick={() => handleLike(ann.id, ann.likedByMe)}
                          className={`flex items-center space-x-1 font-semibold hover:text-rose-500 transition ${ann.likedByMe ? 'text-rose-500' : ''}`}
                        >
                          <Heart className={`w-4 h-4 ${ann.likedByMe ? 'fill-current' : ''}`} />
                          <span>{ann.likesCount} Likes</span>
                        </button>
                        
                        <button 
                          onClick={() => { loadComments(ann.id); }}
                          className="flex items-center space-x-1 font-semibold hover:text-indigo-500 transition"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{ann.commentsCount} Comments</span>
                        </button>
                      </div>

                      {/* Inline Comments Section */}
                      <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                        {comments.length > 0 && (
                          <div className="space-y-3">
                            {comments.map(c => (
                              <div key={c.id} className="p-3 bg-gray-50 dark:bg-gray-900/40 rounded-2xl flex items-start space-x-2 text-xs">
                                <img src={c.userProfilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} className="w-6 h-6 rounded-full object-cover mt-0.5" />
                                <div>
                                  <div className="font-bold text-gray-900 dark:text-white">{c.userName} <span className="font-medium text-gray-400">({c.userDepartment})</span></div>
                                  <p className="text-gray-600 dark:text-gray-400 mt-1">{c.commentText}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {user && (
                          <div className="flex space-x-2">
                            <input 
                              type="text" 
                              value={newCommentText[ann.id] || ''}
                              onChange={(e) => setNewCommentText(prev => ({ ...prev, [ann.id]: e.target.value }))}
                              placeholder="Write a comment..."
                              className="flex-1 bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-xs text-gray-900 dark:text-white focus:outline-none"
                            />
                            <button 
                              onClick={() => handleAddComment(ann.id)}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition"
                            >
                              Post
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

      </div>

      {/* Add Wing Modal */}
      {wingModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-3xl p-6 max-w-sm w-full relative">
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-4">Add Club Wing</h3>
            <form onSubmit={handleAddWing} className="space-y-4">
              <input 
                type="text" 
                required 
                placeholder="Wing Name (e.g. Web Development)" 
                value={newWingName} 
                onChange={e => setNewWingName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
              />
              <textarea 
                required 
                placeholder="Description of activities..." 
                value={newWingDesc} 
                onChange={e => setNewWingDesc(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white h-20"
              />
              <div className="flex space-x-2">
                <button type="button" onClick={() => setWingModalOpen(false)} className="flex-1 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post Announcement Modal */}
      {noticeModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-card border border-gray-200/50 dark:border-dark-border rounded-3xl p-6 max-w-md w-full relative">
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-4">Post Announcement</h3>
            <form onSubmit={handlePostNotice} className="space-y-4">
              <input 
                type="text" 
                required 
                placeholder="Notice Title" 
                value={noticeTitle} 
                onChange={e => setNoticeTitle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
              />
              
              <select
                value={noticeCategory}
                onChange={e => setNoticeCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
              >
                <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
                <option value="RESULT">RESULT</option>
                <option value="CIRCULAR">CIRCULAR</option>
                <option value="MEETING">MEETING</option>
              </select>

              <textarea 
                required 
                placeholder="Content details..." 
                value={noticeContent} 
                onChange={e => setNoticeContent(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white h-24"
              />

              <input 
                type="url" 
                placeholder="Optional Banner Image URL" 
                value={noticeImage} 
                onChange={e => setNoticeImage(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/85 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white"
              />

              <div className="flex space-x-2">
                <button type="button" onClick={() => setNoticeModalOpen(false)} className="flex-1 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold">Post Notice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClubDetails;
