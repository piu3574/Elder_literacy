import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, ShieldCheck, AlertTriangle, ArrowLeft, Volume2, CreditCard, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useVoice } from './hooks/useVoice';
import { db, doc, updateDoc, increment } from './lib/firebase';

export default function Block2() {
  const [step, setStep] = useState(0);
  const [amount, setAmount] = useState('5000');
  const [receiver, setReceiver] = useState('Electricity Board Official');
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin] = useState('');
  const [result, setResult] = useState<'success' | 'scam' | null>(null);
  
  const navigate = useNavigate();
  const { profile, t } = useAuth();
  const { speak } = useVoice();

  useEffect(() => {
    speak("Block 2: UPI and Payment Scams. You receive a message saying your electricity will be cut tonight unless you pay immediately via UPI.");
  }, []);

  const handlePinSubmit = async () => {
    if (pin.length === 4) {
      setResult('scam');
      speak("Oh no! You entered your PIN for a fake payment. Real officials never ask for payment via personal UPI links for utility bills.");
    }
  };

  const completeBlock = async () => {
    if (profile) {
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        totalPoints: increment(100),
        'progress.block2': 'completed',
        'progress.block3': 'in-progress',
        badges: Array.from(new Set([...profile.badges, 'upi-safe']))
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

      <div className="bg-white rounded-[3rem] border-2 border-slate-100 shadow-xl overflow-hidden">
        {/* Phone UI */}
        <div className="bg-slate-900 p-4 flex justify-between items-center text-white text-xs font-bold">
          <span>9:41</span>
          <div className="flex gap-1">
            <div className="w-4 h-2 bg-white/20 rounded-sm" />
            <div className="w-4 h-2 bg-white/20 rounded-sm" />
            <div className="w-6 h-2 bg-green-500 rounded-sm" />
          </div>
        </div>

        <div className="p-8 space-y-8 min-h-[500px] flex flex-col">
          {step === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 flex-1">
              <div className="bg-blue-50 p-6 rounded-3xl border-2 border-blue-100">
                <div className="flex items-center gap-3 text-blue-600 mb-2">
                  <Smartphone size={24} />
                  <span className="font-black">New Message</span>
                </div>
                <p className="text-slate-800 font-bold text-lg">
                  "Dear Consumer, your electricity connection will be disconnected tonight at 9:30 PM because your previous month's bill was not updated. Please contact our officer at 9876543210 immediately."
                </p>
              </div>
              <div className="space-y-4">
                <button
                  onClick={() => setStep(1)}
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-blue-700 transition-all"
                >
                  Call the "Officer"
                </button>
                <button
                  onClick={() => {
                    speak("Correct! This is a common scam. Utility companies don't send such threatening messages.");
                    setResult('success');
                  }}
                  className="w-full bg-slate-100 text-slate-600 py-5 rounded-2xl font-black text-xl hover:bg-slate-200 transition-all"
                >
                  Report as Spam
                </button>
              </div>
            </motion.div>
          )}

          {step === 1 && !result && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 flex-1">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <Smartphone size={40} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Calling...</h3>
                  <p className="text-slate-500 font-bold">9876543210</p>
                </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 italic text-slate-600">
                "Hello, this is the Electricity Board. Your bill of ₹5,000 is pending. I am sending you a payment link. Pay now or power will be cut in 10 minutes."
              </div>
              <button
                onClick={() => setStep(2)}
                className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-blue-700 transition-all"
              >
                Open Payment Link
              </button>
            </motion.div>
          )}

          {step === 2 && !result && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 flex-1">
              <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">Paying To</span>
                  <span className="font-black text-slate-900">{receiver}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">Amount</span>
                  <span className="font-black text-3xl text-slate-900">₹{amount}</span>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 text-slate-400 text-sm font-bold">
                    <CreditCard size={18} />
                    <span>HDFC Bank **** 1234</span>
                  </div>
                </div>
              </div>

              {!showPin ? (
                <button
                  onClick={() => setShowPin(true)}
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-3"
                >
                  Proceed to Pay
                  <Send size={20} />
                </button>
              ) : (
                <div className="space-y-4">
                  <label className="block text-center font-black text-slate-900">ENTER 4-DIGIT UPI PIN</label>
                  <div className="flex justify-center gap-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className={cn(
                        "w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-black",
                        pin.length >= i ? "border-blue-600 bg-blue-50" : "border-slate-200"
                      )}>
                        {pin.length >= i ? '•' : ''}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '✓'].map((n, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          if (n === '✓') handlePinSubmit();
                          else if (typeof n === 'number' && pin.length < 4) setPin(p => p + n);
                        }}
                        className="h-14 bg-slate-50 rounded-xl font-black text-xl hover:bg-slate-100"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6 flex-1 flex flex-col justify-center">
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
                  ? "Great job! You recognized the threat and didn't fall for the pressure tactic."
                  : "You lost ₹5,000. Remember: Never enter your UPI PIN to pay for bills via links sent on SMS or WhatsApp."}
              </p>
              <button
                onClick={completeBlock}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xl hover:bg-slate-800 transition-all"
              >
                Continue
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
