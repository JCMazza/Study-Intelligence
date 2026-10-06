import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { LandingPage } from './components/auth/LandingPage';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { MaterialsView } from './components/materials/MaterialsView';
import { SyllabusView } from './components/syllabus/SyllabusView';
import { DeepResearchView } from './components/research/DeepResearchView';
import { AITutorView } from './components/tutor/AITutorView';
import { ChatView } from './components/chat/ChatView';
import { WorkView } from './components/work/WorkView';
import { HistoryView } from './components/history/HistoryView';
import { SettingsView } from './components/settings/SettingsView';
import { CitationModal } from './components/common/CitationModal';
import { LearningMaterial } from './types';

const MainWorkspaceContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { selectedCitation, setSelectedCitation } = useWorkspace();

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string | null>(null);

  // Cross-view state pass-throughs
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | undefined>(undefined);
  const [tutorInitialTopic, setTutorInitialTopic] = useState<string | undefined>(undefined);

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  const handleStartSearch = (query: string) => {
    setChatInitialPrompt(query);
    setActiveTab('chat');
  };

  const handleAskMaterialInChat = (material: LearningMaterial) => {
    setChatInitialPrompt(
      `Please explain the key principles and authorities discussed in my material "${material.title}". Here are the extracted notes:\n\n${material.extractedText.slice(0, 1200)}`
    );
    setActiveTab('chat');
  };

  const handleTutorMaterial = (material: LearningMaterial) => {
    setTutorInitialTopic(material.topic || material.title);
    setActiveTab('tutor');
  };

  const handleTutorTopic = (topic: string) => {
    setTutorInitialTopic(topic);
    setActiveTab('tutor');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 font-sans text-slate-100">
      {/* Persistent Left Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedSubjectFilter={selectedSubjectFilter}
        setSelectedSubjectFilter={setSelectedSubjectFilter}
      />

      {/* Main Workspace Canvas */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        {activeTab === 'home' && (
          <Dashboard
            setActiveTab={setActiveTab}
            onOpenUpload={() => setActiveTab('materials')}
            onStartSearch={handleStartSearch}
            onSelectTopicForTutor={handleTutorTopic}
          />
        )}

        {activeTab === 'materials' && (
          <MaterialsView
            onAskMaterialInChat={handleAskMaterialInChat}
            onTutorMaterial={handleTutorMaterial}
          />
        )}

        {activeTab === 'syllabus' && (
          <SyllabusView onTutorTopic={handleTutorTopic} />
        )}

        {activeTab === 'deep-research' && <DeepResearchView />}

        {activeTab === 'tutor' && (
          <AITutorView initialTopic={tutorInitialTopic} />
        )}

        {activeTab === 'chat' && (
          <ChatView
            initialPrompt={chatInitialPrompt}
            onClearInitialPrompt={() => setChatInitialPrompt(undefined)}
          />
        )}

        {activeTab === 'work' && <WorkView />}

        {activeTab === 'history' && <HistoryView setActiveTab={setActiveTab} />}

        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Global Interactive Citation Inspection Modal */}
      <CitationModal
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <MainWorkspaceContent />
      </WorkspaceProvider>
    </AuthProvider>
  );
}
