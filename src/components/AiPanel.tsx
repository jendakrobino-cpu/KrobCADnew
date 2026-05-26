import React, { useState, useEffect, useRef } from 'react';
import { X, Bot, Send, Key, Sparkles, RefreshCw, AlertTriangle, User, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import { analyzeProjectWithAi, chatWithAi } from '../utils/aiService';
import type { ChatMessage } from '../utils/aiService';

interface Props {
  open: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}

export default function AiPanel({ open, onClose, onOpenSettings }: Props) {
  const { project } = useStore();
  const language = project.settings.language || 'CZ';
  
  const openaiKey = project.settings.openaiApiKey || '';
  const geminiKey = project.settings.geminiApiKey || '';
  const anthropicKey = project.settings.anthropicApiKey || '';
  const deepseekKey = project.settings.deepseekApiKey || '';
  const activeProvider = project.settings.activeAiProvider || 'openai';
  
  const activeKey = (() => {
    switch (activeProvider) {
      case 'openai': return openaiKey;
      case 'gemini': return geminiKey;
      case 'claude': return anthropicKey;
      case 'deepseek': return deepseekKey;
      default: return '';
    }
  })();
  
  const isDemoMode = !activeKey;

  const [activeTab, setActiveTab] = useState<'chat' | 'audit'>('chat');
  const [animClass, setAnimClass] = useState('translate-x-[-120%] opacity-0 pointer-events-none');

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Audit State
  const [auditResult, setAuditResult] = useState<string>('');
  const [isAuditing, setIsAuditing] = useState(false);

  // Initialize introductory message in Czech
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: `Dobrý den! Jsem Váš **inteligentní elektroinstalační asistent KrobCAD**. 

Pomohu Vám s návrhem elektroinstalace podle **českých norem ČSN** (např. *ČSN 33 2130 ed. 3* o vnitřních elektrických rozvodech nebo *ČSN 33 2000-7-701* o koupelnových zónách).

**O co se zajímáte?** Můžete se mě zeptat na:
- *„Kolik zásuvek má být v kuchyni?“*
- *„Jaké jsou zóny a výšky přístrojů v koupelně?“*
- *„Jaká je standardní výška vypínače od podlahy?“*
`
      }
    ]);
    setAuditResult('');
  }, [project.id]);

  // Drawer animation trigger
  useEffect(() => {
    if (open) {
      setAnimClass('translate-x-0 opacity-100 ease-out duration-300');
    } else {
      setAnimClass('translate-x-[-120%] opacity-0 ease-in duration-200 pointer-events-none');
    }
  }, [open]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isSending) return;

    const userText = inputValue;
    setInputValue('');
    
    // Add user message to log
    const updatedHistory: ChatMessage[] = [...messages, { role: 'user', content: userText }];
    setMessages(updatedHistory);
    setIsSending(true);

    try {
      const response = await chatWithAi(
        project,
        updatedHistory.slice(1), // omit the initial welcome message from the LLM prompt logs if desired, or send all
        userText,
        activeProvider,
        activeKey
      );
      
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (e: any) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Omlouvám se, nepodařilo se vygenerovat odpověď: \`${e?.message || 'Neznámá chyba'}\``
      }]);
    } finally {
      setIsSending(false);
    }
  };

  const handleRunAudit = async () => {
    if (isAuditing) return;
    setIsAuditing(true);
    setAuditResult('');

    try {
      const result = await analyzeProjectWithAi(project, activeProvider, activeKey);
      setAuditResult(result);
    } catch (e: any) {
      setAuditResult(`❌ Chyba při generování auditu: ${e?.message}`);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-start p-0 overflow-hidden pointer-events-none">
      {/* Floating Panel Shell */}
      <div
        className={cn(
          "relative left-[68px] top-[20px] w-[520px] max-w-[calc(100vw-80px)] h-[calc(100vh-40px)] max-h-[calc(100vh-40px)]",
          "bg-[#1A1A1A] border border-[#3A3A3A] rounded-3xl shadow-2xl flex flex-col pointer-events-auto transition-all transform",
          animClass
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#303030] bg-[#222222] rounded-t-3xl shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-[#E8923C]/10 rounded-lg text-[#E8923C]">
              <Bot size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#FFFFFF]">KrobCAD AI Asistent</h2>
              <span className="text-[10px] text-slate-400 font-medium">Chytrá elektro-analýza & ČSN normy</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full transition-colors shrink-0 text-slate-400 hover:bg-[#3D3D3D] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Demo Mode Notice */}
        {isDemoMode && (
          <div className="mx-6 mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-500 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-amber-100">Lokální Demo režim</span>
                <span className="text-[9px] text-slate-400 leading-none">Není zadán API klíč (omezené vzory odpovědí)</span>
              </div>
            </div>
            <button
              onClick={onOpenSettings}
              className="px-2.5 py-1 text-[10px] font-semibold bg-amber-500 hover:bg-amber-600 text-black rounded-lg transition-colors flex items-center gap-1"
            >
              <Key size={10} />
              Zadat klíč
            </button>
          </div>
        )}

        {/* Tab Selector */}
        <div className="px-6 py-3 border-b border-[#303030] flex gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('chat')}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5",
              activeTab === 'chat'
                ? "bg-[#E8923C]/15 border border-[#E8923C]/35 text-[#E8923C]"
                : "bg-[#252525] border border-[#333333] text-slate-400 hover:text-white hover:border-[#444444]"
            )}
          >
            <Send size={12} />
            AI Chat poradna
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5",
              activeTab === 'audit'
                ? "bg-[#E8923C]/15 border border-[#E8923C]/35 text-[#E8923C]"
                : "bg-[#252525] border border-[#333333] text-slate-400 hover:text-white hover:border-[#444444]"
            )}
          >
            <Sparkles size={12} />
            Revizní Audit
          </button>
        </div>

        {/* Active Content Area */}
        <div className="flex-1 flex flex-col min-h-0 bg-[#161616]">
          {activeTab === 'chat' ? (
            <>
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#3A3A3A] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex gap-3 max-w-[85%] rounded-2xl p-3.5 border text-xs leading-relaxed",
                      msg.role === 'user'
                        ? "ml-auto bg-[#E8923C]/10 border-[#E8923C]/30 text-white rounded-br-none"
                        : "bg-[#222222] border-[#303030] text-[#D0D0D0] rounded-bl-none"
                    )}
                  >
                    <div className="shrink-0 p-1 bg-black/20 rounded-md self-start text-[#E8923C]">
                      {msg.role === 'user' ? <User size={13} /> : <Bot size={13} />}
                    </div>
                    <div className="flex-1 space-y-2 prose prose-invert prose-xs max-w-none">
                      {msg.content.split('\n').map((para, i) => {
                        // Render basic bold styling
                        let cleanText = para;
                        const boldRegex = /\*\*(.*?)\*\*/g;
                        const italicsRegex = /\*(.*?)\*/g;
                        
                        let elements: React.ReactNode = cleanText;
                        
                        // extremely basic markdown helper for bold/italics
                        if (cleanText.includes('**') || cleanText.includes('*')) {
                          const parts = cleanText.split(/(\*\*.*?\*\*|\*.*?\*)/g);
                          elements = parts.map((part, pidx) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return <strong key={pidx} className="text-white font-extrabold">{part.slice(2, -2)}</strong>;
                            }
                            if (part.startsWith('*') && part.endsWith('*')) {
                              return <em key={pidx} className="italic text-[#E8923C]">{part.slice(1, -1)}</em>;
                            }
                            return part;
                          });
                        }

                        // Check list bullet points
                        if (para.trim().startsWith('- ')) {
                          return (
                            <div key={i} className="flex gap-2 pl-2">
                              <span>•</span>
                              <span>{cleanText.slice(2)}</span>
                            </div>
                          );
                        }

                        return <p key={i} className="my-1 leading-relaxed">{elements}</p>;
                      })}
                    </div>
                  </div>
                ))}
                
                {isSending && (
                  <div className="flex gap-3 max-w-[50%] rounded-2xl p-3 bg-[#222222] border border-[#303030] text-slate-400 rounded-bl-none">
                    <Bot size={13} className="text-[#E8923C] animate-bounce shrink-0" />
                    <div className="flex gap-1 items-center py-1">
                      <span className="w-1.5 h-1.5 bg-[#E8923C] rounded-full animate-bounce delay-100"></span>
                      <span className="w-1.5 h-1.5 bg-[#E8923C] rounded-full animate-bounce delay-200"></span>
                      <span className="w-1.5 h-1.5 bg-[#E8923C] rounded-full animate-bounce delay-300"></span>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 bg-[#202020] border-t border-[#303030] flex items-end gap-2 shrink-0">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Zeptejte se na normy ČSN..."
                  rows={2}
                  className="flex-1 bg-[#141414] border border-[#3A3A3A] focus:border-[#E8923C] rounded-xl p-2.5 text-xs text-white placeholder-slate-500 outline-none resize-none transition-colors"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isSending}
                  className="p-3 rounded-xl bg-[#E8923C] disabled:bg-[#333333] text-white disabled:text-slate-500 hover:bg-[#D4823C] shadow-lg disabled:shadow-none transition-all"
                >
                  <Send size={14} />
                </button>
              </div>
            </>
          ) : (
            /* AUDIT TAB */
            <div className="flex-1 flex flex-col p-6 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#3A3A3A] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
              <div className="bg-[#222222] border border-[#303030] rounded-2xl p-5 mb-5 shrink-0 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-[#E8923C]" />
                    Audit souladu s elektro-normami
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed max-w-[280px]">
                    Spustí komplexní vyhodnocení vašeho aktuálního výkresu a přístrojů vůči českým státním normám.
                  </p>
                </div>
                
                <button
                  onClick={handleRunAudit}
                  disabled={isAuditing}
                  className="px-4 py-2.5 bg-[#E8923C] text-white font-bold rounded-xl text-xs hover:bg-[#D4823C] transition-all flex items-center gap-2 shadow-lg shadow-[#E8923C]/10 disabled:opacity-50"
                >
                  <RefreshCw size={12} className={cn(isAuditing && "animate-spin")} />
                  {isAuditing ? 'Analyzuji...' : 'Spustit audit'}
                </button>
              </div>

              {/* Audit output container */}
              <div className="flex-1 bg-[#101010] border border-[#2B2B2B] rounded-2xl p-5 text-xs text-[#D0D0D0] min-h-[250px] leading-relaxed select-text overflow-y-auto font-sans">
                {isAuditing ? (
                  <div className="h-full flex flex-col items-center justify-center gap-3 py-16">
                    <RefreshCw size={24} className="text-[#E8923C] animate-spin" />
                    <span className="text-[11px] text-slate-400 font-medium animate-pulse">Učím robota normám ČSN a procházím výkres...</span>
                  </div>
                ) : auditResult ? (
                  <div className="space-y-4">
                    {auditResult.split('\n').map((line, idx) => {
                      if (line.startsWith('### ')) {
                        return <h3 key={idx} className="text-sm font-bold text-white mt-4 border-b border-[#252525] pb-1.5 flex items-center gap-1.5">{line.substring(4)}</h3>;
                      }
                      if (line.startsWith('#### ')) {
                        return <h4 key={idx} className="text-xs font-bold text-[#E8923C] mt-3 uppercase tracking-wider">{line.substring(5)}</h4>;
                      }
                      if (line.startsWith('- ')) {
                        let text = line.substring(2);
                        let icon = '•';
                        if (text.startsWith('❌ ')) {
                          icon = '❌';
                          text = text.substring(2);
                        } else if (text.startsWith('⚡ ')) {
                          icon = '⚡';
                          text = text.substring(2);
                        } else if (text.startsWith('**Vše v pořádku:**')) {
                          icon = '✅';
                        }
                        
                        // Parse bold tags
                        const boldRegex = /\*\*(.*?)\*\*/g;
                        let innerContent: React.ReactNode = text;
                        if (text.includes('**')) {
                          const parts = text.split(/(\*\*.*?\*\*)/g);
                          innerContent = parts.map((part, pidx) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return <strong key={pidx} className="text-white font-extrabold">{part.slice(2, -2)}</strong>;
                            }
                            return part;
                          });
                        }
                        
                        return (
                          <div key={idx} className="flex gap-2.5 items-start pl-2 my-2 text-slate-300">
                            <span className="shrink-0 text-xs mt-0.5">{icon}</span>
                            <span className="leading-relaxed">{innerContent}</span>
                          </div>
                        );
                      }
                      if (line.trim() === '---') {
                        return <hr key={idx} className="border-[#222222] my-4" />;
                      }
                      
                      // Render paragraph
                      return line.trim() ? <p key={idx} className="my-2 text-slate-400">{line}</p> : null;
                    })}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-500">
                    <Bot size={28} className="text-slate-600 mb-2" />
                    <span>Výsledky auditu se zobrazí zde.</span>
                    <span className="text-[10px] text-slate-600">Klikněte na tlačítko "Spustit audit" nahoře.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
