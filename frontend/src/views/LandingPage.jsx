import React, { useState } from 'react';
import { 
  Sparkles, ArrowRight, Play, Mic, FileText, Code2, Compass, 
  HelpCircle, ShieldCheck, CheckCircle2, Star, Award, TrendingUp, 
  ChevronDown, ChevronUp, Users, Cpu, Layers, Terminal, Volume2
} from 'lucide-react';

export default function LandingPage({ onGetStarted, onLogin }) {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const features = [
    {
      icon: Mic,
      title: 'AI Voice & Adaptive Interviews',
      description: 'Experience real spoken dialogue with Web Speech synthesis and recognition. The AI dynamically adapts difficulty and asks contextual follow-up questions.',
      tag: 'Voice & Speech',
      color: 'from-blue-600 to-indigo-600'
    },
    {
      icon: FileText,
      title: 'ATS Resume Intelligence',
      description: 'Upload your PDF or DOCX resume. Our engine extracts skills, computes ATS match percentages against job descriptions, and rewrites bullet points for maximum impact.',
      tag: 'Resume Analysis',
      color: 'from-purple-600 to-pink-600'
    },
    {
      icon: Code2,
      title: 'Sandboxed Coding Lab',
      description: 'Write, debug, and execute code in an isolated runtime environment with Monaco Editor. Test algorithms across Python and JavaScript with real-time test case validation.',
      tag: 'Live Coding',
      color: 'from-emerald-600 to-teal-600'
    },
    {
      icon: Compass,
      title: 'Personalized Learning Roadmaps',
      description: 'Receive tailored 4-week preparation plans targeting your specific weak areas discovered during interviews, complete with interactive milestone checkboxes.',
      tag: 'AI Curriculum',
      color: 'from-amber-600 to-orange-600'
    },
    {
      icon: Layers,
      title: '15+ Tech Question Banks',
      description: 'Practice with verified questions covering React, Java, Python, System Design, SQL, and HR behavioral patterns with model answers and bookmarking.',
      tag: 'Curated Bank',
      color: 'from-cyan-600 to-blue-600'
    },
    {
      icon: ShieldCheck,
      title: 'Recruiter & Admin Portal',
      description: 'Recruiters can post jobs, invite candidates, and evaluate applicant scorecards, while administrators monitor system health and security audit logs.',
      tag: 'Enterprise Suite',
      color: 'from-rose-600 to-red-600'
    }
  ];

  const stats = [
    { value: '45,000+', label: 'Interviews Simulated' },
    { value: '94.8%', label: 'Candidate Offer Rate' },
    { value: '15+', label: 'Engineering Domains' },
    { value: '< 1.5s', label: 'AI Evaluation Latency' }
  ];

  const faqs = [
    {
      q: 'How does the AI evaluate my interview responses?',
      a: 'The platform evaluates answers across technical correctness, relevance, completeness, explanation quality, and communication clarity. It generates structured feedback highlighting strengths, missing concepts, and a model answer.'
    },
    {
      q: 'Can I practice using voice instead of typing?',
      a: 'Yes! The platform supports browser-native Speech Recognition (STT) and Speech Synthesis (TTS). You can listen to questions read aloud, speak your response, edit the live transcript, and submit seamlessly.'
    },
    {
      q: 'Is code execution safe and isolated?',
      a: 'Absolutely. Code submitted in the Coding Lab runs in an isolated subprocess sandbox with strict timeout limits and memory boundaries. Candidates never run arbitrary code directly in the host server.'
    },
    {
      q: 'What resume formats are supported?',
      a: 'We support PDF and DOCX uploads up to 5MB. Our backend uses Apache PDFBox and Apache POI to extract text, identify technical skills, and calculate ATS compatibility scores.'
    },
    {
      q: 'Can recruiters use this platform to screen applicants?',
      a: 'Yes, recruiters have a dedicated dashboard where they can create job listings, send interview invitation links to candidates, inspect AI-evaluated session transcripts, and update hiring statuses.'
    }
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Full Stack Engineer @ FinTech Unicorn',
      comment: 'The voice interview simulation felt surprisingly real. The follow-up questions pushed me on multithreading edge cases that were actually asked in my final round!',
      rating: 5
    },
    {
      name: 'Alex Rivera',
      role: 'Backend Developer @ Cloud Services',
      comment: 'The Resume Analyzer showed me exactly which keywords were missing for senior Java positions. Fixed my bullet points and landed 4 interviews the next week.',
      rating: 5
    },
    {
      name: 'David Chen',
      role: 'Software Engineer @ Big Tech',
      comment: 'The Monaco coding lab combined with instant AI test case explanations helped me master dynamic programming patterns much faster than standard platforms.',
      rating: 5
    }
  ];

  return (
    <div className="w-full space-y-24 py-6">
      
      {/* Hero Section */}
      <section className="relative text-center max-w-4xl mx-auto px-4 pt-6 pb-12">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-tr from-blue-500/10 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-indigo-400 text-xs font-black uppercase tracking-wider mb-6">
          <Sparkles className="h-4 w-4" />
          <span>Next-Gen Full-Stack AI Interview Ecosystem</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-brand-textPrimaryLight dark:text-brand-textPrimaryDark leading-tight sm:leading-none mb-6">
          Master Tech Interviews with{' '}
          <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
            Real-Time AI
          </span>
        </h1>

        <p className="text-base sm:text-lg text-brand-textSecondaryLight dark:text-brand-textSecondaryDark max-w-2xl mx-auto leading-relaxed mb-10">
          Simulate high-stakes technical & HR interviews, speak your answers with live voice recognition, analyze your resume ATS match, and practice sandboxed coding with instant Gemini AI feedback.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-extrabold py-3.5 px-8 rounded-2xl flex items-center justify-center space-x-2.5 shadow-xl shadow-blue-600/20 active:scale-95 transition-all text-sm"
          >
            <span>Start Practice Free</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            onClick={onLogin}
            className="w-full sm:w-auto bg-white dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder hover:bg-slate-50 dark:hover:bg-slate-800 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark font-bold py-3.5 px-7 rounded-2xl flex items-center justify-center space-x-2 transition-all text-sm"
          >
            <span>Sign In to Dashboard</span>
          </button>
        </div>

        {/* Live Interactive Preview Card */}
        <div className="mt-16 text-left glass-panel p-6 sm:p-8 rounded-3xl border border-blue-500/20 shadow-2xl relative overflow-hidden theme-transition">
          <div className="flex items-center justify-between border-b border-brand-lightBorder dark:border-brand-darkBorder/60 pb-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/30">
                <Mic className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                  Live Adaptive Interview Session
                </h3>
                <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-bold uppercase tracking-wider">
                  Role: Senior Java Developer • Question 3 of 5
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black">
                AI Score: 92/100
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder/40">
              <div className="flex items-center space-x-2 text-xs font-black text-blue-600 dark:text-indigo-400 uppercase tracking-wider mb-1.5">
                <Volume2 className="h-4 w-4" />
                <span>Spoken Question</span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark leading-relaxed">
                "Explain the architectural distinction between optimistic and pessimistic locking in Spring Boot with MongoDB/JPA, and how it impacts high-concurrency throughput."
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold text-blue-600 dark:text-indigo-400 uppercase tracking-wider">
                  Live Candidate Audio Transcript
                </span>
                <span className="text-[10px] text-emerald-500 font-bold flex items-center space-x-1">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Speech Detected (98% confidence)</span>
                </span>
              </div>
              <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark italic leading-relaxed">
                "Optimistic locking relies on version fields (@Version) to verify no conflicting writes occurred before committing, making it ideal for read-heavy distributed workloads. Pessimistic locking acquires a database row lock immediately..."
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs">
                <span className="font-black block mb-0.5">Key Strengths Identified:</span>
                <span className="text-[11px] opacity-90">Clear distinction of @Version mechanics, correct throughput trade-off analysis.</span>
              </div>
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 text-xs">
                <span className="font-black block mb-0.5">Adaptive Follow-Up:</span>
                <span className="text-[11px] opacity-90">"How would you handle OptimisticLockingFailureException gracefully with retry backoff?"</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto px-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-3xl text-center theme-transition">
            <div className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
              {stat.value}
            </div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
              {stat.label}
            </div>
          </div>
        ))}
      </section>

      {/* Comprehensive Feature Showcase */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-3">
            Built for Complete Interview Mastery
          </h2>
          <p className="text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
            From your initial resume upload to the final technical round and salary discussion, our full-stack platform equips you with every tool needed to succeed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div 
                key={idx}
                className="glass-panel p-8 rounded-3xl flex flex-col justify-between hover:border-blue-500/40 hover:-translate-y-1 transition-all theme-transition group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${feat.color} text-white flex items-center justify-center mb-6 shadow-md shadow-blue-600/10`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 dark:text-indigo-400 mb-2 block">
                    {feat.tag}
                  </span>
                  <h3 className="text-lg font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-2.5">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-brand-lightBorder dark:border-brand-darkBorder/40 flex items-center text-xs font-black text-blue-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
                  <span>Explore Module</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="text-xs font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Streamlined Workflow
          </span>
          <h2 className="text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-1">
            How It Works in 3 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-8 rounded-3xl text-center relative theme-transition">
            <div className="w-12 h-12 rounded-full bg-blue-600/10 text-blue-600 dark:text-indigo-400 font-black text-lg flex items-center justify-center mx-auto mb-4 border border-blue-600/20">
              1
            </div>
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-2">
              Select Role & Upload Resume
            </h3>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
              Choose your target role (Java, React, Python, HR) or input a custom title. Upload your resume for tailored questions.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-3xl text-center relative theme-transition">
            <div className="w-12 h-12 rounded-full bg-purple-600/10 text-purple-600 dark:text-purple-400 font-black text-lg flex items-center justify-center mx-auto mb-4 border border-purple-600/20">
              2
            </div>
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-2">
              Speak, Type & Code
            </h3>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
              Listen to AI questions, speak naturally with Web Speech recognition, or execute code in the interactive Monaco sandbox.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-3xl text-center relative theme-transition">
            <div className="w-12 h-12 rounded-full bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 font-black text-lg flex items-center justify-center mx-auto mb-4 border border-emerald-600/20">
              3
            </div>
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-2">
              Analyze & Upskill
            </h3>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
              Review instant dimensional analytics, identify concept gaps, and follow a customized 4-week learning roadmap.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Real Candidate Results
          </span>
          <h2 className="text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-1">
            Trusted by Top Engineers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((test, idx) => (
            <div key={idx} className="glass-panel p-6 rounded-3xl flex flex-col justify-between theme-transition">
              <div>
                <div className="flex items-center space-x-1 text-amber-500 mb-3">
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500" />
                  ))}
                </div>
                <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark italic leading-relaxed mb-6">
                  "{test.comment}"
                </p>
              </div>
              <div className="border-t border-brand-lightBorder dark:border-brand-darkBorder/40 pt-4">
                <h4 className="text-xs font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                  {test.name}
                </h4>
                <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-bold">
                  {test.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-2">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
            Everything you need to know about our AI interview platform
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div 
              key={idx}
              className="glass-panel rounded-2xl overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder/60 transition-all theme-transition"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full p-5 text-left flex items-center justify-between font-bold text-xs sm:text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark hover:text-blue-600 transition-colors"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="h-4 w-4 text-blue-600 shrink-0 ml-2" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0 ml-2" />
                )}
              </button>

              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed border-t border-brand-lightBorder/50 dark:border-brand-darkBorder/30 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Card */}
      <section className="max-w-5xl mx-auto px-4 pb-12">
        <div className="relative glass-panel p-10 sm:p-14 rounded-3xl border border-blue-500/20 text-center overflow-hidden theme-transition shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-b from-blue-500/10 via-purple-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />

          <h2 className="text-3xl sm:text-4xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-4 relative z-10">
            Ready to Land Your Dream Tech Offer?
          </h2>
          <p className="text-xs sm:text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark max-w-xl mx-auto mb-8 leading-relaxed relative z-10">
            Join thousands of developers, freshers, and experienced architects honing their skills on the AI-Powered Interview Platform.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-extrabold py-3.5 px-8 rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all text-xs sm:text-sm"
            >
              <span>Create Free Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onLogin}
              className="w-full sm:w-auto bg-slate-100 dark:bg-slate-800 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark font-bold py-3.5 px-7 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-xs sm:text-sm"
            >
              <span>Sign In</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
