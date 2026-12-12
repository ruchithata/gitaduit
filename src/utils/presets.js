export const BUILTIN_LENSES = [
  {
    id: 'universal',
    emoji: '🌍',
    label: 'Universal Overview',
    shortLabel: 'Universal',
    description: 'Balanced plain-English + technical summary for anyone',
  },
  {
    id: 'hackathon',
    emoji: '🏆',
    label: 'Hackathon Organizer & Judge',
    shortLabel: 'Hackathon Judge',
    description: 'Sprint velocity, boilerplate vs. custom code check, rubric scores, and live demo questions',
  },
  {
    id: 'contributor',
    emoji: '🛠️',
    label: 'Open-Source Contributor',
    shortLabel: 'Contributor',
    description: 'Contribution hotspots, architecture coupling, and first-PR setup steps',
  },
  {
    id: 'student',
    emoji: '🎓',
    label: 'Student & Researcher',
    shortLabel: 'Student',
    description: 'Core concepts, algorithms, design patterns, and plain-English learning notes',
  },
  {
    id: 'founder',
    emoji: '💼',
    label: 'Founder / Investor / Recruiter',
    shortLabel: 'Founder & Investor',
    description: 'Product maturity, delivery pace, maintainability risks, and business readiness',
  },
];

export function getStarterPromptsForLens(lens) {
  switch (lens.id) {
    case 'hackathon':
      return [
        'How much of this was built recently vs. boilerplate?',
        'What tough viva questions should I ask the creators during judging?',
        'Are there any fake mocks or hardcoded shortcuts hidden in the files?',
        'Summarize their 24-hour sprint timeline and team split.',
      ];
    case 'contributor':
      return [
        'Where should I start reading the code for my first PR?',
        'Which modules are most tightly coupled or need refactoring?',
        'How are tests and local dev scripts structured here?',
        'What good first contribution areas stand out in this tree?',
      ];
    case 'student':
      return [
        'Explain what this project does in simple everyday words.',
        'What core software design patterns or algorithms does it teach?',
        'Walk me through a user request from start to finish.',
        'Which 3 files should I read first to learn how this works?',
      ];
    case 'founder':
      return [
        'Is this codebase ready for real users or still an early prototype?',
        'What are the biggest technical or maintenance risks right now?',
        'How fast is the engineering team shipping based on commit history?',
        'Summarize the tech stack choices in non-technical business terms.',
      ];
    case 'custom':
      return [
        `Evaluate this repository strictly from the perspective of: ${lens.label}`,
        'Explain what this project does in simple everyday words.',
        'What are the top 3 strengths and top 3 risks in this codebase?',
        'Which files matter most for my goal?',
      ];
    case 'universal':
    default:
      return [
        'Explain what this project does in simple everyday words.',
        'Walk me through the architecture diagram step by step.',
        'Where should I start reading the code?',
        'What are the most notable strengths and gaps in this repo?',
      ];
  }
}

export const CACHED_PRESETS = {
  'hackathon-demo/ai-study-buddy': {
    repoData: {
      id: 'hackathon-demo/ai-study-buddy',
      isPreset: true,
      presetTag: '24h Hackathon Sample',
      owner: 'hackathon-demo',
      repo: 'ai-study-buddy',
      fullName: 'hackathon-demo/ai-study-buddy',
      htmlUrl: 'https://github.com/hackathon-demo/ai-study-buddy',
      description:
        'Upload lecture PDFs and get instant interactive flashcards, spaced-repetition quizzes, and an AI tutor built in 24 hours.',
      stars: 42,
      forks: 7,
      openIssues: 3,
      language: 'TypeScript',
      topics: ['hackathon', 'ai-education', 'nextjs', 'flashcards', 'gemini'],
      license: 'MIT',
      defaultBranch: 'main',
      createdAt: '2026-12-11T09:00:00Z',
      pushedAt: '2026-12-12T08:42:00Z',
      treePaths: [
        'README.md',
        'package.json',
        'tsconfig.json',
        'tailwind.config.ts',
        'next.config.mjs',
        '.env.example',
        'src/app/layout.tsx',
        'src/app/page.tsx',
        'src/app/study/[deckId]/page.tsx',
        'src/app/api/upload-pdf/route.ts',
        'src/app/api/generate-deck/route.ts',
        'src/app/api/tutor-chat/route.ts',
        'src/components/Navbar.tsx',
        'src/components/PdfDropzone.tsx',
        'src/components/FlashcardDeck.tsx',
        'src/components/QuizMode.tsx',
        'src/components/TutorChatPanel.tsx',
        'src/components/ProgressRing.tsx',
        'src/lib/pdfParser.ts',
        'src/lib/spacedRepetition.ts',
        'src/lib/geminiClient.ts',
        'src/lib/storage.ts',
        'src/types/study.ts',
        'tests/spacedRepetition.test.ts',
      ],
      totalTreeCount: 24,
      treeTruncated: false,
      manifests: {
        'package.json': JSON.stringify(
          {
            name: 'ai-study-buddy',
            version: '0.1.0',
            private: true,
            scripts: {
              dev: 'next dev',
              build: 'next build',
              start: 'next start',
              test: 'vitest run',
            },
            dependencies: {
              '@google/generative-ai': '^0.21.0',
              'lucide-react': '^0.460.0',
              next: '15.0.3',
              'pdf-parse': '^1.1.1',
              react: '^18.3.1',
              'react-dom': '^18.3.1',
              zod: '^3.23.8',
            },
            devDependencies: {
              tailwindcss: '^3.4.14',
              typescript: '^5.6.3',
              vitest: '^2.1.4',
            },
          },
          null,
          2
        ),
      },
      metrics: {
        totalFiles: 24,
        sourceFiles: 17,
        testFiles: 1,
        hasReadme: true,
        hasCi: false,
        hasDocker: false,
        commitCountSampled: 18,
        commitsLast7Days: 18,
        commitsLast30Days: 18,
        uniqueAuthorsCount: 3,
        sprintConcentrationPct: 100,
        activityVelocity: 'High',
        codeOriginalityScore: 86,
        pushedRelative: '10h ago',
        commitTimeline: [
          { date: '2026-12-11', count: 11 },
          { date: '2026-12-12', count: 7 },
        ],
        recentCommits: [
          { sha: '9f4a21c', message: 'Polish demo mode fallback + final README screenshots', author: 'Maya Patel', date: '2026-12-12T08:42:00Z' },
          { sha: '7c21e0b', message: 'Add streaming-like retry handling and Zod validation on /api/generate-deck', author: 'Liam Chen', date: '2026-12-12T07:15:00Z' },
          { sha: '6b10d4a', message: 'Connect TutorChatPanel to uploaded deck context', author: 'Sofia Alvarez', date: '2026-12-12T04:50:00Z' },
          { sha: '51a8c90', message: 'Implement SM-2 spaced repetition helper + unit test', author: 'Liam Chen', date: '2026-12-12T02:18:00Z' },
          { sha: '4e09b77', message: 'Build interactive FlashcardDeck flip UI and QuizMode scoring', author: 'Maya Patel', date: '2026-12-11T22:40:00Z' },
          { sha: '3d91a12', message: 'Add PDF text extraction route with chunking for long lectures', author: 'Sofia Alvarez', date: '2026-12-11T17:30:00Z' },
          { sha: '2a14f05', message: 'Scaffold Next.js + Tailwind UI shell and PdfDropzone', author: 'Maya Patel', date: '2026-12-11T11:20:00Z' },
          { sha: '1088c3e', message: 'Initial project setup and env template', author: 'Liam Chen', date: '2026-12-11T09:12:00Z' },
        ],
      },
    },
    analysesByLens: {
      universal: {
        overallScore: 84,
        plainEnglishOverview:
          'AI Study Buddy turns dense college lecture PDFs into interactive flashcards, self-grading quizzes, and an on-demand study tutor. Instead of passively rereading slides, students upload notes and immediately practice with smart memory-timing reminders.',
        technicalSummary:
          'A Next.js 15 TypeScript application combining server-side PDF text extraction (`pdf-parse`), Zod-validated Gemini structured outputs for flashcard/quiz synthesis, local storage persistence, and a custom SM-2 spaced-repetition scheduler.',
        architecturePattern: 'Full-Stack Next.js App Router (Client UI + API Route Handlers)',
        techStack: ['Next.js 15', 'React 18', 'TypeScript', 'Tailwind CSS', 'Google Gemini AI', 'pdf-parse', 'Zod', 'Vitest'],
        mermaidDiagram: `graph TD
  A[Student Browser] --> B[PdfDropzone & Study UI]
  B --> C[/api/upload-pdf/]
  C --> D[pdfParser.ts Text Chunker]
  D --> E[/api/generate-deck/]
  E --> F[Gemini AI JSON Generator]
  F --> G[FlashcardDeck & QuizMode]
  G --> H[SM-2 Spaced Repetition]
  B --> I[/api/tutor-chat/]
  I --> F`,
        lensInsights: {
          lensTitle: 'Universal Overview',
          highlights: [
            { label: 'Core Capability', value: 'PDF → Study Kit', detail: 'Extracts text, builds cards, quizzes & Q&A chat' },
            { label: 'Build Effort', value: '18 Commits / 24h', detail: 'Built by 3 contributors in an active hackathon sprint' },
            { label: 'Code Quality', value: 'Typed + Tested', detail: 'Includes TypeScript schemas (Zod) & SM-2 unit tests' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Clean Separation Between AI Generation and Study Logic',
              explanation:
                'The team did not just wrap a single AI prompt. They separated PDF parsing, AI generation, and memory scheduling (`spacedRepetition.ts`) into distinct, readable modules.',
              actionableNextStep: 'Explore `src/lib/spacedRepetition.ts` and `src/app/api/generate-deck/route.ts` to see the core value.',
            },
            {
              severity: 'Watch',
              title: 'Browser-Only Storage Limits Multi-Device Sync',
              explanation:
                'Generated study decks are saved in `localStorage` (`src/lib/storage.ts`), which is great for quick demos without login, but decks disappear if the user clears browser data.',
              actionableNextStep: 'Add an optional export/import JSON button or lightweight database (Supabase/SQLite) for persistent accounts.',
            },
            {
              severity: 'Positive',
              title: 'Validated AI Outputs Reduce Broken Cards',
              explanation:
                'Using `zod` in the generation route protects the UI from malformed AI JSON responses.',
              actionableNextStep: 'Keep schema validation on all new AI response types.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Explain what this project does in simple everyday words.',
            'Walk me through the architecture diagram step by step.',
            'How does the spaced repetition algorithm decide when to show a card again?',
          ],
        },
      },
      hackathon: {
        overallScore: 86,
        plainEnglishOverview:
          'A genuine 24-hour 3-person hackathon build with steady, authentic commit progression from scaffolding to PDF chunking, spaced-repetition math, AI validation, and final UI polish.',
        technicalSummary:
          'High originality ratio (17 custom source files out of 24), real backend PDF parsing + Zod schema enforcement, and unit-tested SM-2 scheduling rather than a thin ChatGPT wrapper.',
        architecturePattern: 'Authentic 24h Full-Stack Prototype (Next.js API Routes + Domain Logic)',
        techStack: ['Next.js 15', 'TypeScript', 'Gemini AI', 'pdf-parse', 'Zod', 'Vitest'],
        mermaidDiagram: `graph LR
  T0[Hour 0: Scaffold UI] --> T6[Hour 6: PDF Chunker]
  T6 --> T13[Hour 13: Flashcards & Quiz]
  T13 --> T17[Hour 17: SM-2 Algorithm + Test]
  T17 --> T22[Hour 22: Zod Hardening]
  T22 --> T24[Hour 24: Demo Polish]`,
        lensInsights: {
          lensTitle: 'Hackathon Organizer & Judge Scorecard',
          highlights: [
            { label: 'Authenticity Check', value: '94% Authentic', detail: '18 incremental commits over 24h across 3 authors; zero giant 1-commit dump' },
            { label: 'Custom vs. Boilerplate', value: '86 / 100', detail: 'Real PDF chunking, SM-2 algorithm, & Zod validation beyond starter code' },
            { label: 'Demo Readiness', value: 'High (Live + Fallback)', detail: 'Includes `.env.example`, demo fallback, and error-handled API routes' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Strong Evidence of Real-Time Team Collaboration',
              explanation:
                'Commit timestamps show Maya owning UI components, Sofia handling PDF parsing/chat context, and Liam building the SM-2 algorithm and API validation across the 24h window.',
              actionableNextStep: 'Verify each teammate can explain their module during the live pitch.',
            },
            {
              severity: 'Watch',
              title: 'PDF Size & Timeout Edge Case During Live Demo',
              explanation:
                'Large scanned PDFs (image-only slides) return empty text in `pdf-parse`, and very long textbooks could hit serverless timeout limits.',
              actionableNextStep: 'Ask the team to test with a 5-page text PDF live and explain how they handle scanned image PDFs.',
            },
            {
              severity: 'Positive',
              title: 'Unit Test Written During Hackathon Sprint',
              explanation:
                'Adding `tests/spacedRepetition.test.ts` at Hour 17 demonstrates disciplined engineering beyond UI-only hacks.',
              actionableNextStep: 'Award bonus engineering craft points in the judging rubric.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'How does your PDF chunker handle a 100-page textbook or image-based slides without timing out?',
            'Show us how `spacedRepetition.ts` updates intervals when a student misses a question.',
            'What part of the Gemini output failed most often before you added Zod validation?',
          ],
        },
      },
      contributor: {
        overallScore: 82,
        plainEnglishOverview:
          'A compact, cleanly organized TypeScript codebase where UI components, API routes, and study utilities are neatly separated—making it easy for a first-time contributor to pick up an issue in under 15 minutes.',
        technicalSummary:
          '24 files with zero deep nesting; `src/types/study.ts` acts as the shared contract between API routes and React components. Low coupling except for `localStorage` access inside `storage.ts`.',
        architecturePattern: 'Modular Feature-Sliced Next.js App',
        techStack: ['TypeScript', 'Next.js 15', 'Vitest', 'Tailwind CSS', 'Zod'],
        mermaidDiagram: `graph TD
  Types[src/types/study.ts] --> Routes[src/app/api/*]
  Types --> Lib[src/lib/*]
  Types --> UI[src/components/*]
  Lib --> Routes
  Lib --> UI`,
        lensInsights: {
          lensTitle: 'Open-Source Contributor Guide',
          highlights: [
            { label: 'First-PR Friction', value: 'Very Low', detail: 'Only 24 files; `npm run dev` & `vitest run` work out of the box' },
            { label: 'Test Coverage', value: '1 Test File', detail: 'Algorithm tested; API routes and UI components lack tests yet' },
            { label: 'Best Entry Point', value: 'src/types/study.ts', detail: 'Defines Deck, Flashcard, and Quiz schemas used everywhere' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Single Source of Truth for Types',
              explanation:
                'Reading `src/types/study.ts` gives you the entire data model in one glance before touching any component.',
              actionableNextStep: 'Start by reading `src/types/study.ts`, then `src/lib/spacedRepetition.ts`.',
            },
            {
              severity: 'Watch',
              title: 'Missing API Route & Component Tests',
              explanation:
                'Only the spaced repetition helper has Vitest coverage. Changes to `generate-deck/route.ts` or `QuizMode.tsx` rely on manual testing.',
              actionableNextStep: 'Open a good-first-PR adding unit tests for `pdfParser.ts` chunking edge cases.',
            },
            {
              severity: 'Watch',
              title: 'No CI Workflow Yet',
              explanation:
                'There is no `.github/workflows` check to run `npm run build` and `vitest run` on pull requests.',
              actionableNextStep: 'Contribute a lightweight GitHub Actions CI YAML to automate PR checks.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Where should I start reading the code for my first PR?',
            'Add unit tests for `src/lib/pdfParser.ts` to cover empty or oversized PDFs.',
            'Add a GitHub Actions workflow for typecheck, build, and Vitest.',
          ],
        },
      },
      student: {
        overallScore: 88,
        plainEnglishOverview:
          'This repo is a goldmine for students learning modern full-stack web development: it shows how a frontend page sends a file to a backend API, extracts text, asks an AI for structured JSON, and schedules review cards using a classic memory formula.',
        technicalSummary:
          'Demonstrates three foundational concepts: (1) Request/Response API routes, (2) Runtime schema validation with Zod so AI output never crashes the UI, and (3) the SM-2 spaced repetition algorithm.',
        architecturePattern: 'Client-Server Request Pipeline with Validated AI',
        techStack: ['React', 'Next.js', 'TypeScript', 'Zod', 'SM-2 Algorithm'],
        mermaidDiagram: `graph LR
  A[1. Upload PDF] --> B[2. Extract Plain Text]
  B --> C[3. Ask AI for JSON Cards]
  C --> D[4. Check Format with Zod]
  D --> E[5. Practice & Schedule Review]`,
        lensInsights: {
          lensTitle: 'Student & Researcher Learning Notes',
          highlights: [
            { label: 'Key Algorithm', value: 'SM-2 Spaced Repetition', detail: 'Calculates next review interval based on recall difficulty' },
            { label: 'Safety Pattern', value: 'Zod Runtime Guard', detail: 'Verifies AI JSON shape before React tries to render it' },
            { label: 'Complexity Level', value: 'Beginner-Friendly', detail: '24 concise files—ideal weekend study project' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Learn How AI Apps Avoid "Hallucinated Formats"',
              explanation:
                'Beginners often trust AI text blindly and get `JSON.parse` crashes. Look at `/api/generate-deck/route.ts` to see how `zod` validates every flashcard field.',
              actionableNextStep: 'Compare `src/types/study.ts` with the Zod schema inside `generate-deck/route.ts`.',
            },
            {
              severity: 'Positive',
              title: 'Classic Memory Science in 50 Lines of Code',
              explanation:
                'The SM-2 algorithm (`spacedRepetition.ts`) adjusts an "ease factor" whenever you mark a card Easy, Good, or Hard—the same idea used by Anki.',
              actionableNextStep: 'Read `tests/spacedRepetition.test.ts` to watch how intervals grow across reviews.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Walk me through a user request from PDF upload to flashcard screen.',
            'Explain how the SM-2 spaced repetition math works in simple terms.',
            'Which 3 files should I read first to learn full-stack TypeScript?',
          ],
        },
      },
      founder: {
        overallScore: 71,
        plainEnglishOverview:
          'Promising early MVP that validates the core user loop (upload PDF → instant study kit) with strong engineering taste, though it still needs user accounts, cloud persistence, and rate limiting before opening to public traffic.',
        technicalSummary:
          'Fast execution velocity (complete functional MVP in 24h by 3 engineers). Architecture is clean and extensible, but lacks authentication, database storage, billing/quotas, and server-side rate limiting.',
        architecturePattern: 'Single-Tenant Prototype (Browser Persistence Only)',
        techStack: ['Next.js 15', 'TypeScript', 'Gemini API', 'Client Storage'],
        mermaidDiagram: `graph TD
  MVP[Current MVP: Upload + AI + LocalStorage] --> G1[Gap 1: Auth & Cloud DB]
  MVP --> G2[Gap 2: API Cost Rate Limits]
  MVP --> G3[Gap 3: OCR for Scanned PDFs]
  G1 --> Prod[Production SaaS Ready]
  G2 --> Prod
  G3 --> Prod`,
        lensInsights: {
          lensTitle: 'Founder / Investor / Recruiter Due Diligence',
          highlights: [
            { label: 'Maturity Stage', value: 'Early MVP / Demo', detail: 'Core product loop works; missing auth, DB & usage limits' },
            { label: 'Team Execution', value: 'Strong (Top Decile)', detail: '3 builders shipped clean, typed, tested code in 24 hours' },
            { label: 'Unit Cost Risk', value: 'Uncapped AI Calls', detail: 'Public API routes need auth/rate-limiting before launch' },
          ],
          keyFindings: [
            {
              severity: 'High Risk',
              title: 'Unauthenticated AI Endpoints Expose API Costs',
              explanation:
                'Right now, anyone hitting `/api/generate-deck` or `/api/tutor-chat` triggers Gemini API calls without user login or rate limits.',
              actionableNextStep: 'Add user authentication + Upstash/IP rate limiting before any public Product Hunt or beta launch.',
            },
            {
              severity: 'Watch',
              title: 'No Cloud Database for Cross-Device Retention',
              explanation:
                'Students studying on a laptop cannot see their flashcards on their phone because decks live only in browser `localStorage`.',
              actionableNextStep: 'Plan a 1-week sprint to migrate `src/lib/storage.ts` to Postgres/Supabase.',
            },
            {
              severity: 'Positive',
              title: 'Strong Hiring Signal in Code Cleanliness',
              explanation:
                'For recruiters: the engineers structured types, validation, and tests cleanly even under intense 24h time pressure.',
              actionableNextStep: 'Strong candidates for full-stack product engineering roles.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'What would it take in engineering weeks to make this production-ready for 1,000 students?',
            'What are the biggest cost and security risks if we deploy this tomorrow?',
            'How cleanly could we swap `localStorage` for a real database?',
          ],
        },
      },
    },
  },

  'expressjs/express': {
    repoData: {
      id: 'expressjs/express',
      isPreset: true,
      presetTag: 'Mature OSS Framework',
      owner: 'expressjs',
      repo: 'express',
      fullName: 'expressjs/express',
      htmlUrl: 'https://github.com/expressjs/express',
      description: 'Fast, unopinionated, minimalist web framework for node.',
      stars: 66400,
      forks: 17800,
      openIssues: 195,
      language: 'JavaScript',
      topics: ['nodejs', 'express', 'javascript', 'http', 'server', 'middleware'],
      license: 'MIT',
      defaultBranch: 'master',
      createdAt: '2009-06-26T18:56:01Z',
      pushedAt: '2026-12-08T14:20:00Z',
      treePaths: [
        'Readme.md',
        'package.json',
        'index.js',
        'History.md',
        'SECURITY.md',
        '.github/workflows/ci.yml',
        'lib/express.js',
        'lib/application.js',
        'lib/request.js',
        'lib/response.js',
        'lib/utils.js',
        'lib/view.js',
        'examples/hello-world/index.js',
        'examples/route-separation/index.js',
        'examples/auth/index.js',
        'test/app.js',
        'test/app.router.js',
        'test/req.accepts.js',
        'test/res.json.js',
        'test/res.send.js',
        'test/Router.js',
      ],
      totalTreeCount: 158,
      treeTruncated: true,
      manifests: {
        'package.json': JSON.stringify(
          {
            name: 'express',
            description: 'Fast, unopinionated, minimalist web framework',
            version: '5.0.1',
            license: 'MIT',
            engines: { node: '>= 18' },
            dependencies: {
              accepts: '~2.0.0',
              'body-parser': '^2.0.2',
              cookie: '^0.7.1',
              'finalhandler': '^2.0.0',
              'fresh': '^2.0.0',
              'http-errors': '^2.0.0',
              'merge-descriptors': '^2.0.0',
              'mime-types': '^3.0.0',
              'on-finished': '^2.4.1',
              once: '^1.4.0',
              parseurl: '^1.3.3',
              'proxy-addr': '^2.0.7',
              qs: '^6.13.0',
              router: '^2.0.0',
              send: '^1.1.0',
              'serve-static': '^2.1.0',
              statuses: '^2.0.1',
              'type-is': '^2.0.0',
              vary: '^1.1.2',
            },
            devDependencies: {
              mocha: '^10.7.3',
              supertest: '^7.0.0',
              eslint: '^9.0.0',
            },
          },
          null,
          2
        ),
      },
      metrics: {
        totalFiles: 158,
        sourceFiles: 88,
        testFiles: 54,
        hasReadme: true,
        hasCi: true,
        hasDocker: false,
        commitCountSampled: 30,
        commitsLast7Days: 3,
        commitsLast30Days: 14,
        uniqueAuthorsCount: 9,
        sprintConcentrationPct: 10,
        activityVelocity: 'Moderate',
        codeOriginalityScore: 95,
        pushedRelative: '4d ago',
        commitTimeline: [
          { date: '2026-11-18', count: 2 },
          { date: '2026-11-23', count: 4 },
          { date: '2026-11-29', count: 3 },
          { date: '2026-12-03', count: 2 },
          { date: '2026-12-08', count: 3 },
        ],
        recentCommits: [
          { sha: 'a81d22f', message: 'test: add Node 22 matrix edge-case coverage for res.sendFile', author: 'Wes Todd', date: '2026-12-08T14:20:00Z' },
          { sha: '92bc110', message: 'docs: clarify Express 5 async error forwarding behavior', author: 'Ulises Gascon', date: '2026-12-06T19:05:00Z' },
          { sha: '71fa04c', message: 'deps: update router to 2.0.0 final', author: 'Blake Embrey', date: '2026-12-03T11:40:00Z' },
          { sha: '5c09e81', message: 'chore: tighten ESLint rules across lib/utils.js', author: 'Chris de Almeida', date: '2026-11-29T16:12:00Z' },
          { sha: '49de301', message: 'fix: preserve status code on empty HEAD responses', author: 'Wes Todd', date: '2026-11-23T09:50:00Z' },
        ],
      },
    },
    analysesByLens: {
      universal: {
        overallScore: 94,
        plainEnglishOverview:
          'Express is the foundational "traffic controller" for Node.js web servers. Whenever a user visits a website or calls an API built with Express, it matches the web address (URL), runs small helper steps called middleware, and sends back the right page or JSON data.',
        technicalSummary:
          'Battle-tested minimalist HTTP framework (v5.x) built around an extensible middleware pipeline, modular `router` package, prototype-extended Node `IncomingMessage`/`ServerResponse` wrappers (`request.js`, `response.js`), and exhaustive Mocha/Supertest regression suites.',
        architecturePattern: 'Chain-of-Responsibility Middleware Pipeline',
        techStack: ['Node.js (>=18)', 'JavaScript', 'router', 'body-parser', 'Mocha', 'Supertest', 'GitHub Actions'],
        mermaidDiagram: `graph LR
  Req[Incoming HTTP Request] --> App[lib/application.js]
  App --> MW1[Middleware: Auth / Body Parser]
  MW1 --> Router[External router Package]
  Router --> Handler[Route Handler req, res]
  Handler --> Res[lib/response.js JSON / File]`,
        lensInsights: {
          lensTitle: 'Universal Overview',
          highlights: [
            { label: 'Community Trust', value: '66.4k Stars', detail: 'One of the most widely deployed Node.js frameworks in history' },
            { label: 'Test Discipline', value: '54+ Test Files', detail: 'Heavy Mocha + Supertest coverage across HTTP edge cases' },
            { label: 'Core Footprint', value: '6 Core Files', detail: 'Entire core framework lives cleanly inside `lib/`' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Remarkably Compact Core Codebase',
              explanation:
                'Despite powering millions of apps, Express’s own core logic sits in just 6 main files inside `lib/`, delegating specialized HTTP tasks (cookies, MIME types, parsing) to focused micro-packages.',
              actionableNextStep: 'Open `lib/express.js` and `lib/application.js` to see how compact the core entry point is.',
            },
            {
              severity: 'Positive',
              title: 'Express 5 Native Async Error Handling',
              explanation:
                'Recent updates modernize Express for Node 18+ and automatically catch rejected promises in async route handlers.',
              actionableNextStep: 'Review `History.md` and `package.json` (`version: 5.0.1`) for v5 migration changes.',
            },
            {
              severity: 'Watch',
              title: 'Pure JavaScript Without Built-In TypeScript Types',
              explanation:
                'The repository itself is written in classic CommonJS JavaScript; TypeScript teams rely on `@types/express` maintained separately.',
              actionableNextStep: 'Ensure `@types/express` matches Express v5 if adopting in a TypeScript project.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Explain middleware in plain everyday words using Express as an example.',
            'How does `lib/application.js` route an incoming request to `lib/response.js`?',
            'What changed in Express 5 compared to older Express 4?',
          ],
        },
      },
      hackathon: {
        overallScore: 95,
        plainEnglishOverview:
          'This is a flagship open-source framework maintained steadily since 2009—not a hackathon submission. If a hackathon team uses Express as a dependency, look inside their own `routes/` or `controllers/` folders to judge their original work.',
        technicalSummary:
          'Long-horizon maintenance cadence (14 commits/month across 9 maintainers), 54 test suites, and strict backwards-compatibility CI checks.',
        architecturePattern: 'Mature Open-Source Micro-Kernel',
        techStack: ['Node.js', 'JavaScript', 'Mocha', 'Supertest'],
        mermaidDiagram: `graph TD
  OSS[Express Core since 2009] --> Deps[20 Focused HTTP Micro-Packages]
  OSS --> Tests[54 Mocha Regression Suites]
  OSS --> CI[Multi-Node CI Matrix]`,
        lensInsights: {
          lensTitle: 'Hackathon Judge Benchmark Note',
          highlights: [
            { label: 'Repo Type', value: 'Mature OSS Library', detail: '17+ years of steady maintenance, not a sprint project' },
            { label: 'Originality Score', value: '95 / 100', detail: 'Foundational framework with extensive original test suites' },
            { label: 'Judge Tip', value: 'Baseline Tool', detail: 'Great backend dependency, check contestant’s custom route logic' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Gold-Standard Benchmark for Steady Engineering',
              explanation:
                'Commit history shows methodical small fixes, doc updates, and Node 22 matrix tests rather than rushed feature dumps.',
              actionableNextStep: 'Use this repo as a baseline when comparing commit discipline against hackathon submissions.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Compare this commit cadence to a 24-hour hackathon project.',
            'Why is Express still a popular choice for rapid backend APIs?',
          ],
        },
      },
      contributor: {
        overallScore: 93,
        plainEnglishOverview:
          'Welcoming, tightly scoped JavaScript codebase with clear `examples/`, comprehensive Mocha tests, and strict ESLint rules—ideal for learning how HTTP servers work under the hood.',
        technicalSummary:
          'CommonJS codebase with zero build step. Running `npm test` executes Mocha + Supertest directly against `lib/`.',
        architecturePattern: 'Modular Core + Delegated Utility Packages',
        techStack: ['JavaScript (CommonJS)', 'Mocha', 'Supertest', 'ESLint 9'],
        mermaidDiagram: `graph TD
  Entry[index.js -> lib/express.js] --> App[lib/application.js]
  App --> Req[lib/request.js]
  App --> Res[lib/response.js]
  App --> View[lib/view.js]
  Tests[test/*.js] --> App`,
        lensInsights: {
          lensTitle: 'Open-Source Contributor Roadmap',
          highlights: [
            { label: 'Build Step', value: 'None Required', detail: 'Edit `lib/*.js` and run Mocha tests immediately' },
            { label: 'Code Style', value: 'ESLint 9 Enforced', detail: 'Strict linting and Node 18+ engine floor' },
            { label: 'Issue Backlog', value: '195 Open Issues', detail: 'Docs, Express 5 migration guides, and edge-case tests' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Every Feature Has a Matching File in `test/`',
              explanation:
                'Want to understand or patch `res.json`? Look directly at `lib/response.js` and `test/res.json.js`. The 1:1 mapping makes finding tests effortless.',
              actionableNextStep: 'Pick a documentation or test-coverage issue and run `npx mocha test/res.json.js`.',
            },
            {
              severity: 'Watch',
              title: 'High Backwards-Compatibility Bar',
              explanation:
                'Because millions of apps depend on Express, even tiny behavior changes in `lib/` require careful review against HTTP RFC specs.',
              actionableNextStep: 'Check `SECURITY.md` and Express TC guidelines before proposing API surface changes.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Where should I start reading the code for my first PR?',
            'How do `lib/request.js` and `lib/response.js` extend Node’s built-in HTTP objects?',
            'What kind of PRs get merged fastest in Express?',
          ],
        },
      },
      student: {
        overallScore: 95,
        plainEnglishOverview:
          'Express is one of the clearest real-world codebases a student can read to learn how HTTP requests, headers, routing, and the "Middleware" design pattern actually work in pure JavaScript.',
        technicalSummary:
          'Teaches prototype inheritance (`Object.create`), the Chain of Responsibility pattern (`next()`), and Unix-style small-module composition.',
        architecturePattern: 'Chain of Responsibility (Middleware)',
        techStack: ['Node.js HTTP', 'JavaScript', 'Mocha Testing'],
        mermaidDiagram: `graph LR
  A[Request arrives] --> B[Step 1: Logger]
  B -->|calls next| C[Step 2: Parse JSON]
  C -->|calls next| D[Step 3: Your Route]
  D --> E[Send Response]`,
        lensInsights: {
          lensTitle: 'Student & Researcher Study Guide',
          highlights: [
            { label: 'Core Pattern', value: 'Middleware Chain', detail: 'Functions run in sequence via `req, res, next`' },
            { label: 'Lines to Read', value: 'Under 2,500 LOC', detail: 'Small enough for a student to read `lib/` end-to-end' },
            { label: 'Great Examples', value: 'examples/ Folder', detail: 'Includes working auth, static files, and routing demos' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Zero Magic Transpilers or Complex Build Tools',
              explanation:
                'Unlike modern meta-frameworks, Express runs directly in Node.js with readable plain JavaScript—every line you read is the exact line that executes.',
              actionableNextStep: 'Read `lib/express.js` (under 120 lines) to see how `express()` creates an app.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Explain what `next()` does in Express middleware in plain English.',
            'Which 3 files in `lib/` should I read first as a CS student?',
            'How does `examples/auth/index.js` handle login sessions?',
          ],
        },
      },
      founder: {
        overallScore: 94,
        plainEnglishOverview:
          'Industry-standard, ultra-reliable backend foundation with virtually zero vendor lock-in and massive hiring availability—virtually every Node.js engineer already knows Express.',
        technicalSummary:
          'MIT licensed, minimal dependency footprint (zero heavy runtime lock-in), active TC governance under the OpenJS Foundation.',
        architecturePattern: 'Minimalist Standard Library Web Layer',
        techStack: ['Node.js 18+', 'Express 5', 'MIT License'],
        mermaidDiagram: `graph TD
  Biz[Product Backend] --> Express[Express 5 Core]
  Express --> Hire[Huge Talent Pool]
  Express --> Gov[OpenJS Foundation Governance]
  Express --> Scale[Easy Migration / Microservices]`,
        lensInsights: {
          lensTitle: 'Founder / Investor / Recruiter Assessment',
          highlights: [
            { label: 'Maturity', value: 'Production Standard', detail: 'OpenJS Foundation project used across enterprise & startups' },
            { label: 'Hiring Pool', value: 'Maximum', detail: 'Almost every JavaScript/TypeScript backend developer knows it' },
            { label: 'License Risk', value: 'MIT (Zero Risk)', detail: 'Permissive commercial license' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Lowest Possible Framework Lock-In Risk',
              explanation:
                'Because Express stays intentionally minimal, teams own their architecture and can adopt or swap databases, auth, and ORMs freely.',
              actionableNextStep: 'Pair Express 5 with a structured validation layer (Zod) and OpenAPI docs for larger teams.',
            },
            {
              severity: 'Watch',
              title: 'Unopinionated Means Teams Must Enforce Conventions',
              explanation:
                'Express does not dictate folder structure or TypeScript schemas out of the box, so junior teams can create messy routes without standards.',
              actionableNextStep: 'Ensure your engineering team enforces linting, typed request validation, and layered service folders.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Should a new startup choose Express 5 or a newer framework like Fastify/Hono?',
            'What governance and security practices protect Express?',
          ],
        },
      },
    },
  },

  'tiangolo/fastapi': {
    repoData: {
      id: 'tiangolo/fastapi',
      isPreset: true,
      presetTag: 'Modern Python Async',
      owner: 'tiangolo',
      repo: 'fastapi',
      fullName: 'tiangolo/fastapi',
      htmlUrl: 'https://github.com/tiangolo/fastapi',
      description: 'FastAPI framework, high performance, easy to learn, fast to code, ready for production',
      stars: 82500,
      forks: 7100,
      openIssues: 42,
      language: 'Python',
      topics: ['python', 'fastapi', 'async', 'pydantic', 'openapi', 'rest-api'],
      license: 'MIT',
      defaultBranch: 'master',
      createdAt: '2018-12-05T14:40:00Z',
      pushedAt: '2026-12-11T16:10:00Z',
      treePaths: [
        'README.md',
        'pyproject.toml',
        'SECURITY.md',
        '.github/workflows/test.yml',
        'fastapi/__init__.py',
        'fastapi/applications.py',
        'fastapi/routing.py',
        'fastapi/params.py',
        'fastapi/dependencies/utils.py',
        'fastapi/dependencies/models.py',
        'fastapi/openapi/utils.py',
        'fastapi/openapi/models.py',
        'fastapi/security/oauth2.py',
        'fastapi/middleware/cors.py',
        'fastapi/encoders.py',
        'fastapi/responses.py',
        'tests/test_tutorial/test_first_steps.py',
        'tests/test_dependency_cache.py',
        'tests/test_openapi_examples.py',
        'docs/en/docs/index.md',
      ],
      totalTreeCount: 140,
      treeTruncated: true,
      manifests: {
        'pyproject.toml': `[project]
name = "fastapi"
version = "0.115.6"
description = "FastAPI framework, high performance, easy to learn, fast to code, ready for production"
requires-python = ">=3.8"
dependencies = [
    "starlette>=0.40.0,<0.42.0",
    "pydantic>=1.7.4,!=1.8,!=1.8.1,!=2.0.0,!=2.0.1,!=2.1.0,<3.0.0",
    "typing-extensions>=4.8.0",
]

[project.optional-dependencies]
standard = ["fastapi-cli[standard]>=0.0.5", "httpx>=0.23.0", "uvicorn[standard]>=0.12.0"]`,
      },
      metrics: {
        totalFiles: 140,
        sourceFiles: 96,
        testFiles: 38,
        hasReadme: true,
        hasCi: true,
        hasDocker: false,
        commitCountSampled: 30,
        commitsLast7Days: 8,
        commitsLast30Days: 26,
        uniqueAuthorsCount: 11,
        sprintConcentrationPct: 17,
        activityVelocity: 'High',
        codeOriginalityScore: 97,
        pushedRelative: '1d ago',
        commitTimeline: [
          { date: '2026-11-24', count: 5 },
          { date: '2026-11-29', count: 4 },
          { date: '2026-12-04', count: 6 },
          { date: '2026-12-08', count: 5 },
          { date: '2026-12-11', count: 6 },
        ],
        recentCommits: [
          { sha: 'd44c19a', message: '✨ Support Annotated dependency overrides cleanly in WebSocket routes', author: 'Sebastián Ramírez', date: '2026-12-11T16:10:00Z' },
          { sha: 'b912e30', message: '📝 Update French & Spanish tutorial translations', author: 'alejsdev', date: '2026-12-10T11:30:00Z' },
          { sha: '881ac02', message: '⬆️ Bump Starlette upper bound and run full async suite', author: 'tiangolo', date: '2026-12-08T18:45:00Z' },
          { sha: '6f23d9b', message: '✅ Add regression test for Pydantic v2 nested union OpenAPI schema', author: 'Kludex', date: '2026-12-05T13:22:00Z' },
        ],
      },
    },
    analysesByLens: {
      universal: {
        overallScore: 97,
        plainEnglishOverview:
          'FastAPI is a modern Python toolkit for building fast web APIs and AI backends. By simply adding standard Python type hints (like saying "age must be a number"), FastAPI automatically checks incoming data, blocks bad requests, and writes interactive API documentation for you.',
        technicalSummary:
          'Built atop Starlette (ASGI async web layer) and Pydantic (data validation & JSON Schema), FastAPI uses Python type annotations to power dependency injection, serialization, and automatic OpenAPI/Swagger UI generation.',
        architecturePattern: 'ASGI Layered Framework (Starlette Transport + Pydantic Validation + DI)',
        techStack: ['Python 3.8+', 'Starlette', 'Pydantic v2', 'Uvicorn (ASGI)', 'OpenAPI 3.1', 'Pytest'],
        mermaidDiagram: `graph TD
  Client[Client / Frontend / AI App] --> ASGI[Uvicorn + Starlette ASGI]
  ASGI --> Routing[fastapi/routing.py]
  Routing --> DI[dependencies/utils.py Resolver]
  Routing --> Pydantic[Pydantic Type Validation]
  Pydantic --> Handler[Your Python async def Endpoint]
  Routing --> Docs[openapi/utils.py Auto Swagger UI]`,
        lensInsights: {
          lensTitle: 'Universal Overview',
          highlights: [
            { label: 'Core Superpower', value: 'Type Hints → API', detail: 'One type annotation gives editor autocomplete, validation & live docs' },
            { label: 'Release Velocity', value: 'High (26 commits/mo)', detail: 'Very active maintainer & global contributor community' },
            { label: 'Ecosystem Role', value: '#1 Python AI API', detail: 'De-facto standard for serving ML models and LLM backends' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Stands on Proven Shoulders (Starlette + Pydantic)',
              explanation:
                'Instead of reinventing low-level networking or parsing, FastAPI combines Starlette for speed and Pydantic for data safety, focusing its own code on developer ergonomics and OpenAPI docs.',
              actionableNextStep: 'Inspect `pyproject.toml` and `fastapi/routing.py` to see how Starlette and Pydantic integrate.',
            },
            {
              severity: 'Positive',
              title: 'Built-In Interactive Docs Save Hours of Work',
              explanation:
                'Every FastAPI app automatically generates a `/docs` webpage where non-coders and teammates can test API endpoints right in their browser.',
              actionableNextStep: 'Explore `fastapi/openapi/utils.py` to see how schemas are generated.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Explain how FastAPI uses Python type hints in simple everyday words.',
            'How does FastAPI’s Dependency Injection system work?',
            'Why is FastAPI so popular for AI and machine learning backends?',
          ],
        },
      },
      hackathon: {
        overallScore: 97,
        plainEnglishOverview:
          'A world-class production Python framework (82.5k stars). Ideal for hackathon teams building Python/AI backends because auto-generated `/docs` makes frontend-backend integration effortless.',
        technicalSummary:
          'Mature open-source project with continuous CI testing, global docs translations, and high-frequency maintenance.',
        architecturePattern: 'ASGI Core Framework',
        techStack: ['Python', 'Starlette', 'Pydantic', 'Pytest'],
        mermaidDiagram: `graph LR
  FastAPI[tiangolo/fastapi] --> Starlette[Async HTTP Layer]
  FastAPI --> Pydantic[Input/Output Validation]
  FastAPI --> Swagger[Auto /docs UI for Demoing]`,
        lensInsights: {
          lensTitle: 'Hackathon Judge Reference',
          highlights: [
            { label: 'Repo Type', value: 'Mature OSS Framework', detail: 'Used as a foundation by thousands of AI hackathon winners' },
            { label: 'Activity Velocity', value: 'High', detail: '26 commits in the last 30 days across 11 contributors' },
            { label: 'Originality', value: '97 / 100', detail: 'Pioneered type-hint-driven OpenAPI generation in Python' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Benchmark for Clean Python Packaging & CI',
              explanation:
                'Shows modern `pyproject.toml` standards, strict typing, and test coverage on every tutorial snippet.',
              actionableNextStep: 'When judging Python hackathon entries using FastAPI, inspect their custom route handlers and service files.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Why do AI hackathon teams pick FastAPI over Flask or Django?',
            'What makes a FastAPI hackathon submission stand out as original work?',
          ],
        },
      },
      contributor: {
        overallScore: 95,
        plainEnglishOverview:
          'Extremely well-documented Python codebase where every single tutorial example in `docs/` has a corresponding tested file in `tests/test_tutorial/`.',
        technicalSummary:
          'Strict type checking, automated translation PR workflows, and modular separation between `routing.py`, `dependencies/utils.py`, and `openapi/`.',
        architecturePattern: 'Modular Package + Tested Docs Architecture',
        techStack: ['Python', 'Pytest', 'Starlette', 'Pydantic v1/v2'],
        mermaidDiagram: `graph TD
  Docs[docs/en/docs/*] <-->|Verified 1:1| TutTests[tests/test_tutorial/*]
  Core[fastapi/routing.py] --> DI[fastapi/dependencies/utils.py]
  Core --> OpenAPI[fastapi/openapi/utils.py]`,
        lensInsights: {
          lensTitle: 'Open-Source Contributor Guide',
          highlights: [
            { label: 'Test Coupling', value: 'Docs = Tests', detail: 'Every docs code sample is executed in CI via Pytest' },
            { label: 'Complex Hotspot', value: 'dependencies/utils.py', detail: 'Core dependency graph & Pydantic v1/v2 compatibility logic' },
            { label: 'Best First PR', value: 'Docs & Typings', detail: 'Translation updates, doc clarifications, or isolated OpenAPI edge tests' },
          ],
          keyFindings: [
            {
              severity: 'Watch',
              title: 'Dual Pydantic v1 & v2 Compatibility Layer',
              explanation:
                'Supporting both Pydantic v1 and v2 adds branching logic in `_compat.py` and `dependencies/utils.py`, so test carefully across versions.',
              actionableNextStep: 'Run the test matrix in `.github/workflows/test.yml` before submitting core dependency PRs.',
            },
            {
              severity: 'Positive',
              title: 'Zero Unverified Documentation Examples',
              explanation:
                'New contributors can trace features straight from `docs/` into `tests/test_tutorial/` to understand expected behavior.',
              actionableNextStep: 'Start by reading `fastapi/applications.py` and `fastapi/routing.py`.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Where should I start reading the code for my first PR?',
            'How does `fastapi/dependencies/utils.py` resolve nested dependencies?',
          ],
        },
      },
      student: {
        overallScore: 96,
        plainEnglishOverview:
          'A masterclass in modern Python! FastAPI shows how Python’s `async/await`, decorators (`@app.get`), and Type Hints can work together to eliminate repetitive boilerplate code.',
        technicalSummary:
          'Demonstrates Python decorators, introspection (`inspect.signature`), Dependency Injection graphs, and async ASGI concurrency.',
        architecturePattern: 'Decorator-Driven Dependency Injection',
        techStack: ['Python Type Hints', 'Asyncio', 'Pydantic', 'OpenAPI'],
        mermaidDiagram: `graph LR
  Hint[Python Type Hint] --> Inspect[Inspect Function Signature]
  Inspect --> Validate[Auto Validate Request]
  Inspect --> Inject[Inject DB / Auth Helper]
  Inspect --> Docs[Generate Swagger Page]`,
        lensInsights: {
          lensTitle: 'Student & Researcher Learning Notes',
          highlights: [
            { label: 'Core CS Concept', value: 'Dependency Injection', detail: 'Functions declare what they need (`Depends(...)`) and FastAPI supplies it' },
            { label: 'Python Superpower', value: 'Introspection', detail: 'Uses `inspect` to read parameter types at startup time' },
            { label: 'Concurrency Model', value: 'Async ASGI', detail: 'Handles thousands of waiting I/O requests concurrently' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Real-World Application of Python Introspection',
              explanation:
                'Students often wonder why Python type hints matter since Python is dynamically typed. `fastapi/dependencies/utils.py` shows how libraries inspect those hints at runtime to automate validation.',
              actionableNextStep: 'Read `fastapi/params.py` and `tests/test_tutorial/test_first_steps.py`.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'Explain Dependency Injection in FastAPI like I am a first-year CS student.',
            'How does `async def` make an API faster than regular `def`?',
          ],
        },
      },
      founder: {
        overallScore: 96,
        plainEnglishOverview:
          'Top-tier choice for startups—especially AI, data, and SaaS teams. FastAPI cuts API development time dramatically, catches bugs early, and gives frontend engineers live self-updating documentation from day one.',
        technicalSummary:
          'High performance (comparable to Node/Go for I/O-bound workloads), MIT licensed, low operational risk, and deep adoption across Netflix, Uber, and AI startups.',
        architecturePattern: 'Production-Ready Python Async API Layer',
        techStack: ['Python', 'FastAPI', 'Pydantic', 'MIT License'],
        mermaidDiagram: `graph TD
  Team[Startup Team] --> Speed[2x Faster API Delivery]
  Team --> Docs[Auto Docs for Frontend & Partners]
  Team --> AI[Native Python AI / ML Integration]`,
        lensInsights: {
          lensTitle: 'Founder / Investor / Recruiter Assessment',
          highlights: [
            { label: 'Business Readiness', value: 'Enterprise Proven', detail: 'MIT licensed; backed by massive ecosystem & active maintenance' },
            { label: 'Team Productivity', value: 'Very High', detail: 'Auto-validation + Swagger UI eliminates whole classes of API bugs' },
            { label: 'AI Synergy', value: 'Native Python', detail: 'Runs directly alongside PyTorch, LangChain, and Gemini SDKs' },
          ],
          keyFindings: [
            {
              severity: 'Positive',
              title: 'Unlocks Seamless AI & Data Integration',
              explanation:
                'Choosing FastAPI lets product engineers and ML engineers share one language (Python) without maintaining separate model-serving bridges.',
              actionableNextStep: 'Standardize on FastAPI + Pydantic v2 + Uvicorn/Gunicorn workers for backend services.',
            },
            {
              severity: 'Watch',
              title: 'CPU-Heavy Work Must Be Offloaded',
              explanation:
                'Blocking CPU tasks inside an `async def` route can freeze the event loop if developers misunderstand Python asyncio.',
              actionableNextStep: 'Ensure teams use background workers (Celery/ARQ) or sync threadpools for heavy compute.',
            },
          ],
          suggestedQuestionsOrSteps: [
            'What are the biggest scaling pitfalls for a startup running FastAPI in production?',
            'Why is FastAPI better for an AI product than traditional Django?',
          ],
        },
      },
    },
  },
};
