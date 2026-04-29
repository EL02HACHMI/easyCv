import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Loader2 } from 'lucide-react';
import { apiAIAssistant } from '../lib/api';

const SUGGESTIONS = [
  "Comment améliorer mon profil ?",
  "Quelles compétences ajouter ?",
  "Comment passer les filtres ATS ?",
  "Aide-moi à rédiger une expérience"
];

const AIAssistant = ({ cv }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Bonjour ! Je suis Alex, votre coach CV. Je peux vous aider à rédiger, optimiser et améliorer votre CV. Comment puis-je vous aider ?" }
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const sessionRef = useRef(`session_${Date.now()}`);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || busy) return;
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setInput('');
    setBusy(true);
    try {
      const ctx = cv ? {
        jobTitle: cv.contact?.jobTitle,
        profile: cv.profile,
        experiences: cv.experiences,
        skills: cv.skills,
      } : null;
      const res = await apiAIAssistant(sessionRef.current, msg, ctx);
      setMessages((m) => [...m, { role: 'assistant', text: res.text || '...' }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', text: "Désolé, une erreur est survenue. Réessayez." }]);
    } finally {
      setBusy(false);
    }
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full text-white shadow-2xl flex items-center justify-center hover:scale-105 transition"
          style={{ background: '#2680EB' }}
          aria-label="Assistant IA"
        >
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white" />
          <MessageCircle size={22} />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-40 w-[360px] max-w-[calc(100vw-2rem)] h-[520px] rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-100" style={{ background: 'linear-gradient(135deg, #2680EB 0%, #1659B1 100%)' }}>
            <div className="flex items-center gap-2 text-white">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <div>
                <p className="font-semibold text-sm">Alex — Coach CV</p>
                <p className="text-[11px] opacity-80 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> En ligne
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/90 hover:text-white p-1" aria-label="Fermer">
              <X size={18} />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                }`} style={m.role === 'user' ? { background: '#2680EB' } : {}}>
                  {m.text.split('\n').map((line, idx) => <p key={idx}>{line}</p>)}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-slate-500 text-sm flex items-center gap-2">
                  <Loader2 className="animate-spin" size={14} /> Alex réfléchit...
                </div>
              </div>
            )}
            {messages.length <= 1 && (
              <div className="pt-3 space-y-2">
                <p className="text-[11px] text-slate-500 px-1">Suggestions :</p>
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => send(s)}
                    className="w-full text-left text-[12.5px] px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 border-t border-slate-100 bg-white">
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                placeholder="Posez votre question..."
                rows={1}
                className="flex-1 resize-none px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500 max-h-24"
              />
              <button
                onClick={() => send()}
                disabled={!input.trim() || busy}
                className="h-10 w-10 rounded-xl text-white flex items-center justify-center disabled:opacity-50"
                style={{ background: '#2680EB' }}
              >
                {busy ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;
