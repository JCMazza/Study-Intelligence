import React, { useState, useRef } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { LearningMaterial } from '../../types';
import {
  Upload,
  Image as ImageIcon,
  FileText,
  Search,
  FolderTree,
  Tag,
  CheckCircle,
  Sparkles,
  Trash2,
  Edit2,
  GraduationCap,
  MessageSquare,
  HelpCircle,
  Eye,
  Camera,
  Layers,
  ChevronRight,
  X,
  FileCheck,
} from 'lucide-react';

interface MaterialsViewProps {
  onAskMaterialInChat: (material: LearningMaterial) => void;
  onTutorMaterial: (material: LearningMaterial) => void;
}

export const MaterialsView: React.FC<MaterialsViewProps> = ({
  onAskMaterialInChat,
  onTutorMaterial,
}) => {
  const {
    materials,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    allSubjects,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [inspectingMaterial, setInspectingMaterial] = useState<LearningMaterial | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Upload modal state
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<'image' | 'notes' | 'pdf' | 'text'>('image');
  const [selectedSourceType, setSelectedSourceType] = useState<string>('lecture');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filtered materials
  const filteredMaterials = materials.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      m.extractedText.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSubject = !selectedSubject || m.subject.toLowerCase() === selectedSubject.toLowerCase();
    return matchesSearch && matchesSubject;
  });

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const isImg = file.type.startsWith('image/');

    if (isImg) {
      setFileType('image');
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFileType('text');
      const reader = new FileReader();
      reader.onload = (event) => {
        setTextInput((event.target?.result as string) || '');
      };
      reader.readAsText(file);
    }
  };

  // Submit file for AI multimodal extraction
  const handleProcessUpload = async () => {
    if (!fileName) {
      setUploadError('Please select a file or provide handwritten notes');
      return;
    }

    setIsProcessing(true);
    setUploadError(null);

    try {
      let base64Clean = '';
      let mimeType = 'image/png';

      if (imagePreview) {
        const parts = imagePreview.split(',');
        base64Clean = parts[1] || '';
        const match = parts[0]?.match(/:(.*?);/);
        if (match) mimeType = match[1];
      }

      const res = await fetch('/api/analyze-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fileName,
          base64Data: base64Clean,
          mimeType,
          textContent: textInput,
          sourceType: selectedSourceType,
        }),
      });

      if (!res.ok) {
        throw new Error('Analysis request failed');
      }

      const data = await res.json();

      const newMaterial: LearningMaterial = {
        id: data.id || `mat-${Date.now()}`,
        userId: 'current-user',
        title: data.title || fileName.replace(/\.[^/.]+$/, ''),
        subject: data.subject || 'Law',
        topic: data.topic || 'General Principle',
        type: fileType,
        sourceType: data.sourceType || selectedSourceType,
        chunkCount: data.chunkCount || 3,
        summary: data.summary || 'Uploaded learning material analyzed by Study Intelligence.',
        extractedText: data.extractedText || textInput || 'Transcribed content.',
        keyConcepts: data.keyConcepts || ['Legal Principle', 'Case Authority'],
        practiceQuestions: data.practiceQuestions || ['How does this principle apply to a practical scenario?'],
        tags: data.tags || [data.subject, data.topic],
        uploadDate: new Date().toISOString(),
        source: selectedSourceType.replace('_', ' ').toUpperCase(),
        fileSize: '1.8 MB',
        imageData: imagePreview || undefined,
      };

      addMaterial(newMaterial);
      setIsUploadOpen(false);
      setImagePreview(null);
      setTextInput('');
      setFileName('');
      setInspectingMaterial(newMaterial);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Error analyzing material. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 max-w-6xl mx-auto w-full text-slate-100 space-y-8">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-900">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 uppercase tracking-wider mb-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Personal Knowledge Base</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
            My Learning Materials
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            NotebookLM-style personal repository. Upload PDFs, slides, and photos of handwritten notes.
          </p>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition shadow-md shadow-indigo-600/20 shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Material / Scan Notes</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search within extracted handwritten text, summaries, concepts, or tags..."
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Subject Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedSubject(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              selectedSubject === null
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            All Subjects ({materials.length})
          </button>
          {allSubjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                selectedSubject === sub
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMaterials.map((mat) => (
          <div
            key={mat.id}
            className="rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-900 flex flex-col justify-between overflow-hidden transition group"
          >
            <div>
              {/* Optional image thumbnail preview if handwritten note or scan */}
              {mat.imageData ? (
                <div
                  onClick={() => setInspectingMaterial(mat)}
                  className="h-32 w-full bg-slate-950 overflow-hidden relative cursor-pointer border-b border-slate-800"
                >
                  <img
                    src={mat.imageData}
                    alt={mat.title}
                    className="w-full h-full object-cover object-top opacity-90 group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[10px] font-mono text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <Camera className="w-3 h-3" />
                    <span>Multimodal Ingest</span>
                  </div>
                </div>
              ) : (
                <div className="h-10 px-4 pt-3 flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono text-[10px] uppercase text-indigo-400">{mat.source}</span>
                  <span className="font-mono text-[10px]">{mat.fileSize || 'Doc'}</span>
                </div>
              )}

              <div className="p-5">
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {mat.subject}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    {mat.topic}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 ml-auto">
                    {mat.chunkCount || 3} chunks
                  </span>
                </div>

                <h3
                  onClick={() => setInspectingMaterial(mat)}
                  className="font-serif font-bold text-base text-white group-hover:text-indigo-300 transition cursor-pointer mb-2 line-clamp-2"
                >
                  {mat.title}
                </h3>

                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-4">
                  {mat.summary}
                </p>

                {/* Key Concepts Preview */}
                <div className="space-y-1 mb-4">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Key Concepts:</div>
                  <div className="flex flex-wrap gap-1">
                    {mat.keyConcepts.slice(0, 3).map((kc, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                        {kc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <button
                onClick={() => setInspectingMaterial(mat)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                title="Inspect transcription and full details"
              >
                <Eye className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onAskMaterialInChat(mat)}
                  className="px-2.5 py-1 text-xs font-medium text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition flex items-center gap-1"
                  title="Ask questions in Chat using this document"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask AI</span>
                </button>

                <button
                  onClick={() => onTutorMaterial(mat)}
                  className="px-2.5 py-1 text-xs font-medium text-amber-400 hover:bg-amber-500/10 rounded-lg transition flex items-center gap-1"
                  title="Teach me this topic step-by-step"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Teach Me</span>
                </button>

                <button
                  onClick={() => deleteMaterial(mat.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                  title="Remove material"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredMaterials.length === 0 && (
        <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl p-8">
          <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white mb-1">No learning materials match your filter</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            Upload notes, lecture slides, or photos of your handwritten diagrams to automatically build your knowledge base.
          </p>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium"
          >
            Upload Material
          </button>
        </div>
      )}

      {/* INSPECT MATERIAL DRAWER / MODAL */}
      {inspectingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-3xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 overflow-y-auto text-slate-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setInspectingMaterial(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {inspectingMaterial.subject}
              </span>
              <span className="text-xs text-slate-400">• {inspectingMaterial.topic}</span>
            </div>

            <h2 className="text-2xl font-serif font-bold text-white mb-4">
              {inspectingMaterial.title}
            </h2>

            {/* If has image, display full preview */}
            {inspectingMaterial.imageData && (
              <div className="mb-6 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-2">
                <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-amber-400" />
                  <span>Original Handwritten Image / Diagram Context</span>
                </div>
                <img
                  src={inspectingMaterial.imageData}
                  alt={inspectingMaterial.title}
                  className="w-full max-h-72 object-contain rounded-lg"
                />
              </div>
            )}

            <div className="space-y-5">
              {/* AI High-Yield Summary */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Synthesis & Core Ratio</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {inspectingMaterial.summary}
                </p>
              </div>

              {/* Multimodal Transcribed Text */}
              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Full Transcribed Knowledge & Case Law Notes
                </div>
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {inspectingMaterial.extractedText}
                </div>
              </div>

              {/* Practice Questions */}
              {inspectingMaterial.practiceQuestions?.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                  <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Generated Practice & Exam Questions</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200 list-disc list-inside">
                    {inspectingMaterial.practiceQuestions.map((q, idx) => (
                      <li key={idx} className="leading-relaxed">{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Drawer footer actions */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-400">
                Uploaded: {new Date(inspectingMaterial.uploadDate).toLocaleDateString()}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const mat = inspectingMaterial;
                    setInspectingMaterial(null);
                    onAskMaterialInChat(mat);
                  }}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Discuss in Chat</span>
                </button>

                <button
                  onClick={() => {
                    const mat = inspectingMaterial;
                    setInspectingMaterial(null);
                    onTutorMaterial(mat);
                  }}
                  className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Start Tutor Drill</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD MODAL */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 relative text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsUploadOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-white">Upload Learning Material</h3>
                <p className="text-xs text-slate-400">Supports PDF, Word, TXT, Slides, and Photos of handwritten notes</p>
              </div>
            </div>

            {uploadError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
                {uploadError}
              </div>
            )}

            <div className="space-y-4">
              {/* Drag & Drop / File Input Box */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-6 text-center cursor-pointer bg-slate-950/60 transition group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.txt,.doc,.docx,.ppt,.pptx"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {imagePreview ? (
                  <div className="space-y-2">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-36 mx-auto rounded-lg object-contain border border-slate-800"
                    />
                    <div className="text-xs text-emerald-400 font-mono flex items-center justify-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{fileName} (Ready for Multimodal OCR)</span>
                    </div>
                  </div>
                ) : fileName ? (
                  <div className="space-y-1">
                    <FileCheck className="w-8 h-8 text-emerald-400 mx-auto" />
                    <div className="text-xs font-semibold text-white">{fileName}</div>
                    <div className="text-[11px] text-slate-400">Click to choose another file</div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-semibold text-white">
                      Click to browse or drop note photograph / PDF
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Gemini's multimodal model will read handwritten text, tables, and case diagrams
                    </p>
                  </div>
                )}
              </div>

              {/* Or Paste text/notes directly */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Or paste note text / lecture extract directly:
                </label>
                <textarea
                  value={textInput}
                  onChange={(e) => {
                    setTextInput(e.target.value);
                    if (!fileName) setFileName('Pasted Lecture Notes.txt');
                  }}
                  rows={4}
                  placeholder="Paste lecture transcript, tutorial notes, or case extracts..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
                ></textarea>
              </div>

              {/* Source Type Classification */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Source Classification (for RAG attribution):
                </label>
                <select
                  value={selectedSourceType}
                  onChange={(e) => setSelectedSourceType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="lecture">Lecture Notes / Slides</option>
                  <option value="seminar">Seminar / Tutorial Handout</option>
                  <option value="case">Case Law Brief / Judgment</option>
                  <option value="legislation">Statute / Legislation</option>
                  <option value="textbook">Textbook Chapter / Digest</option>
                  <option value="journal">Law Journal / Academic Article</option>
                  <option value="personal_notes">Personal Handwritten Notes</option>
                  <option value="diagram">Visual Diagram / Mind Map</option>
                  <option value="screenshot">Screenshot / Scan</option>
                  <option value="assignment">Assignment / Reading List</option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="button"
                onClick={handleProcessUpload}
                disabled={isProcessing}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                {isProcessing ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                    <span>Analyzing & Transcribing with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Extract Knowledge & Categorize</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
