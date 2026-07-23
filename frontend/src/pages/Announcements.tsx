import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { announcementService } from '../services/announcementService';
import { Announcement, Comment } from '../types';
import { 
  Megaphone, Heart, MessageSquare, AlertCircle, Send, Search, Filter 
} from 'lucide-react';

const Announcements: React.FC = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Comments drawer states
  const [commentsMap, setCommentsMap] = useState<Record<number, Comment[]>>({});
  const [newCommentText, setNewCommentText] = useState<Record<number, string>>({});

  const loadAnnouncements = async () => {
    try {
      const list = await announcementService.getAllAnnouncements();
      setAnnouncements(list);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch announcement feeds');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, [user]);

  const handleLike = async (annId: number, liked: boolean) => {
    try {
      if (liked) {
        await announcementService.unlikeAnnouncement(annId);
      } else {
        await announcementService.likeAnnouncement(annId);
      }
      loadAnnouncements();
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
      loadAnnouncements();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAnnouncements = announcements.filter(ann => {
    const matchesSearch = ann.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          ann.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === '' || ann.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Megaphone className="w-8 h-8 text-indigo-500" /> Unified Notice Board
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Get recent circulars, results, and meeting notices posted by coordinators.</p>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2 relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search circular bulletins..."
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
              <option value="">All Announcements</option>
              <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
              <option value="RESULT">RESULT</option>
              <option value="CIRCULAR">CIRCULAR</option>
              <option value="MEETING">MEETING</option>
            </select>
          </div>
        </div>

        {/* Notices Stack */}
        <div className="space-y-6">
          {filteredAnnouncements.length === 0 ? (
            <div className="bg-white dark:bg-dark-card p-12 rounded-3xl border border-gray-200/40 text-center text-gray-500">
              No notices match your selection parameters.
            </div>
          ) : (
            filteredAnnouncements.map(ann => {
              const comments = commentsMap[ann.id] || [];
              return (
                <div key={ann.id} className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 shadow-sm space-y-4">
                  
                  {/* Announcement Header */}
                  <div className="flex items-center space-x-3">
                    <img src={ann.clubLogo} alt={ann.clubName} className="w-9 h-9 rounded-xl object-cover" />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-gray-900 dark:text-white">{ann.clubName}</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold ${ann.category === 'MEETING' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'}`}>
                          {ann.category}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">Posted by {ann.createdByName} • {new Date(ann.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{ann.title}</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">{ann.content}</p>

                  {ann.imageUrl && (
                    <img src={ann.imageUrl} alt={ann.title} className="w-full max-h-72 object-cover rounded-2xl border border-gray-100 dark:border-gray-800" />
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
                      <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                        {comments.map(c => (
                          <div key={c.id} className="p-3 bg-gray-50 dark:bg-gray-900/40 rounded-2xl flex items-start space-x-2.5 text-xs">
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
                          placeholder="Write a public comment..."
                          className="flex-1 bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-xs text-gray-900 dark:text-white focus:outline-none"
                        />
                        <button 
                          onClick={() => handleAddComment(ann.id)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" /> Comment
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
    </div>
  );
};

export default Announcements;
