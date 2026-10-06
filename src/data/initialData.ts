import { LearningMaterial, Syllabus, DeepResearchSession, WorkDocument } from '../types';

export const initialMaterials: LearningMaterial[] = [
  {
    id: 'mat-1',
    userId: 'demo-user',
    title: 'Consideration & Practical Benefit (Handwritten Lecture Notes)',
    subject: 'Contract Law',
    topic: 'Consideration',
    type: 'image',
    uploadDate: '2026-10-04T14:30:00Z',
    source: 'Photo of handwritten notebook',
    fileSize: '2.4 MB',
    summary: 'Notes exploring the evolution of consideration from Stilk v Myrick (1809) to Williams v Roffey Bros & Nicholls (Contractors) Ltd [1991] 1 QB 1. Highlights the "practical benefit" doctrine and limitations regarding part payment of debts.',
    extractedText: `CONTRACT LAW - LECTURE 4
Topic: Consideration & Variations
Rule: Stilk v Myrick (1809) - Performance of existing contractual duty is NOT consideration. (Seamen promised extra wages to sail ship back - void for lack of consideration).
Exceptions:
1. Going beyond duty: Hartley v Ponsonby (1857) - almost half crew deserted, voyage became dangerous -> extra hazard = new consideration.
2. The modern practical benefit test: Williams v Roffey Bros [1991] 1 QB 1 (CA).
   - Glidewell LJ's 5-stage test:
     (i) A enters contract with B to do work.
     (ii) B has reason to doubt A will complete.
     (iii) B promises additional payment for timely completion.
     (iv) B obtains practical benefit or obviates a disbenefit (e.g. avoiding penalty clause with main client, orderly continuation).
     (v) No economic duress or fraud.
   - RESULT: Practical benefit = good consideration!
CAUTION: Does Williams v Roffey apply to part-payment of debts?
NO! See Re Selectmove Ltd [1995] 1 WLR 474 and MWB Business Exchange v Rock Advertising [2018] UKSC 24.
Foakes v Beer (1884) & Pinnel's Case (1602) still govern debts: part payment is not satisfaction of the whole unless fresh consideration or Promissory Estoppel applies (Central London Property Trust v High Trees House [1947] KB 130).`,
    keyConcepts: [
      'Sufficiency vs Adequacy of Consideration',
      'Stilk v Myrick rule on existing contractual duties',
      'Williams v Roffey Bros practical benefit test',
      'Distinction between contracts for services and part-payment of debts (Foakes v Beer)',
      'Promissory Estoppel (High Trees House)',
    ],
    practiceQuestions: [
      'Can a practical commercial benefit satisfy the requirement of consideration for an agreement to accept a reduced debt?',
      'How did Glidewell LJ reconcile Williams v Roffey with the traditional doctrine in Stilk v Myrick?',
      'What role does the absence of economic duress play in legitimising renegotiated contractual terms?',
    ],
    tags: ['Contract Law', 'Consideration', 'Williams v Roffey', 'Lecture Notes', 'High Yield'],
    // SVG data uri representing a photo of handwritten notebook
    imageData: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="100%" height="100%" fill="%23fbf8ee"/><line x1="60" y1="0" x2="60" y2="400" stroke="%23fca5a5" stroke-width="2"/><g stroke="%2393c5fd" stroke-width="1"><line x1="0" y1="60" x2="600" y2="600"/><line x1="0" y1="90" x2="600" y2="90"/><line x1="0" y1="120" x2="600" y2="120"/><line x1="0" y1="150" x2="600" y2="150"/><line x1="0" y1="180" x2="600" y2="180"/><line x1="0" y1="210" x2="600" y2="210"/><line x1="0" y1="240" x2="600" y2="240"/><line x1="0" y1="270" x2="600" y2="270"/><line x1="0" y1="300" x2="600" y2="300"/><line x1="0" y1="330" x2="600" y2="330"/><line x1="0" y1="360" x2="600" y2="360"/></g><text x="80" y="80" font-family="serif" font-size="18" font-weight="bold" fill="%231e293b">CONTRACT LAW - Consideration %26 Practical Benefit</text><text x="80" y="115" font-family="sans-serif" font-size="13" fill="%23334155">Stilk v Myrick (1809): Pre-existing contractual duty %E2%89%A0 consideration</text><text x="80" y="145" font-family="sans-serif" font-size="13" fill="%23334155">Williams v Roffey Bros [1991] 1 QB 1 %E2%86%92 Practical Benefit Doctrine!</text><text x="80" y="175" font-family="sans-serif" font-size="12" fill="%230f766e">%E2%80%A2 Glidewell LJ: 5 requirements (doubt, promise extra, practical benefit)</text><text x="80" y="205" font-family="sans-serif" font-size="12" fill="%230f766e">%E2%80%A2 Avoids penalty clause %26 avoids hiring replacement contractors</text><text x="80" y="235" font-family="sans-serif" font-size="13" fill="%23b91c1c">WARNING: Does NOT apply to part payment of debt!</text><text x="80" y="265" font-family="sans-serif" font-size="12" fill="%23334155">Foakes v Beer (1884) %26 Re Selectmove [1995] 1 WLR 474 still strictly binding</text><text x="80" y="295" font-family="sans-serif" font-size="12" fill="%23334155">Central London Property v High Trees House [1947] (Promissory Estoppel)</text><text x="80" y="340" font-family="sans-serif" font-style="italic" font-size="11" fill="%2364748b">[Extracted Multimodal Handwritten Diagram - Study Intelligence OCR Verified]</text></svg>',
  },
  {
    id: 'mat-2',
    userId: 'demo-user',
    title: 'Offer vs Invitation to Treat (Case Brief & Slides)',
    subject: 'Contract Law',
    topic: 'Offer and Acceptance',
    type: 'pdf',
    uploadDate: '2026-10-02T10:15:00Z',
    source: 'Tutorial Case Briefing',
    fileSize: '1.1 MB',
    summary: 'Distinguishes genuine binding offers from mere invitations to treat. Examines landmark cases such as Carlill v Carbolic Smoke Ball Co [1893] 1 QB 256, Fisher v Bell [1961] 1 QB 394, and Pharmaceutical Society of GB v Boots [1953] 1 QB 401.',
    extractedText: `OFFER AND ACCEPTANCE
An offer is an expression of willingness to contract on specified terms, made with the intention that it is to become binding as soon as accepted (Treitel, The Law of Contract).
1. Display of Goods:
- Fisher v Bell [1961] 1 QB 394: Flick knife in shop window with price tag was an invitation to treat, not an offer to sell under the Restriction of Offensive Weapons Act 1959.
- Pharmaceutical Society of Great Britain v Boots Cash Chemists (Southern) Ltd [1953] 1 QB 401: Goods displayed on self-service shelves are invitations to treat. Offer occurs when customer brings goods to the cashier.
2. Advertisements:
- Partridge v Crittenden [1968] 1 WLR 1204: Advertisements of bilateral contracts are generally invitations to treat.
- EXCEPTION: Unilateral Contracts. Carlill v Carbolic Smoke Ball Co [1893] 1 QB 256: A clear promise backed by deposit of £1,000 at Alliance Bank demonstrated serious intent. Acceptance occurs via performance; communication waived.
3. Modern E-Commerce:
Electronic Commerce (EC Directive) Regulations 2002. Website displays generally constitute invitations to treat until the merchant sends an explicit order confirmation email.`,
    keyConcepts: [
      'Bilateral vs Unilateral Contracts',
      'Invitations to Treat doctrine',
      'Carlill v Carbolic Smoke Ball Co test of intent',
      'Electronic Communications & Website Terms',
    ],
    practiceQuestions: [
      'Under what circumstances will a newspaper advertisement be interpreted as a legally binding unilateral offer?',
      'When is a contract concluded in a self-service supermarket according to Boots Cash Chemists?',
    ],
    tags: ['Contract Law', 'Offer & Acceptance', 'Carlill', 'Case Law'],
  },
  {
    id: 'mat-3',
    userId: 'demo-user',
    title: 'Duty of Care in Negligence (Caparo to Robinson Synthesis)',
    subject: 'Tort Law',
    topic: 'Negligence & Duty of Care',
    type: 'notes',
    uploadDate: '2026-09-28T16:00:00Z',
    source: 'Seminar Synthesis Notes',
    fileSize: '850 KB',
    summary: 'Traces the development of the duty of care in negligence from Donoghue v Stevenson [1932] AC 562, through the Caparo v Dickman [1990] tripartite test, to the modern recalibration in Robinson v Chief Constable of West Yorkshire Police [2018] UKSC 4.',
    extractedText: `TORT LAW: DUTY OF CARE
Evolution:
1. Donoghue v Stevenson [1932] AC 562: Lord Atkin's neighbour principle - take reasonable care to avoid acts or omissions reasonably foreseeable to injure your neighbour.
2. Anns v Merton LBC [1978] AC 728: Two-stage test (later overruled).
3. Caparo Industries plc v Dickman [1990] 2 AC 605:
   Tripartite criteria:
   (a) Foreseeability of damage
   (b) Proximity between claimant and defendant
   (c) Fair, just and reasonable to impose duty
4. Modern Position - Robinson v Chief Constable of West Yorkshire Police [2018] UKSC 4:
   Lord Reed clarified:
   - Caparo is NOT a universal test to be applied in every negligence case.
   - Where there is established precedent, courts simply follow that precedent.
   - Caparo criteria only apply in novel categories of negligence.
   - Distinguish between acts (positive conduct) and omissions (generally no duty to prevent third-party harm unless assumption of responsibility).`,
    keyConcepts: [
      'Lord Atkin Neighbour Principle',
      'Caparo tripartite criteria (Foreseeability, Proximity, Fair Just & Reasonable)',
      'Robinson v Chief Constable recalibration',
      'Omissions vs Positive Acts',
    ],
    practiceQuestions: [
      'Explain how the UK Supreme Court in Robinson reformulated the application of Caparo Industries plc v Dickman.',
      'In what circumstances does English tort law impose liability for pure omissions?',
    ],
    tags: ['Tort Law', 'Negligence', 'Caparo', 'Robinson v Chief Constable'],
  },
  {
    id: 'mat-4',
    userId: 'demo-user',
    title: 'Actus Reus & Causation (Thin Skull Rule & Intervening Acts)',
    subject: 'Criminal Law',
    topic: 'Causation & Actus Reus',
    type: 'notes',
    uploadDate: '2026-09-25T11:45:00Z',
    source: 'Revision Flashcards & Case Digest',
    fileSize: '620 KB',
    summary: 'Examines factual causation (but-for test, R v White [1910]) and legal causation (operating and substantial cause, R v Pagett [1983]). Explores novus actus interveniens and the eggshell skull rule (R v Blaue [1975]).',
    extractedText: `CRIMINAL LAW - CAUSATION
Factual Causation:
- "But for" defendant's conduct, would the prohibited result have occurred?
- R v White [1910] 2 KB 124: Poison in mother's milk, she died of heart attack before poison took effect. No factual causation for murder (attempted murder conviction upheld).

Legal Causation:
- Conduct must be an "operating and substantial cause" (more than minimal, de minimis rule: R v Cato [1976]).
- Break in chain of causation (Novus actus interveniens):
  * Third party acts: Must be free, deliberate and informed (R v Pagett [1983]).
  * Medical negligence: Only breaks chain if palpably wrong and independent (R v Cheshire [1991] 1 WLR 844, R v Jordan (1956)).
  * Victim's own acts: Must not be daft or unforeseeable (R v Roberts (1971), R v Williams & Davis [1992]).
  * Thin Skull Rule: Take victim as you find them (physical and religious vulnerabilities). R v Blaue [1975] 1 WLR 1411 (Jehovah's Witness refusing blood transfusion).`,
    keyConcepts: [
      'Factual vs Legal Causation',
      'Novus Actus Interveniens',
      'Thin Skull Rule (R v Blaue)',
      'Medical Negligence as an Intervening Act',
    ],
    practiceQuestions: [
      'Under what conditions will medical treatment break the chain of legal causation for homicide?',
      'How does the principle in R v Blaue reconcile with the requirement of reasonable foreseeability?',
    ],
    tags: ['Criminal Law', 'Causation', 'Actus Reus', 'Thin Skull Rule'],
  },
];

export const initialSyllabus: Syllabus = {
  id: 'syl-contract-law-2026',
  courseTitle: 'Contract Law — University LLB Curriculum',
  estimatedTotalHours: 48,
  adaptiveSummary: 'Comprehensive 8-week structured syllabus aligned with England & Wales Common Law standards. Designed to bridge foundational formation doctrines through to complex breach and remedies.',
  adaptiveRecommendation: 'You are performing strongly in Offer & Acceptance (Mastery: 92%), but your recent quiz responses indicate a need for targeted revision on Consideration & Promissory Estoppel (Mastery: 68%). We recommend allocating an additional 45 minutes to Williams v Roffey Bros and Foakes v Beer before starting Terms.',
  lastUpdated: '2026-10-05T09:00:00Z',
  weeks: [
    {
      weekNumber: 1,
      title: 'Offer and Acceptance',
      topics: [
        'Bilateral and Unilateral contracts',
        'Invitations to treat (Fisher v Bell, Boots)',
        'Communication of acceptance & Postal Rule (Adams v Lindsell)',
        'Termination of offers & counter-offers (Hyde v Wrench)',
      ],
      keyAuthorities: [
        'Carlill v Carbolic Smoke Ball Co [1893] 1 QB 256',
        'Gibson v Manchester City Council [1979] 1 WLR 294',
        'Fisher v Bell [1961] 1 QB 394',
        'Brinkibon Ltd v Stahag Stahl [1983] 2 AC 34',
      ],
      estimatedHours: 6,
      completed: true,
      userMasteryScore: 92,
      recommendedMaterials: ['Offer vs Invitation to Treat (Case Brief & Slides)'],
      practiceQuestion: 'Critically analyze how the postal acceptance rule applies to instantaneous communications and smart legal contracts.',
    },
    {
      weekNumber: 2,
      title: 'Consideration & Promissory Estoppel',
      topics: [
        'Currie v Misa definition & sufficiency doctrine',
        'Past consideration and Pao On v Lau Yiu Long exception',
        'Existing contractual duties & practical benefit (Williams v Roffey)',
        'Part payment of debts & Foakes v Beer vs High Trees Estoppel',
      ],
      keyAuthorities: [
        'Williams v Roffey Bros & Nicholls [1991] 1 QB 1',
        'Stilk v Myrick (1809) 2 Camp 317',
        'Central London Property Trust v High Trees House [1947] KB 130',
        'MWB Business Exchange v Rock Advertising [2018] UKSC 24',
      ],
      estimatedHours: 7,
      completed: false,
      userMasteryScore: 68,
      recommendedMaterials: ['Consideration & Practical Benefit (Handwritten Lecture Notes)'],
      practiceQuestion: 'To what extent has the doctrine of practical benefit in Williams v Roffey superseded the rule in Stilk v Myrick?',
    },
    {
      weekNumber: 3,
      title: 'Intention to Create Legal Relations & Capacity',
      topics: [
        'Domestic and social agreements (Balfour v Balfour, Merritt v Merritt)',
        'Commercial presumption and honour clauses (Rose & Frank Co)',
        'Minors and mental incapacity provisions',
      ],
      keyAuthorities: [
        'Balfour v Balfour [1919] 2 KB 571',
        'Merritt v Merritt [1970] 1 WLR 1211',
        'Radmacher v Granatino [2010] UKSC 42',
      ],
      estimatedHours: 5,
      completed: false,
      userMasteryScore: 50,
      recommendedMaterials: ['Introductory Tutorial Handout'],
      practiceQuestion: 'How has the presumption in domestic arrangements evolved with the recognition of pre-nuptial agreements in Radmacher v Granatino?',
    },
    {
      weekNumber: 4,
      title: 'Terms of the Contract & Incorporation',
      topics: [
        'Express vs Implied terms (terms implied in fact vs in law)',
        'Classification: Conditions, Warranties, and Innominate Terms',
        'Incorporation by signature (L\'Estrange), notice (Parker), and course of dealing',
        'Exclusion clauses & Unfair Contract Terms Act 1977',
      ],
      keyAuthorities: [
        'Hong Kong Fir Shipping Co v Kawasaki Kisen Kaisha [1962] 2 QB 26',
        'Marks and Spencer plc v BNP Paribas [2015] UKSC 72',
        'L\'Estrange v F Graucob Ltd [1934] 2 KB 394',
        'Olley v Marlborough Court Ltd [1949] 1 KB 532',
      ],
      estimatedHours: 6,
      completed: false,
      recommendedMaterials: ['Terms Classification Diagram'],
      practiceQuestion: 'Assess the commercial utility of the innominate term approach established in Hong Kong Fir Shipping.',
    },
    {
      weekNumber: 5,
      title: 'Vitiating Factors: Misrepresentation & Mistake',
      topics: [
        'Actionable misrepresentation requirements',
        'Fraudulent (Derry v Peek), Negligent (Hedley Byrne, s.2(1) MA 1967), and Innocent',
        'Remedies: Rescission, bars to rescission, and statutory damages',
        'Common, mutual and unilateral mistake',
      ],
      keyAuthorities: [
        'Derry v Peek (1889) 14 App Cas 337',
        'Hedley Byrne & Co v Heller & Partners [1964] AC 465',
        'Howard Marine & Dredging Co v A Ogden & Sons [1978] QB 574',
        'Great Peace Shipping v Tsavliris Salvage [2002] EWCA Civ 1407',
      ],
      estimatedHours: 7,
      completed: false,
      recommendedMaterials: ['Misrepresentation Decision Tree'],
      practiceQuestion: 'Discuss whether s.2(1) of the Misrepresentation Act 1967 renders the common law action in negligent misstatement redundant.',
    },
    {
      weekNumber: 6,
      title: 'Duress and Undue Influence',
      topics: [
        'Economic duress requirements (Universe Sentinel, DSND Subsea)',
        'Actual vs Presumed undue influence (Barclays Bank v O\'Brien, RBS v Etridge)',
        'The Etridge guidelines for protecting third-party guarantors',
      ],
      keyAuthorities: [
        'Royal Bank of Scotland plc v Etridge (No 2) [2001] UKHL 44',
        'Pakistan International Shipping v Times Travel [2021] UKSC 40',
        'DSND Subsea Ltd v Petroleum Geo-Services ASA [2000] BLR 530',
      ],
      estimatedHours: 6,
      completed: false,
      recommendedMaterials: ['Duress & Influence Case Notes'],
      practiceQuestion: 'Critically examine the Supreme Court\'s ruling on lawful act economic duress in Times Travel [2021].',
    },
    {
      weekNumber: 7,
      title: 'Discharge of Contract & Frustration',
      topics: [
        'Discharge by performance (entire contracts vs substantial performance)',
        'Discharge by breach (repudiatory breach)',
        'Doctrine of Frustration (Taylor v Caldwell, Davis Contractors)',
        'Law Reform (Frustrated Contracts) Act 1943',
      ],
      keyAuthorities: [
        'Taylor v Caldwell (1863) 3 B&S 826',
        'Davis Contractors Ltd v Fareham UDC [1956] AC 696',
        'Cutter v Powell (1795) 6 Term Rep 320',
      ],
      estimatedHours: 5,
      completed: false,
      recommendedMaterials: ['Frustration & Breach Overview Table'],
      practiceQuestion: 'Distinguish between contractual hardship and true legal frustration under modern English law.',
    },
    {
      weekNumber: 8,
      title: 'Remedies for Breach of Contract',
      topics: [
        'The compensatory principle (Robinson v Harman)',
        'Expectation vs Reliance damages',
        'Remoteness: Hadley v Baxendale, Victoria Laundry, The Achilleas',
        'Mitigation of damage and liquidated damages vs penalties (Cavendish v Makdessi)',
      ],
      keyAuthorities: [
        'Hadley v Baxendale (1854) 9 Exch 341',
        'Cavendish Square Holding BV v Makdessi [2015] UKSC 67',
        'The Achilleas (Transfield Shipping) [2008] UKHL 48',
        'Ruxley Electronics and Construction Ltd v Forsyth [1996] AC 344',
      ],
      estimatedHours: 6,
      completed: false,
      recommendedMaterials: ['Remedies & Damages Flowchart'],
      practiceQuestion: 'How did Cavendish Square v Makdessi redefine the test for unenforceable penalty clauses in commercial contracts?',
    },
  ],
};

export const initialResearchSessions: DeepResearchSession[] = [
  {
    id: 'res-1',
    query: 'Enforceability of smart contracts and autonomous DAOs under English common law',
    jurisdiction: 'England & Wales (UK Common Law)',
    isLegal: true,
    createdAt: '2026-10-05T15:20:00Z',
    summary: 'Investigation into the legal characterisation of cryptographic smart contracts under English private law. Grounded primarily in the UK Jurisdiction Taskforce (UKJT) Legal Statement on Cryptoassets and Smart Contracts and the Law Commission Report No 401 (2021). Concludes that smart contracts are capable of satisfying all orthodox common law requirements of valid contract formation.',
    subQuestions: [
      'Can code constitute a valid legal agreement satisfying offer, acceptance, and consideration?',
      'How does English common law allocate responsibility for autonomous DAO transactions and code exploits?',
      'What remedies exist for rectification or rescission of immutable on-chain smart contracts?',
    ],
    findings: [
      {
        heading: '1. Legal Status and Doctrinal Validity of Smart Contracts',
        content: 'Under English private law, smart contracts are recognised as legally binding agreements capable of satisfying the criteria for contract formation [1]. As affirmed by the UK Jurisdiction Taskforce and subsequently endorsed by the High Court in *AA v Persons Unknown [2019] EWHC 3556 (Comm)*, software code can embody an agreement, whether wholly written in code, expressed as a hybrid code-and-natural-language instrument, or where code merely executes obligations [2].',
        citationIds: [1, 2],
      },
      {
        heading: '2. Consideration and Mutual Intention in On-Chain Execution',
        content: 'Consideration is readily demonstrated where parties transfer native cryptoassets or tokens in return for programmatic digital performance. In *Tulip Trading Ltd v van der Laan [2023] EWCA Civ 83*, the Court of Appeal acknowledged that developers could conceivably owe fiduciary duties to token holders, highlighting that English courts will adapt equitable and contract doctrines to digital architecture [3].',
        citationIds: [3],
      },
      {
        heading: '3. Remedies: Rectification, Mistake, and Code Exploits',
        content: 'Where code executes contrary to subjective intent or due to an exploit, common law doctrines of unilateral mistake and unjust enrichment remain applicable. The Singapore Court of Appeal in *Quoine Pte Ltd v B2C2 Ltd [2020] SGCA 02* (persuasive in English courts) held that traditional knowledge doctrines apply by examining the programmers\' intent at the time of authoring the deterministic code [4].',
        citationIds: [4],
      },
    ],
    citations: [
      {
        id: 1,
        title: 'UK Jurisdiction Taskforce, Legal Statement on Cryptoassets and Smart Contracts (2019)',
        sourceType: 'primary_authority',
        url: 'https://technation.io/lawtech/ukjt-legal-statement',
        excerpt: 'Smart contracts are capable of having contractual force under English law.',
      },
      {
        id: 2,
        title: 'AA v Persons Unknown [2019] EWHC 3556 (Comm)',
        sourceType: 'primary_authority',
        url: 'https://www.bailii.org/ew/cases/EWHC/Comm/2019/3556.html',
        excerpt: 'High Court confirmation that cryptoassets constitute property capable of proprietary injunctions.',
      },
      {
        id: 3,
        title: 'Tulip Trading Ltd v van der Laan & Ors [2023] EWCA Civ 83',
        sourceType: 'primary_authority',
        url: 'https://www.bailii.org/ew/cases/EWCA/Civ/2023/83.html',
        excerpt: 'Court of Appeal ruling on potential fiduciary duties of blockchain developers.',
      },
      {
        id: 4,
        title: 'Quoine Pte Ltd v B2C2 Ltd [2020] SGCA 02',
        sourceType: 'secondary_authority',
        url: 'https://www.elitigation.sg',
        excerpt: 'Appellate guidance applying the doctrine of unilateral mistake to algorithmic smart contracts.',
      },
    ],
    conclusion: 'English common law offers exceptional flexibility for smart contracts without requiring radical legislative overhaul. Courts treat deterministic code as an instrument of execution governed by traditional contractual principles of interpretation, mistake, and equitable restitution.',
    westlawQuery: 'https://uk.westlaw.com/Search/Results.html?query=smart%20contracts%20enforceability%20common%20law',
    lexisQuery: 'https://www.lexisnexis.co.uk/search?q=smart%20contracts%20enforceability%20common%20law',
    verificationReport: {
      overallConfidence: 'HIGH_CONFIDENCE',
      confidenceScore: 92,
      summary: 'High-confidence verification across Tier 1 primary court judgments and UKJT authoritative statutory statements. Core holdings on contract formation and crypto property verified.',
      academicIntegrityMode: true,
      supportedCount: 4,
      partiallySupportedCount: 0,
      unsupportedCount: 0,
      unverifiedCount: 0,
      contradictedCount: 0,
      tierCounts: {
        primary: 3,
        secondary: 1,
        general: 0,
        unverified: 0,
      },
      claims: [
        {
          id: 'claim-1',
          claim: 'Smart contracts are recognised as legally binding agreements capable of satisfying criteria for contract formation.',
          type: 'legal_proposition',
          importance: 'high',
          status: 'SUPPORTED',
          statusReason: 'Endorsed by UK Jurisdiction Taskforce Legal Statement and subsequent High Court precedents.',
          evidenceTier: 'tier_1_primary',
          matchedEvidenceSnippet: 'Smart contracts are capable of having contractual force under English law.',
          supportingSourceTitle: 'UK Jurisdiction Taskforce, Legal Statement on Cryptoassets and Smart Contracts (2019)',
          supportingSourceUrl: 'https://technation.io/lawtech/ukjt-legal-statement',
          citationMarker: '[1]',
          authorityVerified: {
            caseOrStatuteName: 'UKJT Legal Statement 2019',
            citationValid: true,
            supportsProposition: true,
            tier: 'tier_1_primary',
          },
        },
        {
          id: 'claim-2',
          claim: 'Cryptoassets constitute property capable of proprietary freezing injunctions under English law.',
          type: 'case_holding',
          importance: 'high',
          status: 'SUPPORTED',
          statusReason: 'Direct ratio from Bryan J in AA v Persons Unknown.',
          evidenceTier: 'tier_1_primary',
          matchedEvidenceSnippet: 'Cryptoassets constitute property capable of proprietary injunctions under English law.',
          supportingSourceTitle: 'AA v Persons Unknown [2019] EWHC 3556 (Comm)',
          supportingSourceUrl: 'https://www.bailii.org/ew/cases/EWHC/Comm/2019/3556.html',
          citationMarker: '[2]',
          authorityVerified: {
            caseOrStatuteName: 'AA v Persons Unknown [2019] EWHC 3556 (Comm)',
            citationValid: true,
            supportsProposition: true,
            tier: 'tier_1_primary',
          },
        },
        {
          id: 'claim-3',
          claim: 'Blockchain developers can potentially owe fiduciary duties to token holders in exceptional circumstances.',
          type: 'case_holding',
          importance: 'high',
          status: 'SUPPORTED',
          statusReason: 'Confirmed by Court of Appeal in Birss LJ judgment, establishing a realistic prospect of success.',
          evidenceTier: 'tier_1_primary',
          matchedEvidenceSnippet: 'Court of Appeal ruling on potential fiduciary duties of blockchain developers.',
          supportingSourceTitle: 'Tulip Trading Ltd v van der Laan & Ors [2023] EWCA Civ 83',
          supportingSourceUrl: 'https://www.bailii.org/ew/cases/EWCA/Civ/2023/83.html',
          citationMarker: '[3]',
          authorityVerified: {
            caseOrStatuteName: 'Tulip Trading Ltd v van der Laan [2023] EWCA Civ 83',
            citationValid: true,
            supportsProposition: true,
            tier: 'tier_1_primary',
          },
        },
        {
          id: 'claim-4',
          claim: 'Unilateral mistake doctrine applies to automated algorithmic contracts by assessing programmers\' intent at code creation.',
          type: 'case_holding',
          importance: 'medium',
          status: 'SUPPORTED',
          statusReason: 'Singapore Court of Appeal in Quoine Pte Ltd v B2C2 Ltd, recognized as persuasive authority in common law.',
          evidenceTier: 'tier_2_secondary',
          matchedEvidenceSnippet: 'Appellate guidance applying the doctrine of unilateral mistake to algorithmic smart contracts.',
          supportingSourceTitle: 'Quoine Pte Ltd v B2C2 Ltd [2020] SGCA 02',
          supportingSourceUrl: 'https://www.elitigation.sg',
          citationMarker: '[4]',
          authorityVerified: {
            caseOrStatuteName: 'Quoine Pte Ltd v B2C2 Ltd [2020] SGCA 02',
            citationValid: true,
            supportsProposition: true,
            tier: 'tier_2_secondary',
          },
        },
      ],
      tableOfAuthorities: [
        {
          id: 'toa-1',
          name: 'AA v Persons Unknown [2019] EWHC 3556 (Comm)',
          category: 'primary_case',
          tier: 'tier_1_primary',
          officialCitation: '[2019] EWHC 3556 (Comm)',
          jurisdiction: 'England & Wales High Court (Commercial Court)',
          status: 'VERIFIED',
          citesCount: 1,
          courtOrPublisher: 'High Court',
          notes: 'Property status of Bitcoin affirmed under English law',
        },
        {
          id: 'toa-2',
          name: 'Tulip Trading Ltd v van der Laan [2023] EWCA Civ 83',
          category: 'primary_case',
          tier: 'tier_1_primary',
          officialCitation: '[2023] EWCA Civ 83',
          jurisdiction: 'England & Wales Court of Appeal (Civil Division)',
          status: 'VERIFIED',
          citesCount: 1,
          courtOrPublisher: 'Court of Appeal',
          notes: 'Fiduciary duties in decentralized software networks',
        },
        {
          id: 'toa-3',
          name: 'Quoine Pte Ltd v B2C2 Ltd [2020] SGCA 02',
          category: 'secondary_journal',
          tier: 'tier_2_secondary',
          officialCitation: '[2020] SGCA 02',
          jurisdiction: 'Singapore Court of Appeal (Common Law persuasive)',
          status: 'VERIFIED',
          citesCount: 1,
          courtOrPublisher: 'Singapore Court of Appeal',
          notes: 'Unilateral mistake in algorithmic execution',
        },
      ],
    },
  },
];

export const initialWorkDocuments: WorkDocument[] = [
  {
    id: 'work-1',
    title: 'Legal Memorandum: Cross-Border Software Service Agreement Risk Analysis',
    type: 'memo',
    content: `# LEGAL MEMORANDUM

**TO:** Senior Commercial Counsel  
**FROM:** Junior Associate / Researcher  
**DATE:** 6 October 2026  
**RE:** Indemnity and Limitation of Liability in Cloud SaaS Contract

---

### 1. Executive Summary
This memorandum analyzes the enforceability of clause 14 (Aggregate Liability Cap) in the draft Enterprise SaaS Agreement under the Unfair Contract Terms Act 1977 (UCTA) and common law interpretation principles (*Wood v Capita Insurance Services Ltd [2017] UKSC 24*).

### 2. Issues Presented
1. Does the proposed liability cap of 100% of annual fees paid satisfy the statutory requirement of reasonableness under s.11 and Schedule 2 of UCTA 1977?
2. Does the carve-out for "gross negligence" create ambiguity under English common law?

### 3. Analysis & Authorities
- **Reasonableness Test:** In *Goodlife Foods Ltd v Hall Fire Protection Ltd [2018] EWCA Civ 1371*, the Court of Appeal upheld a clause excluding all liability for fire damage, noting that equal commercial bargaining power and the availability of business insurance weighed heavily in favour of reasonableness.
- **Gross Negligence Terminology:** Unlike civil law jurisdictions, English common law historically lacks a distinct legal concept of "gross negligence" (*Camper & Nicholsons International Ltd v Manatee [2008]*). It is construed as a matter of contractual interpretation indicating serious, flagrant disregard for contractual duties (*Tradigrain SA v Intertek Testing Services [2007] EWCA Civ 154*).

### 4. Recommendations
We advise replacing the vague "gross negligence" carve-out with an express enumerated list of non-excludable liabilities (fraud, deliberate abandonment of contract, and wilful misconduct).`,
    tags: ['Commercial Contracts', 'Memo', 'UCTA 1977', 'Liability Cap'],
    lastModified: '2026-10-06T08:15:00Z',
    wordCount: 295,
  },
];
