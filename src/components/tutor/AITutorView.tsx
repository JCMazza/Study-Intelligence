import React, { useState, useEffect, useRef } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { QuizQuestion } from '../../types';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  HelpCircle,
  CheckCircle,
  XCircle,
  ArrowRight,
  RotateCcw,
  Scale,
  Brain,
  Award,
  Clock,
  Send,
  Timer,
  Play,
  Pause,
  Flame,
  Volume2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface AITutorViewProps {
  initialTopic?: string;
}

export const AITutorView: React.FC<AITutorViewProps> = ({ initialTopic }) => {
  const {
    materials,
    syllabus,
    updateTopicMastery,
    studyLogs,
    logStudySession,
    totalStudyMinutesLogged,
  } = useWorkspace();

  const [topic, setTopic] = useState(initialTopic || 'Consideration in Contract Law');
  const [tutorMode, setTutorMode] = useState<
    'explain' | 'explain-simple' | 'step-by-step' | 'quiz' | 'practice-irac' | 'feedback'
  >('step-by-step');
  const [loading, setLoading] = useState(false);
  const [tutorResponse, setTutorResponse] = useState<string | null>(null);
  const [suggestedActions, setSuggestedActions] = useState<string[]>([]);

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Student answer review state
  const [studentAnswerText, setStudentAnswerText] = useState('');
  const [feedbackResult, setFeedbackResult] = useState<any | null>(null);

  // Practice IRAC problem state
  const [iracProblem, setIracProblem] = useState<any | null>(null);
  const [showModelAnswer, setShowModelAnswer] = useState(false);

  // ==========================================
  // POMODORO FOCUS TIMER STATE
  // ==========================================
  const [timerMode, setTimerMode] = useState<'pomodoro' | 'deep' | 'shortBreak' | 'longBreak'>('pomodoro');
  const [timerDuration, setTimerDuration] = useState<number>(25 * 60); // in seconds
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [isTimerOpen, setIsTimerOpen] = useState<boolean>(true);
  const [logToast, setLogToast] = useState<string | null>(null);

  // Play audio chime using Web Audio API
  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3); // G5
      osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.6); // C6

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      // Audio context might be restricted, gracefully ignore
    }
  };

  // Timer tick interval
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isTimerRunning && timerSecondsLeft === 0) {
      setIsTimerRunning(false);
      handleCompleteTimer();
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSecondsLeft]);

  // Complete and log session
  const handleCompleteTimer = () => {
    const minutesToLog = Math.max(1, Math.round(timerDuration / 60));
    playChime();
    logStudySession(topic, minutesToLog);
    setLogToast(`Focus session complete! Logged ${minutesToLog} mins to "${topic}" in your progress model.`);
    setTimeout(() => setLogToast(null), 6000);
  };

  // Manual log of current session
  const handleManualLogNow = () => {
    const elapsedSeconds = timerDuration - timerSecondsLeft;
    const minutesToLog = Math.max(1, Math.round(elapsedSeconds / 60) || Math.round(timerDuration / 60));
    setIsTimerRunning(false);
    logStudySession(topic, minutesToLog);
    playChime();
    setLogToast(`Manual Log: Recorded ${minutesToLog} mins for "${topic}" in your progress model.`);
    setTimeout(() => setLogToast(null), 6000);
  };

  // Change timer preset
  const handleSelectTimerPreset = (preset: 'pomodoro' | 'deep' | 'shortBreak' | 'longBreak') => {
    setIsTimerRunning(false);
    setTimerMode(preset);
    let seconds = 25 * 60;
    if (preset === 'pomodoro') seconds = 25 * 60;
    if (preset === 'deep') seconds = 45 * 60;
    if (preset === 'shortBreak') seconds = 5 * 60;
    if (preset === 'longBreak') seconds = 15 * 60;
    setTimerDuration(seconds);
    setTimerSecondsLeft(seconds);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerSecondsLeft(timerDuration);
  };

  // Format MM:SS
  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const timerProgress = Math.round(((timerDuration - timerSecondsLeft) / timerDuration) * 100);

  // ==========================================
  // TUTOR SESSIONS
  // ==========================================
  const startTutorSession = async (mode = tutorMode, customTopic = topic) => {
    setLoading(true);
    setTutorResponse(null);
    setQuizQuestions(null);
    setFeedbackResult(null);
    setIracProblem(null);
    setShowModelAnswer(false);

    try {
      const relatedDocs = materials
        .filter((m) => m.topic.toLowerCase().includes(customTopic.toLowerCase()) || m.subject.toLowerCase().includes(customTopic.toLowerCase()))
        .map((m) => `[Document: ${m.title}]\n${m.extractedText.slice(0, 1000)}`)
        .join('\n\n');

      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: customTopic,
          mode,
          userAnswer: studentAnswerText,
          materialsContext: relatedDocs,
        }),
      });

      if (!res.ok) throw new Error('Tutor session failed');
      const data = await res.json();

      if (mode === 'quiz') {
        setQuizQuestions(data.questions || []);
        setSelectedAnswers({});
        setQuizSubmitted(false);
        setQuizScore(null);
      } else if (mode === 'practice-irac') {
        setIracProblem(data);
      } else if (mode === 'feedback') {
        setFeedbackResult(data);
        if (data.score) {
          const matchingWeek = syllabus.weeks.find((w) =>
            w.title.toLowerCase().includes(customTopic.toLowerCase())
          );
          if (matchingWeek) {
            updateTopicMastery(matchingWeek.weekNumber, data.score);
          }
        }
      } else {
        setTutorResponse(data.response || 'Tutor response generated.');
        setSuggestedActions(data.suggestedNextActions || []);
      }
    } catch (err: any) {
      console.error(err);
      setTutorResponse(`Tutor error: ${err.message}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectQuizAnswer = (qIndex: number, optIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!quizQuestions) return;
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });

    const percent = Math.round((correctCount / quizQuestions.length) * 100);
    setQuizScore(percent);
    setQuizSubmitted(true);

    const matchingWeek = syllabus.weeks.find((w) =>
      w.title.toLowerCase().includes(topic.toLowerCase())
    );
    if (matchingWeek) {
      updateTopicMastery(matchingWeek.weekNumber, percent);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 max-w-5xl mx-auto w-full text-slate-100 space-y-8">
      {/* Tutor Header */}
      <div className="pb-4 border-b border-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-purple-400 uppercase tracking-wider mb-1">
          <Brain className="w-3.5 h-3.5" />
          <span>Socratic AI Tutor & Knowledge Gap Diagnostic</span>
        </div>
        <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
          Adaptive University Law Tutor
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Engages interactively: explains doctrines step-by-step, tests retention, critiques legal answers, and logs focused study time.
        </p>
      </div>

      {/* ======================================================== */}
      {/* POMODORO FOCUS STUDY TIMER WIDGET */}
      {/* ======================================================== */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 overflow-hidden shadow-xl transition">
        {/* Widget Bar Header */}
        <div
          className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none border-b border-slate-800/80"
          onClick={() => setIsTimerOpen(!isTimerOpen)}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${isTimerRunning ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse' : 'bg-slate-800 text-slate-300'}`}>
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base text-white">Pomodoro Focus Timer</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Adaptive Progress Model
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                <span>Active Focus: <strong className="text-slate-200">{topic}</strong></span>
                <span>•</span>
                <span className="text-amber-400 font-mono font-medium">Logged: {totalStudyMinutesLogged} mins</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-white bg-slate-950/80 px-3.5 py-1 rounded-xl border border-slate-800">
              {formatTimer(timerSecondsLeft)}
            </div>

            <button
              type="button"
              className="text-slate-400 hover:text-white transition"
              aria-label={isTimerOpen ? 'Collapse Timer' : 'Expand Timer'}
            >
              {isTimerOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Timer Body */}
        {isTimerOpen && (
          <div className="p-5 sm:p-6 space-y-5 animate-fade-in">
            {/* Progress Toast Notification */}
            {logToast && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 animate-fade-in">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-medium">{logToast}</span>
              </div>
            )}

            {/* Presets & Controls Grid */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Presets */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {[
                  { id: 'pomodoro', label: '25m Pomodoro', icon: '🍅' },
                  { id: 'deep', label: '45m Deep Study', icon: '🧠' },
                  { id: 'shortBreak', label: '5m Short Break', icon: '☕' },
                  { id: 'longBreak', label: '15m Long Break', icon: '🌿' },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectTimerPreset(preset.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1.5 ${
                      timerMode === preset.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    <span>{preset.icon}</span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
                <button
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition shadow-md ${
                    isTimerRunning
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                  }`}
                >
                  {isTimerRunning ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Start Focus</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleResetTimer}
                  className="p-2.5 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl border border-slate-800 transition"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  onClick={handleManualLogNow}
                  className="px-3.5 py-2.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/40 text-emerald-400 rounded-xl text-xs font-medium transition flex items-center gap-1.5"
                  title="Manually log session to syllabus progress model"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Log Session</span>
                </button>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
                <span>{isTimerRunning ? 'Session in progress...' : 'Timer paused'}</span>
                <span>{timerProgress}% Elapsed</span>
              </div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${timerProgress}%` }}
                ></div>
              </div>
            </div>

            {/* Recent Logged Study Sessions Strip */}
            {studyLogs.length > 0 && (
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Recent Focus Logs:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {studyLogs.slice(0, 3).map((log) => (
                    <span
                      key={log.id}
                      className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 font-mono"
                    >
                      +{log.durationMinutes}m • {log.topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tutor Mode Selector & Topic Input */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Subject or Topic to Master:
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Consideration in Contract Law, Promissory Estoppel, Duty of Care"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => startTutorSession(tutorMode, topic)}
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition shadow-md shadow-indigo-600/20"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                  <span>Preparing Tutoring Session...</span>
                </>
              ) : (
                <>
                  <GraduationCap className="w-4 h-4 text-amber-300" />
                  <span>Start Tutor Session</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mode Selector Buttons */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Pedagogical Mode:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { id: 'step-by-step', label: 'Step-by-Step', icon: '1️⃣' },
              { id: 'explain-simple', label: 'Explain Simply', icon: '💡' },
              { id: 'explain', label: 'Doctrinal Deep Dive', icon: '⚖️' },
              { id: 'quiz', label: 'Mastery Quiz', icon: '📝' },
              { id: 'practice-irac', label: 'Practice IRAC Problem', icon: '🎯' },
              { id: 'feedback', label: 'Review My Answer', icon: '🔍' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setTutorMode(m.id as any);
                  startTutorSession(m.id as any, topic);
                }}
                className={`p-3 rounded-xl border text-xs font-medium text-left transition flex flex-col justify-between gap-1.5 ${
                  tutorMode === m.id
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span className="text-base">{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TUTOR RESPONSE: EXPLANATION / STEP-BY-STEP */}
      {tutorResponse && (
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-indigo-400">
              <GraduationCap className="w-5 h-5" />
              <h2 className="font-serif font-bold text-lg text-white">Socratic Tutorial on {topic}</h2>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              Adaptive Tutor Engine
            </span>
          </div>

          <div className="prose prose-invert max-w-none text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
            {tutorResponse}
          </div>

          {suggestedActions.length > 0 && (
            <div className="pt-4 border-t border-slate-800">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                Recommended Next Exercises:
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestedActions.map((act, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (act.toLowerCase().includes('quiz')) {
                        setTutorMode('quiz');
                        startTutorSession('quiz');
                      } else if (act.toLowerCase().includes('irac') || act.toLowerCase().includes('problem')) {
                        setTutorMode('practice-irac');
                        startTutorSession('practice-irac');
                      } else {
                        setTopic(act);
                        startTutorSession(tutorMode, act);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 hover:text-white transition flex items-center gap-1.5"
                  >
                    <span>{act}</span>
                    <ArrowRight className="w-3 h-3 text-indigo-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* QUIZ MODE INTERFACE */}
      {quizQuestions && (
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono text-purple-400 uppercase tracking-wider mb-1">Interactive Assessment</div>
              <h2 className="font-serif font-bold text-xl text-white">Diagnostic Quiz: {topic}</h2>
            </div>
            {quizScore !== null && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-mono text-sm font-bold">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Score: {quizScore}%</span>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {quizQuestions.map((q, qIdx) => (
              <div key={q.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="font-medium text-sm text-white">
                  {qIdx + 1}. {q.question}
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[qIdx] === optIdx;
                    const isCorrect = q.correctIndex === optIdx;

                    let btnClass = 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700';
                    if (quizSubmitted) {
                      if (isCorrect) {
                        btnClass = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-semibold';
                      } else if (isSelected && !isCorrect) {
                        btnClass = 'bg-rose-500/20 border-rose-500 text-rose-200';
                      }
                    } else if (isSelected) {
                      btnClass = 'bg-indigo-600/20 border-indigo-500 text-white font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectQuizAnswer(qIdx, optIdx)}
                        className={`w-full p-3 rounded-xl border text-xs text-left transition flex items-center justify-between gap-3 ${btnClass}`}
                      >
                        <span>{opt}</span>
                        {quizSubmitted && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {quizSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <div className="mt-3 p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300">
                    <span className="font-semibold text-amber-400">Doctrinal Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            {!quizSubmitted ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold transition"
              >
                Submit Answers & Update Syllabus
              </button>
            ) : (
              <div className="w-full flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  Syllabus mastery score updated. AI has adapted your review recommendations.
                </span>
                <button
                  onClick={() => startTutorSession('quiz')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Another Quiz</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRACTICE IRAC PROBLEM MODE */}
      {iracProblem && (
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono text-amber-400 uppercase tracking-wider mb-1">
                Law Problem Question (IRAC Method)
              </div>
              <h2 className="font-serif font-bold text-xl text-white">Scenario on {topic}</h2>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              Exam Standard
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Factual Scenario:
            </div>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-serif">
              {iracProblem.scenario}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">
                1. Legal Issues to Identify:
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                {iracProblem.issues?.map((iss: string, i: number) => (
                  <li key={i}>{iss}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
                2. Applicable Legal Rules & Authorities:
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                {iracProblem.rules?.map((rule: string, i: number) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <button
              onClick={() => setShowModelAnswer(!showModelAnswer)}
              className="px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold transition"
            >
              {showModelAnswer ? 'Hide High-Scoring Model Answer' : 'Reveal High-Scoring Model Answer (First Class)'}
            </button>

            {showModelAnswer && (
              <div className="mt-4 p-5 rounded-xl bg-slate-950/90 border border-slate-800 font-sans text-xs text-slate-200 leading-relaxed whitespace-pre-wrap animate-fade-in">
                <div className="font-mono text-indigo-400 uppercase tracking-wider text-[11px] mb-2 font-bold">
                  MODEL IRAC ANSWER:
                </div>
                {iracProblem.modelAnswer}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FEEDBACK MODE (STUDENT SUBMISSION) */}
      {tutorMode === 'feedback' && !feedbackResult && (
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="text-sm font-semibold text-white">
            Paste your draft answer or problem analysis on {topic}:
          </div>
          <textarea
            value={studentAnswerText}
            onChange={(e) => setStudentAnswerText(e.target.value)}
            rows={6}
            placeholder="Write your explanation or advice to the client here (e.g. In advising party A, the primary issue is whether practical benefit applies...)"
            className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed"
          ></textarea>

          <button
            onClick={() => startTutorSession('feedback')}
            disabled={!studentAnswerText.trim() || loading}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold transition flex items-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Mark Answer & Diagnose Knowledge Gaps</span>
          </button>
        </div>
      )}

      {feedbackResult && (
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-5 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono text-indigo-400 uppercase tracking-wider mb-1">
                Tutor Feedback & Diagnostic
              </div>
              <h2 className="font-serif font-bold text-xl text-white">Evaluation Report</h2>
            </div>
            <div className="px-4 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono font-bold text-base">
              Score: {feedbackResult.score}/100
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            {feedbackResult.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
                Demonstrated Strengths:
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                {feedbackResult.strengths?.map((str: string, i: number) => (
                  <li key={i}>{str}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20">
              <div className="text-xs font-semibold text-rose-400 uppercase tracking-wider mb-2">
                Knowledge Gaps & Missed Nuances:
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                {feedbackResult.gaps?.map((gap: string, i: number) => (
                  <li key={i}>{gap}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-400 uppercase mb-1">
                Recommended Study Allocation:
              </div>
              <div className="text-sm font-semibold text-white">
                Spend {feedbackResult.recommendedStudyMinutes || 45} minutes reviewing {feedbackResult.recommendedFocus || 'key precedent authorities'}.
              </div>
            </div>
            <button
              onClick={() => {
                setStudentAnswerText('');
                setFeedbackResult(null);
              }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium"
            >
              Submit Another Draft
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
