import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { WorkDocument, VerificationReport } from '../../types';
import { VerificationPanel } from '../verification/VerificationPanel';
import {
  Briefcase,
  FileText,
  Plus,
  Trash2,
  Sparkles,
  Save,
  Copy,
  Check,
  Share2,
  BookOpen,
  Send,
  Layers,
  ShieldCheck,
  Scale,
  X,
} from 'lucide-react';

export const WorkView: React.FC = () => {
  const {
    workDocuments,
    addWorkDocument,
    updateWorkDocument,
    deleteWorkDocument,
  } = useWorkspace();

  const [activeDocId, setActiveDocId] = useState<string>(
    workDocuments[0]?.id || ''
  );
  const [copied, setCopied] = useState(false);
  const [aiAssistantPrompt, setAiAssistantPrompt] = useState('');
  const [isAiDrafting, setIsAiDrafting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [docVerificationReport, setDocVerificationReport] = useState<VerificationReport | null>(null);
  const [showVerificationDrawer, setShowVerificationDrawer] = useState(false);

  const activeDoc = workDocuments.find((d) => d.id === activeDocId) || workDocuments[0];

  const handleAuditEvidence = async () => {
    if (!activeDoc || verifying) return;
    setVerifying(true);
    setShowVerificationDrawer(true);
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: activeDoc.title,
          draftText: activeDoc.content,
          academicIntegrityMode: true,
          isLegalMode: true,
        }),
      });
      if (!res.ok) throw new Error('Verification request failed');
      const data = await res.json();
      setDocVerificationReport(data.verificationReport);
    } catch (err) {
      console.error(err);
    } finally {
      setVerifying(false);
    }
  };

  const handleCreateDocument = () => {
    const newDoc: WorkDocument = {
      id: `work-${Date.now()}`,
      title: 'Untitled Legal Memorandum',
      type: 'memo',
      content: `# LEGAL MEMORANDUM\n\n**TO:** Client Advisory Committee\n**FROM:** Counsel\n**DATE:** ${new Date().toLocaleDateString()}\n**RE:** Commercial Risk Assessment\n\n### 1. Issue\nState the primary issue...\n\n### 2. Legal Analysis\nExplain the rule and commercial risk...\n\n### 3. Conclusion & Recommendation\nProposed course of action...`,
      tags: ['Work', 'Draft'],
      lastModified: new Date().toISOString(),
      wordCount: 45,
    };
    addWorkDocument(newDoc);
    setActiveDocId(newDoc.id);
  };

  const handleContentChange = (content: string) => {
    if (!activeDoc) return;
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    updateWorkDocument(activeDoc.id, {
      content,
      wordCount: words,
      lastModified: new Date().toISOString(),
    });
  };

  const handleTitleChange = (title: string) => {
    if (!activeDoc) return;
    updateWorkDocument(activeDoc.id, { title });
  };

  const handleCopy = () => {
    if (!activeDoc) return;
    navigator.clipboard.writeText(activeDoc.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAiDraft = async () => {
    if (!aiAssistantPrompt.trim() || !activeDoc || isAiDrafting) return;
    setIsAiDrafting(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `You are drafting a professional legal/business work product titled "${activeDoc.title}".
Current document content:
"""
${activeDoc.content}
"""

User Instruction: "${aiAssistantPrompt}".
Draft or refine the professional memorandum text clearly, formatted in Markdown.`,
            },
          ],
          sourceMode: 'web',
          isLegalMode: true,
        }),
      });

      if (!res.ok) throw new Error('AI drafting failed');
      const data = await res.json();

      const newContent = `${activeDoc.content}\n\n${data.text}`;
      handleContentChange(newContent);
      setAiAssistantPrompt('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiDrafting(false);
    }
  };

  return (
    <div className="flex-1 flex h-screen overflow-hidden text-slate-100 bg-slate-950">
      {/* Left Sidebar: Document List */}
      <div className="w-72 border-r border-slate-900 bg-slate-950/95 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-amber-400" />
            <h2 className="font-serif font-bold text-sm text-white">Work Workspace</h2>
          </div>
          <button
            onClick={handleCreateDocument}
            className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg transition"
            title="Create New Document"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 text-[11px] text-slate-400 leading-relaxed border-b border-slate-900 bg-slate-900/30">
          Distinct professional workspace for memos, contract reviews, and briefs separate from university syllabus.
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {workDocuments.map((doc) => {
            const isSelected = activeDoc?.id === doc.id;
            return (
              <div
                key={doc.id}
                onClick={() => setActiveDocId(doc.id)}
                className={`p-3 rounded-xl cursor-pointer transition flex items-start justify-between gap-2 group ${
                  isSelected
                    ? 'bg-slate-900 text-white border border-slate-800'
                    : 'hover:bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold truncate group-hover:text-amber-300">
                    {doc.title}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-1 flex items-center gap-2">
                    <span>{doc.wordCount} words</span>
                    <span>•</span>
                    <span>{new Date(doc.lastModified).toLocaleDateString()}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteWorkDocument(doc.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 rounded transition"
                  title="Delete Document"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Editor & AI Assistant Area */}
      {activeDoc ? (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Document Top Bar */}
          <div className="px-6 py-3.5 border-b border-slate-900 bg-slate-950 flex items-center justify-between gap-4 shrink-0">
            <input
              type="text"
              value={activeDoc.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="bg-transparent text-lg font-serif font-bold text-white focus:outline-none focus:border-b focus:border-amber-500 flex-1"
            />

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 hidden sm:inline">
                {activeDoc.wordCount} words
              </span>

              <button
                onClick={handleAuditEvidence}
                disabled={verifying}
                className="px-3 py-1.5 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                title="Audit all factual assertions and citations against primary legal sources"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{verifying ? 'Auditing Evidence...' : 'Audit Evidence'}</span>
              </button>

              <button
                onClick={handleCopy}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl text-xs font-medium flex items-center gap-1.5 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Verification Results Banner if Available */}
          {showVerificationDrawer && docVerificationReport && (
            <div className="p-4 border-b border-slate-900 bg-slate-950/95 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white uppercase font-mono">
                    Document Evidence & Authority Audit
                  </span>
                </div>
                <button
                  onClick={() => setShowVerificationDrawer(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <VerificationPanel report={docVerificationReport} academicIntegrityMode={true} />
            </div>
          )}

          {/* Editor Body */}
          <div className="flex-1 p-6 overflow-y-auto">
            <textarea
              value={activeDoc.content}
              onChange={(e) => handleContentChange(e.target.value)}
              className="w-full h-full min-h-[500px] bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none font-mono leading-relaxed resize-none"
              placeholder="Draft your legal opinion, memo, or contract analysis..."
            ></textarea>
          </div>

          {/* AI Work Assistant Toolbar */}
          <div className="p-4 border-t border-slate-900 bg-slate-950/90 shrink-0">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={aiAssistantPrompt}
                  onChange={(e) => setAiAssistantPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAiDraft();
                  }}
                  placeholder="Ask AI to draft analysis, summarize risk factors, or refine clause..."
                  className="w-full pl-4 pr-10 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                onClick={handleAiDraft}
                disabled={!aiAssistantPrompt.trim() || isAiDrafting}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAiDrafting ? 'Drafting...' : 'AI Draft'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
          Select or create a document to begin working.
        </div>
      )}
    </div>
  );
};
