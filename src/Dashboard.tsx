import React, { useEffect } from 'react';
import { useAuth } from './AuthContext';
import { motion } from 'motion/react';
import { ShieldAlert, Trophy, Star, ChevronRight, Play, Volume2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useVoice } from './hooks/useVoice';

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Dashboard() {
  const { profile, t } = useAuth();
  const { speak } = useVoice();

  useEffect(() => {
    if (profile) {
      speak(t('welcome', { name: profile.name }));
    }
  }, []);

  if (!profile) return null;

  const completedCount = Object.values(profile.progress).filter(s => s === 'completed').length;

  return (
    <div className="space-y-8">
      {/* Warning of the Day */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-red-50 border-2 border-red-100 rounded-3xl p-6 flex items-start gap-4 relative"
      >
        <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 flex-shrink-0">
          <ShieldAlert size={24} />
        </div>
        <div className="flex-1">
          <h3 className="text-red-900 font-bold text-lg mb-1">{t('warningTitle')}</h3>
          <p className="text-red-700 leading-relaxed">
            {t('warningText')}
          </p>
          <Link to="/help" className="text-red-600 font-bold text-sm mt-2 inline-block hover:underline">
            {t('learnMore')}
          </Link>
        </div>
        <button 
          onClick={() => speak(`${t('warningTitle')}. ${t('warningText')}`)}
          className="p-2 text-red-400 hover:text-red-600 transition-colors"
        >
          <Volume2 size={20} />
        </button>
      </motion.div>

      {/* User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
              <Trophy size={20} />
            </div>
            <span className="text-slate-500 font-medium">{t('totalPoints')}</span>
          </div>
          <div className="text-4xl font-black text-slate-900">{profile.totalPoints}</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
              <Star size={20} />
            </div>
            <span className="text-slate-500 font-medium">{t('badgesEarned')}</span>
          </div>
          <div className="text-4xl font-black text-slate-900">{profile.badges.length}/5</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
              <Play size={20} />
            </div>
            <span className="text-slate-500 font-medium">{t('progress')}</span>
          </div>
          <div className="text-4xl font-black text-slate-900">{completedCount}/5</div>
        </div>
      </div>

      {/* Special Feature: KBC Quiz */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl shadow-blue-100"
      >
        <div className="space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-1.5 rounded-full text-sm font-bold backdrop-blur-sm">
            <Trophy size={16} />
            {t('kbcTitle')}
          </div>
          <h2 className="text-3xl font-black">{t('kbcTitle')}</h2>
          <p className="text-blue-100 text-lg max-w-md">
            {t('kbcDesc')}
          </p>
          <Link
            to="/quiz"
            className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-2xl font-black text-lg hover:bg-blue-50 transition-all shadow-lg"
          >
            Play Now
            <ArrowRight size={20} />
          </Link>
        </div>
        <div className="text-8xl animate-pulse">💰</div>
      </motion.div>

      {/* Learning Journey */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900">{t('learningJourney')}</h2>
          <button 
            onClick={() => speak(`${t('learningJourney')}. ${t('progress')}: ${completedCount} / 5`)}
            className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
          >
            <Volume2 size={20} />
          </button>
        </div>
        
        <div className="space-y-6 relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-1 bg-slate-100 -z-0" />

          {[
            { id: 'block1', title: 'Bank Call & OTP Safety', icon: '🏦', status: profile.progress.block1 },
            { id: 'block2', title: 'UPI & Payment Scams', icon: '💳', status: profile.progress.block2 },
            { id: 'block3', title: 'Fake Police & Digital Arrest', icon: '👮', status: profile.progress.block3 },
            { id: 'block4', title: 'Fake KYC & Aadhaar Cloning', icon: '🆔', status: profile.progress.block4 },
            { id: 'block5', title: 'Investment & Lottery Frauds', icon: '💰', status: profile.progress.block5 },
          ].map((block, index) => (
            <div key={block.id} className="flex items-center gap-6 relative z-10">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm transition-all",
                block.status === 'completed' ? "bg-green-500 text-white" : 
                "bg-blue-600 text-white ring-4 ring-blue-100"
              )}>
                {block.status === 'completed' ? '✓' : block.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg text-slate-900">{block.title}</h4>
                <p className="text-slate-500 text-sm">
                  {block.status === 'completed' ? t('completed') : t('upNext')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => speak(`${block.title}. ${block.status === 'completed' ? t('completed') : t('upNext')}`)}
                  className="p-2 text-slate-300 hover:text-blue-600 transition-colors"
                >
                  <Volume2 size={18} />
                </button>
                <Link to={`/learn/${block.id}`} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                  <ChevronRight className="text-slate-400" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
