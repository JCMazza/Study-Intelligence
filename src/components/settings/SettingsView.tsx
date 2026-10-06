import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  Settings,
  User,
  ShieldCheck,
  Scale,
  Save,
  Check,
  LogOut,
  Library,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { currentUser, updateProfile, logout } = useAuth();
  const { materials, syllabus, researchSessions } = useWorkspace();

  const [name, setName] = useState(currentUser?.name || '');
  const [university, setUniversity] = useState(currentUser?.university || '');
  const [course, setCourse] = useState(currentUser?.course || '');
  const [jurisdiction, setJurisdiction] = useState(
    currentUser?.jurisdiction || 'England & Wales (UK Common Law)'
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      university,
      course,
      jurisdiction,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 max-w-4xl mx-auto w-full text-slate-100 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 uppercase tracking-wider mb-1">
          <Settings className="w-3.5 h-3.5" />
          <span>Account Preferences & Configuration</span>
        </div>
        <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
          Settings & Profile
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your personal university profile, primary legal jurisdiction, and private workspace data.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Info Form */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-5">
            <h2 className="font-serif font-bold text-lg text-white">Student & Researcher Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address (Workspace Key)</label>
                <input
                  type="email"
                  disabled
                  value={currentUser?.email || ''}
                  className="w-full px-4 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-400 cursor-not-allowed font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Private workspace data is encrypted and isolated to this account.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">University Faculty / Institution</label>
                <input
                  type="text"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Academic Program / Degree</label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Primary Legal Research Jurisdiction
                </label>
                <select
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="England & Wales (UK Common Law)">England & Wales (UK Common Law)</option>
                  <option value="General Commonwealth / Comparative">General Commonwealth / Comparative</option>
                  <option value="United States Federal / State">United States Federal / State</option>
                  <option value="International Law & Arbitration">International Law & Arbitration</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
              >
                {saved ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
                <span>{saved ? 'Changes Saved' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Private Workspace Diagnostics */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-serif font-bold text-base text-white">Private Workspace</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your uploaded notes, transcribed diagrams, and syllabus milestones are strictly isolated from all other users.
            </p>

            <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Uploaded Materials:</span>
                <span className="font-mono font-semibold">{materials.length} items</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Syllabus Weeks:</span>
                <span className="font-mono font-semibold">{syllabus.weeks.length} modules</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Deep Research Briefs:</span>
                <span className="font-mono font-semibold">{researchSessions.length} briefs</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-rose-500/5 border border-rose-500/20 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-rose-400 font-bold">Session Security</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Log out of your private session on this device.
            </p>
            <button
              onClick={logout}
              className="w-full py-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out of Workspace</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
