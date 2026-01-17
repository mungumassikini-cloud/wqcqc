
import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../supabase';
import { aiService } from '../services/aiService';
import { Message, UserProfile } from '../types';

interface ChatInterfaceProps {
  user: UserProfile;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user }) => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: `### OMNIGENIUS AI v2.5\nSystème initialisé par **Benit Madimba**. Prêt pour une analyse de haut niveau. Comment puis-je vous surpasser aujourd'hui, **${user.username}** ?`, 
      timestamp: Date.now() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const result = await aiService.generateResponse([...messages, userMessage]);
      
      const aiMessage: Message = {
        role: 'assistant',
        content: result.content,
        reasoning_details: result.reasoning,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      const errorMessage = error.message?.includes("API_KEY") 
        ? "Clé API non configurée sur Netlify." 
        : "Le serveur d'excellence est momentanément saturé.";

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `**Alerte Système OMNIGENIUS**\n\nUne défaillance technique est survenue.\n*Cause : ${errorMessage}*\n\n> Vérifiez les logs de console ou contactez l'ingénieur Benit Madimba.`,
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#020617] text-gray-100 overflow-hidden font-sans selection:bg-blue-500/30">
      {/* Sidebar - Look Premium */}
      <div className="hidden md:flex flex-col w-80 bg-black/60 border-r border-blue-500/10 backdrop-blur-3xl relative">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none"></div>
        <div className="p-10 relative">
          <h1 className="text-3xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500">
            OMNIGENIUS
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
            <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-[0.4em]">
              BY BENIT MADIMBA
            </p>
          </div>
        </div>
        
        <div className="flex-1 px-6 space-y-4">
          <button 
            onClick={() => window.location.reload()}
            className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-2xl bg-gradient-to-r from-white/5 to-white/[0.02] border border-white/10 hover:border-blue-500/50 hover:bg-white/10 transition-all group"
          >
            <span className="text-blue-400 group-hover:rotate-90 transition-transform">✦</span>
            <span className="text-sm font-bold tracking-tight">Nouvelle Pensée</span>
          </button>
        </div>

        <div className="p-8">
          <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center font-black text-xl shadow-2xl shadow-blue-500/20">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{user.username}</p>
                <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest">Premium Elite</p>
              </div>
            </div>
            <button 
              onClick={() => supabase.auth.signOut()}
              className="w-full py-3 text-xs font-black text-gray-500 hover:text-red-400 border border-white/5 rounded-xl hover:bg-red-500/5 transition-all uppercase tracking-tighter"
            >
              Déconnexion du Système
            </button>
          </div>
        </div>
      </div>

      {/* Main Interface */}
      <div className="flex-1 flex flex-col relative bg-[#020617]">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-16 scroll-smooth">
          <div className="max-w-4xl mx-auto space-y-12">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-fade-in`}>
                <div className={`flex gap-6 max-w-[92%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shadow-2xl transition-transform hover:scale-110 ${
                    msg.role === 'user' ? 'bg-indigo-600 ring-4 ring-indigo-500/20' : 'bg-gray-900 border border-blue-500/30 ring-4 ring-blue-500/5'
                  }`}>
                    {msg.role === 'user' ? user.username.charAt(0).toUpperCase() : 'Ω'}
                  </div>
                  <div className="space-y-4">
                    {msg.reasoning_details && (
                      <div className="bg-blue-600/10 border-l-2 border-blue-500/40 rounded-r-2xl p-6 text-[13px] text-blue-300/90 leading-relaxed shadow-inner animate-fade-in">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="w-4 h-[1px] bg-blue-500/50"></span>
                          <span className="font-black uppercase tracking-[0.2em] text-[10px] text-blue-500">Logique OMNIGENIUS</span>
                        </div>
                        {msg.reasoning_details}
                      </div>
                    )}
                    <div className={`p-7 rounded-[2rem] shadow-2xl ${
                      msg.role === 'user' 
                        ? 'bg-gradient-to-br from-indigo-600/30 to-blue-600/20 border border-indigo-500/30 text-white rounded-tr-none' 
                        : 'bg-white/[0.04] border border-white/10 text-gray-100 rounded-tl-none backdrop-blur-sm'
                    }`}>
                      <div className="prose prose-invert prose-blue prose-sm md:prose-base max-w-none whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-600 font-bold px-2">{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex items-start gap-6 animate-pulse">
                <div className="shrink-0 w-11 h-11 rounded-2xl bg-gray-900 border border-blue-500/20 flex items-center justify-center font-black text-sm text-blue-500">Ω</div>
                <div className="flex gap-2 p-6 bg-white/[0.03] border border-white/10 rounded-[2rem] rounded-tl-none">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-bounce"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Futuristic Input Area */}
        <div className="p-8 md:p-12 relative">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSendMessage} className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-[2.5rem] blur opacity-20 group-focus-within:opacity-40 transition-opacity"></div>
              <div className="relative flex items-center gap-4 bg-[#0a0f1e] border border-white/10 rounded-[2.2rem] p-2 pr-4 shadow-3xl">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Échangez avec l'excellence de Benit Madimba..."
                  disabled={isTyping}
                  className="flex-1 bg-transparent border-none px-8 py-5 focus:outline-none text-lg text-white placeholder-gray-600 font-medium"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="w-14 h-14 shrink-0 bg-blue-600 rounded-[1.8rem] flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-30 shadow-xl shadow-blue-500/20"
                >
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </form>
            <div className="mt-6 flex justify-between items-center px-8 opacity-40">
               <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.4em]">Engineered by Benit Madimba | 2025</p>
               <div className="h-1 w-1 rounded-full bg-blue-500"></div>
               <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em]">OpenRouter GPT-OSS 120B</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
