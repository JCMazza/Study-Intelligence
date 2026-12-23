# Study Intelligence

A study workspace for law students. You add your lecture notes, ask questions about them, and get answers that point back to the notes they came from. A second pass then checks the answer against its sources and says which parts it couldn't support.

I built it for my daughter, who is studying law at university, and used it to sharpen my own skills with retrieval-augmented generation (RAG), which means finding the right passages first and having the model answer from those.

**This is a prototype.** It runs on one machine for one person. Read [What it doesn't do yet](#what-it-doesnt-do-yet) before relying on it for real coursework.

![Home screen with a study plan, recent materials and recent research](docs/images/home.png)

## What it does

| Screen | What you can do |
|---|---|
| **My Materials** | Add text files, or photos of handwritten notes, which Gemini transcribes. Each one gets a subject, a topic, a summary, key concepts and practice questions. |
| **Chat** | Ask about your own materials, the web, or both. Citations like `[1]` open the start of the passage in your notes, or a link for web results. |
| **Deep Research** | Get a structured answer to a bigger question, with sub-questions, findings and authorities, plus links that open the same search on Westlaw and Lexis+. |
| **AI Tutor** | Have a topic explained, take a quiz, practise a problem question in IRAC form (issue, rule, application, conclusion), or have your own answer marked. Includes a focus timer. |
| **Study Plan** | Generate a week-by-week syllabus from your materials and export it as Markdown or PDF. |
| **Work** | Draft memos and run the evidence check on them. |

The default jurisdiction is England and Wales.

## How it works

```mermaid
flowchart TD
    A[Text or photo of notes] --> B[Gemini: transcribe, find subject and topic]
    B --> C[Split into passages at headings]
    C --> D[Embed each passage]
    C --> E[Keyword index]

    Q[Question] --> F[Vector search]
    Q --> G[Keyword search]
    D --> F
    E --> G
    F --> H[Combine scores, keep the best 4]
    G --> H
    H --> I{Strong enough match?}
    I -- "no, and only my materials" --> J[Say so, offer the web instead]
    I -- "yes, or web search is on" --> K[Gemini writes the answer with citations]
    K --> L[Second Gemini call checks each claim]
    L --> M[Code applies the Academic Integrity rule]
    M --> N[Answer, sources and evidence report]
```

### Finding the right passage

- **Splitting.** Notes are split at headings, or at the next blank line or full stop at the end of a line once a passage passes about 900 characters. Each passage keeps its document and heading, and its page number if the notes have one.
- **Two searches.** Case names and section numbers need exact words. Questions in plain English often use different words from the notes. So every question runs a vector search and a keyword search.
- **Combining them.** The final score is 55% vector similarity and 45% keyword score. The keyword score is TF-IDF with a bonus for matching more of the question's words.
- **Refusing.** In "My Materials" mode, if the best score is under 0.22 the app doesn't call the model. It says it couldn't find enough and offers to search the web.
- **Embeddings.** Gemini embeddings when there's an API key. Without one, a small local version hashes words and three-letter fragments into 256 numbers. It needs no network, but it matches spelling and not meaning.

I checked the local version with 24 questions about the three example documents and 24 the notes don't cover:

| Check | As it is | Ignoring common words |
|---|---|---|
| Right document first, vector search alone | 18 of 24 | same |
| Right document first, keyword search alone | 22 of 24 | not measured |
| Right document first, both combined | 22 of 24 | 22 of 24 |
| Related questions over the 0.22 limit | 21 of 24 | 21 of 24 |
| Unrelated questions refused, first set (one contains "the") | 11 of 12 | 12 of 12 |
| Unrelated questions refused, second set (all contain "the") | 0 of 12 | 10 of 12 |

"The" counts as a keyword, so almost any question containing it gets through. The right-hand column comes from a copy of the search with a list of common words to skip. That fix isn't in the app yet.

This is a small, easy test. There are only six passages, many of the questions name the case, and it checks for the right document, not the right answer. Combining the two searches did no better than keywords alone here. Gemini embeddings weren't tested.

### Checking the answer

A law student can't cite something because a chatbot said it. So each source is put in one of four tiers:

1. **Primary**: legislation and court judgments
2. **Secondary**: textbooks, journals, the Law Commission, lecture notes
3. **General**: reputable websites
4. **Unverified**: everything else

A second model call lists the claims in the answer and marks each one as supported, partly supported, contradicted, unsupported or unverified. Ordinary code then applies one rule. In Academic Integrity mode, a claim marked as supported but placed in tier 3 or 4 is changed to unverified. It relies on the tier the model gave the claim, so a wrong tier can still get through. The mode is off by default in Chat and Deep Research, and always on in Work. The report also lists contradictions between sources and a table of authorities.

![A research answer with its evidence report and cited authorities](docs/images/deep-research.png)

*Example content that ships with the app.*

## Run it

You need Git and Node.js 20.19 or later in the 20 series, or 22.12 or later. I've run it on version 24.

```bash
git clone https://github.com/JCMazza/Study-Intelligence.git
cd Study-Intelligence
npm install --legacy-peer-deps
npm run dev
```

Then open http://localhost:3000. It starts signed in as a made-up student with example materials. The criminal law one is for display and can't be searched.

`--legacy-peer-deps` is needed because the project asks for esbuild 0.25 and Vite 8 expects 0.27 or newer.

For AI answers, set a [Gemini API key](https://aistudio.google.com/apikey) in the terminal before you start it.

```bash
# macOS or Linux
GEMINI_API_KEY=your-key npm run dev
```

```powershell
# Windows PowerShell
$env:GEMINI_API_KEY="your-key"; npm run dev
```

A `.env` file doesn't work yet, because the app reads the key before it loads the file. With a key set, your notes and questions are sent to Google, and calls may cost money. The app has no spending limit, and a chat answer usually takes two model calls.

Without a key you can look around, and chat returns passages from the notes instead of an answer. The tutor, study plan and other generated content need the key. Don't upload photos without one: the app saves sample text as if it were your notes.

| Setting | What it's for |
|---|---|
| `GEMINI_API_KEY` | Answers, transcription, embeddings and web search |
| `PORT` | Defaults to 3000 |

`npm run lint` checks the types and `npm run build` builds the front end. There are no automated tests yet.

## Where things are

```
server.ts                 Express server, also serves the front end
server/api.ts             API routes
server/knowledge/         Splitting, embeddings, index and hybrid retrieval
server/verification/      Source tiers and claim checking
server/research/          Deep Research
server/ai/                The model interface and the Gemini version of it
src/components/           React screens
src/context/              Sign-in and saved work, kept in the browser
```

Models and embeddings both sit behind an interface, so another provider can be added without changing the retrieval or checking code. Gemini is the only one written so far.

## What it doesn't do yet

**Look up every authority yourself before you cite it**
- If Deep Research can't read the model's reply, or there's no key, it shows placeholder text with a made-up authority, "Leading Appellate Precedent [2022] UKSC 14". It should show an error.
- In Deep Research, the model writes the source names, links and quoted excerpts itself, and the checker compares the answer with those same excerpts. An invented case can pass.
- The checker is a language model too. It sees short excerpts, or only the title and link for web results, and never opens the judgment.
- If the checker's reply can't be read, simple code takes over and only looks for case and Act names. It can mark a wrong answer as supported. The report's summary then says "Heuristic evidence audit completed".
- A citation number with no source behind it still opens a box that says it was verified.
- Tiers can be too generous. In legal mode every web result in chat counts as primary, and so can your own notes if they mention an Act.

**Documents**
- PDF and Word files aren't read properly. Paste the text in, or use a photo.
- Page numbers only work if the notes have lines like "Page 17". Everything else is labelled page 1, and a passage that runs over a page break gets the later number.
- A last section shorter than about 120 characters is dropped.

**Data**
- The search index is in the server's memory. After a restart, your notes still show in the browser but have to be added again before they can be searched.
- The three searchable example documents are included in every search, even if you delete them on screen.
- Deleting a note removes it from the browser but not from the running server's index.
- Sign-in is only for show. Accounts and passwords are kept in plain text in the browser, and everyone using the same server shares one index. The server also accepts connections from other devices on your network, so only run it on a network you trust, and don't put it on the public internet.

## Built with

TypeScript, React 19, Vite, Tailwind CSS, Express and the Google Gen AI SDK. The project started in Google AI Studio.

There's no licence file yet, so please ask before reusing the code.
