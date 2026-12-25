import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Briefcase, Code, Compass, FileText, Play, Sparkles, Upload, FileCheck, RefreshCw } from 'lucide-react';

function StartScreen({ onStart, loading }) {
  const [jobTitle, setJobTitle] = useState('');
  const [techStack, setTechStack] = useState('');
  const [experienceYears, setExperienceYears] = useState(1);
  const [resumeText, setResumeText] = useState('');
  const [resumeFileUrl, setResumeFileUrl] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  const loadMockProfile = () => {
    setJobTitle('Fullstack Engineer');
    setTechStack('Java, Spring Boot, React, MongoDB');
    setExperienceYears(3);
    setResumeText(
      "EXPERIENCE:\n" +
      "- Software Engineer at SaaS Corp (2 years): Built REST APIs using Spring Boot. Managed MongoDB indexes.\n" +
      "- Frontend Dev at Tech Startup (1 year): Developed dynamic React interfaces with Tailwind CSS styling.\n\n" +
      "SKILLS:\n" +
      "- Java, JavaScript, HTML, CSS, SQL, NoSQL databases."
    );
    setResumeFileUrl('https://res.cloudinary.com/demo/image/upload/sample_candidate_resume.pdf');
    setFileName('sample_candidate_resume.pdf');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setFileName(file.name);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:8080/api/interviews/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResumeText(response.data.resumeText);
      setResumeFileUrl(response.data.resumeFileUrl);
    } catch (err) {
      console.error("Resume upload failed:", err);
      alert("Failed to parse resume file. Local Mock text loaded.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!jobTitle || !techStack || !resumeText) return;

    // Unlock Speech Synthesis on this user click gesture
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        const u = new SpeechSynthesisUtterance("");
        window.speechSynthesis.speak(u);
      } catch (err) {
        console.warn("Failed to unlock speechSynthesis:", err);
      }
    }

    onStart({ 
      jobTitle, 
      techStack, 
      experienceYears: Number(experienceYears), 
      resumeText,
      resumeFileUrl 
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      
      {/* Title */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark tracking-tight mb-2 flex items-center justify-center space-x-2">
          <Sparkles className="h-7 w-7 text-blue-600 dark:text-indigo-400" />
          <span>Interview Configuration</span>
        </h2>
        <p className="text-brand-textSecondaryLight dark:text-brand-textSecondaryDark text-sm">
          Upload your resume and customize your job targets to start the session.
        </p>
      </div>

      <div className="glass-panel p-8 rounded-3xl relative z-10 theme-transition">
        
        {/* Load Mock Button */}
        <div className="flex justify-end mb-6">
          <button
            type="button"
            onClick={loadMockProfile}
            className="text-xs font-bold text-blue-600 dark:text-indigo-400 hover:text-blue-500 dark:hover:text-indigo-300 bg-blue-500/10 dark:bg-indigo-500/15 py-1.5 px-3.5 rounded-xl border border-blue-500/20 dark:border-indigo-500/20 transition-all"
          >
            Load Demo Profile
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Job Title */}
            <div className="space-y-1.5">
              <label 
                className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" 
                htmlFor="jobTitle"
              >
                Target Job Title
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 dark:text-slate-500">
                  <Briefcase className="h-4.5 w-4.5" />
                </span>
                <input
                  id="jobTitle"
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Java Engineer"
                  className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
                />
              </div>
            </div>

            {/* Experience years */}
            <div className="space-y-1.5">
              <label 
                className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" 
                htmlFor="experience"
              >
                Experience Level (Years)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 dark:text-slate-500">
                  <Compass className="h-4.5 w-4.5" />
                </span>
                <input
                  id="experience"
                  type="number"
                  min="0"
                  max="30"
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  placeholder="e.g. 2"
                  className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
                />
              </div>
            </div>

          </div>

          {/* Tech Stack */}
          <div className="space-y-1.5">
            <label 
              className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" 
              htmlFor="techStack"
            >
              Required Tech Stack
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 dark:text-slate-500">
                <Code className="h-4.5 w-4.5" />
              </span>
              <input
                id="techStack"
                type="text"
                required
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="e.g. React, Spring Boot, MongoDB"
                className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
                />
            </div>
          </div>

          {/* Resume file upload component (Cloudinary integration) */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block">
              Upload Resume (PDF / Docx)
            </label>
            
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
            />

            <div 
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="border-2 border-dashed border-brand-lightBorder dark:border-brand-darkBorder hover:border-blue-500 dark:hover:border-indigo-500 rounded-2xl p-6 text-center cursor-pointer transition-all bg-white dark:bg-slate-900/40"
            >
              {uploading ? (
                <div className="flex flex-col items-center justify-center space-y-2">
                  <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
                  <span className="text-xs text-brand-textSecondaryLight">Parsing resume content...</span>
                </div>
              ) : fileName ? (
                <div className="flex flex-col items-center justify-center space-y-2">
                  <FileCheck className="h-8 w-8 text-emerald-500" />
                  <span className="text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{fileName}</span>
                  <span className="text-[10px] text-emerald-600 bg-emerald-500/10 py-0.5 px-2.5 rounded-full border border-emerald-500/20 font-bold uppercase">Ready</span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-2">
                  <Upload className="h-8 w-8 text-slate-400" />
                  <span className="text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Click to upload attachment</span>
                  <span className="text-[10px] text-brand-textSecondaryLight">Supports PDF, DOC, DOCX up to 5MB</span>
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !resumeText}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all disabled:opacity-50 mt-8"
          >
            {loading ? (
              <div className="h-5 w-5 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
            ) : (
              <>
                <span>Launch AI Interview</span>
                <Play className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}

export default StartScreen;
