import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { NavTab } from '../layout/Sidebar';
import {
  History as HistoryIcon,
  Search,
  ExternalLink,
  FileText,
  Clock,
  Scale,
  Brain,
} from 'lucide-react';

interface HistoryViewProps {
  setActiveTab: (tab: NavTab) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ setActiveTab }) => {
  const { researchSessions, chatMessages } = useWorkspace();
  const [filterType, setFilterType] = useState<'all' | 'research' | 'chat'>('all');

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 max-w-5xl mx-auto w-full text-slate-100 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 uppercase tracking-wider mb-1">
          <HistoryIcon className="w-3.5 h-3.5" />
          <span>Audit & Research Activity</span>
        </div>
        <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
          Session History & Archive
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review previous deep research queries, tutor interactions, and chat dialogues.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            filterType === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          All Activities
        </button>
        <button
          onClick={() => setFilterType('research')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            filterType === 'research'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          Deep Research ({researchSessions.length})
        </button>
        <button
          onClick={() => setFilterType('chat')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            filterType === 'chat'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          Conversations ({chatMessages.length})
        </button>
      </div>

      {/* List */}
      <div className="space-y-4">
        {/* Research Sessions */}
        {(filterType === 'all' || filterType === 'research') &&
          researchSessions.map((session) => (
            <div
              key={session.id}
              className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{session.query}</h3>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {new Date(session.createdAt).toLocaleString()} • {session.jurisdiction}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('deep-research')}
                  className="text-xs text-cyan-400 hover:underline flex items-center gap-1 shrink-0"
                >
                  <span>Open Brief</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                {session.summary}
              </p>

              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                  {session.citations.length} Verified Authorities
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                  {session.findings.length} Sub-Headings
                </span>
              </div>
            </div>
          ))}

        {/* Chat Messages */}
        {(filterType === 'all' || filterType === 'chat') &&
          chatMessages.filter((m) => m.role === 'user').map((msg) => (
            <div
              key={msg.id}
              className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-medium text-white truncate">{msg.content}</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {new Date(msg.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setActiveTab('chat')}
                className="text-xs text-indigo-400 hover:underline shrink-0"
              >
                Resume →
              </button>
            </div>
          ))}
      </div>
    </div>
  );
};
