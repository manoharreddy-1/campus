import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, CheckCircle2, User as UserIcon, Mail, BookOpen, GraduationCap, Phone, Globe } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [picUrl, setPicUrl] = useState(user?.profile?.profilePicUrl || '');
  const [github, setGithub] = useState(user?.profile?.githubLink || '');
  const [linkedin, setLinkedin] = useState(user?.profile?.linkedinLink || '');
  const [contact, setContact] = useState(user?.profile?.contactNumber || '');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    setError(null);
    setLoading(true);
    try {
      await updateProfile(bio, picUrl, github, linkedin, contact);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header banner */}
        <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 sm:p-8 flex items-center space-x-4 sm:space-x-6 shadow-sm">
          <img 
            src={picUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} 
            alt={user?.name} 
            className="w-16 h-16 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-indigo-500/10" 
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white">{user?.name}</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{user?.email} • Roll: {user?.rollNumber}</p>
            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100">
              {user?.roles.includes('ADMIN') ? 'System Admin' : 'Student Member'}
            </span>
          </div>
        </div>

        {/* Form Panel */}
        <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Profile Settings</h2>

          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 rounded-2xl flex items-start space-x-2 text-emerald-600 dark:text-emerald-400 text-sm">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>Profile updated successfully!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Profile Pic Url */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Profile Avatar URL</label>
                <input 
                  type="url" 
                  value={picUrl}
                  onChange={(e) => setPicUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white"
                />
              </div>

              {/* Bio description */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Short Bio</label>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your research, interests, or project history..."
                  className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white h-24"
                />
              </div>

              {/* Github Link */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">GitHub Profile</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-3 w-4 h-4 text-gray-400" />
                  <input 
                    type="url" 
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl pl-12 pr-4 py-2.5 text-xs text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Linkedin Link */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">LinkedIn Profile</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-3 w-4 h-4 text-gray-400" />
                  <input 
                    type="url" 
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl pl-12 pr-4 py-2.5 text-xs text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Contact Number */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Contact Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-3 w-4 h-4 text-gray-400" />
                  <input 
                    type="tel" 
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+91..."
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl pl-12 pr-4 py-2.5 text-xs text-gray-900 dark:text-white"
                  />
                </div>
              </div>

            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-500/25 transition disabled:opacity-50"
            >
              {loading ? 'Saving Changes...' : 'Save Settings'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;
