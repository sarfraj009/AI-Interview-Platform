import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { 
  Camera, CameraOff, Send, Clock, Volume2, VolumeX, Mic, MicOff, 
  AlertCircle, Sparkles, User, Info, ArrowLeft, ShieldAlert, ShieldCheck, 
  Square, Play, RefreshCw, MessageSquare, ChevronDown, ChevronUp, 
  Radio, CheckCircle2, Award, Zap, HelpCircle, X, Maximize2, Trash2, 
  Headphones, Activity, Globe, RotateCcw
} from 'lucide-react';

function InterviewScreen({ questionData, onSubmit, loading, onExit }) {
  const [answerText, setAnswerText] = useState('');
  const [timeLeft, setTimeLeft] = useState(180);
  const [transcript, setTranscript] = useState([]);
  
  // Notification / Alert Banner states
  const [alertConfig, setAlertConfig] = useState({
    show: false,
    title: 'Exam Alert',
    message: '',
    type: 'violation' // 'violation' | 'warning' | 'info'
  });
  const alertTimerRef = useRef(null);

  const showAlert = (message, title = 'Exam Alert', type = 'violation', duration = 6000) => {
    if (alertTimerRef.current) {
      clearTimeout(alertTimerRef.current);
    }
    setAlertConfig({ show: true, title, message, type });
    alertTimerRef.current = setTimeout(() => {
      setAlertConfig(prev => ({ ...prev, show: false }));
    }, duration);
  };

  // Camera Outage, Voice-Only, and Pause states
  const [cameraOutage, setCameraOutage] = useState(false);
  const [voiceOnlyMode, setVoiceOnlyMode] = useState(false);
  const [interviewPaused, setInterviewPaused] = useState(false);
  const outageTimeoutRef = useRef(null);

  // Voice AI & Recognition States
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [speechLanguage, setSpeechLanguage] = useState('en-IN'); // 'en-IN' | 'en-US'
  const [micStatus, setMicStatus] = useState('idle'); // 'idle' | 'listening' | 'blocked' | 'error'
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);

  // Real Audio Level (Web Audio API Analyser)
  const [realAudioVolume, setRealAudioVolume] = useState(0); // 0 - 100
  const [freqBars, setFreqBars] = useState([4, 6, 8, 12, 16, 14, 18, 10, 8, 14, 6, 4]);

  // Silence Auto-Submit Configuration (Candidate can toggle)
  const [autoSubmitOnSilence, setAutoSubmitOnSilence] = useState(false);
  const [silenceCountdown, setSilenceCountdown] = useState(null); // seconds remaining before auto-submit
  const silenceTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // UI Interactive States
  const [showExitModal, setShowExitModal] = useState(false);
  const [isTranscriptExpanded, setIsTranscriptExpanded] = useState(false);
  const [isTtsMuted, setIsTtsMuted] = useState(false);

  // Media & Recognition References
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const transcriptEndRef = useRef(null);
  
  // Speech Recognition reference
  const activeRecognitionRef = useRef(null);
  const recordingActiveRef = useRef(false);
  const recordingTimerRef = useRef(null);
  const restartDebounceRef = useRef(null);
  const liveTranscriptRef = useRef('');

  // Spoken questions tracker to prevent duplicate reads
  const spokenQuestionsRef = useRef(new Set());
  const ttsWatchdogRef = useRef(null);
  const ttsResumeIntervalRef = useRef(null);

  // Up-to-date state refs
  const answerTextRef = useRef(answerText);
  const loadingRef = useRef(loading);
  const submittedRef = useRef(false);

  const maxQuestions = questionData.maxQuestions || 5;
  const currentQuestionIndex = questionData.currentQuestionIndex || 1;

  // Sync refs with state
  useEffect(() => {
    answerTextRef.current = answerText;
  }, [answerText]);

  useEffect(() => {
    liveTranscriptRef.current = liveTranscript;
  }, [liveTranscript]);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  // Check Web Speech API availability on mount
  useEffect(() => {
    const SpeechRecognitionClass = typeof window !== 'undefined' && 
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognitionClass) {
      setIsSpeechSupported(false);
      showAlert(
        "Web Speech Recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge to speak your answers, or type manually below.",
        "Browser Compatibility Notice",
        "warning",
        8000
      );
    }
  }, []);

  // Track recording elapsed time
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
      setRecordingSeconds(0);
    }
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    };
  }, [isRecording]);

  // Auto-scroll transcript log to bottom on updates
  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript, isTranscriptExpanded]);

  // Reset submit lock on new questions
  useEffect(() => {
    submittedRef.current = false;
  }, [questionData.questionText]);

  // Web Audio API: Connect real microphone stream to real-time Analyser
  const setupAudioAnalyser = useCallback((mediaStream) => {
    try {
      if (!mediaStream) return;
      const audioTracks = mediaStream.getAudioTracks();
      if (!audioTracks || audioTracks.length === 0) return;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      // Close previous context if exists
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch (e) {}
      }

      const audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.7;

      const source = audioCtx.createMediaStreamSource(mediaStream);
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateMeter = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalizedVol = Math.min(100, Math.round((avg / 128) * 100));
        setRealAudioVolume(normalizedVol);

        // Sample 12 frequencies for equalizer bars
        const bars = [];
        const step = Math.max(1, Math.floor(dataArray.length / 12));
        for (let b = 0; b < 12; b++) {
          const val = dataArray[b * step] || 0;
          bars.push(Math.max(4, Math.round((val / 255) * 30)));
        }
        setFreqBars(bars);

        animFrameRef.current = requestAnimationFrame(updateMeter);
      };

      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      animFrameRef.current = requestAnimationFrame(updateMeter);
    } catch (err) {
      console.warn("Real audio analyser initialization notice:", err);
    }
  }, []);

  const cleanupAudioAnalyser = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch (e) {}
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setRealAudioVolume(0);
  }, []);

  // Clear silence timers and countdowns
  const clearSilenceTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setSilenceCountdown(null);
  }, []);

  // Forward declaration of auto submit
  const triggerAutoSubmit = useCallback(() => {
    if (submittedRef.current) return;
    clearSilenceTimers();
    stopRecording();

    const pendingLive = liveTranscriptRef.current.trim();
    const currentAnswer = answerTextRef.current.trim();
    const finalAnswer = (currentAnswer + (pendingLive && currentAnswer ? ' ' : '') + pendingLive).trim();

    const submittedText = finalAnswer || "(Candidate completed speaking session)";
    setTranscript((prev) => [...prev, { type: 'user', text: submittedText }]);
    setAnswerText('');
    setLiveTranscript('');
    liveTranscriptRef.current = '';

    onSubmit(submittedText);
  }, [clearSilenceTimers, onSubmit]);

  // Clean, Dynamic Speech Recognition Factory
  const createAndStartRecognition = useCallback(() => {
    if (interviewPaused || loadingRef.current || submittedRef.current) return;

    const SpeechRecognitionClass = typeof window !== 'undefined' && 
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognitionClass) {
      showAlert(
        "Web Speech Recognition is not supported in this browser. Please use Google Chrome or Edge.",
        "Speech Recognition Notice",
        "warning",
        6000
      );
      return;
    }

    // Safely abort previous instance if active
    if (activeRecognitionRef.current) {
      try {
        activeRecognitionRef.current.abort();
      } catch (e) {}
      activeRecognitionRef.current = null;
    }

    try {
      const rec = new SpeechRecognitionClass();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = speechLanguage;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsRecording(true);
        recordingActiveRef.current = true;
        setMicStatus('listening');
      };

      rec.onresult = (event) => {
        if (loadingRef.current || interviewPaused) return;

        let interim = '';
        let finalChunk = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const res = event.results[i];
          const textPiece = res[0].transcript;
          if (res.isFinal) {
            finalChunk += textPiece + ' ';
          } else {
            interim += textPiece;
          }
        }

        // Commit final chunk to answer text immediately
        if (finalChunk.trim()) {
          setAnswerText(prev => {
            const trimmedPrev = prev.trim();
            const trimmedChunk = finalChunk.trim();
            return trimmedPrev ? `${trimmedPrev} ${trimmedChunk}` : trimmedChunk;
          });
        }

        setLiveTranscript(interim);
        liveTranscriptRef.current = interim;

        // Optional silence auto-submit handling (only if toggled ON)
        if (autoSubmitOnSilence) {
          clearSilenceTimers();
          const totalSpokenLength = (answerTextRef.current + ' ' + finalChunk + ' ' + interim).trim().length;
          if (totalSpokenLength > 10) {
            // Wait 5 seconds of silence, then trigger a 3-second countdown
            silenceTimerRef.current = setTimeout(() => {
              let countdown = 3;
              setSilenceCountdown(countdown);
              countdownIntervalRef.current = setInterval(() => {
                countdown -= 1;
                if (countdown <= 0) {
                  clearInterval(countdownIntervalRef.current);
                  triggerAutoSubmit();
                } else {
                  setSilenceCountdown(countdown);
                }
              }, 1000);
            }, 5000);
          }
        }
      };

      rec.onerror = (err) => {
        if (err.error === 'no-speech' || err.error === 'aborted') {
          // Normal pause during speech. Allow onend to seamlessly restart instance
          return;
        }

        console.warn("Speech Recognition notice:", err.error);

        if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
          recordingActiveRef.current = false;
          setIsRecording(false);
          setMicStatus('blocked');
          showAlert(
            "Microphone permission blocked. Please click the lock or settings icon in your browser address bar to allow microphone access, then click 'Start Speaking'.",
            "Microphone Permission Blocked",
            "warning",
            8000
          );
        } else if (err.error === 'network') {
          showAlert(
            "Speech recognition cloud connection hiccup. Retrying microphone connection...",
            "Network Notice",
            "warning",
            4000
          );
        }
      };

      rec.onend = () => {
        activeRecognitionRef.current = null;

        // If recording should remain active, cleanly create a fresh instance
        if (recordingActiveRef.current && !interviewPaused && !loadingRef.current && !submittedRef.current) {
          if (restartDebounceRef.current) clearTimeout(restartDebounceRef.current);
          restartDebounceRef.current = setTimeout(() => {
            if (recordingActiveRef.current && !interviewPaused && !loadingRef.current && !submittedRef.current) {
              createAndStartRecognition();
            }
          }, 150);
        } else {
          setIsRecording(false);
          setMicStatus('idle');
        }
      };

      activeRecognitionRef.current = rec;
      rec.start();
    } catch (e) {
      console.error("Failed to start speech recognition:", e);
      setIsRecording(false);
      recordingActiveRef.current = false;
      setMicStatus('error');
    }
  }, [interviewPaused, speechLanguage, autoSubmitOnSilence, clearSilenceTimers, triggerAutoSubmit]);

  // Start Voice Recording
  const startRecording = useCallback(() => {
    if (interviewPaused || loadingRef.current || submittedRef.current) return;

    // If AI is speaking, interrupt it and take the turn
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setAiSpeaking(false);
      if (ttsWatchdogRef.current) clearTimeout(ttsWatchdogRef.current);
      if (ttsResumeIntervalRef.current) clearInterval(ttsResumeIntervalRef.current);
    }

    setLiveTranscript('');
    liveTranscriptRef.current = '';
    recordingActiveRef.current = true;
    setIsRecording(true);
    setMicStatus('listening');

    createAndStartRecognition();
  }, [createAndStartRecognition, interviewPaused]);

  // Stop Voice Recording
  const stopRecording = useCallback(() => {
    clearSilenceTimers();
    recordingActiveRef.current = false;
    setIsRecording(false);
    setMicStatus('idle');

    if (restartDebounceRef.current) {
      clearTimeout(restartDebounceRef.current);
      restartDebounceRef.current = null;
    }

    if (activeRecognitionRef.current) {
      try {
        activeRecognitionRef.current.abort();
      } catch (e) {}
      activeRecognitionRef.current = null;
    }

    // Append any pending live transcript so candidate words aren't lost
    const pendingLive = liveTranscriptRef.current.trim();
    if (pendingLive) {
      setAnswerText(prev => {
        const trimmedPrev = prev.trim();
        return trimmedPrev ? `${trimmedPrev} ${pendingLive}` : pendingLive;
      });
      setLiveTranscript('');
      liveTranscriptRef.current = '';
    }
  }, [clearSilenceTimers]);

  // Text-To-Speech function with fail-safes and watchdogs
  const speakQuestion = useCallback((text, isManual = false) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || interviewPaused || isTtsMuted) {
      // If TTS muted or disabled, immediately start recording candidate speech
      if (!isManual && !isRecording && !loadingRef.current) {
        startRecording();
      }
      return;
    }
    
    // Prevent duplicate speech readouts
    if (!isManual && spokenQuestionsRef.current.has(text)) {
      return;
    }
    if (!isManual) {
      spokenQuestionsRef.current.add(text);
    }

    // Cancel ongoing speech
    window.speechSynthesis.cancel();
    if (ttsWatchdogRef.current) clearTimeout(ttsWatchdogRef.current);
    if (ttsResumeIntervalRef.current) clearInterval(ttsResumeIntervalRef.current);

    // Clean text to avoid reading markdown tags
    const cleanText = text.replace(/[*#`_\-]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Voice selection: prioritize English voices
    const voices = window.speechSynthesis.getVoices();
    const preferredNames = ['Google', 'Samantha', 'Alex', 'Daniel', 'Microsoft Zira', 'Microsoft David', 'Natural'];
    let selectedVoice = null;
    for (const name of preferredNames) {
      selectedVoice = voices.find(v => v.name.includes(name) && v.lang.startsWith('en'));
      if (selectedVoice) break;
    }
    if (!selectedVoice) {
      selectedVoice = voices.find(v => v.lang.startsWith('en'));
    }
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    utterance.rate = 1.0;

    utterance.onstart = () => {
      setAiSpeaking(true);
      if (recordingActiveRef.current) {
        stopRecording();
      }
    };

    const handleSpeechFinish = () => {
      setAiSpeaking(false);
      if (ttsWatchdogRef.current) clearTimeout(ttsWatchdogRef.current);
      if (ttsResumeIntervalRef.current) clearInterval(ttsResumeIntervalRef.current);
      // Auto start recording when AI finishes speaking
      if (!interviewPaused && !loadingRef.current && !submittedRef.current) {
        startRecording();
      }
    };

    utterance.onend = handleSpeechFinish;
    utterance.onerror = (e) => {
      console.warn("TTS utterance notice:", e);
      handleSpeechFinish();
    };

    // Chrome Watchdog: prevent Chrome's known 15s utterance freeze
    const maxDuration = Math.min(14000, Math.max(4000, cleanText.length * 80 + 3000));
    ttsWatchdogRef.current = setTimeout(() => {
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        console.warn("TTS speech timed out by watchdog, switching to candidate turn");
        window.speechSynthesis.cancel();
      }
      handleSpeechFinish();
    }, maxDuration);

    // Chromium periodic resume keep-alive
    ttsResumeIntervalRef.current = setInterval(() => {
      if (window.speechSynthesis && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    }, 500);

    setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn("speechSynthesis.speak failed:", err);
        handleSpeechFinish();
      }
    }, 100);
  }, [interviewPaused, isTtsMuted, isRecording, startRecording, stopRecording]);

  // Handle voices loaded asynchronously
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const handleVoicesChanged = () => {
        if (questionData && questionData.questionText && transcript.length <= 1 && !isTtsMuted) {
          speakQuestion(questionData.questionText);
        }
      };
      window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, [questionData, transcript, isTtsMuted, speakQuestion]);

  // Load new questions and trigger TTS
  useEffect(() => {
    if (questionData && questionData.questionText) {
      setTranscript((prev) => {
        if (prev.length > 0 && prev[prev.length - 1].text === questionData.questionText) {
          return prev;
        }
        return [...prev, { type: 'ai', text: questionData.questionText }];
      });
      
      setTimeLeft(180);
      speakQuestion(questionData.questionText);
    }
  }, [questionData, speakQuestion]);

  // Countdown timer hook
  useEffect(() => {
    if (interviewPaused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [questionData.questionText, interviewPaused, triggerAutoSubmit]);

  // Request video & audio streams with resilient fallbacks
  useEffect(() => {
    let activeStream = null;

    const enableMedia = async () => {
      try {
        // Attempt 1: Ideal HD video + noise-cancelled audio
        activeStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, 
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } 
        });
      } catch (err1) {
        console.warn("HD Video+Audio failed, trying standard video+audio:", err1);
        try {
          // Attempt 2: Basic video + audio
          activeStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        } catch (err2) {
          console.warn("Video+Audio failed, falling back to Audio Only:", err2);
          try {
            // Attempt 3: Audio Only (Allows voice interview even without camera!)
            activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setVoiceOnlyMode(true);
            showAlert("Webcam unavailable. Operating in Voice-Only Proctored Mode.", "Audio Mode Active", "warning", 5000);
          } catch (err3) {
            console.error("All media permissions failed:", err3);
            showAlert("Microphone permission was denied. Please allow microphone in browser settings or type your responses.", "Microphone Required", "violation", 8000);
          }
        }
      }

      if (activeStream) {
        streamRef.current = activeStream;
        if (videoRef.current && activeStream.getVideoTracks().length > 0) {
          videoRef.current.srcObject = activeStream;
        }
        // Connect real audio analyser for live volume meter
        setupAudioAnalyser(activeStream);
      }
    };

    enableMedia();

    // Check camera connectivity periodically (only if webcam was present)
    const checker = setInterval(() => {
      if (streamRef.current && !voiceOnlyMode) {
        const videoTrack = streamRef.current.getVideoTracks()[0];
        const isOff = !videoTrack || videoTrack.readyState === 'ended' || !videoTrack.enabled;
        
        if (isOff) {
          setCameraOutage(curr => {
            if (!curr) {
              logCheatingViolation('camera_outage');
              if (!outageTimeoutRef.current) {
                outageTimeoutRef.current = setTimeout(() => {
                  setInterviewPaused(true);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                  stopRecording();
                }, 10000);
              }
            }
            return true;
          });
        } else {
          setCameraOutage(curr => {
            if (curr) {
              setInterviewPaused(false);
              if (outageTimeoutRef.current) {
                clearTimeout(outageTimeoutRef.current);
                outageTimeoutRef.current = null;
              }
            }
            return false;
          });
        }
      }
    }, 2000);

    return () => {
      clearInterval(checker);
      cleanupAudioAnalyser();
      clearSilenceTimers();

      if (restartDebounceRef.current) clearTimeout(restartDebounceRef.current);
      if (ttsWatchdogRef.current) clearTimeout(ttsWatchdogRef.current);
      if (ttsResumeIntervalRef.current) clearInterval(ttsResumeIntervalRef.current);

      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
      if (outageTimeoutRef.current) {
        clearTimeout(outageTimeoutRef.current);
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      stopRecording();
    };
  }, [voiceOnlyMode, setupAudioAnalyser, cleanupAudioAnalyser, clearSilenceTimers, stopRecording]);

  // Defocus Visibility anti-cheating logs
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        logCheatingViolation('tab_switch');
        showAlert('Tab switch detected! Focus loss logged to evaluation audit.', 'Exam Alert', 'violation', 4500);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [questionData.sessionId]);

  const logCheatingViolation = async (violationType) => {
    try {
      await axios.post(`http://localhost:8080/api/interviews/${questionData.sessionId}/violation?type=${violationType}`);
    } catch (err) {
      console.warn("Violation report notice:", err);
    }
  };

  // Skip AI Speech immediately and start candidate turn
  const handleSkipAiVoice = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setAiSpeaking(false);
    if (ttsWatchdogRef.current) clearTimeout(ttsWatchdogRef.current);
    if (ttsResumeIntervalRef.current) clearInterval(ttsResumeIntervalRef.current);
    startRecording();
  };

  // Re-read question aloud
  const handleReadAloud = () => {
    speakQuestion(questionData.questionText, true);
  };

  // Manual Answer Submission
  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (submittedRef.current) return;

    submittedRef.current = true;
    clearSilenceTimers();
    stopRecording();

    const pendingLive = liveTranscriptRef.current.trim();
    const finalAnswer = (answerText.trim() + (pendingLive && answerText ? ' ' : '') + pendingLive).trim();
    
    if (!finalAnswer) return;

    setAnswerText('');
    setLiveTranscript('');
    liveTranscriptRef.current = '';

    setTranscript((prev) => [...prev, { type: 'user', text: finalAnswer }]);
    onSubmit(finalAnswer);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isTimeUrgent = timeLeft <= 30;
  const wordCount = (answerText.trim() ? answerText.trim().split(/\s+/).length : 0) + (liveTranscript.trim() ? liveTranscript.trim().split(/\s+/).length : 0);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 px-3 sm:px-6 py-2 relative">
      
      {/* Sleek Floating Alert Banner */}
      {alertConfig.show && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full text-white font-medium p-4 rounded-2xl shadow-2xl backdrop-blur-xl flex items-start space-x-3.5 border transition-all ${
          alertConfig.type === 'violation'
            ? 'bg-rose-600/95 border-rose-400 shadow-rose-950/40 animate-bounce'
            : alertConfig.type === 'info'
            ? 'bg-blue-600/95 border-blue-400 shadow-blue-950/30 animate-fadeIn'
            : 'bg-amber-600/95 dark:bg-amber-700/95 border-amber-400 shadow-amber-950/30 animate-fadeIn'
        }`}>
          <div className="p-2 bg-white/20 rounded-xl shrink-0">
            {alertConfig.type === 'violation' ? (
              <ShieldAlert className="h-5 w-5 text-white" />
            ) : (
              <AlertCircle className="h-5 w-5 text-white" />
            )}
          </div>
          <div className="flex-grow pt-0.5">
            <h4 className="text-xs uppercase tracking-wider font-extrabold">{alertConfig.title}</h4>
            <p className="text-xs text-white/95 mt-0.5 leading-relaxed font-sans">{alertConfig.message}</p>
          </div>
          <button 
            type="button" 
            onClick={() => setAlertConfig(prev => ({ ...prev, show: false }))}
            className="p-1 text-white/70 hover:text-white rounded-lg transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Silence Countdown Warning Modal */}
      {silenceCountdown !== null && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 animate-pulse border border-emerald-400">
          <Clock className="h-5 w-5 text-white" />
          <span className="text-xs font-bold">
            Pause detected: Submitting your answer in <span className="underline font-black text-sm">{silenceCountdown}s</span>...
          </span>
          <button
            type="button"
            onClick={clearSilenceTimers}
            className="text-[11px] font-black bg-white/20 hover:bg-white/30 text-white px-2.5 py-1 rounded-lg transition-all"
          >
            Keep Speaking
          </button>
        </div>
      )}

      {/* Camera outage pause modal overlay */}
      {interviewPaused && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xl flex items-center justify-center p-6 z-50 animate-fadeIn">
          <div className="glass-panel p-8 sm:p-10 rounded-3xl max-w-md w-full text-center space-y-5 shadow-2xl border border-red-500/30">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto border border-red-500/20">
              <CameraOff className="h-8 w-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                Interview Paused
              </h3>
              <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed mt-2">
                Your webcam signal disconnected. Reconnect your camera, or switch to Voice-Only Proctored mode to continue speaking.
              </p>
            </div>
            <div className="flex flex-col space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setVoiceOnlyMode(true);
                  setInterviewPaused(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md"
              >
                Continue in Voice-Only Mode
              </button>
              <button
                type="button"
                onClick={() => setInterviewPaused(false)}
                className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-all"
              >
                Retry Video Reconnect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Exit Modal */}
      {showExitModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl max-w-md w-full space-y-5 shadow-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3 text-red-600 dark:text-red-400">
              <div className="p-3 bg-red-500/10 rounded-2xl border border-red-500/20">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                  End Interview Early?
                </h3>
                <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                  Question {currentQuestionIndex} of {maxQuestions}
                </p>
              </div>
            </div>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
              Exiting will conclude your session. Your responses recorded so far will be evaluated by the AI model to generate your preliminary performance report.
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark transition-all"
              >
                Keep Answering
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitModal(false);
                  onExit();
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/20 transition-all"
              >
                Conclude & Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Executive Command Center Navbar */}
      <header className="glass-panel p-4 sm:p-5 rounded-3xl shadow-card-soft border border-brand-lightBorder dark:border-brand-darkBorder theme-transition">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          
          {/* Left: Session Branding & Status */}
          <div className="flex items-center justify-between sm:justify-start space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/20">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-sm font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark tracking-tight">
                    AI Technical Interview
                  </h2>
                  <span className="hidden sm:inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>LIVE VOICE</span>
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
                  <span>{voiceOnlyMode ? 'Audio Proctored' : 'Video & Audio Proctored'}</span>
                  <span className="opacity-40">•</span>
                  <span className="font-mono text-[10px] opacity-75">#{questionData.sessionId?.slice(-6) || 'ACTIVE'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center: Stepper Milestone Progress */}
          <div className="flex-1 max-w-md mx-auto w-full px-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mb-1.5">
              <span className="flex items-center space-x-1.5">
                <span className="text-blue-600 dark:text-indigo-400 font-extrabold">Question {currentQuestionIndex}</span>
                <span>of {maxQuestions}</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-blue-600 dark:text-indigo-400">
                {Math.round((currentQuestionIndex / maxQuestions) * 100)}% Completed
              </span>
            </div>
            
            {/* Segmented Step Indicator */}
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: maxQuestions }).map((_, idx) => {
                const stepNum = idx + 1;
                const isPast = stepNum < currentQuestionIndex;
                const isCurrent = stepNum === currentQuestionIndex;
                return (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all duration-500 ${
                      isPast 
                        ? 'bg-emerald-500 shadow-sm shadow-emerald-500/20' 
                        : isCurrent 
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-sm shadow-blue-500/30 animate-pulse' 
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Right: Countdown Timer & End Button */}
          <div className="flex items-center justify-end space-x-3">
            
            {/* Countdown Badge */}
            <div className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl border transition-all ${
              isTimeUrgent 
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-400 shadow-lg shadow-rose-500/10 animate-pulse' 
                : 'bg-slate-50 dark:bg-slate-900/60 border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark'
            }`}>
              <Clock className={`h-4 w-4 ${isTimeUrgent ? 'text-rose-500 animate-spin-slow' : 'text-blue-600 dark:text-indigo-400'}`} />
              <div className="text-right">
                <div className="text-[8px] uppercase font-black tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-none mb-0.5">Time Left</div>
                <div className="font-mono font-bold text-xs leading-none">{formatTime(timeLeft)}</div>
              </div>
            </div>

            {/* Exit Session Button */}
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="text-[11px] font-bold text-slate-600 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 bg-slate-100 hover:bg-rose-500/10 dark:bg-slate-800 dark:hover:bg-rose-500/10 border border-slate-200 hover:border-rose-500/20 dark:border-slate-700/60 px-3.5 py-2 rounded-2xl transition-all"
            >
              Exit
            </button>
          </div>

        </div>
      </header>

      {/* Main Telepresence Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column (5 Cols on Large Screen): Telepresence Media & AI Avatar */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          
          {/* Candidate HD Webcam / Voice Feed */}
          <div className="relative aspect-video w-full bg-slate-950 rounded-3xl border border-brand-lightBorder dark:border-brand-darkBorder overflow-hidden shadow-card-soft group theme-transition flex items-center justify-center">
            
            {!voiceOnlyMode ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />
            ) : (
              /* Voice-Only Candidate Graphic */
              <div className="flex flex-col items-center justify-center p-6 space-y-3 text-center">
                <div className="w-16 h-16 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 animate-pulse">
                  <Mic className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Voice-Only Audio Studio</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Microphone channel streaming live</p>
                </div>
              </div>
            )}

            {/* Crosshair Framing HUD Guidelines */}
            {!voiceOnlyMode && (
              <>
                <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-white/40 rounded-tl-sm pointer-events-none"></div>
                <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-white/40 rounded-tr-sm pointer-events-none"></div>
                <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-white/40 rounded-bl-sm pointer-events-none"></div>
                <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-white/40 rounded-br-sm pointer-events-none"></div>
              </>
            )}

            {/* Overlay: Live Status Badge */}
            <div className="absolute top-3 left-3 flex items-center space-x-1.5 bg-black/60 backdrop-blur-md py-1 px-2.5 rounded-full border border-white/10 text-[9px] font-bold text-white shadow-md">
              <span className={`h-1.5 w-1.5 rounded-full ${isRecording ? 'bg-emerald-400 animate-ping' : 'bg-rose-500 animate-pulse'}`}></span>
              <span>{isRecording ? 'TRANSCRIBING' : 'LIVE'}</span>
            </div>

            {/* Overlay: Mic Level Gauge */}
            <div className="absolute top-3 right-3 flex items-center space-x-1.5 bg-black/60 backdrop-blur-md py-1 px-2.5 rounded-full border border-white/10 text-[9px] font-bold shadow-md">
              <Mic className={`h-3 w-3 ${realAudioVolume > 5 ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
              <div className="flex items-center space-x-0.5">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <div
                    key={lvl}
                    className={`w-1 h-2 rounded-full transition-all duration-75 ${
                      realAudioVolume >= lvl * 18 
                        ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' 
                        : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
              <span className={`font-mono ${realAudioVolume > 5 ? 'text-emerald-400' : 'text-slate-400'}`}>
                {realAudioVolume > 5 ? `${realAudioVolume}%` : 'Mic OK'}
              </span>
            </div>

            {/* Bottom Audio Activity Strip with Real Volume */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[10px] text-white">
              <div className="flex items-center space-x-2">
                <Mic className={`h-3.5 w-3.5 ${isRecording ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
                <span className="font-mono text-[9px] tracking-wide text-slate-300">
                  {isRecording ? `Candidate Voice (${recordingSeconds}s)` : 'Mic Standby (Ready to Speak)'}
                </span>
              </div>
              
              {/* Dynamic Sound Wave Level Indicator driven by Web Audio API */}
              <div className="flex items-center space-x-1">
                {freqBars.map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}px` }}
                    className={`w-1 rounded-full transition-all duration-100 ${
                      realAudioVolume > 6 
                        ? 'bg-gradient-to-t from-emerald-500 to-teal-300' 
                        : isRecording 
                        ? 'bg-emerald-500/40' 
                        : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Camera Outage overlay */}
            {cameraOutage && (
              <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 z-20">
                <CameraOff className="h-10 w-10 text-rose-500 mb-2 animate-bounce" />
                <span className="text-sm text-white font-black">Camera Signal Disconnected</span>
                <span className="text-xs text-slate-400 mt-1 max-w-xs">Reconnect your webcam or continue answering using voice.</span>
              </div>
            )}
          </div>

          {/* Holographic AI Interviewer Neural Core */}
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col items-center justify-between min-h-[260px] border border-blue-500/20 dark:border-indigo-500/20 shadow-card-soft theme-transition">
            
            {/* Ambient Background Glow */}
            <div className="absolute -top-12 -left-12 w-36 h-36 bg-blue-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-purple-500/10 dark:bg-purple-500/15 rounded-full blur-3xl pointer-events-none"></div>

            {/* AI Stage Header */}
            <div className="w-full flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mb-2">
              <span className="flex items-center space-x-1.5 text-blue-600 dark:text-indigo-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Interviewer Core</span>
              </span>

              <div className="flex items-center space-x-1.5">
                {/* Skip voice button when AI is speaking */}
                {aiSpeaking && (
                  <button
                    type="button"
                    onClick={handleSkipAiVoice}
                    className="text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded-lg transition-all shadow-sm"
                  >
                    Skip Voice & Speak
                  </button>
                )}

                {/* Mute TTS button */}
                <button
                  type="button"
                  onClick={() => setIsTtsMuted(!isTtsMuted)}
                  title={isTtsMuted ? "Unmute AI Voice" : "Mute AI Voice"}
                  className={`p-1.5 rounded-xl border transition-all ${
                    isTtsMuted 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-600' 
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 border-transparent'
                  }`}
                >
                  {isTtsMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Futuristic Central Neural Orb */}
            <div className="relative w-28 h-28 my-3 flex items-center justify-center">
              
              {/* Concentric speaking ripple waves when AI is speaking */}
              {aiSpeaking && (
                <>
                  <div className="avatar-ring border-blue-500 scale-[1.1] opacity-70"></div>
                  <div className="avatar-ring border-indigo-400 scale-[1.3] opacity-40"></div>
                  <div className="avatar-ring border-purple-400 scale-[1.5] opacity-20"></div>
                </>
              )}
              
              {/* Concentric listening waves when candidate speaks */}
              {!aiSpeaking && isRecording && (
                <>
                  <div className="avatar-ring border-emerald-500 scale-[1.15] opacity-50 animate-ping-slow"></div>
                  <div className="avatar-ring border-teal-400 scale-[1.35] opacity-25"></div>
                </>
              )}

              {/* Core Orb Icon */}
              <div className={`w-16 h-16 rounded-full flex items-center justify-center relative z-10 shadow-2xl transition-all duration-500 ${
                aiSpeaking
                  ? 'bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white shadow-blue-500/50 scale-105'
                  : isRecording
                  ? 'bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-emerald-500/40 scale-100'
                  : 'bg-gradient-to-tr from-slate-800 to-slate-900 text-slate-300 border border-white/10 shadow-black/20'
              }`}>
                {loading ? (
                  <RefreshCw className="h-7 w-7 animate-spin text-white" />
                ) : aiSpeaking ? (
                  <Headphones className="h-7 w-7 animate-pulse text-white" />
                ) : isRecording ? (
                  <Mic className="h-7 w-7 animate-pulse text-white" />
                ) : (
                  <Sparkles className="h-7 w-7 text-blue-400" />
                )}
              </div>
            </div>

            {/* Dynamic Equalizer Visualizer Frequency Bar */}
            <div className="flex items-center space-x-1 h-6 my-1">
              {freqBars.map((barHeight, idx) => {
                const isActive = aiSpeaking || isRecording;
                return (
                  <span
                    key={idx}
                    style={{
                      height: isActive ? `${Math.max(barHeight, aiSpeaking ? 16 : 4)}px` : '4px'
                    }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      aiSpeaking 
                        ? 'bg-gradient-to-t from-blue-600 to-purple-400 animate-eq-bar' 
                        : isRecording 
                        ? 'bg-gradient-to-t from-emerald-500 to-teal-300' 
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>

            {/* AI State Description Pill */}
            <div className="text-center mt-2">
              <h4 className="text-xs font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark tracking-tight flex items-center justify-center space-x-1.5">
                {loading ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-spin"></span>
                    <span>Evaluating Response & Generating Follow-up...</span>
                  </>
                ) : aiSpeaking ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
                    <span>Interviewer is Speaking...</span>
                  </>
                ) : isRecording ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Listening to you... Speak freely</span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-slate-400"></span>
                    <span>Ready for Your Answer</span>
                  </>
                )}
              </h4>
              <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1 max-w-xs mx-auto">
                {aiSpeaking 
                  ? "Listen to question or tap 'Start Speaking' to answer anytime." 
                  : isRecording 
                  ? "Your voice is being transcribed in real-time. Speak clearly." 
                  : "Tap 'Start Speaking' or use microphone to speak your answer."}
              </p>
            </div>

          </div>

        </div>

        {/* Right Column (7 Cols on Large Screen): Active Question Spotlight & Answer Studio */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* Active Question Spotlight Card */}
          <div className="glass-panel p-6 sm:p-7 rounded-3xl relative overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder shadow-card-soft theme-transition">
            
            {/* Top Gradient Accent Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600"></div>

            {/* Question Card Meta Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-indigo-400 border border-blue-500/15">
                  <Sparkles className="h-3 w-3" />
                  <span>Question #{currentQuestionIndex}</span>
                </span>
                <span className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-medium">
                  • Verbal Interview
                </span>
              </div>

              {/* Audio Read Aloud Trigger */}
              <button
                type="button"
                onClick={handleReadAloud}
                className="bg-blue-50 hover:bg-blue-100 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-blue-600 dark:text-indigo-400 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 border border-blue-500/15 transition-all active:scale-[0.98]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Read Aloud</span>
              </button>
            </div>

            {/* Main Question Typography */}
            <h3 className="text-base sm:text-lg font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark leading-relaxed tracking-tight font-sans">
              {questionData.questionText}
            </h3>

          </div>

          {/* Interactive Response Studio */}
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-brand-lightBorder dark:border-brand-darkBorder shadow-card-soft theme-transition space-y-4">
            
            {/* Answer Box Header with Voice Accent & Language Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <label htmlFor="answer" className="text-xs uppercase tracking-wider text-brand-textPrimaryLight dark:text-brand-textPrimaryDark font-extrabold flex items-center space-x-1.5">
                  <Mic className={`h-3.5 w-3.5 ${isRecording ? 'text-emerald-500 animate-pulse' : 'text-blue-600 dark:text-indigo-400'}`} />
                  <span>Your Spoken Response</span>
                </label>
                <span className="text-[10px] font-bold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                  {wordCount} words
                </span>
              </div>

              {/* Toolbar Controls: Language, Reconnect, Clear */}
              <div className="flex items-center space-x-2">
                
                {/* Speech Recognition Language Selector */}
                <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl text-[10px] font-bold border border-brand-lightBorder/50 dark:border-brand-darkBorder/50">
                  <Globe className="h-3 w-3 text-slate-400 ml-1" />
                  <select
                    value={speechLanguage}
                    onChange={(e) => {
                      setSpeechLanguage(e.target.value);
                      if (isRecording) {
                        stopRecording();
                        setTimeout(() => startRecording(), 200);
                      }
                    }}
                    className="bg-transparent text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none cursor-pointer pr-1 text-[10px] font-bold"
                  >
                    <option value="en-IN" className="bg-slate-900 text-white">English (India)</option>
                    <option value="en-US" className="bg-slate-900 text-white">English (US)</option>
                    <option value="en-GB" className="bg-slate-900 text-white">English (UK)</option>
                  </select>
                </div>

                {/* Reset Mic Button */}
                <button
                  type="button"
                  onClick={() => {
                    stopRecording();
                    setTimeout(() => startRecording(), 250);
                    showAlert("Microphone reconnected.", "Audio Hardware", "info", 2500);
                  }}
                  title="Reset / Reconnect Microphone"
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>

                {/* Clear Answer Button */}
                {answerText && (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswerText('');
                      setLiveTranscript('');
                      liveTranscriptRef.current = '';
                    }}
                    className="text-[10px] font-bold text-slate-400 hover:text-rose-500 flex items-center space-x-1 transition-colors px-1"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Streaming Audio-To-Text Box (Active during speech) */}
            {isRecording && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-cyan-500/10 border border-emerald-500/30 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark space-y-1.5 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center space-x-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>Transcribing Microphone Stream:</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    Speaking: {recordingSeconds}s
                  </span>
                </div>
                <p className="italic font-medium text-slate-800 dark:text-slate-100 min-h-[22px]">
                  {liveTranscript || "Listening... Start speaking into your microphone."}
                </p>
              </div>
            )}

            {/* Main Response Textarea (Always editable) */}
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="relative">
                <textarea
                  id="answer"
                  required
                  rows="4"
                  disabled={loading || interviewPaused}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Your voice will automatically transcribe here as you speak into your microphone. You can also edit or type manually anytime..."
                  className="w-full p-4.5 rounded-2xl bg-slate-50/70 dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-2 focus:ring-brand-primary/10 dark:focus:ring-indigo-500/10 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-xs sm:text-sm leading-relaxed resize-none custom-scrollbar theme-transition"
                />
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                
                {/* Voice Controls: Start / Stop Voice Recording */}
                <div className="flex items-center space-x-2.5">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={loading || interviewPaused}
                      className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3 px-5 rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-md shadow-emerald-600/20 active:scale-[0.98] transition-all disabled:opacity-40"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Start Speaking</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="flex-1 sm:flex-none bg-rose-600 hover:bg-rose-500 text-white font-extrabold py-3 px-5 rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-rose-600/30 animate-pulse active:scale-[0.98] transition-all"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Finish Speaking ({recordingSeconds}s)</span>
                    </button>
                  )}

                  {/* Hands-free Auto Submit on Silence Checkbox */}
                  <label className="hidden md:flex items-center space-x-1.5 text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoSubmitOnSilence}
                      onChange={(e) => setAutoSubmitOnSilence(e.target.checked)}
                      className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-0"
                    />
                    <span>Auto-submit on pause</span>
                  </label>
                </div>

                {/* Primary Submit Action */}
                <div className="flex items-center justify-end space-x-2">
                  <button
                    type="submit"
                    disabled={loading || (!answerText.trim() && !liveTranscript.trim()) || interviewPaused}
                    className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black py-3 px-7 rounded-2xl flex items-center justify-center space-x-2.5 shadow-lg shadow-blue-600/20 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
                        <span className="text-xs">Evaluating...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-xs">Submit Answer</span>
                        <Send className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>

              </div>
            </form>

          </div>

          {/* Collapsible Real-Time Conversation Stream */}
          <div className="glass-panel rounded-3xl border border-brand-lightBorder dark:border-brand-darkBorder overflow-hidden shadow-card-soft theme-transition">
            
            {/* Header Accordion Toggle */}
            <button
              type="button"
              onClick={() => setIsTranscriptExpanded(!isTranscriptExpanded)}
              className="w-full p-4.5 px-6 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-center space-x-2 text-xs font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                <MessageSquare className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
                <span>Interview Session Transcript</span>
                <span className="text-[10px] font-bold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                  {transcript.length} Messages
                </span>
              </div>
              <div className="flex items-center space-x-1.5 text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-medium">
                <span>{isTranscriptExpanded ? 'Collapse' : 'Expand History'}</span>
                {isTranscriptExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            {/* Scrollable Messages Stream */}
            {isTranscriptExpanded && (
              <div className="p-6 pt-2 border-t border-brand-lightBorder dark:border-brand-darkBorder/40 max-h-[320px] overflow-y-auto space-y-4 custom-scrollbar">
                {transcript.map((msg, i) => {
                  const isAI = msg.type === 'ai';
                  return (
                    <div key={i} className={`flex ${isAI ? 'justify-start' : 'justify-end'} animate-fadeIn`}>
                      <div className={`max-w-[85%] rounded-2xl p-4 leading-relaxed ${
                        isAI 
                          ? 'bg-slate-100 dark:bg-slate-800 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark border border-brand-lightBorder/50 dark:border-brand-darkBorder/30 shadow-sm' 
                          : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                      }`}>
                        <div className="text-[9px] font-black uppercase tracking-wider mb-1 flex items-center space-x-1.5 opacity-75">
                          {isAI ? (
                            <>
                              <Sparkles className="h-3 w-3" />
                              <span>Interviewer AI</span>
                            </>
                          ) : (
                            <>
                              <User className="h-3 w-3" />
                              <span>Candidate (You)</span>
                            </>
                          )}
                        </div>
                        <p className="text-xs font-medium whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 dark:bg-slate-800 text-brand-textSecondaryLight rounded-2xl p-4 flex items-center space-x-2">
                      <span className="h-2 w-2 bg-blue-500 rounded-full animate-bounce"></span>
                      <span className="h-2 w-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="h-2 w-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      <span className="text-xs font-medium ml-2">Evaluating answer...</span>
                    </div>
                  </div>
                )}
                
                <div ref={transcriptEndRef} />
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default InterviewScreen;
