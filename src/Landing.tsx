import React, { useEffect } from 'react';
import { Shield, ArrowRight, Globe, Volume2 } from 'lucide-react';
import { auth, signInWithPopup, googleProvider } from './lib/firebase';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useVoice } from './hooks/useVoice';

export default function Landing() {
  const navigate = useNavigate();
  const { speak } = useVoice();

  const [error, setError] = React.useState<string | null>(null);

  useEffect(() => {
    speak("The Guardian Path. Practice digital tasks. Stay safe. No real money is used. Learn in a safe environment.");
  }, []);

  const handleLogin = async (lang: 'en' | 'hi') => {
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        // We'll let the AuthContext handle the profile creation, 
        // but we can store the language preference in localStorage temporarily
        // so AuthContext can pick it up for new users.
        localStorage.setItem('preferred_lang', lang);
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error('Login failed', err);
      if (err.code === 'auth/unauthorized-domain') {
        setError("This domain is not authorized in Firebase. Please add 'localhost' and your app URL to the Authorized Domains list in Firebase Console.");
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError("Login popup was closed. Please try again.");
      } else {
        setError("Login failed: " + (err.message || "Unknown error"));
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl"
      >
        {error && (
          <div className="mb-8 p-4 bg-red-50 border-2 border-red-100 rounded-2xl text-red-600 font-bold">
            {error}
          </div>
        )}
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-8 shadow-xl shadow-blue-200 relative">
          <Shield size={40} />
          <button 
            onClick={() => speak("The Guardian Path. Practice digital tasks. Stay safe. No real money is used. Learn in a safe environment.")}
            className="absolute -right-12 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-blue-600 transition-colors"
          >
            <Volume2 size={24} />
          </button>
        </div>
        
        <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight">
          The Guardian Path
        </h1>
        
        <p className="text-xl md:text-2xl text-slate-600 mb-12 leading-relaxed">
          Practice digital tasks. Stay safe. <br className="hidden md:block" />
          No real money is used. Learn in a safe environment.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          <button
            onClick={() => handleLogin('en')}
            onMouseEnter={() => speak("Start in English")}
            className="flex items-center justify-center gap-3 bg-blue-600 text-white px-8 py-5 rounded-2xl font-bold text-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 group"
          >
            <Globe size={24} />
            English
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            onClick={() => handleLogin('hi')}
            onMouseEnter={() => speak("हिंदी में शुरू करें")}
            className="flex items-center justify-center gap-3 bg-white border-2 border-slate-200 text-slate-900 px-8 py-5 rounded-2xl font-bold text-xl hover:border-blue-600 hover:text-blue-600 transition-all group"
          >
            🇮🇳 हिंदी (Hindi)
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <p className="text-slate-400 font-medium">
          A digital safety learning platform for everyone
        </p>
      </motion.div>
    </div>
  );
}
