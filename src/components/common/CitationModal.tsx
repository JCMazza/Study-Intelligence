import React from 'react';
import { Citation } from '../../types';
import { ExternalLink, X, BookOpen, Scale, Globe, FileText } from 'lucide-react';

interface CitationModalProps {
  citation: Citation | null;
  onClose: () => void;
}

export const CitationModal: React.FC<CitationModalProps> = ({ citation, onClose }) => {
  if (!citation) return null;

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'primary_authority':
        return <Scale className="w-5 h-5 text-amber-400" />;
      case 'secondary_authority':
        return <BookOpen className="w-5 h-5 text-blue-400" />;
      case 'academic':
        return <BookOpen className="w-5 h-5 text-emerald-400" />;
      case 'user_material':
        return <FileText className="w-5 h-5 text-purple-400" />;
      default:
        return <Globe className="w-5 h-5 text-cyan-400" />;
    }
  };

  const getBadge = (type: string) => {
    switch (type) {
      case 'primary_authority':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Primary Authority (Binding Precedent / Statute)
          </span>
        );
      case 'secondary_authority':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Secondary Authority (Treatise / Commentary)
          </span>
        );
      case 'academic':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Academic / Law Review
          </span>
        );
      case 'user_material':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
            Your Uploaded Knowledge Base
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded bg-slate-500/10 text-slate-300 border border-slate-500/20">
            Verified Web Reference
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 relative overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          aria-label="Close citation details"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
            {getSourceIcon(citation.sourceType)}
          </div>
          <div>
            <div className="text-xs text-slate-400 font-mono">CITATION REFERENCE [{citation.id}]</div>
            <h3 className="text-lg font-bold text-white font-serif tracking-tight">{citation.title}</h3>
          </div>
        </div>

        <div className="mb-4">{getBadge(citation.sourceType)}</div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              Authoritative Excerpt / Ratio Decidendi
            </div>
            <p className="text-sm text-slate-200 leading-relaxed italic font-serif">
              "{citation.excerpt}"
            </p>
          </div>

          {citation.courtOrPublisher && (
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>Jurisdiction / Publisher:</span>
              <span className="text-slate-200 font-medium">{citation.courtOrPublisher}</span>
            </div>
          )}

          {citation.url && (
            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-slate-400">Official Database Record:</span>
              <a
                href={citation.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
              >
                <span>Open in Legal Repository</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
