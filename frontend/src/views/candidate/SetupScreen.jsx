import React, { useState } from 'react';
import WebcamFeed from '../../components/common/WebcamFeed';
import { CheckCircle, ArrowRight, ShieldCheck, HelpCircle, AlertCircle } from 'lucide-react';

function SetupScreen({ onProceed }) {
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [showError, setShowError] = useState(false);

  const handlePermissionChange = (hasCamera, hasMic) => {
    const bothGranted = hasCamera && hasMic;
    setPermissionsGranted(bothGranted);
    if (bothGranted) {
      setShowError(false);
    }
  };

  const handleProceedClick = () => {
    if (!permissionsGranted) {
      setShowError(true);
    } else {
      onProceed();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      
      {/* Title */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark tracking-tight mb-2">
          Hardware & Device Check
        </h2>
        <p className="text-brand-textSecondaryLight dark:text-brand-textSecondaryDark text-sm">
          Please verify your workspace lighting, camera angles, and microphone before starting the session.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left: Video preview */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <WebcamFeed onPermissionChange={handlePermissionChange} />
        </div>

        {/* Right: Requirements checklist */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="glass-panel p-6 rounded-3xl h-full flex flex-col justify-between space-y-6 theme-transition">
            
            <div className="space-y-5">
              <h3 className="text-base font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
                <ShieldCheck className="text-blue-600 dark:text-indigo-400 h-5 w-5" />
                <span>Pre-interview Guidelines</span>
              </h3>

              {/* Checklist items */}
              <div className="space-y-4 text-sm">
                <div className="flex items-start space-x-3">
                  <div className={`p-1 rounded-full shrink-0 mt-0.5 ${
                    permissionsGranted ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Camera Feed Check</h4>
                    <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
                      Ensure your face is centered, clearly visible, and well-lit.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className={`p-1 rounded-full shrink-0 mt-0.5 ${
                    permissionsGranted ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Microphone Input</h4>
                    <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
                      Verify that your speaking audio is clear and background noise is minimal.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-1 rounded-full shrink-0 mt-0.5">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Mandatory Authorization</h4>
                    <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
                      Mic and video authorization are mandatory. You cannot start the session without them.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {showError && (
                <div className="flex items-start space-x-2 p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>Please grant both microphone and camera permissions before proceeding.</span>
                </div>
              )}

              <div className="bg-slate-50 dark:bg-brand-darkBg/50 border border-brand-lightBorder dark:border-brand-darkBorder p-4 rounded-2xl text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
                <strong>Note:</strong> Audio answers are converted to text in real-time. By proceeding, you enable local browser Speech recognition engines.
              </div>

              {/* Proceed */}
              <button
                onClick={handleProceedClick}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all"
              >
                <span>Verify & Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}

export default SetupScreen;
