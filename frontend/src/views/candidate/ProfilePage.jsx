import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  User, Mail, Phone, Image, FileText, UploadCloud, Trash2, 
  Eye, RefreshCw, Check, ChevronLeft, AlertTriangle 
} from 'lucide-react';

export default function ProfilePage({ user, onBack, onUpdateUserSession }) {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    profileImageUrl: '',
    resumeUrl: '',
    resumeUploadedAt: null
  });

  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/user/profile');
      setProfile(res.data);
    } catch (err) {
      console.error("Failed to load user profile:", err);
      setError("Failed to fetch profile settings.");
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setSuccess('');
    try {
      const res = await axios.put('http://localhost:8080/api/user/profile', {
        name: profile.name,
        phoneNumber: profile.phoneNumber,
        profileImageUrl: profile.profileImageUrl
      });
      setSuccess("Profile settings updated successfully!");
      if (onUpdateUserSession) {
        onUpdateUserSession(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update profile settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setSuccess('');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:8080/api/user/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(prev => ({
        ...prev,
        resumeUrl: res.data.resumeUrl,
        resumeUploadedAt: res.data.resumeUploadedAt
      }));
      setSuccess("New active resume uploaded successfully!");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to upload resume file.");
    } finally {
      setUploading(false);
    }
  };

  const handleResumeDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your active resume? You will need to upload a new resume before launching another interview.")) return;
    setError('');
    setSuccess('');
    try {
      await axios.delete('http://localhost:8080/api/user/resume');
      setProfile(prev => ({
        ...prev,
        resumeUrl: null,
        resumeUploadedAt: null
      }));
      setSuccess("Active resume deleted successfully.");
    } catch (err) {
      setError("Failed to delete active resume.");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleString();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header and Back navigation */}
      <div className="flex items-center space-x-3">
        <button 
          onClick={onBack}
          className="p-2.5 rounded-2xl bg-white dark:bg-brand-darkCard border border-brand-lightBorder dark:border-brand-darkBorder text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shadow-sm"
        >
          <ChevronLeft className="h-4 w-4 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark" />
        </button>
        <div>
          <h2 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            Profile Settings
          </h2>
          <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-widest font-extrabold">
            Manage your personal portfolio & resumes
          </p>
        </div>
      </div>

      {/* Alert banners */}
      {error && (
        <div className="flex items-start space-x-2.5 p-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
          <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start space-x-2.5 p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs animate-fadeIn">
          <Check className="h-4.5 w-4.5 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Profile Card left 2 cols */}
        <div className="md:col-span-2 glass-panel p-8 rounded-3xl space-y-6 theme-transition">
          <h3 className="text-sm font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2 border-b border-brand-lightBorder dark:border-brand-darkBorder/40 pb-4">
            <User className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
            <span>Personal Information</span>
          </h3>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider block mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl py-3 pl-10 pr-4 text-xs font-bold focus:outline-none focus:border-blue-600 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl py-3 pl-10 pr-4 text-xs font-bold cursor-not-allowed text-slate-400"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider block mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="e.g. +1 555-0199"
                    value={profile.phoneNumber || ''}
                    onChange={(e) => setProfile({...profile, phoneNumber: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl py-3 pl-10 pr-4 text-xs font-bold focus:outline-none focus:border-blue-600 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider block mb-1.5">
                  Avatar Image URL
                </label>
                <div className="relative">
                  <Image className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="https://example.com/avatar.jpg"
                    value={profile.profileImageUrl || ''}
                    onChange={(e) => setProfile({...profile, profileImageUrl: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl py-3 pl-10 pr-4 text-xs font-bold focus:outline-none focus:border-blue-600 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-2xl text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-blue-600/10"
              >
                {savingProfile ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Resume Card right 1 col */}
        <div className="glass-panel p-8 rounded-3xl space-y-6 theme-transition">
          <h3 className="text-sm font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2 border-b border-brand-lightBorder dark:border-brand-darkBorder/40 pb-4">
            <FileText className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
            <span>Active Resume</span>
          </h3>

          {profile.resumeUrl ? (
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder p-4 rounded-2xl flex flex-col justify-between h-40">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-indigo-400 rounded-xl">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-xs font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark truncate">
                      {profile.resumeUrl.substring(profile.resumeUrl.lastIndexOf('/') + 1)}
                    </h4>
                    <p className="text-[9px] text-slate-400 mt-1">
                      Uploaded at:
                    </p>
                    <p className="text-[9px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-bold truncate">
                      {formatDate(profile.resumeUploadedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex space-x-2 border-t border-brand-lightBorder dark:border-brand-darkBorder/30 pt-3">
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 text-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-2 rounded-xl text-[10px] flex items-center justify-center space-x-1 transition-all"
                  >
                    <Eye className="h-3 w-3" />
                    <span>View</span>
                  </a>
                  <button
                    onClick={handleResumeDelete}
                    className="flex-1 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 text-red-600 dark:text-red-400 font-bold py-2 rounded-xl text-[10px] flex items-center justify-center space-x-1 transition-all"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Replace trigger */}
              <div className="relative pt-1">
                <input
                  type="file"
                  id="resume-replace-input"
                  accept=".pdf"
                  onChange={handleResumeUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <label
                  htmlFor="resume-replace-input"
                  className="w-full flex items-center justify-center space-x-1.5 border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl py-2 px-4 text-[10px] font-bold cursor-pointer text-center transition-all"
                >
                  {uploading ? (
                    <RefreshCw className="h-3 w-3 animate-spin" />
                  ) : (
                    <UploadCloud className="h-3.5 w-3.5" />
                  )}
                  <span>Replace Resume (PDF Only)</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border-dashed border-2 border-brand-lightBorder dark:border-brand-darkBorder rounded-3xl p-6 text-center hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all flex flex-col items-center justify-center">
                <UploadCloud className="h-8 w-8 text-slate-400 dark:text-slate-600 mb-2" />
                <h4 className="text-xs font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                  Upload PDF Resume
                </h4>
                <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed max-w-[160px] mx-auto mb-4">
                  Upload a single active resume to configure your profile automatically.
                </p>

                <input
                  type="file"
                  id="resume-upload-input"
                  accept=".pdf"
                  onChange={handleResumeUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <label
                  htmlFor="resume-upload-input"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl text-[10px] cursor-pointer inline-flex items-center space-x-1 shadow-md shadow-blue-600/10"
                >
                  {uploading ? (
                    <RefreshCw className="h-3 w-3 animate-spin" />
                  ) : (
                    <UploadCloud className="h-3.5 w-3.5" />
                  )}
                  <span>Choose File</span>
                </label>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
