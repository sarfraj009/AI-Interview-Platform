import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, AlertTriangle, Mic, MicOff, Volume2 } from 'lucide-react';

function WebcamFeed({ onPermissionChange }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState(false);
  const [micError, setMicError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [micLevel, setMicLevel] = useState(0);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);

  const cleanupAudioAnalyser = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (e) {}
      audioContextRef.current = null;
    }
  };

  const setupAudioAnalyser = (mediaStream) => {
    cleanupAudioAnalyser();
    try {
      const audioTracks = mediaStream.getAudioTracks();
      if (!audioTracks || audioTracks.length === 0) return;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      const audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.6;

      const source = audioCtx.createMediaStreamSource(mediaStream);
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const sample = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setMicLevel(normalized);
        animFrameRef.current = requestAnimationFrame(sample);
      };
      sample();
    } catch (e) {
      console.warn("WebcamFeed audio analyser initialization notice:", e);
    }
  };

  const startMedia = async () => {
    setLoading(true);
    setCameraError(false);
    setMicError(false);
    
    let mediaStream = null;
    let hasCam = false;
    let hasMic = false;

    // 1. Try ideal video and audio
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, 
        audio: { echoCancellation: true, noiseSuppression: true } 
      });
      hasCam = true;
      hasMic = true;
    } catch (err1) {
      console.warn("Ideal video+audio failed, trying fallbacks:", err1);
      // Fallback: check video and audio separately
      try {
        const vStream = await navigator.mediaDevices.getUserMedia({ video: true });
        hasCam = true;
        setCameraError(false);
        mediaStream = vStream;
      } catch (cErr) {
        setCameraError(true);
      }

      try {
        const aStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        hasMic = true;
        setMicError(false);
        if (mediaStream) {
          aStream.getAudioTracks().forEach(track => mediaStream.addTrack(track));
        } else {
          mediaStream = aStream;
        }
      } catch (mErr) {
        setMicError(true);
      }
    }

    if (mediaStream) {
      setStream(mediaStream);
      if (videoRef.current && hasCam) {
        videoRef.current.srcObject = mediaStream;
      }
      if (hasMic) {
        setupAudioAnalyser(mediaStream);
      }
    }

    if (onPermissionChange) {
      onPermissionChange(hasCam, hasMic);
    }
    setLoading(false);
  };

  useEffect(() => {
    startMedia();

    return () => {
      cleanupAudioAnalyser();
      if (stream) {
        stream.getTracks().forEach(track => {
          track.stop();
        });
      }
    };
  }, []);

  const hasError = cameraError || micError;

  return (
    <div className="w-full relative aspect-video bg-slate-950/80 rounded-3xl border border-brand-lightBorder dark:border-brand-darkBorder overflow-hidden shadow-2xl flex flex-col justify-center items-center group">
      
      {/* Live Video Element */}
      {!cameraError && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transition-opacity duration-500 ${loading ? 'opacity-0' : 'opacity-100'}`}
        />
      )}

      {/* Loading Placeholder */}
      {loading && !hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 space-y-3">
          <div className="h-8 w-8 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
          <span className="text-xs text-brand-textSecondaryDark font-medium">Starting camera and microphone streams...</span>
        </div>
      )}

      {/* Error Block */}
      {hasError && (
        <div className="p-6 text-center max-w-sm flex flex-col items-center z-10">
          <div className="bg-red-500/10 text-red-500 p-3 rounded-full mb-3 flex space-x-2">
            {cameraError && <CameraOff className="h-6 w-6" />}
            {micError && <MicOff className="h-6 w-6" />}
          </div>
          <h4 className="text-sm font-bold text-white mb-1.5">Hardware Verification Needed</h4>
          <p className="text-xs text-brand-textSecondaryDark leading-relaxed mb-4">
            {cameraError && micError 
              ? "Both camera and microphone permissions are required. Ensure they are permitted in your browser settings (click lock icon in address bar)."
              : cameraError 
              ? "Camera permission is denied or in use. Ensure no other app is using your webcam."
              : "Microphone permission is denied. Audio access is mandatory to speak your answers in the interview."}
          </p>
          <button 
            type="button"
            onClick={startMedia}
            className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white py-2 px-4 rounded-xl shadow-md transition-all active:scale-[0.98]"
          >
            Retry Verification
          </button>
        </div>
      )}

      {/* Overlays */}
      {!hasError && !loading && (
        <>
          {/* Recording Badge */}
          <div className="absolute top-4 left-4 flex items-center space-x-2 bg-slate-900/80 backdrop-blur-md py-1.5 px-3 rounded-full border border-white/5 shadow-md">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse-slow"></div>
            <span className="text-[10px] font-extrabold uppercase text-slate-200 tracking-wider">LIVE FEED</span>
          </div>

          {/* Real Audio Volume Level Meter on Setup Screen */}
          <div className="absolute top-4 right-4 flex items-center space-x-2 bg-slate-900/80 backdrop-blur-md py-1.5 px-3 rounded-full border border-white/5 shadow-md">
            <Mic className={`h-3 w-3 ${micLevel > 5 ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
            <div className="flex items-center space-x-0.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <div
                  key={lvl}
                  className={`w-1 h-3 rounded-full transition-all duration-75 ${
                    micLevel >= lvl * 18 
                      ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' 
                      : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
            <span className="text-[9px] font-mono text-slate-300">
              {micLevel > 5 ? 'Mic Ready' : 'Speak to test'}
            </span>
          </div>

          {/* Camera Info Overlay */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center bg-gradient-to-t from-slate-950/90 to-transparent p-4 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 rounded-b-2xl">
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
              <Camera className="h-3 w-3 text-indigo-400" />
              <Mic className="h-3 w-3 text-indigo-400" />
              <span>Camera & Mic Verified</span>
            </span>
            <span className="text-[9px] font-semibold bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-md uppercase border border-emerald-500/20">
              Active
            </span>
          </div>
        </>
      )}

    </div>
  );
}

export default WebcamFeed;
