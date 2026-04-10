import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, AlertTriangle, ArrowLeft, Volume2, Video, PhoneOff, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useVoice } from './hooks/useVoice';
import { db, doc, updateDoc, increment } from './lib/firebase';

export default function Block3() {
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<'success' | 'scam' | null>(null);
  
  const navigate = useNavigate();
  const { profile, t } = useAuth();
  const { speak } = useVoice();

  useEffect(() => {
    speak("Block 3: Fake Police and Digital Arrest. You receive a video call from someone in a police uniform claiming your Aadhaar was used in money laundering.");
  }, []);

  const completeBlock = async () => {
    if (profile) {
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        totalPoints: increment(100),
        'progress.block3': 'completed',
        'progress.block4': 'in-progress',
        badges: Array.from(new Set([...profile.badges, 'police-safe']))
      });
      navigate('/learn');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <button onClick={() => navigate('/learn')} className="flex items-center gap-2 text-slate-500 font-bold hover:text-slate-900 transition-colors">
        <ArrowLeft size={20} />
        Back to Learn
      </button>

      <div className="bg-slate-900 rounded-[3rem] border-4 border-slate-800 shadow-2xl overflow-hidden aspect-[9/16] relative max-h-[800px] mx-auto">
        {!result ? (
          <>
            {step === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-12">
                <div className="space-y-4">
                  <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                    <Video size={48} className="text-white" />
                  </div>
                  <h3 className="text-white text-3xl font-black">Incoming Video Call</h3>
                  <p className="text-blue-400 font-bold text-xl">CBI Officer - Mumbai</p>
                </div>
                <div className="flex gap-8">
                  <button
                    onClick={() => {
                      speak("Correct! Real police or CBI never make video calls to investigate or 'arrest' people digitally.");
                      setResult('success');
                    }}
                    className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-all"
                  >
                    <PhoneOff size={32} />
                  </button>
                  <button
                    onClick={() => setStep(1)}
                    className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-600 transition-all"
                  >
                    <Video size={32} />
                  </button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="absolute inset-0 flex flex-col">
                {/* Mock Video Feed */}
                <div className="flex-1 bg-slate-800 relative flex items-center justify-center">
                  <div className="text-center space-y-4 p-8">
                    <div className="w-32 h-32 bg-slate-700 rounded-2xl mx-auto flex items-center justify-center">
                      <img 
                        src="https://picsum.photos/seed/police/200/200" 
                        alt="Police" 
                        className="rounded-2xl opacity-80"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <p className="text-white font-bold text-lg italic">
                      "Listen carefully. Your Aadhaar card was found in a package containing illegal drugs. You are under 'Digital Arrest'. Do not hang up or talk to anyone, or we will send a team to your house."
                    </p>
                  </div>
                  {/* Self view */}
                  <div className="absolute bottom-4 right-4 w-24 h-32 bg-slate-600 rounded-xl border-2 border-slate-500" />
                </div>
                <div className="bg-slate-900/90 backdrop-blur-md p-8 space-y-4">
                  <button
                    onClick={() => {
                      speak("The scammer is asking for money to 'clear your name'. This is a scam.");
                      setStep(2);
                    }}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 transition-all"
                  >
                    Ask how to clear my name
                  </button>
                  <button
                    onClick={() => {
                      speak("Good choice! Hanging up is the right thing to do.");
                      setResult('success');
                    }}
                    className="w-full bg-red-500 text-white py-4 rounded-2xl font-black hover:bg-red-600 transition-all"
                  >
                    Hang Up & Call 1930
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-8 text-center space-y-8">
                <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center text-red-600">
                  <Lock size={40} />
                </div>
                <p className="text-white text-xl font-bold">
                  "To verify your bank accounts are not linked to money laundering, transfer ₹50,000 to this 'Government Security Account'. It will be refunded after verification."
                </p>
                <div className="w-full space-y-4">
                  <button
                    onClick={() => {
                      setResult('scam');
                      speak("Scammed! You transferred money to a criminal. Real police never ask for money transfers over video calls.");
                    }}
                    className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-xl"
                  >
                    Transfer Money
                  </button>
                  <button
                    onClick={() => {
                      setResult('success');
                      speak("Excellent! You realized this was a scam. No government agency asks for money transfers for 'verification'.");
                    }}
                    className="w-full bg-slate-800 text-white py-5 rounded-2xl font-black text-xl"
                  >
                    Refuse & Report
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 bg-white flex flex-col items-center justify-center p-8 text-center space-y-6">
            <div className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4",
              result === 'success' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
            )}>
              {result === 'success' ? <ShieldCheck size={64} /> : <AlertTriangle size={64} />}
            </div>
            <h2 className="text-3xl font-black text-slate-900">
              {result === 'success' ? "You're Safe!" : "Scammed!"}
            </h2>
            <p className="text-slate-600 text-lg font-medium">
              {result === 'success' 
                ? "You correctly identified the 'Digital Arrest' scam. Remember: Real police will NEVER investigate you via video call or ask for money."
                : "You fell for the pressure. Digital Arrest is 100% fake. Never stay on a call with someone threatening you like this."}
            </p>
            <button
              onClick={completeBlock}
              className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xl hover:bg-slate-800 transition-all"
            >
              Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
