import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  Home,
  BookOpen,
  CalendarDays,
  Search,
  GraduationCap,
  MessageSquare,
  Briefcase,
  History,
  Settings,
  Scale,
  LogOut,
  FolderTree,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export type NavTab =
  | 'home'
  | 'materials'
  | 'syllabus'
  | 'deep-research'
  | 'tutor'
  | 'chat'
  | 'work'
  | 'history'
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  selectedSubjectFilter?: string | null;
  setSelectedSubjectFilter?: (sub: string | null) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedSubjectFilter,
  setSelectedSubjectFilter,
}) => {
  const { currentUser, logout } = useAuth();
  const { allSubjects, materials, activeMode, setActiveMode } = useWorkspace();

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'materials', label: 'My Materials', icon: <BookOpen className="w-4 h-4" />, badge: String(materials.length) },
    { id: 'syllabus', label: 'Study Plan', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'deep-research', label: 'Deep Research', icon: <Search className="w-4 h-4" />, badge: 'Perplexity' },
    { id: 'tutor', label: 'AI Tutor', icon: <GraduationCap className="w-4 h-4" />, badge: 'Adaptive' },
    { id: 'chat', label: 'Chat', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'work', label: 'Work', icon: <Briefcase className="w-4 h-4" />, badge: 'Pro' },
    { id: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 border-r border-slate-900 bg-slate-950/95 flex flex-col h-screen select-none shrink-0 text-slate-300">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-900 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-amber-500 flex items-center justify-center shadow-md shadow-indigo-600/20">
            <Scale className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-serif font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
              <span>Study Intelligence</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
              {currentUser?.course ? currentUser.course.split(' ')[0] : 'Knowledge'} Core
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switcher (Study vs Work) */}
      <div className="p-3 border-b border-slate-900">
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium">
          <button
            onClick={() => {
              setActiveMode('study');
              if (activeTab === 'work') setActiveTab('home');
            }}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition ${
              activeMode === 'study'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Study</span>
          </button>
          <button
            onClick={() => {
              setActiveMode('work');
              setActiveTab('work');
            }}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition ${
              activeMode === 'work'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Work</span>
          </button>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 px-3 pb-2">
          Workspace Navigation
        </div>

        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (item.id === 'work') {
                  setActiveMode('work');
                } else {
                  setActiveMode('study');
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                  : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={isActive ? 'text-indigo-400' : 'text-slate-500'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Dynamic Subjects Tree */}
        <div className="pt-6">
          <div className="flex items-center justify-between text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 px-3 pb-2">
            <span>Knowledge Subjects</span>
            <FolderTree className="w-3 h-3 text-slate-400" />
          </div>

          <div className="space-y-0.5">
            <button
              onClick={() => {
                if (setSelectedSubjectFilter) setSelectedSubjectFilter(null);
                setActiveTab('materials');
              }}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition flex items-center justify-between ${
                !selectedSubjectFilter
                  ? 'text-slate-200 font-medium'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <span>All Modules</span>
              <span className="text-[10px] font-mono text-slate-400">{materials.length}</span>
            </button>

            {allSubjects.map((subj) => {
              const count = materials.filter((m) => m.subject.toLowerCase() === subj.toLowerCase()).length;
              const isSelected = selectedSubjectFilter?.toLowerCase() === subj.toLowerCase();
              return (
                <button
                  key={subj}
                  onClick={() => {
                    if (setSelectedSubjectFilter) setSelectedSubjectFilter(subj);
                    setActiveTab('materials');
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-slate-900 text-amber-400 font-semibold border border-slate-800'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate pr-2">{subj}</span>
                  <span className="text-[10px] font-mono text-slate-400">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* User & Settings Footer */}
      <div className="p-3 border-t border-slate-900 bg-slate-950">
        <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-semibold flex items-center justify-center text-xs shrink-0">
              {currentUser?.name ? currentUser.name[0] : 'U'}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-semibold text-white truncate">{currentUser?.name || 'Student'}</div>
              <div className="text-[10px] text-slate-400 truncate">{currentUser?.university || 'Law Faculty'}</div>
            </div>
          </div>

          <button
            onClick={logout}
            title="Log out"
            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
