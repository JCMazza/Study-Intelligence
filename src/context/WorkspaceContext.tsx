import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  LearningMaterial,
  Syllabus,
  DeepResearchSession,
  WorkDocument,
  ChatMessage,
  Citation,
} from '../types';
import {
  initialMaterials,
  initialSyllabus,
  initialResearchSessions,
  initialWorkDocuments,
} from '../data/initialData';
import { useAuth } from './AuthContext';

interface WorkspaceContextType {
  materials: LearningMaterial[];
  addMaterial: (mat: LearningMaterial) => void;
  updateMaterial: (id: string, updates: Partial<LearningMaterial>) => void;
  deleteMaterial: (id: string) => void;

  syllabus: Syllabus;
  setSyllabus: React.Dispatch<React.SetStateAction<Syllabus>>;
  toggleTopicCompletion: (weekNumber: number) => void;
  updateTopicMastery: (weekNumber: number, score: number) => void;

  researchSessions: DeepResearchSession[];
  addResearchSession: (session: DeepResearchSession) => void;

  workDocuments: WorkDocument[];
  addWorkDocument: (doc: WorkDocument) => void;
  updateWorkDocument: (id: string, updates: Partial<WorkDocument>) => void;
  deleteWorkDocument: (id: string) => void;

  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  updateChatMessage: (id: string, updates: Partial<ChatMessage>) => void;
  clearChat: () => void;

  activeMode: 'study' | 'work';
  setActiveMode: (mode: 'study' | 'work') => void;

  selectedCitation: Citation | null;
  setSelectedCitation: (c: Citation | null) => void;

  studyLogs: { id: string; topic: string; durationMinutes: number; timestamp: string }[];
  logStudySession: (topic: string, durationMinutes: number) => void;
  totalStudyMinutesLogged: number;

  allSubjects: string[];
  allTopicsForSubject: (subject: string) => string[];
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const userId = currentUser?.id || 'guest';

  // Local storage keys namespaced by userId
  const storageKey = (sub: string) => `study_intel_${userId}_${sub}`;

  // 1. Materials
  const [materials, setMaterials] = useState<LearningMaterial[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey('materials'));
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return userId === 'demo-user' ? initialMaterials : [];
  });

  // 2. Syllabus
  const [syllabus, setSyllabus] = useState<Syllabus>(() => {
    try {
      const saved = localStorage.getItem(storageKey('syllabus'));
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return userId === 'demo-user' ? initialSyllabus : {
      id: `syl-${userId}`,
      courseTitle: currentUser?.course || 'University Curriculum',
      estimatedTotalHours: 40,
      adaptiveSummary: 'Your syllabus will be automatically synthesized from your uploaded learning materials and course goals.',
      weeks: [],
      lastUpdated: new Date().toISOString(),
    };
  });

  // 3. Research Sessions
  const [researchSessions, setResearchSessions] = useState<DeepResearchSession[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey('research'));
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return userId === 'demo-user' ? initialResearchSessions : [];
  });

  // 4. Work Documents
  const [workDocuments, setWorkDocuments] = useState<WorkDocument[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey('work'));
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return userId === 'demo-user' ? initialWorkDocuments : [];
  });

  // 5. Chat History
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey('chat'));
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: 'welcome-msg',
        role: 'assistant',
        content: `Welcome to **Study Intelligence**. I am connected to your personal law knowledge base, your syllabus, and legal search authorities.\n\nYou can ask questions about your uploaded lecture notes, research landmark Supreme Court precedents, request step-by-step Socratic tutoring, or generate deep research with verified citations.`,
        timestamp: new Date().toISOString(),
      },
    ];
  });

  // 6. Pomodoro Study Logs
  const [studyLogs, setStudyLogs] = useState<{ id: string; topic: string; durationMinutes: number; timestamp: string }[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey('studylogs'));
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return userId === 'demo-user' ? [
      { id: 'log-1', topic: 'Offer and Acceptance', durationMinutes: 45, timestamp: '2026-10-04T10:00:00Z' },
      { id: 'log-2', topic: 'Consideration & Estoppel', durationMinutes: 50, timestamp: '2026-10-05T14:30:00Z' },
    ] : [];
  });

  // Active Mode (study vs work)
  const [activeMode, setActiveMode] = useState<'study' | 'work'>('study');

  // Interactive citation modal
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(null);

  // Sync state changes when active user changes
  useEffect(() => {
    if (!currentUser) return;
    try {
      const savedMats = localStorage.getItem(storageKey('materials'));
      setMaterials(savedMats ? JSON.parse(savedMats) : (currentUser.id === 'demo-user' ? initialMaterials : []));

      const savedSyl = localStorage.getItem(storageKey('syllabus'));
      setSyllabus(savedSyl ? JSON.parse(savedSyl) : (currentUser.id === 'demo-user' ? initialSyllabus : {
        id: `syl-${currentUser.id}`,
        courseTitle: currentUser.course || 'University Curriculum',
        estimatedTotalHours: 40,
        adaptiveSummary: 'Upload materials to generate your structured learning syllabus.',
        weeks: [],
        lastUpdated: new Date().toISOString(),
      }));

      const savedRes = localStorage.getItem(storageKey('research'));
      setResearchSessions(savedRes ? JSON.parse(savedRes) : (currentUser.id === 'demo-user' ? initialResearchSessions : []));

      const savedWork = localStorage.getItem(storageKey('work'));
      setWorkDocuments(savedWork ? JSON.parse(savedWork) : (currentUser.id === 'demo-user' ? initialWorkDocuments : []));
    } catch (e) {
      console.error(e);
    }
  }, [currentUser?.id]);

  // Save to localStorage when state updates
  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(storageKey('materials'), JSON.stringify(materials));
  }, [materials, currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(storageKey('syllabus'), JSON.stringify(syllabus));
  }, [syllabus, currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(storageKey('research'), JSON.stringify(researchSessions));
  }, [researchSessions, currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(storageKey('work'), JSON.stringify(workDocuments));
  }, [workDocuments, currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(storageKey('chat'), JSON.stringify(chatMessages));
  }, [chatMessages, currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(storageKey('studylogs'), JSON.stringify(studyLogs));
  }, [studyLogs, currentUser?.id]);

  const logStudySession = (topic: string, durationMinutes: number) => {
    const newLog = {
      id: `log-${Date.now()}`,
      topic,
      durationMinutes,
      timestamp: new Date().toISOString(),
    };
    setStudyLogs((prev) => [newLog, ...prev]);

    // Automatically update the progress model in the syllabus
    setSyllabus((prev) => {
      const matchingWeek = prev.weeks.find((w) =>
        w.title.toLowerCase().includes(topic.toLowerCase()) || topic.toLowerCase().includes(w.title.toLowerCase())
      );

      let nextRec = prev.adaptiveRecommendation;
      if (matchingWeek) {
        nextRec = `Focus Session Completed: ${durationMinutes} mins logged to "${matchingWeek.title}". Your learning progress model has recorded this session.`;
      } else {
        nextRec = `Focus Session Completed: ${durationMinutes} mins logged to "${topic}". Keep up the consistent study pace!`;
      }

      return {
        ...prev,
        adaptiveRecommendation: nextRec,
        lastUpdated: new Date().toISOString(),
      };
    });
  };

  const totalStudyMinutesLogged = studyLogs.reduce((acc, log) => acc + log.durationMinutes, 0);

  // Actions
  const addMaterial = (mat: LearningMaterial) => {
    setMaterials((prev) => [mat, ...prev]);
  };

  const updateMaterial = (id: string, updates: Partial<LearningMaterial>) => {
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const deleteMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const toggleTopicCompletion = (weekNumber: number) => {
    setSyllabus((prev) => {
      const updatedWeeks = prev.weeks.map((w) =>
        w.weekNumber === weekNumber ? { ...w, completed: !w.completed } : w
      );
      return {
        ...prev,
        weeks: updatedWeeks,
        lastUpdated: new Date().toISOString(),
      };
    });
  };

  const updateTopicMastery = (weekNumber: number, score: number) => {
    setSyllabus((prev) => {
      const updatedWeeks = prev.weeks.map((w) =>
        w.weekNumber === weekNumber ? { ...w, userMasteryScore: score } : w
      );

      // Adapt recommendation
      let recommendation = prev.adaptiveRecommendation;
      if (score < 70) {
        const week = updatedWeeks.find((w) => w.weekNumber === weekNumber);
        if (week) {
          recommendation = `Targeted Revision Alert: Your recent score on "${week.title}" is ${score}%. We recommend spending 45 minutes reviewing the key authorities (${week.keyAuthorities.slice(0, 2).join(', ')}) before progressing.`;
        }
      }

      return {
        ...prev,
        weeks: updatedWeeks,
        adaptiveRecommendation: recommendation,
        lastUpdated: new Date().toISOString(),
      };
    });
  };

  const addResearchSession = (session: DeepResearchSession) => {
    setResearchSessions((prev) => [session, ...prev]);
  };

  const addWorkDocument = (doc: WorkDocument) => {
    setWorkDocuments((prev) => [doc, ...prev]);
  };

  const updateWorkDocument = (id: string, updates: Partial<WorkDocument>) => {
    setWorkDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
  };

  const deleteWorkDocument = (id: string) => {
    setWorkDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const addChatMessage = (msg: ChatMessage) => {
    setChatMessages((prev) => [...prev, msg]);
  };

  const updateChatMessage = (id: string, updates: Partial<ChatMessage>) => {
    setChatMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const clearChat = () => {
    setChatMessages([
      {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: `Chat session reset. How can I assist your legal study or research today?`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  // Dynamic Subject & Topic inferencing
  const allSubjects = Array.from(new Set(materials.map((m) => m.subject).filter(Boolean)));
  if (allSubjects.length === 0) {
    allSubjects.push('Contract Law', 'Criminal Law', 'Tort Law', 'Public Law');
  }

  const allTopicsForSubject = (subject: string) => {
    const topics = materials
      .filter((m) => m.subject.toLowerCase() === subject.toLowerCase())
      .map((m) => m.topic)
      .filter(Boolean);
    return Array.from(new Set(topics));
  };

  return (
    <WorkspaceContext.Provider
      value={{
        materials,
        addMaterial,
        updateMaterial,
        deleteMaterial,
        syllabus,
        setSyllabus,
        toggleTopicCompletion,
        updateTopicMastery,
        researchSessions,
        addResearchSession,
        workDocuments,
        addWorkDocument,
        updateWorkDocument,
        deleteWorkDocument,
        chatMessages,
        addChatMessage,
        updateChatMessage,
        clearChat,
        activeMode,
        setActiveMode,
        selectedCitation,
        setSelectedCitation,
        studyLogs,
        logStudySession,
        totalStudyMinutesLogged,
        allSubjects,
        allTopicsForSubject,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
