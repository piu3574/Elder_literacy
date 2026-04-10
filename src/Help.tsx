import React, { useEffect } from 'react';
import { Phone, ExternalLink, ShieldAlert, AlertCircle, HelpCircle, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useVoice } from './hooks/useVoice';
import { useAuth } from './AuthContext';

export default function Help() {
  const { speak } = useVoice();
  const { profile, t } = useAuth();

  useEffect(() => {
    speak(`${t('help')}. ${t('emergencyTitle')} and what to do if you've been scammed.`);
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-black text-slate-900 mb-2">{t('help')}</h1>
          <p className="text-slate-600 text-lg">{t('emergencyTitle')} and what to do if you've been scammed</p>
        </div>
        <button 
          onClick={() => speak(`${t('help')}. ${t('emergencyTitle')} and what to do if you've been scammed.`)}
          className="p-3 bg-white border-2 border-slate-100 rounded-2xl text-blue-600 hover:bg-blue-50 transition-colors"
        >
          <Volume2 size={24} />
        </button>
      </header>

      {/* Emergency Contact */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-red-600 text-white p-8 rounded-[2.5rem] shadow-xl shadow-red-100 flex flex-col items-center text-center space-y-6 relative"
      >
        <button 
          onClick={() => speak(`${t('emergencyTitle')}. Call 1930 immediately.`)}
          className="absolute top-6 right-6 p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors"
        >
          <Volume2 size={24} />
        </button>
        <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center">
          <ShieldAlert size={48} />
        </div>
        <div>
          <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">{t('emergencyTitle')}</h2>
          <div className="text-6xl font-black mb-4 tracking-tighter">1930</div>
          <p className="text-red-100 text-lg max-w-md mx-auto">
            {t('helpline')}. If you've been scammed, call this number immediately.
          </p>
        </div>
        <a
          href="tel:1930"
          className="bg-white text-red-600 px-12 py-5 rounded-2xl font-black text-2xl hover:bg-red-50 transition-all shadow-lg"
        >
          {t('tapToCall')}
        </a>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* What to do */}
        <section className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between text-red-600">
            <div className="flex items-center gap-3">
              <AlertCircle size={32} />
              <h3 className="text-2xl font-black">{t('scammedTitle')}</h3>
            </div>
            <button 
              onClick={() => speak(`${t('scammedTitle')}. Steps to take: Call 1930, Block Cards, Change Passwords, Report Online.`)}
              className="p-2 text-slate-300 hover:text-red-600 transition-colors"
            >
              <Volume2 size={20} />
            </button>
          </div>
          
          <div className="space-y-4">
            {[
              { title: 'Call 1930', desc: t('helpline') },
              { title: 'Block Cards', desc: 'Call your bank immediately to freeze accounts' },
              { title: 'Change Passwords', desc: 'Update all your online account passwords' },
              { title: 'Report Online', desc: 'File a complaint at cybercrime.gov.in' },
            ].map((step, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-900 font-black shrink-0">
                  {i + 1}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{step.title}</h4>
                  <p className="text-slate-500 text-sm">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Useful Links */}
        <section className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between text-blue-600">
            <div className="flex items-center gap-3">
              <HelpCircle size={32} />
              <h3 className="text-2xl font-black">{t('usefulLinks')}</h3>
            </div>
            <button 
              onClick={() => speak(t('usefulLinks'))}
              className="p-2 text-slate-300 hover:text-blue-600 transition-colors"
            >
              <Volume2 size={20} />
            </button>
          </div>

          <div className="space-y-3">
            {[
              { name: 'National Cyber Crime Portal', url: 'https://cybercrime.gov.in' },
              { name: 'UIDAI Official (Aadhaar)', url: 'https://uidai.gov.in' },
              { name: 'RBI Consumer Awareness', url: 'https://rbi.org.in' },
              { name: 'Check Local Cyber Cells', url: 'https://cybercrime.gov.in/Webform/Crime_Cells.aspx' },
            ].map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all group"
              >
                <span className="font-bold">{link.name}</span>
                <ExternalLink size={18} className="text-slate-300 group-hover:text-blue-600" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
