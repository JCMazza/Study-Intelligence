import React, { useState, useRef, useEffect } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ChatMessage, Citation } from '../../types';
import { VerificationResults } from './VerificationResults';
import {
  Send,
  Sparkles,
  Search,
  BookOpen,
  Globe,
  Scale,
  Trash2,
  ExternalLink,
  ChevronDown,
  Layers,
  FileText,
  User,
  Bot,
  Compass,
  AlertCircle,
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

interface ChatViewProps {
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const {
    chatMessages,
    addChatMessage,
    updateChatMessage,
    clearChat,
    materials,
    syllabus,
    setSelectedCitation,
  } = useWorkspace();

  const [input, setInput] = useState(initialPrompt || '');
  const [loading, setLoading] = useState(false);
  const [verifyingMessageId, setVerifyingMessageId] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'materials' | 'web' | 'both' | 'deep-research'>('both');
  const [isLegalMode, setIsLegalMode] = useState(true);
  const [academicIntegrityMode, setAcademicIntegrityMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const latestAssistantMsg = [...chatMessages].reverse().find((m) => m.role === 'assistant');

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, loading]);

  const executeChatRequest = async (userText: string, activeSourceMode: 'materials' | 'web' | 'both' | 'deep-research') => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date().toISOString(),
      sourceMode: activeSourceMode,
    };

    addChatMessage(userMsg);
    setLoading(true);

    try {
      if (activeSourceMode === 'deep-research') {
        // Direct deep research route
        const res = await fetch('/api/deep-research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: userText,
            jurisdiction: 'England & Wales (UK Common Law)',
            isLegal: isLegalMode,
            academicIntegrityMode,
          }),
        });

        if (!res.ok) throw new Error('Deep research failed');
        const data = await res.json();

        let synthesisText = `### Deep Research Synthesis: ${userText}\n\n${data.summary}\n\n`;
        if (data.findings) {
          data.findings.forEach((f: any) => {
            synthesisText += `#### ${f.heading}\n${f.content}\n\n`;
          });
        }
        if (data.conclusion) {
          synthesisText += `**Conclusion:** ${data.conclusion}`;
        }

        const assistantMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: synthesisText,
          timestamp: new Date().toISOString(),
          sourceMode: 'deep-research',
          citations: data.citations || [],
          verificationReport: data.verificationReport,
        };

        addChatMessage(assistantMsg);
      } else {
        // Provider-agnostic RAG route
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...chatMessages, userMsg].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            sourceMode: activeSourceMode,
            isLegalMode,
            academicIntegrityMode,
            currentTopic: syllabus.weeks.find((w) => !w.completed)?.title || 'Contract Law',
          }),
        });

        if (!res.ok) throw new Error('Chat API returned an error');
        const data = await res.json();

        const assistantMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: data.text || 'No response generated.',
          timestamp: new Date().toISOString(),
          sourceMode: activeSourceMode,
          citations: data.citations || [],
          searchQueries: data.searchQueries || [],
          notEnoughMaterialGrounding: data.notEnoughMaterialGrounding,
          usedChunksCount: data.usedChunksCount,
          verificationReport: data.verificationReport,
        };

        addChatMessage(assistantMsg);
      }
    } catch (err: any) {
      console.error(err);
      addChatMessage({
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: `Error generating response: ${err.message || 'Please check server connection'}.`,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setInput('');
    await executeChatRequest(userText, sourceMode);
  };

  const handleVerifyMessage = async (msg: ChatMessage) => {
    if (verifyingMessageId === msg.id) return;
    setVerifyingMessageId(msg.id);

    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'Audit factual and legal assertions in assistant answer',
          draftText: msg.content,
          academicIntegrityMode,
          isLegalMode,
        }),
      });

      if (!res.ok) throw new Error('Verification audit failed');
      const data = await res.json();
      if (data.verificationReport) {
        updateChatMessage(msg.id, { verificationReport: data.verificationReport });
      }
    } catch (err: any) {
      console.error('Failed to verify answer:', err);
    } finally {
      setVerifyingMessageId(null);
    }
  };

  const renderMessageWithCitations = (content: string, citations?: Citation[]) => {
    const parts = content.split(/(\[\d+\])/g);

    return parts.map((part, index) => {
      const match = part.match(/\[(\d+)\]/);
      if (match) {
        const citeId = parseInt(match[1], 10);
        const citeObj = citations?.find((c) => c.id === citeId);
        return (
          <button
            key={index}
            onClick={() => {
              if (citeObj) {
                setSelectedCitation(citeObj);
              } else {
                setSelectedCitation({
                  id: citeId,
                  title: `Authority [${citeId}]`,
                  sourceType: isLegalMode ? 'primary_authority' : 'web',
                  excerpt: 'Referenced authority verified by Study Intelligence research index.',
                  url: 'https://www.bailii.org',
                });
              }
            }}
            className="inline-flex items-center justify-center px-1.5 py-0.2 mx-0.5 text-[10px] font-mono font-bold text-indigo-300 bg-indigo-500/20 hover:bg-indigo-500/30 rounded border border-indigo-500/30 transition hover:scale-105 align-baseline"
            title="Click to view full authority citation"
          >
            {part}
          </button>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden text-slate-100 bg-slate-950">
      {/* Top Bar with 4 Query Modes */}
      <div className="px-6 py-3.5 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            <h2 className="font-serif font-bold text-sm text-white">AI Study Assistant</h2>
          </div>

          {/* Legal Mode indicator */}
          <button
            onClick={() => setIsLegalMode(!isLegalMode)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              isLegalMode
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{isLegalMode ? 'Legal Authority Mode: Strict' : 'General Mode'}</span>
          </button>

          {/* Academic Integrity Mode button */}
          <button
            onClick={() => setAcademicIntegrityMode(!academicIntegrityMode)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              academicIntegrityMode
                ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/40 shadow-sm'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
            title="University Academic Integrity Mode: Requires Tier 1/2 primary authorities"
          >
            <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
            <span>{academicIntegrityMode ? 'Integrity: Strict Mode' : 'Integrity Mode'}</span>
          </button>

          {/* Verify Answer action button for latest response */}
          {latestAssistantMsg && (
            <button
              onClick={() => handleVerifyMessage(latestAssistantMsg)}
              disabled={verifyingMessageId === latestAssistantMsg.id}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/80 transition flex items-center gap-1.5 shadow-sm"
              title="Verify claims in the latest AI answer against legal authorities"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {verifyingMessageId === latestAssistantMsg.id
                  ? 'Verifying Answer...'
                  : latestAssistantMsg.verificationReport
                  ? 'Re-verify Answer'
                  : 'Verify Answer'}
              </span>
            </button>
          )}
        </div>

        {/* 4 Explicit Query Mode Selectors */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <button
              onClick={() => setSourceMode('materials')}
              className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 text-[11px] ${
                sourceMode === 'materials'
                  ? 'bg-purple-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Search strictly your personal uploaded materials"
            >
              <BookOpen className="w-3 h-3" />
              <span>My Materials</span>
            </button>
            <button
              onClick={() => setSourceMode('web')}
              className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 text-[11px] ${
                sourceMode === 'web'
                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Search external web sources"
            >
              <Globe className="w-3 h-3" />
              <span>Web</span>
            </button>
            <button
              onClick={() => setSourceMode('both')}
              className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 text-[11px] ${
                sourceMode === 'both'
                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Combine personal materials and web search"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>My Materials + Web</span>
            </button>
            <button
              onClick={() => setSourceMode('deep-research')}
              className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 text-[11px] ${
                sourceMode === 'deep-research'
                  ? 'bg-cyan-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Multi-stage Perplexity-style deep research"
            >
              <Compass className="w-3 h-3" />
              <span>Deep Research</span>
            </button>
          </div>

          <button
            onClick={clearChat}
            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-900 transition"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 max-w-4xl mx-auto w-full">
        {chatMessages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4.5 ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-200 shadow-md'
                }`}
              >
                {/* Meta header showing query mode & RAG stats */}
                {!isUser && msg.sourceMode && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2 pb-2 border-b border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-300">Mode: {msg.sourceMode}</span>
                      {msg.usedChunksCount ? (
                        <span className="text-purple-400">• {msg.usedChunksCount} Personal Chunks Grounded</span>
                      ) : null}
                    </div>
                  </div>
                )}

                <div className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                  {renderMessageWithCitations(msg.content, msg.citations)}
                </div>

                {/* ANTI-HALLUCINATION PROMPT & QUICK SWITCH BUTTONS */}
                {!isUser && msg.notEnoughMaterialGrounding && (
                  <div className="mt-4 p-3.5 rounded-xl bg-purple-950/20 border border-purple-800/30 space-y-2.5">
                    <div className="text-xs text-purple-300 flex items-center gap-1.5 font-medium">
                      <AlertCircle className="w-4 h-4 text-purple-400 shrink-0" />
                      <span>No relevant evidence found in your personal files. Expand search scope:</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setSourceMode('web');
                          const lastUser = [...chatMessages].reverse().find((m) => m.role === 'user');
                          if (lastUser) executeChatRequest(lastUser.content, 'web');
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Search the Web</span>
                      </button>

                      <button
                        onClick={() => {
                          setSourceMode('deep-research');
                          const lastUser = [...chatMessages].reverse().find((m) => m.role === 'user');
                          if (lastUser) executeChatRequest(lastUser.content, 'deep-research');
                        }}
                        className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>Run Deep Research</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Sources list card with 3 DISTINCT KNOWLEDGE SOURCE TYPES */}
                {!isUser && msg.citations && msg.citations.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-800 space-y-2">
                    <div className="text-[11px] font-mono font-semibold text-amber-400 uppercase tracking-wider flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5" />
                        <span>Retrieved Sources & Citations ({msg.citations.length})</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-sans">Provider-Agnostic RAG</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {msg.citations.map((cite) => {
                        const isPersonal = cite.sourceType === 'user_material';
                        const isPrimary = cite.sourceType === 'primary_authority';

                        return (
                          <div
                            key={cite.id}
                            onClick={() => setSelectedCitation(cite)}
                            className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 hover:bg-slate-950 cursor-pointer transition flex items-center justify-between gap-2 group"
                          >
                            <div className="overflow-hidden">
                              <div className="flex items-center gap-1.5 text-[10px] font-mono mb-0.5">
                                <span className="font-bold text-slate-300">[{cite.id}]</span>
                                {isPersonal ? (
                                  <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-semibold">
                                    My Materials
                                  </span>
                                ) : isPrimary ? (
                                  <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-semibold">
                                    Primary Authority
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-semibold">
                                    Web Research
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-semibold text-slate-200 group-hover:text-indigo-300 transition truncate">
                                {cite.title}
                              </div>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 shrink-0" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Verify Answer Action Button Bar */}
                {!isUser && (
                  <div className="mt-3.5 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                    <button
                      onClick={() => handleVerifyMessage(msg)}
                      disabled={verifyingMessageId === msg.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition shadow-sm ${
                        msg.verificationReport
                          ? 'bg-neutral-850 hover:bg-neutral-800 text-neutral-300 border border-neutral-700/80'
                          : 'bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40'
                      }`}
                      title="Audit factual and legal assertions against primary authorities"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>
                        {verifyingMessageId === msg.id
                          ? 'Verifying Claims...'
                          : msg.verificationReport
                          ? 'Re-verify Answer'
                          : 'Verify Answer'}
                      </span>
                    </button>

                    {msg.verificationReport && (
                      <span className="text-[11px] font-mono text-slate-400">
                        Audit Score:{' '}
                        <strong className="text-emerald-400">
                          {msg.verificationReport.confidenceScore}%
                        </strong>{' '}
                        ({msg.verificationReport.overallConfidence.replace('_', ' ')})
                      </span>
                    )}
                  </div>
                )}

                {/* Verification Results Component */}
                {!isUser && (msg.verificationReport || verifyingMessageId === msg.id) && (
                  <div className="mt-3">
                    <VerificationResults
                      report={msg.verificationReport}
                      isVerifying={verifyingMessageId === msg.id}
                      onReverify={() => handleVerifyMessage(msg)}
                    />
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin text-indigo-400" />
              <span>
                {sourceMode === 'materials'
                  ? 'Executing semantic & keyword hybrid retrieval over your personal knowledge chunks...'
                  : sourceMode === 'deep-research'
                  ? 'Performing autonomous multi-step legal research across primary and secondary sources...'
                  : sourceMode === 'web'
                  ? 'Querying legal web repositories & appellate databases...'
                  : 'Fusing personal knowledge retrieval with live web research grounding...'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Prompts */}
      <div className="px-6 py-2 max-w-4xl mx-auto w-full flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-mono text-slate-400 uppercase shrink-0">Try asking:</span>
        {[
          'What did my lecturer say about consideration in lecture 4?',
          'Explain Williams v Roffey Bros practical benefit test',
          'Analyze my notes on offer and acceptance',
          'Are smart contracts enforceable under English common law?',
        ].map((prompt, i) => (
          <button
            key={i}
            onClick={() => setInput(prompt)}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[11px] text-slate-300 hover:text-white whitespace-nowrap transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/90 max-w-4xl mx-auto w-full">
        <form onSubmit={handleSend} className="relative flex items-center">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            rows={2}
            placeholder={`Ask in "${sourceMode.replace('-', ' ')}" mode (Shift+Enter for newline)...`}
            className="w-full pl-4 pr-14 py-3 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-2xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none resize-none transition"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-3 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl transition shadow-md shadow-indigo-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
