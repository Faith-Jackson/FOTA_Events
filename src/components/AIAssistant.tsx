import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Cpu, Sparkles, RefreshCw, X } from 'lucide-react';
import { FOTAEvent } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  triggerEvent: FOTAEvent | null;
}

export default function AIAssistant({ isOpen, onClose, triggerEvent }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Greetings, beloved visitor! I am FOTA AI. I am here to help you navigate our upcoming assemblies, help register your RSVPs, provide service timings, or answer questions about foundational biblical truths taught here by Reverend Yomi Kasali. How can I serve your spiritual queries today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    "What are your service times?",
    "Tell me about the Leadership Retreat.",
    "Original Scripture Study details?"
  ];

  // Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const historyToSend = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          chatHistory: historyToSend
        })
      });

      if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) {
        throw new Error("AI Chat request failed with status " + res.status);
      }

      const data = await res.json();
      
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: data.reply || "I apologize, some spiritual connection delays occurred. Please try asking again!"
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: 'model',
          text: "I experienced some minor routing disruptions. Regular Sunday services are at 9:35 AM at FOTA Main Sanctuary, and Wednesday Bible Studies are at 6:00 PM! Please reach out to our team in the Join section if you need more assistance."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // If a context event is triggered, automatically send it
  useEffect(() => {
    if (triggerEvent && isOpen) {
      const query = `Please tell me more about: "${triggerEvent.title}". Give details of the schedule: ${triggerEvent.date} at ${triggerEvent.time}, location: ${triggerEvent.location}, and the spiritual focus of this event.`;
      
      // To prevent spamming, we only send if the last message is not already explaining this specific event
      const alreadyHasQuery = messages.some(m => m.text.includes(triggerEvent.title));
      if (!alreadyHasQuery) {
        handleSend(query);
      }
    }
  }, [triggerEvent, isOpen]);

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'model',
        text: "I am refreshed and ready to guide you. Feel free to ask details about our upcoming services or theological study groups!"
      }
    ]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ type: "spring", stiffness: 260, damping: 25 }}
          className="fixed sm:bottom-6 sm:right-6 bottom-20 right-4 left-4 sm:left-auto sm:w-96 w-auto h-[480px] sm:h-[550px] backdrop-blur-2xl bg-slate-950/95 border border-black/5 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col text-slate-900 dark:text-white z-50" 
          id="chat_root_panel"
        >
          {/* Bot Chat Header */}
          <div className="bg-[#0c111e]/90 border-b border-black/5 dark:border-white/10 p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-left">
              <div className="h-9 w-9 rounded-xl bg-blue-500/15 flex items-center justify-center border border-blue-500/30">
                <Cpu className="h-4.5 w-4.5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-xs flex items-center gap-1.5 leading-none">
                  FOTA
                  <span className="inline-flex items-center rounded-full bg-blue-500/10 px-1.5 py-0.5 text-[8px] font-bold text-blue-400 uppercase tracking-widest leading-none border border-blue-500/20">
                    AI
                  </span>
                </h3>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">Powered by Groq &bull; Realtime Event Info</span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button 
                onClick={clearChat}
                title="Clear Context"
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white hover:bg-black/10 dark:bg-white/10 rounded-lg transition cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <button 
                onClick={onClose}
                title="Close chat"
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-400 hover:bg-black/10 dark:bg-white/10 rounded-lg transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Port */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-200/50 dark:bg-black/20" ref={scrollRef}>
            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const isBot = m.role === 'model';
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`text-left max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isBot 
                        ? 'bg-black/10 dark:bg-white/10 text-slate-800 dark:text-slate-100 border border-white/5 rounded-tl-none font-sans shadow-md' 
                        : 'bg-gradient-to-r from-blue-600 to-indigo-700 text-slate-900 dark:text-white rounded-tr-none font-medium'
                    }`}>
                      {isBot && (
                        <div className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wider text-blue-400 mb-0.5">
                          <Sparkles className="h-2.5 w-2.5" />
                          FOTA Guide
                        </div>
                      )}
                      <p className="whitespace-pre-line">{m.text}</p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {loading && (
              <div className="flex justify-start">
                <div className="bg-black/10 dark:bg-white/10 border border-white/5 rounded-2xl rounded-tl-none px-3.5 py-2.5 text-xs shadow-md flex items-center space-x-2 text-slate-600 dark:text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce"></span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium pl-1">Gathering truth...</span>
                </div>
              </div>
            )}
          </div>

          {/* Suggested Queries */}
          <div className="p-2.5 bg-black/5 dark:bg-white/5 border-t border-black/5 dark:border-white/10">
            <div className="flex gap-1 overflow-x-auto scrollbar-none pb-0.5">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="text-[9px] font-bold uppercase tracking-wider rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 text-slate-600 dark:text-slate-300 border border-black/5 dark:border-white/10 px-2.5 py-1.5 transition text-left shrink-0 cursor-pointer whitespace-nowrap"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Input Area */}
          <div className="p-3 border-t border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Ask about scripture or event registration..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 rounded-xl bg-black/30 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500 placeholder-slate-400"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-650 hover:from-blue-600 hover:to-indigo-750 disabled:opacity-40 text-slate-900 dark:text-white p-2.5 transition shrink-0 flex items-center justify-center cursor-pointer shadow-md"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
