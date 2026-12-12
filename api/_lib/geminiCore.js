const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash'];

async function callGeminiWithFallback(apiKey, requestBody) {
  let lastError = 'Gemini API request failed.';

  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (response.ok) {
      return response.json();
    }

    const errBody = await response.json().catch(() => ({}));
    lastError = errBody?.error?.message || `Gemini API returned HTTP ${response.status}`;

    // Only retry next model on 404 / unsupported model errors
    if (response.status !== 404) {
      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
}

function getLensPromptGuidance(lens) {
  switch (lens?.id) {
    case 'hackathon':
      return `Focus heavily on:
- Hackathon Authenticity & Sprint Velocity: examine commit timestamps, burst patterns, author split, and whether this looks like genuine iterative building vs. a single last-minute commit dump or template clone.
- Boilerplate vs. Custom Code: inspect tree paths and dependencies to distinguish scaffolded framework files from custom business/product logic.
- Judging Rubric Highlights & Live Demo Viva Questions: give 3 sharp, fair questions a judge should ask the team during live Q&A.`;
    case 'contributor':
      return `Focus heavily on:
- Contribution Hotspots & Architecture Coupling: which files are central hubs or tightly coupled, and where are tests/CI located?
- First-PR Setup & Onboarding Friction: what tools/manifests are needed to run locally and where can a newcomer safely contribute?
- Actionable First Steps: concrete modules to read first and high-value PR ideas.`;
    case 'student':
      return `Focus heavily on:
- Plain-English Learning Breakdown: explain the system without intimidating jargon; define any necessary technical terms simply.
- Core Concepts, Algorithms & Design Patterns: highlight 2-3 software engineering patterns or CS ideas visible in the file tree/dependencies.
- Guided Reading Path: tell the student which 2-3 files to read first and why.`;
    case 'founder':
      return `Focus heavily on:
- Product Maturity & Delivery Pace: distinguish early prototype vs. production-ready codebase based on tests, CI, error handling clues, and commit cadence.
- Maintainability, Bus Factor & Technical Risks: highlight dependency bloat, missing tests, single-author risk, or scaling bottlenecks in business-friendly terms.
- Strategic Next Steps for an engineering or hiring decision.`;
    case 'custom':
      return `The user specified a CUSTOM LENS / ROLE: "${lens.label}".
Adapt EVERY section—your plain-English framing, highlights, key findings, and suggestedQuestionsOrSteps—specifically to what a "${lens.label}" cares about most when inspecting this codebase. Keep explanations clear and directly useful for that perspective.`;
    case 'universal':
    default:
      return `Provide a balanced, welcoming explanation understandable by BOTH a non-technical stakeholder and a software engineer:
- Start plainEnglishOverview with an everyday analogy or crystal-clear "what this project does" explanation.
- Pair technical architectural clarity with practical takeaways, strengths, and watch-outs.`;
  }
}

export function buildRepoContextBlock(repoData) {
  const commitSummary = (repoData.metrics?.recentCommits || [])
    .slice(0, 20)
    .map((c) => `- [${c.date || 'unknown'}] (${c.author}) ${c.message}`)
    .join('\n');

  const manifestSummary = Object.entries(repoData.manifests || {})
    .map(([name, content]) => `--- ${name} ---\n${String(content).slice(0, 2200)}`)
    .join('\n\n');

  const treeText = (repoData.treePaths || []).slice(0, 140).join('\n');

  const readmeBlock = repoData.readmeSnippet
    ? `\n\nREADME EXCERPT:\n${String(repoData.readmeSnippet).slice(0, 5000)}`
    : '';

  const keyFilesBlock = Object.entries(repoData.keyFileSnippets || {})
    .map(([filePath, content]) => `--- ${filePath} ---\n${String(content).slice(0, 2200)}`)
    .join('\n\n');

  return `REPOSITORY METADATA:
- Full Name: ${repoData.fullName}
- Description: ${repoData.description}
- Primary Language: ${repoData.language}
- Stars: ${repoData.stars} | Forks: ${repoData.forks} | Open Issues: ${repoData.openIssues}
- License: ${repoData.license}
- Topics: ${(repoData.topics || []).join(', ') || 'None'}
- Created At: ${repoData.createdAt || 'Unknown'} | Last Pushed: ${repoData.pushedAt || 'Unknown'}
- Computed Metrics: ${repoData.metrics?.totalFiles || 0} total files, ${repoData.metrics?.sourceFiles || 0} source files, ${repoData.metrics?.testFiles || 0} test files, ${repoData.metrics?.uniqueAuthorsCount || 1} recent authors, ${repoData.metrics?.commitsLast7Days || 0} commits in last 7d, ${repoData.metrics?.commitsLast30Days || 0} commits in last 30d, sprint concentration ${repoData.metrics?.sprintConcentrationPct || 0}%, CI present: ${Boolean(repoData.metrics?.hasCi)}.

FILE TREE (up to 140 paths):
${treeText || '(No file tree paths available)'}

RECENT COMMITS (up to 20):
${commitSummary || '(No recent commits available)'}

DEPENDENCY MANIFESTS:
${manifestSummary || '(No root dependency manifests detected)'}${readmeBlock}${
    keyFilesBlock ? `\n\nKEY SOURCE FILE EXCERPTS:\n${keyFilesBlock}` : ''
  }`;
}

function sanitizeAnalysisPayload(raw, repoData, lens) {
  const clampScore = (n) => {
    const num = Number(n);
    if (Number.isNaN(num)) return 75;
    return Math.min(100, Math.max(0, Math.round(num)));
  };

  const validSeverity = (s) => {
    if (s === 'Positive' || s === 'Watch' || s === 'High Risk') return s;
    const lower = String(s || '').toLowerCase();
    if (lower.includes('risk') || lower.includes('high') || lower.includes('crit')) return 'High Risk';
    if (lower.includes('watch') || lower.includes('warn') || lower.includes('med')) return 'Watch';
    return 'Positive';
  };

  const insights = raw?.lensInsights || {};
  return {
    overallScore: clampScore(raw?.overallScore),
    plainEnglishOverview:
      raw?.plainEnglishOverview ||
      `${repoData.fullName} is a ${repoData.language || 'software'} repository: ${repoData.description}`,
    technicalSummary:
      raw?.technicalSummary ||
      `Contains ${repoData.metrics?.totalFiles || 0} files across ${repoData.language || 'multiple'} modules.`,
    architecturePattern: raw?.architecturePattern || 'Modular Application Architecture',
    techStack:
      Array.isArray(raw?.techStack) && raw.techStack.length > 0
        ? raw.techStack.slice(0, 12).map(String)
        : [repoData.language || 'Software'].filter(Boolean),
    mermaidDiagram:
      typeof raw?.mermaidDiagram === 'string' && raw.mermaidDiagram.trim()
        ? raw.mermaidDiagram.trim()
        : `graph TD\n  User[User] --> App[${repoData.repo}]\n  App --> Core[Core Modules]`,
    lensInsights: {
      lensTitle: insights.lensTitle || `${lens?.emoji ? `${lens.emoji} ` : ''}${lens?.label || 'Universal Overview'}`,
      highlights: Array.isArray(insights.highlights)
        ? insights.highlights.slice(0, 4).map((h) => ({
            label: String(h?.label || 'Metric'),
            value: String(h?.value || 'N/A'),
            detail: String(h?.detail || ''),
          }))
        : [],
      keyFindings: Array.isArray(insights.keyFindings)
        ? insights.keyFindings.slice(0, 6).map((f) => ({
            severity: validSeverity(f?.severity),
            title: String(f?.title || 'Observation'),
            explanation: String(f?.explanation || ''),
            actionableNextStep: String(f?.actionableNextStep || ''),
          }))
        : [],
      suggestedQuestionsOrSteps: Array.isArray(insights.suggestedQuestionsOrSteps)
        ? insights.suggestedQuestionsOrSteps.slice(0, 5).map(String)
        : [],
    },
  };
}

export async function runGeminiAuditServer({ repoData, lens, apiKey }) {
  const contextBlock = buildRepoContextBlock(repoData);
  const lensGuidance = getLensPromptGuidance(lens);

  const prompt = `You are GitAudit, a universal software intelligence analyst making GitHub repositories instantly understandable, auditable, and actionable for anyone.

Analyze the repository below through the user's selected perspective:
ACTIVE LENS / ROLE: "${lens.label}"
LENS DESCRIPTION: ${lens.description || lens.label}

LENS INSTRUCTIONS:
${lensGuidance}

CRITICAL QUALITY RULES:
- Read the README EXCERPT, KEY SOURCE FILE EXCERPTS, DEPENDENCY MANIFESTS, and FILE TREE carefully.
- Explain SPECIFICALLY what this project is built to do—its exact domain problem, real user workflows, API routes/endpoints, UI views, or core algorithms—never give vague generic boilerplate summaries.
- Cite real file paths and packages observed in the payload.

${contextBlock}

Return ONLY valid JSON matching this exact schema (no markdown fences, no commentary outside JSON):
{
  "overallScore": number (integer 0 to 100),
  "plainEnglishOverview": "string (clear, welcoming plain-English explanation of what this project does and why it matters, jargon-optional)",
  "technicalSummary": "string (concise technical architecture summary citing real files/packages observed)",
  "architecturePattern": "string (short architecture pattern name)",
  "techStack": ["string (up to 10 real technologies/libraries detected)"],
  "mermaidDiagram": "string (valid Mermaid v11 flowchart starting with 'graph TD' or 'graph LR', using simple node IDs like A[Label] and avoiding unescaped quotes/parentheses inside brackets)",
  "lensInsights": {
    "lensTitle": "string (tailored title for this lens)",
    "highlights": [
      { "label": "string", "value": "string", "detail": "string" }
    ],
    "keyFindings": [
      { "severity": "Positive|Watch|High Risk", "title": "string", "explanation": "string", "actionableNextStep": "string" }
    ],
    "suggestedQuestionsOrSteps": ["string", "string", "string"]
  }
}`;

  const data = await callGeminiWithFallback(apiKey, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.25,
    },
  });

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    parsed = JSON.parse(cleaned);
  }

  return sanitizeAnalysisPayload(parsed, repoData, lens);
}

export async function runGeminiChatServer({ repoData, analysis, lens, history = [], userMessage, apiKey }) {
  const contextBlock = buildRepoContextBlock(repoData);
  const systemPrompt = `You are RepoPilot, the built-in contextual AI Assistant inside GitAudit.
You are helping a user whose active perspective/role is: "${lens.label}" (${lens.description || 'Custom user lens'}).

COMMUNICATION STYLE RULES:
- Adapt your vocabulary, depth, and examples directly to the "${lens.label}" role.
  - For non-technical founders, students, beginners, or general users: use clear everyday language and explain technical terms briefly if needed.
  - For hackathon judges: emphasize authenticity, sprint timing, boilerplate vs. custom code, and live demo verification.
  - For open-source contributors / engineers: reference concrete file paths, modules, coupling, and setup steps.
- Be strictly grounded in the provided repository metadata, file tree, commit history, manifests, and audit summary. If a file isn't in the tree, say so honestly instead of guessing.
- Format responses cleanly with concise markdown (bullets, bold labels, backtick file paths).

CURRENT REPOSITORY CONTEXT:
${contextBlock}

CURRENT AUDIT SUMMARY:
- Score: ${analysis?.overallScore ?? 'N/A'}/100
- Plain-English Overview: ${analysis?.plainEnglishOverview || ''}
- Architecture Pattern: ${analysis?.architecturePattern || ''}
- Tech Stack: ${(analysis?.techStack || []).join(', ')}`;

  const contents = [
    ...history
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-10)
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const data = await callGeminiWithFallback(apiKey, {
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents,
    generationConfig: {
      temperature: 0.4,
    },
  });

  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    throw new Error('Gemini did not return a response.');
  }

  return reply;
}
