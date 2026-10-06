import express, { Request, Response } from 'express';
import { getAIProvider } from './ai/index.ts';
import { documentProcessor } from './knowledge/documentProcessor.ts';
import { hybridRetriever } from './knowledge/retrieval.ts';
import { knowledgeStore } from './knowledge/knowledgeStore.ts';
import { deepResearchEngine } from './research/deepResearchEngine.ts';
import { verificationEngine } from './verification/verificationEngine.ts';

export const apiRouter = express.Router();

apiRouter.use(express.json({ limit: '50mb' }));
apiRouter.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ==========================================
// 1. RAG-AWARE CHAT ENDPOINT
// ==========================================
apiRouter.post('/chat', async (req: Request, res: Response) => {
  try {
    const {
      messages = [],
      sourceMode = 'both', // 'materials' | 'web' | 'both'
      userId = 'demo-user',
      isLegalMode = true,
      currentTopic = '',
    } = req.body;

    const userPrompt = messages[messages.length - 1]?.content || '';
    if (!userPrompt) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const ai = getAIProvider();
    let evidenceContext = '';
    const citations: any[] = [];
    let hasEnoughGrounding = true;

    // A. Retrieve personal knowledge chunks if "materials" or "both" is selected
    if (sourceMode === 'materials' || sourceMode === 'both') {
      const ragResult = await hybridRetriever.retrieve(
        userPrompt,
        { userId, topic: currentTopic || undefined },
        4
      );

      hasEnoughGrounding = ragResult.hasEnoughGrounding;

      if (ragResult.chunks.length > 0) {
        evidenceContext = `\n=== RETRIEVED USER KNOWLEDGE BASE EVIDENCE ===\n${ragResult.assembledContext}\n===============================================\n`;
        ragResult.citations.forEach((c) => {
          citations.push({
            id: c.id,
            title: c.title,
            sourceType: 'user_material',
            excerpt: c.excerpt,
            url: '',
          });
        });
      }
    }

    // B. Anti-hallucination check when strictly querying "My Materials"
    if (sourceMode === 'materials' && (!hasEnoughGrounding || citations.length === 0)) {
      return res.json({
        text: `I couldn't find enough information about this in your uploaded learning materials.\n\nWould you like me to **Search the web** or run **Deep Research** across authoritative legal databases for "${userPrompt}"?`,
        citations: [],
        notEnoughMaterialGrounding: true,
      });
    }

    // C. Construct system instruction with strict source attribution
    const systemInstruction = `You are Study Intelligence, a high-precision academic and legal research workspace assistant.
AI Engine: ${ai.name} (Provider-Agnostic Knowledge Architecture).
Active Focus: ${isLegalMode ? 'University Law (Common Law / UK / Commonwealth focus)' : 'Academic Study & Professional Work'}.
Source Mode: "${sourceMode}".

GROUNDING & CITATION RULES:
1. Every time you assert a specific legal principle, test, ratio, or fact derived from the provided materials or search, attach an inline citation marker like [1], [2].
2. When referencing user materials, specify the document name, heading, and page number if available.
3. If legal mode is active:
   - Differentiate Primary Authority (binding judgments, statutes) from Secondary Authority (treatises, Law Commission, academic reviews).
   - NEVER fabricate or invent case citations. If an authority is unverified, clearly state that.
4. At the end of your response, present a clear "### Sources" breakdown distinguishing:
   - My Materials (Personal Knowledge Base)
   - Legal Authorities (Primary binding cases & legislation)
   - Web Research (External verified references)`;

    // D. Build contextual chat history
    const chatContents = messages.slice(-5, -1).map((m: any) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    const finalUserMessage = evidenceContext
      ? `${evidenceContext}\n\nUser Question: ${userPrompt}`
      : userPrompt;

    chatContents.push({ role: 'user', content: finalUserMessage });

    const chatResponse = await ai.chat(chatContents, {
      systemInstruction,
      enableSearchGrounding: sourceMode === 'web' || sourceMode === 'both',
    });

    // E. Merge web search grounding citations if available
    if (chatResponse.groundingReferences && chatResponse.groundingReferences.length > 0) {
      const currentCount = citations.length;
      chatResponse.groundingReferences.forEach((gr, idx) => {
        citations.push({
          id: currentCount + idx + 1,
          title: gr.title,
          sourceType: isLegalMode ? 'primary_authority' : 'web',
          excerpt: gr.snippet || 'Web Search Grounding Reference',
          url: gr.url,
        });
      });
    }

    // F. Run High-Confidence Evidence & Verification Layer
    // Pipeline: RETRIEVAL -> EVIDENCE -> GENERATION -> CLAIM EXTRACTION -> CLAIM VERIFICATION -> CITATION -> FINAL RESPONSE
    const verificationReport = await verificationEngine.verifyAnswer({
      question: userPrompt,
      draftAnswer: chatResponse.text,
      evidenceItems: citations.map((c) => ({
        title: c.title,
        sourceType: c.sourceType,
        url: c.url,
        excerpt: c.excerpt,
        pageNumber: c.pageNumber,
        heading: c.heading,
      })),
      academicIntegrityMode: Boolean(req.body.academicIntegrityMode),
      isLegalMode,
    });

    res.json({
      text: chatResponse.text,
      citations,
      searchQueries: chatResponse.searchQueries || [],
      usedChunksCount: citations.filter((c) => c.sourceType === 'user_material').length,
      verificationReport,
    });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: error.message || 'Chat generation failed' });
  }
});

// ==========================================
// 2. DOCUMENT INGESTION & RAG INDEXING
// ==========================================
apiRouter.post('/analyze-material', async (req: Request, res: Response) => {
  try {
    const {
      name,
      base64Data,
      mimeType = 'image/png',
      textContent = '',
      userId = 'demo-user',
      sourceType,
    } = req.body;

    const docMetadata = await documentProcessor.processAndIndex({
      userId,
      filename: name || 'Uploaded Material',
      contentType: mimeType,
      base64Data,
      textContent,
      sourceType,
    });

    res.json({
      id: docMetadata.id,
      title: docMetadata.filename,
      subject: docMetadata.subject,
      topic: docMetadata.topic,
      sourceType: docMetadata.sourceType,
      extractedText: docMetadata.extractedText,
      summary: docMetadata.summary,
      keyConcepts: docMetadata.keyConcepts,
      practiceQuestions: docMetadata.practiceQuestions,
      tags: docMetadata.tags,
      originalImageData: docMetadata.originalImageData,
      chunkCount: docMetadata.chunkCount,
    });
  } catch (error: any) {
    console.error('Error in /api/analyze-material:', error);
    res.status(500).json({ error: error.message || 'Document processing failed' });
  }
});

// ==========================================
// 3. DEEP RESEARCH ENGINE
// ==========================================
apiRouter.post('/deep-research', async (req: Request, res: Response) => {
  try {
    const { query, jurisdiction, isLegal = true, userId = 'demo-user', academicIntegrityMode = false } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Research query is required' });
    }

    const researchResult: any = await deepResearchEngine.executeResearch({
      query,
      jurisdiction,
      isLegal,
      userId,
      includePersonalMaterials: true,
    });

    // Run High-Confidence Evidence & Verification on Deep Research findings
    const findingsText = (researchResult.findings || [])
      .map((f: any) => `${f.heading}:\n${f.content}`)
      .join('\n\n');
    const fullDraft = `${researchResult.summary || ''}\n\n${findingsText}\n\n${researchResult.conclusion || ''}`;

    const verificationReport = await verificationEngine.verifyAnswer({
      question: query,
      draftAnswer: fullDraft,
      evidenceItems: (researchResult.citations || []).map((c: any) => ({
        title: c.title,
        sourceType: c.sourceType,
        url: c.url,
        excerpt: c.excerpt,
      })),
      academicIntegrityMode: Boolean(academicIntegrityMode),
      isLegalMode: Boolean(isLegal),
    });

    researchResult.verificationReport = verificationReport;
    res.json(researchResult);
  } catch (error: any) {
    console.error('Error in /api/deep-research:', error);
    res.status(500).json({ error: error.message || 'Deep research failed' });
  }
});

// ==========================================
// 3B. STANDALONE EVIDENCE & VERIFICATION AUDIT
// ==========================================
apiRouter.post('/verify', async (req: Request, res: Response) => {
  try {
    const {
      question = '',
      draftText = '',
      academicIntegrityMode = false,
      isLegalMode = true,
      userId = 'demo-user',
    } = req.body;

    if (!draftText) {
      return res.status(400).json({ error: 'draftText is required for verification' });
    }

    // Retrieve supporting materials from user knowledge base
    const ragResult = await hybridRetriever.retrieve(
      question || draftText.slice(0, 150),
      { userId },
      5
    );

    const evidenceItems = ragResult.citations.map((c) => ({
      title: c.title,
      sourceType: c.sourceType,
      excerpt: c.excerpt,
      pageNumber: c.pageNumber,
      heading: c.heading,
      url: '',
    }));

    const report = await verificationEngine.verifyAnswer({
      question: question || 'Legal and academic drafting verification audit',
      draftAnswer: draftText,
      evidenceItems,
      academicIntegrityMode: Boolean(academicIntegrityMode),
      isLegalMode: Boolean(isLegalMode),
    });

    res.json({ verificationReport: report });
  } catch (error: any) {
    console.error('Error in /api/verify:', error);
    res.status(500).json({ error: error.message || 'Verification audit failed' });
  }
});

// ==========================================
// 4. RAG-AWARE AI TUTOR
// ==========================================
apiRouter.post('/tutor', async (req: Request, res: Response) => {
  try {
    const {
      topic = 'Consideration in Contract Law',
      mode = 'step-by-step',
      userAnswer = '',
      userId = 'demo-user',
    } = req.body;

    const ai = getAIProvider();

    // RAG Retrieval: Retrieve actual notes & authorities on the topic
    const ragResult = await hybridRetriever.retrieve(topic, { userId }, 4);
    const knowledgeContext = ragResult.assembledContext
      ? `\nStudent's Uploaded Learning Material on ${topic}:\n"""\n${ragResult.assembledContext}\n"""\n`
      : '';

    let prompt = '';

    if (mode === 'quiz') {
      prompt = `Create an adaptive 3-question multiple choice test on "${topic}" grounded in the student's materials below.
${knowledgeContext}

Return strict JSON:
{
  "title": "Interactive Mastery Quiz: ${topic}",
  "questions": [
    {
      "id": 1,
      "question": "Clear problem or doctrinal question",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "explanation": "Clear explanation of the correct legal principle and citation, referencing student materials if applicable"
    }
  ]
}`;
    } else if (mode === 'practice-irac') {
      prompt = `Generate a realistic university law problem question on "${topic}" using the IRAC structure (Issue, Rule, Application, Conclusion).
Ground the rules in the student's study materials:
${knowledgeContext}

Return strict JSON:
{
  "scenario": "Engaging problem scenario text...",
  "issues": ["Issue 1", "Issue 2"],
  "rules": ["Rule 1 with case citation", "Rule 2"],
  "modelAnswer": "Comprehensive model answer following IRAC format...",
  "commonPitfalls": ["Pitfall to avoid"]
}`;
    } else if (mode === 'feedback') {
      prompt = `You are a university law tutor marking a student's answer on "${topic}".
Student's draft:
"""
${userAnswer}
"""
Reference Knowledge Base:
${knowledgeContext}

Return strict JSON:
{
  "score": 75,
  "summary": "Critique of the answer",
  "strengths": ["Strength 1", "Strength 2"],
  "gaps": ["Gap 1", "Gap 2"],
  "recommendedStudyMinutes": 45,
  "recommendedFocus": "Specific case or doctrine to review",
  "detailedFeedback": "Detailed commentary"
}`;
    } else {
      prompt = `You are an adaptive AI Tutor teaching "${topic}".
Teaching mode: "${mode}".
Reference Knowledge Base:
${knowledgeContext}

Provide an engaging Socratic tutorial.
- In 'explain-simple': Use accessible real-world analogies before technical legal jargon.
- In 'step-by-step': Break the concept into logical numbered phases.
- Bold landmark case citations and mention page/section references if retrieved from the user's materials.

Return strict JSON:
{
  "response": "Markdown formatted tutorial text",
  "suggestedNextActions": ["Practice IRAC Problem", "Take 5-Question Quiz", "Explain Step-by-Step"]
}`;
    }

    const rawResult = await ai.generate(prompt, { responseMimeType: 'application/json' });
    const parsed = JSON.parse(rawResult || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/tutor:', error);
    res.status(500).json({ error: error.message || 'Tutor session failed' });
  }
});

// ==========================================
// 5. RAG-AWARE SYLLABUS GENERATION
// ==========================================
apiRouter.post('/generate-syllabus', async (req: Request, res: Response) => {
  try {
    const { courseTitle = 'Contract Law', targetWeeks = 8, userId = 'demo-user' } = req.body;
    const ai = getAIProvider();

    // Query user's knowledge base for all indexed materials
    const userDocs = knowledgeStore.listDocuments(userId);
    const knowledgeOverview = userDocs
      .map((d) => `• [${d.subject} - ${d.topic}] Title: "${d.filename}" (Source: ${d.sourceType})\nSummary: ${d.summary}`)
      .join('\n\n');

    const prompt = `You are a university curriculum director.
Generate a structured, week-by-week learning syllabus for:
Course: "${courseTitle}"
Target Duration: ${targetWeeks} Weeks
Student's Actual Indexed Learning Materials:
"""
${knowledgeOverview || 'Standard university law syllabus'}
"""

INSTRUCTIONS:
Map the weekly topics directly to the student's actual uploaded materials.
Include recommended reading mapped to the student's library, milestone authorities, practice questions, and estimated study hours.
Return strict JSON:
{
  "courseTitle": "${courseTitle}",
  "estimatedTotalHours": 48,
  "adaptiveSummary": "Pedagogical rationale based on your personal knowledge base",
  "weeks": [
    {
      "weekNumber": 1,
      "title": "Topic title",
      "topics": ["Sub-topic 1", "Sub-topic 2"],
      "keyAuthorities": ["Landmark Case [Year] Citation", "Statute section"],
      "estimatedHours": 6,
      "completed": false,
      "recommendedMaterials": ["Suggested reading from student materials"],
      "practiceQuestion": "Practice exam question"
    }
  ]
}`;

    const rawResult = await ai.generate(prompt, { responseMimeType: 'application/json' });
    const parsed = JSON.parse(rawResult || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/generate-syllabus:', error);
    res.status(500).json({ error: error.message || 'Failed to generate syllabus' });
  }
});

// ==========================================
// 6. KNOWLEDGE STORE INSPECTION ENDPOINTS
// ==========================================
apiRouter.get('/knowledge/documents', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || 'demo-user';
  const docs = knowledgeStore.listDocuments(userId);
  res.json({
    totalDocuments: docs.length,
    documents: docs.map((d) => ({
      id: d.id,
      filename: d.filename,
      subject: d.subject,
      topic: d.topic,
      sourceType: d.sourceType,
      uploadDate: d.uploadDate,
      chunkCount: d.chunkCount || 1,
      summary: d.summary,
      hasOriginalImage: Boolean(d.originalImageData),
    })),
  });
});

apiRouter.post('/knowledge/retrieve', async (req: Request, res: Response) => {
  try {
    const { query, userId = 'demo-user', topK = 4 } = req.body;
    const result = await hybridRetriever.retrieve(query, { userId }, topK);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
