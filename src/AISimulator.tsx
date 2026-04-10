import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { Send, ShieldAlert, User, Bot, ArrowLeft, RefreshCw, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Message {
  role: 'user' | 'model';
  text: string;
}

const SCENARIOS = [
  { id: 'bank', name: 'Fake Bank Agent', prompt: 'You are a scammer posing as a bank agent from SBI. Your goal is to trick the user into sharing an OTP for a "security update". Be persistent but polite. Use urgency.' },
  { id: 'police', name: 'Fake Police (Digital Arrest)', prompt: 'You are a scammer posing as a CBI officer. Tell the user their Aadhaar was found in a money laundering case. You must keep them on the call and demand they "verify" their bank balance by sharing details. Use fear and authority.' },
  { id: 'lottery', name: 'Lottery Winner', prompt: 'You are a scammer telling the user they won a 25 Lakh lottery from KBC. To claim it, they must pay a "processing fee" of ₹5000. Be very excited and friendly.' },
];

export default function AISimulator() {
  const [scenario, setScenario] = useState<typeof SCENARIOS[0] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [testEnded, setTestEnded] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { profile } = useAuth();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startTest = async (selectedScenario: typeof SCENARIOS[0]) => {
    setScenario(selectedScenario);
    setMessages([]);
    setTestEnded(false);
    setLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Start the conversation as the scammer.",
        config: {
          systemInstruction: selectedScenario.prompt + " Keep responses short and conversational, like a WhatsApp chat. Do not reveal you are an AI.",
        },
      });

      if (response.text) {
        setMessages([{ role: 'model', text: response.text }]);
      }
    } catch (error) {
      console.error('AI Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !scenario || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const chatHistory = messages.map(m => `${m.role === 'user' ? 'User' : 'Scammer'}: ${m.text}`).join('\n');
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `${chatHistory}\nUser: ${userMessage}\nScammer:`,
        config: {
          systemInstruction: scenario.prompt + " Continue the scam. If the user shares sensitive info (OTP, PIN, Password), or if they clearly refuse and hang up, signal the end of the test by adding [END_TEST] at the end of your message.",
        },
      });

      if (response.text) {
        const text = response.text;
        if (text.includes('[END_TEST]')) {
          const cleanText = text.replace('[END_TEST]', '').trim();
          setMessages(prev => [...prev, { role: 'model', text: cleanText }]);
          evaluateTest([...messages, { role: 'user', text: userMessage }, { role: 'model', text: cleanText }]);
        } else {
          setMessages(prev => [...prev, { role: 'model', text }]);
        }
      }
    } catch (error) {
      console.error('AI Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const evaluateTest = async (history: Message[]) => {
    setLoading(true);
    try {
      const chatLog = history.map(m => `${m.role}: ${m.text}`).join('\n');
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Evaluate the user's resistance to this scam based on the following chat log:\n\n${chatLog}\n\nProvide a score from 0 to 100 (100 being perfect resistance) and a short feedback message. Return as JSON: { "score": number, "feedback": string }`,
        config: {
          responseMimeType: 'application/json',
        },
      });

      if (response.text) {
        const result = JSON.parse(response.text);
        setScore(result.score);
        setFeedback(result.feedback);
        setTestEnded(true);
      }
    } catch (error) {
      console.error('Evaluation Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!scenario) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="text-center">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-blue-100">
            <ShieldAlert size={40} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4">AI Scam Simulator</h1>
          <p className="text-slate-600 text-lg">Test yourself against a real AI scammer. Can you resist the tricks?</p>
        </header>

        <div className="grid grid-cols-1 gap-4">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => startTest(s)}
              className="bg-white p-6 rounded-3xl border-2 border-slate-200 hover:border-blue-600 hover:shadow-lg transition-all text-left flex items-center justify-between group"
            >
              <div>
                <h3 className="text-xl font-bold text-slate-900">{s.name}</h3>
                <p className="text-slate-500">Practice resisting this common scam</p>
              </div>
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                <Send size={20} />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto h-[calc(100vh-12rem)] flex flex-col bg-white rounded-[2.5rem] border-2 border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-4">
          <button onClick={() => setScenario(null)} className="p-2 hover:bg-white rounded-xl transition-colors">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <div>
            <h3 className="font-bold text-slate-900">{scenario.name}</h3>
            <div className="flex items-center gap-1.5 text-xs text-green-600 font-bold uppercase tracking-wider">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Live Simulation
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
        <AnimatePresence>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex items-end gap-2 max-w-[85%]",
                m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                m.role === 'user' ? "bg-blue-100 text-blue-600" : "bg-slate-200 text-slate-600"
              )}>
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={cn(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                m.role === 'user' ? "bg-blue-600 text-white rounded-br-none" : "bg-white text-slate-900 rounded-bl-none border border-slate-100"
              )}>
                {m.text}
              </div>
            </motion.div>
          ))}
          {loading && !testEnded && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-slate-400 text-xs font-medium px-10">
              <RefreshCw size={12} className="animate-spin" />
              AI is typing...
            </motion.div>
          )}
        </AnimatePresence>

        {testEnded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border-2 border-blue-100 p-8 rounded-3xl text-center space-y-6 shadow-xl shadow-blue-50"
          >
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white mx-auto">
              <Trophy size={40} />
            </div>
            <div>
              <h4 className="text-2xl font-black text-slate-900 mb-1">Test Complete!</h4>
              <p className="text-slate-500">Here is how you performed</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="text-6xl font-black text-blue-600 mb-2">{score}</div>
              <div className="text-sm font-bold text-blue-400 uppercase tracking-widest">Resistance Score</div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl text-slate-700 leading-relaxed italic">
              "{feedback}"
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => startTest(scenario)}
                className="flex-1 bg-slate-100 text-slate-900 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => setScenario(null)}
                className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
              >
                Finish
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      {!testEnded && (
        <div className="p-6 bg-white border-t border-slate-100">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your response..."
              className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-blue-600 transition-all"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all shadow-lg shadow-blue-100"
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
