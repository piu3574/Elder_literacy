import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, ThumbsUp, MessageSquare, Plus, CheckCircle, MapPin, Clock, Volume2, Trophy, Medal } from 'lucide-react';
import { db, collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, increment, limit } from './lib/firebase';
import { useAuth } from './AuthContext';
import { ScamReport, UserProfile } from './types';
import { useVoice } from './hooks/useVoice';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Community() {
  const [reports, setReports] = useState<ScamReport[]>([]);
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);
  const [activeTab, setActiveTab] = useState<'reports' | 'leaderboard'>('reports');
  const [showForm, setShowForm] = useState(false);
  const [newReport, setNewReport] = useState({ type: 'otp', description: '', location: '' });
  const { profile, t } = useAuth();
  const { speak } = useVoice();

  useEffect(() => {
    // Fetch reports
    const qReports = query(collection(db, 'reports'), orderBy('timestamp', 'desc'));
    const unsubscribeReports = onSnapshot(qReports, (snapshot) => {
      const reportsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ScamReport[];
      setReports(reportsData);
    });

    // Fetch leaderboard
    const qLeaderboard = query(
      collection(db, 'users_public'), 
      orderBy('quizHighScore', 'desc'),
      limit(10)
    );
    const unsubscribeLeaderboard = onSnapshot(qLeaderboard, (snapshot) => {
      const leaderboardData = snapshot.docs.map(doc => ({
        ...doc.data()
      })) as UserProfile[];
      setLeaderboard(leaderboardData.filter(u => u.quizHighScore !== undefined));
    });

    return () => {
      unsubscribeReports();
      unsubscribeLeaderboard();
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'reports') {
      speak(`${t('communitySiren')}. ${t('reportDesc')}`);
    } else {
      speak(t('leaderboard'));
    }
  }, [activeTab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newReport.description) return;

    try {
      await addDoc(collection(db, 'reports'), {
        authorUid: profile.uid,
        authorName: profile.name,
        type: newReport.type,
        description: newReport.description,
        location: newReport.location,
        timestamp: new Date(),
        upvotes: 0,
        verified: false
      });
      setShowForm(false);
      setNewReport({ type: 'otp', description: '', location: '' });
    } catch (error) {
      console.error('Error adding report:', error);
    }
  };

  const handleUpvote = async (reportId: string) => {
    const reportRef = doc(db, 'reports', reportId);
    await updateDoc(reportRef, {
      upvotes: increment(1)
    });
  };

  return (
    <div className="space-y-8">
      <header className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex justify-between items-start flex-1">
            <div>
              <h1 className="text-4xl font-black text-slate-900 mb-2">{t('communitySiren')}</h1>
              <p className="text-slate-600 text-lg">{t('reportDesc')}</p>
            </div>
            <button 
              onClick={() => speak(`${t('communitySiren')}. ${t('reportDesc')}`)}
              className="p-3 bg-white border-2 border-slate-100 rounded-2xl text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <Volume2 size={24} />
            </button>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            <Plus size={20} />
            {t('reportScam')}
          </button>
        </div>

        <div className="flex p-1.5 bg-slate-100 rounded-2xl w-full md:w-fit">
          <button
            onClick={() => setActiveTab('reports')}
            className={cn(
              "flex-1 md:flex-none px-8 py-3 rounded-xl font-bold transition-all",
              activeTab === 'reports' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            {t('scamAlerts')}
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={cn(
              "flex-1 md:flex-none px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
              activeTab === 'leaderboard' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Trophy size={18} />
            {t('leaderboard')}
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'reports' ? (
          <motion.div
            key="reports"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Report Form and Reports List */}
            <AnimatePresence>
              {showForm && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white p-8 rounded-[2.5rem] border-2 border-blue-100 shadow-xl shadow-blue-50 space-y-6 mb-8"
                >
                  <h3 className="text-2xl font-bold text-slate-900">New Scam Report</h3>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Scam Type</label>
                        <select
                          value={newReport.type}
                          onChange={(e) => setNewReport({ ...newReport, type: e.target.value })}
                          className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-600 outline-none transition-all"
                        >
                          <option value="otp">OTP / PIN Safety</option>
                          <option value="upi">UPI / Payment Scam</option>
                          <option value="police">Fake Police / Arrest</option>
                          <option value="kyc">Fake KYC / Aadhaar</option>
                          <option value="investment">Investment / Lottery</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Location (Optional)</label>
                        <input
                          type="text"
                          placeholder="City, State"
                          value={newReport.location}
                          onChange={(e) => setNewReport({ ...newReport, location: e.target.value })}
                          className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-600 outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Description</label>
                      <textarea
                        rows={4}
                        placeholder="What happened? How did they contact you?"
                        value={newReport.description}
                        onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-600 outline-none transition-all resize-none"
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="flex-1 bg-slate-100 text-slate-900 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                      >
                        Submit Report
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {reports.map((report) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-200 transition-all group"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
                      <ShieldAlert size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 uppercase tracking-wide text-sm">
                          {report.type.toUpperCase()} SCAM ALERT
                        </span>
                        {report.verified && (
                          <div className="flex items-center gap-1 bg-green-50 text-green-600 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                            <CheckCircle size={10} />
                            Verified
                          </div>
                        )}
                      </div>
                      <div className="text-slate-400 text-xs font-medium flex items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1"><Clock size={12} /> {new Date(report.timestamp?.seconds * 1000 || Date.now()).toLocaleDateString()}</span>
                        {report.location && <span className="flex items-center gap-1"><MapPin size={12} /> {report.location}</span>}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => speak(`${report.type} scam alert. ${report.description}`)}
                    className="p-2 text-slate-300 hover:text-blue-600 transition-colors"
                  >
                    <Volume2 size={20} />
                  </button>
                </div>

                <p className="text-slate-700 leading-relaxed mb-6 text-lg">
                  {report.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <div className="text-slate-400 text-sm font-medium">
                    Reported by <span className="text-slate-900 font-bold">{report.authorName}</span>
                  </div>
                  <button
                    onClick={() => handleUpvote(report.id)}
                    className="flex items-center gap-2 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-4 py-2 rounded-xl transition-all font-bold"
                  >
                    <ThumbsUp size={18} />
                    {report.upvotes}
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-[2.5rem] border-2 border-slate-100 shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b-2 border-slate-100">
                    <th className="px-8 py-5 font-black text-slate-500 uppercase tracking-wider text-sm">{t('rank')}</th>
                    <th className="px-8 py-5 font-black text-slate-500 uppercase tracking-wider text-sm">{t('user')}</th>
                    <th className="px-8 py-5 font-black text-slate-500 uppercase tracking-wider text-sm text-right">{t('score')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {leaderboard.map((user, index) => (
                    <tr key={user.uid} className={cn(
                      "group transition-colors hover:bg-blue-50/30",
                      user.uid === profile?.uid && "bg-blue-50/50"
                    )}>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          {index === 0 && <Medal className="text-amber-400" size={24} />}
                          {index === 1 && <Medal className="text-slate-400" size={24} />}
                          {index === 2 && <Medal className="text-amber-700" size={24} />}
                          {index > 2 && <span className="w-6 text-center font-black text-slate-400">{index + 1}</span>}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-black text-xl">
                            {user.name[0]}
                          </div>
                          <div>
                            <p className="font-black text-slate-900">{user.name}</p>
                            <p className="text-slate-400 text-xs font-medium">Cyber Guardian</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-2xl font-black text-blue-600">{user.quizHighScore}</span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('score')}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
