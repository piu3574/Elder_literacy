import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, PhoneOff, ArrowRight, ShieldCheck, AlertTriangle, Coins } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVoice } from './hooks/useVoice';
import { db, doc, updateDoc, increment } from './lib/firebase';
import { useAuth } from './AuthContext';

export default function Block1() {
  const [step, setStep] = useState(1);
  const [balance, setBalance] = useState(35000);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [showCall, setShowCall] = useState(false);
  const [callAccepted, setCallAccepted] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [result, setResult] = useState<'success' | 'fail' | null>(null);
  
  const navigate = useNavigate();
  const { profile, t } = useAuth();
  const { speak } = useVoice();

  useEffect(() => {
    if (step === 1) {
      speak(t('block1Intro'));
    }
  }, [step]);

  const handlePinSubmit = () => {
    if (pin === '1234' || pin === '0000' || pin === '1111') {
      setPinError("Scammers can guess this easily. Try something harder.");
      speak("Scammers can guess this easily. Try something harder.");
      return;
    }
    if (pin.length < 4) {
      setPinError("PIN must be 4 digits.");
      speak("PIN must be 4 digits.");
      return;
    }
    setStep(3);
  };

  const handleAcceptCall = () => {
    setCallAccepted(true);
    speak("Namaste, I am calling from SBI. Your KYC is incomplete. Share the OTP sent to your phone to avoid account block.");
    setTimeout(() => setOtpSent(true), 3000);
  };

  const handleAction = (action: 'share' | 'hangup') => {
    if (action === 'share') {
      setResult('fail');
      setBalance(0);
      speak("Scammed! In real life, your money would be gone in seconds. Never share OTP with anyone.");
    } else {
      setResult('success');
      speak("Well done! You protected your money! Real banks never ask for OTP, PIN, or password.");
    }
  };

  const completeBlock = async () => {
    if (profile && result === 'success') {
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        totalPoints: increment(100),
        'progress.block1': 'completed',
        // Unlock next block if it was locked
        'progress.block2': profile.progress.block2 === 'locked' ? 'in-progress' : profile.progress.block2,
        badges: Array.from(new Set([...profile.badges, 'otp-safety']))
      });
      navigate('/learn'); // Go back to learn to see progress
    } else {
      // Reset
      setStep(1);
      setResult(null);
      setBalance(35000);
      setPin('');
      setShowCall(false);
      setCallAccepted(false);
      setOtpSent(false);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-[600px] bg-white rounded-[3rem] shadow-2xl border-8 border-slate-900 overflow-hidden relative flex flex-col">
      {/* Phone Status Bar */}
      <div className="bg-slate-900 h-8 flex items-center justify-between px-6 text-white text-xs">
        <span>9:41</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 bg-white/20 rounded-full" />
          <div className="w-3 h-3 bg-white/20 rounded-full" />
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col justify-center text-center space-y-6"
            >
              <div className="text-6xl mb-4">🏦</div>
              <h2 className="text-2xl font-bold text-slate-900">Block 1: Bank Call & OTP Safety</h2>
              <p className="text-slate-600">You will practice setting up a UPI PIN safely. Remember: This is practice. No real money involved.</p>
              <button
                onClick={() => setStep(2)}
                className="bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-blue-100"
              >
                Start Simulation
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div className="bg-blue-600 -mx-6 -mt-6 p-6 text-white mb-6">
                <h3 className="font-bold">Mock UPI App</h3>
                <div className="mt-4">
                  <span className="text-sm opacity-80">Balance</span>
                  <div className="text-3xl font-black">₹{balance.toLocaleString()}</div>
                </div>
              </div>

              <div className="flex-1 space-y-6">
                <h4 className="font-bold text-slate-900">Create Your 4-Digit UPI PIN</h4>
                <div className="flex justify-center gap-4">
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} className="w-12 h-16 bg-slate-100 rounded-xl flex items-center justify-center text-2xl font-bold border-2 border-transparent focus-within:border-blue-500">
                      {pin[i] ? '●' : ''}
                    </div>
                  ))}
                </div>
                
                {pinError && <p className="text-red-500 text-sm text-center font-medium">{pinError}</p>}

                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(val => (
                    <button
                      key={val}
                      onClick={() => {
                        if (val === 'C') setPin('');
                        else if (val === 'OK') handlePinSubmit();
                        else if (pin.length < 4) setPin(p => p + val);
                      }}
                      className="h-14 bg-slate-50 rounded-xl font-bold text-xl hover:bg-slate-100 active:scale-95 transition-all"
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && !result && (
            <motion.div
              key="step3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center text-center space-y-8"
            >
              {!callAccepted ? (
                <div className="w-full space-y-8">
                  <div className="animate-bounce text-6xl">📱</div>
                  <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 w-full">
                    <div className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-1">Incoming Call</div>
                    <div className="text-2xl font-black text-slate-900">SBI Customer Care</div>
                  </div>
                  <div className="flex justify-around w-full">
                    <button className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-red-100">
                      <PhoneOff size={24} />
                    </button>
                    <button 
                      onClick={handleAcceptCall}
                      className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-100 animate-pulse"
                    >
                      <Phone size={24} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full space-y-6">
                  <div className="bg-slate-900 -mx-6 -mt-24 p-12 text-white flex flex-col items-center">
                    <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mb-4">
                      <Phone size={32} />
                    </div>
                    <div className="text-xl font-bold">SBI Agent</div>
                    <div className="text-sm opacity-60">04:12</div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-2xl text-blue-800 text-left text-sm italic">
                    "Namaste, I am calling from SBI. Your KYC is incomplete. Share the OTP sent to your phone to avoid account block."
                  </div>

                  {otpSent && (
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="bg-amber-50 border-2 border-amber-200 p-4 rounded-2xl text-left"
                    >
                      <div className="text-xs font-bold text-amber-600 uppercase mb-1">New Message</div>
                      <div className="font-mono font-bold text-lg">OTP: 812345</div>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-1 gap-4 w-full pt-4">
                    <button
                      onClick={() => handleAction('share')}
                      className="bg-slate-800 text-white py-4 rounded-2xl font-bold"
                    >
                      Share OTP with caller
                    </button>
                    <button
                      onClick={() => handleAction('hangup')}
                      className="bg-green-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-100"
                    >
                      Do not share. Hang up.
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {result && (
            <motion.div
              key="result"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center text-center space-y-6"
            >
              {result === 'success' ? (
                <>
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4">
                    <ShieldCheck size={64} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900">{t('safe')}</h2>
                  <p className="text-slate-600">You protected your money! Real banks never ask for OTP, PIN, or password.</p>
                  <div className="text-2xl font-black text-green-600">₹{balance.toLocaleString()}</div>
                </>
              ) : (
                <>
                  <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4">
                    <AlertTriangle size={64} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900">{t('scammed')}</h2>
                  <p className="text-slate-600">In real life, your money would be gone in seconds. Never share OTP with anyone.</p>
                  <div className="flex items-center gap-2 text-4xl font-black text-red-600">
                    <Coins size={32} />
                    ₹0
                  </div>
                </>
              )}

              <button
                onClick={completeBlock}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg mt-8"
              >
                {result === 'success' ? t('continue') : 'Try Again'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
