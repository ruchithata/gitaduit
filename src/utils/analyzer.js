import { CACHED_PRESETS } from './presets.js';

export function resolveGeminiApiKey(runtimeKey = '') {
  const trimmedRuntime = (runtimeKey || '').trim();
  if (trimmedRuntime) return trimmedRuntime;
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  return envKey;
}

export async function checkBackendHealth() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) {
      return { ok: false, geminiConfigured: false, githubTokenConfigured: false };
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, geminiConfigured: false, githubTokenConfigured: false };
    }
    return await res.json();
  } catch {
    return { ok: false, geminiConfigured: false, githubTokenConfigured: false };
  }
}

/**
 * Extracts clean plain-English summary sentences and feature bullets from a README.
 */
function extractReadmeSummary(readmeText = '') {
  if (!readmeText) return { leadParagraph: '', features: [] };

  const cleaned = String(readmeText)
    .replace(/```[\s\S]*?```/g, ' ') // strip code fences
    .replace(/<!--[\s\S]*?-->/g, ' ') // strip HTML comments
    .replace(/<[^>]+>/g, ' ') // strip HTML tags/badges
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // strip images/badges
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'); // keep link label text

  const lines = cleaned.split('\n').map((l) => l.trim());
  const paragraphs = [];
  const features = [];
  let current = [];

  for (const line of lines) {
    if (!line) {
      if (current.length) {
        paragraphs.push(current.join(' '));
        current = [];
      }
      continue;
    }
    if (/^#{1,6}\s+/.test(line) || /^[-*=]{3,}$/.test(line)) {
      if (current.length) {
        paragraphs.push(current.join(' '));
        current = [];
      }
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      const bullet = line.replace(/^[-*+]\s+/, '').replace(/\*\*([^*]+)\*\*/g, '$1').trim();
      if (bullet.length > 15 && bullet.length < 180 && features.length < 4) {
        features.push(bullet);
      }
      continue;
    }
    current.push(line.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1'));
  }
  if (current.length) paragraphs.push(current.join(' '));

  const meaningful = paragraphs.filter(
    (p) => p.length > 40 && !/^license|^mit|^copyright|^npm install|^pip install/i.test(p)
  );
  const leadParagraph = meaningful.slice(0, 2).join(' ').slice(0, 520).trim();
  return { leadParagraph, features };
}

/**
 * Deterministic fallback analyzer when neither server GEMINI_API_KEY nor client API key is configured.
 */
export function buildHeuristicAnalysis(repoData, lens) {
  const m = repoData.metrics || {};
  const manifestNames = Object.keys(repoData.manifests || {});
  const detectedStack = [repoData.language].filter(Boolean);
  let pkgDescription = '';
  let pkgScripts = [];

  if (repoData.manifests?.['package.json']) {
    try {
      const pkg = JSON.parse(repoData.manifests['package.json']);
      if (pkg.description) pkgDescription = String(pkg.description).trim();
      if (pkg.scripts && typeof pkg.scripts === 'object') {
        pkgScripts = Object.keys(pkg.scripts).slice(0, 5);
      }
      const deps = Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) });
      if (deps.includes('next')) detectedStack.push('Next.js');
      if (deps.includes('react')) detectedStack.push('React');
      if (deps.includes('vue')) detectedStack.push('Vue');
      if (deps.includes('express')) detectedStack.push('Express');
      if (deps.includes('tailwindcss')) detectedStack.push('Tailwind CSS');
      if (deps.includes('typescript')) detectedStack.push('TypeScript');
      if (deps.includes('mongoose') || deps.includes('prisma') || deps.includes('@supabase/supabase-js')) {
        detectedStack.push('Database ORM/Client');
      }
      if (deps.some((d) => d.includes('gemini') || d.includes('openai'))) detectedStack.push('AI SDK');
      if (deps.some((d) => d.includes('vitest') || d.includes('jest') || d.includes('mocha'))) detectedStack.push('Unit Testing');
    } catch {
      // ignore malformed package.json
    }
  }
  if (repoData.manifests?.['requirements.txt'] || repoData.manifests?.['pyproject.toml']) {
    const pyText = `${repoData.manifests['requirements.txt'] || ''} ${repoData.manifests['pyproject.toml'] || ''}`.toLowerCase();
    if (pyText.includes('fastapi')) detectedStack.push('FastAPI');
    if (pyText.includes('django')) detectedStack.push('Django');
    if (pyText.includes('flask')) detectedStack.push('Flask');
    if (pyText.includes('streamlit')) detectedStack.push('Streamlit');
    if (pyText.includes('pytorch') || pyText.includes('torch')) detectedStack.push('PyTorch');
    if (pyText.includes('pydantic')) detectedStack.push('Pydantic');
    if (pyText.includes('pytest')) detectedStack.push('Pytest');
  }
  if (repoData.manifests?.['go.mod']) detectedStack.push('Go Modules');
  if (repoData.manifests?.['Cargo.toml']) detectedStack.push('Rust / Cargo');

  const uniqueStack = [...new Set(detectedStack)].slice(0, 8);
  const { leadParagraph, features } = extractReadmeSummary(repoData.readmeSnippet);
  const keyFileNames = Object.keys(repoData.keyFileSnippets || {});

  // Detect concrete feature/module areas from the tree
  const apiRoutes = (repoData.treePaths || []).filter((p) => /(^|\/)(api|routes|controllers|endpoints)\//i.test(p)).slice(0, 5);
  const uiViews = (repoData.treePaths || []).filter((p) => /(^|\/)(pages|components|views|screens|app)\//i.test(p)).slice(0, 5);

  let score = 62;
  if (m.hasReadme || repoData.readmeSnippet) score += 8;
  if (m.testFiles > 0) score += 10;
  if (m.hasCi) score += 8;
  if (m.commitsLast30Days >= 5) score += 7;
  if ((repoData.stars || 0) >= 100) score += 5;
  score = Math.min(96, Math.max(35, score));

  const topDirs = [
    ...new Set(
      (repoData.treePaths || [])
        .map((p) => (p.includes('/') ? p.split('/')[0] : null))
        .filter(Boolean)
    ),
  ].slice(0, 4);

  const mermaidLines = ['graph TD', `  User[User / Client] --> Repo["${repoData.repo}"]`];
  if (uiViews.length > 0) {
    mermaidLines.push(`  Repo --> UI["UI / Views (${uiViews.length}+ files)"]`);
  }
  if (apiRoutes.length > 0) {
    mermaidLines.push(`  Repo --> API["API / Routes (${apiRoutes.length}+ files)"]`);
  }
  if (uiViews.length === 0 && apiRoutes.length === 0) {
    if (topDirs.length > 0) {
      topDirs.forEach((dir, idx) => {
        mermaidLines.push(`  Repo --> D${idx}["${dir}/"]`);
      });
    } else {
      mermaidLines.push('  Repo --> Core[Root Source Files]');
    }
  }
  if (manifestNames.length > 0) {
    mermaidLines.push(`  Repo --> Manifest["${manifestNames[0]}"]`);
  }

  const findings = [];
  if (features.length > 0) {
    findings.push({
      severity: 'Positive',
      title: 'Documented Capabilities Extracted from README',
      explanation: features.join(' • '),
      actionableNextStep: `Inspect ${keyFileNames[0] ? `\`${keyFileNames[0]}\`` : 'the main entry files'} to see how these capabilities are implemented.`,
    });
  }

  if (apiRoutes.length > 0 || uiViews.length > 0) {
    findings.push({
      severity: 'Positive',
      title: 'Detected Application Layers & Entry Files',
      explanation: `${uiViews.length ? `UI/Pages: ${uiViews.map((f) => `\`${f}\``).join(', ')}. ` : ''}${apiRoutes.length ? `Backend/API routes: ${apiRoutes.map((f) => `\`${f}\``).join(', ')}.` : ''}`,
      actionableNextStep: keyFileNames.length
        ? `Start reading \`${keyFileNames[0]}\` to trace the main execution flow.`
        : 'Review the top directories to map data flow.',
    });
  }

  if (m.testFiles > 0) {
    findings.push({
      severity: 'Positive',
      title: `Automated Tests Detected (${m.testFiles} test files)`,
      explanation: 'Having dedicated test files improves confidence that core functionality works as intended.',
      actionableNextStep: pkgScripts.includes('test')
        ? 'Run `npm test` locally to verify all tests pass.'
        : 'Run the test suite using the scripts defined in the manifest.',
    });
  } else {
    findings.push({
      severity: 'Watch',
      title: 'No Dedicated Test Files Detected in Tree',
      explanation: 'We did not spot standard test directories or `.test.` / `.spec.` files in the sampled tree.',
      actionableNextStep: 'Verify critical user flows manually or add smoke tests before major changes.',
    });
  }

  if (m.hasCi) {
    findings.push({
      severity: 'Positive',
      title: 'GitHub Actions CI Workflow Present',
      explanation: 'Automated workflows under `.github/workflows/` indicate continuous build or test verification.',
      actionableNextStep: 'Check `.github/workflows/` to see which checks run on every commit.',
    });
  }

  if (!m.hasReadme && !repoData.readmeSnippet) {
    findings.push({
      severity: 'High Risk',
      title: 'Missing Root README.md Documentation',
      explanation: 'New users, judges, or contributors lack an immediate setup and overview guide at the repo root.',
      actionableNextStep: 'Add a clear README.md with project purpose, screenshots, and local run instructions.',
    });
  }

  if (lens.id === 'hackathon') {
    findings.unshift({
      severity: m.commitCountSampled >= 5 ? 'Positive' : 'Watch',
      title:
        m.commitCountSampled >= 5
          ? `Iterative Commit Trail (${m.commitCountSampled} commits sampled)`
          : 'Very Few Commits Found in Recent History',
      explanation: `${m.sprintConcentrationPct || 0}% of sampled commits occurred within 48 hours of the latest push across ${m.uniqueAuthorsCount || 1} author(s).`,
      actionableNextStep: 'Ask the team to walk through their core custom files vs. starter template setup.',
    });
  }

  const baseDesc =
    repoData.description && repoData.description !== 'No description provided on GitHub.'
      ? repoData.description
      : pkgDescription;

  const plainOverviewParts = [];
  if (leadParagraph) {
    plainOverviewParts.push(leadParagraph);
  } else if (baseDesc) {
    plainOverviewParts.push(`${repoData.fullName} is a ${repoData.language || 'software'} project: ${baseDesc}`);
  } else {
    plainOverviewParts.push(
      `${repoData.fullName} is a ${repoData.language || 'multi-language'} repository spanning ${m.sourceFiles || m.totalFiles || 0} code files.`
    );
  }
  if (features.length > 0 && !leadParagraph.includes(features[0].slice(0, 20))) {
    plainOverviewParts.push(`Key features from its documentation include: ${features.slice(0, 2).join('; ')}.`);
  }

  return {
    overallScore: score,
    plainEnglishOverview: plainOverviewParts.join(' '),
    technicalSummary: `Built with ${uniqueStack.join(', ') || repoData.language || 'code'} across ${topDirs.length ? topDirs.map((d) => `${d}/`).join(', ') : 'root modules'} (${m.sourceFiles || 0} source files, ${m.testFiles || 0} test files${pkgScripts.length ? `, scripts: ${pkgScripts.join(', ')}` : ''}).${keyFileNames.length ? ` Core files inspected: ${keyFileNames.join(', ')}.` : ''} (Preview mode — add a Gemini API key for deep AI code synthesis.)`,
    architecturePattern:
      apiRoutes.length > 0 && uiViews.length > 0
        ? `Full-Stack ${repoData.language || ''} App (UI + API)`
        : topDirs.length >= 2
        ? `Multi-Directory ${repoData.language || ''} Project`
        : 'Compact Single-Root Codebase',
    techStack: uniqueStack,
    mermaidDiagram: mermaidLines.join('\n'),
    lensInsights: {
      lensTitle: `${lens.emoji ? `${lens.emoji} ` : ''}${lens.label} (README + Static Preview)`,
      highlights: [
        { label: 'Code Originality Est.', value: `${m.codeOriginalityScore || 75} / 100`, detail: `${m.sourceFiles || 0} source files vs ${m.totalFiles || 0} total files` },
        { label: 'Activity Velocity', value: m.activityVelocity || 'Steady', detail: `${m.commitsLast30Days || 0} commits in last 30d (${m.uniqueAuthorsCount || 1} authors)` },
        { label: 'Engineering Signals', value: `${m.testFiles || 0} Tests · ${m.hasCi ? 'CI Yes' : 'No CI'}`, detail: `License: ${repoData.license || 'Unspecified'}` },
      ],
      keyFindings: findings.slice(0, 4),
      suggestedQuestionsOrSteps: [
        `What does ${repoData.fullName} do in plain everyday terms?`,
        'Connect a Google Gemini API key (via Google AI Studio) to unlock full line-by-line AI explanations.',
        `Inspect ${keyFileNames[0] ? `\`${keyFileNames[0]}\`` : topDirs[0] ? `${topDirs[0]}/` : 'the root files'} and ${manifestNames[0] || 'recent commits'} next.`,
      ],
    },
  };
}

export async function analyzeRepository({ repoData, lens, apiKey }) {
  if (repoData.isPreset && lens.id !== 'custom') {
    const cached = CACHED_PRESETS[repoData.id]?.analysesByLens?.[lens.id];
    if (cached) {
      return {
        ...cached,
        analysisSource: 'preset',
      };
    }
  }

  const resolvedKey = resolveGeminiApiKey(apiKey);
  const headers = { 'Content-Type': 'application/json' };
  if (resolvedKey) {
    headers['x-gemini-key'] = resolvedKey;
  }

  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers,
    body: JSON.stringify({ repoData, lens }),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Backend /api/analyze endpoint returned a non-JSON response.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || `Analysis failed with HTTP ${response.status}`);
  }

  if (data.fallbackRequired) {
    return {
      ...buildHeuristicAnalysis(repoData, lens),
      analysisSource: 'heuristic',
    };
  }

  return data;
}

function buildLocalChatFallback({ repoData, analysis, lens }) {
  const keyFilePaths = Object.keys(repoData.keyFileSnippets || {});
  const topFiles = (keyFilePaths.length ? keyFilePaths : (repoData.treePaths || []).slice(0, 6))
    .map((f) => `\`${f}\``)
    .join(', ');
  const { leadParagraph, features } = extractReadmeSummary(repoData.readmeSnippet);
  const latestCommit = repoData.metrics?.recentCommits?.[0];
  const findingsText = (analysis?.lensInsights?.keyFindings || [])
    .map((f) => `- **${f.severity}: ${f.title}** — ${f.explanation}`)
    .join('\n');

  return {
    text: `Here is a grounded breakdown for **${repoData.fullName}** through the **${lens.label}** lens *(Static Preview — connect a free Gemini API key from **Google AI Studio** in the top-right **API Key** modal to enable live conversational Q&A)*:

**What This Repo Does:**
${leadParagraph || analysis?.plainEnglishOverview || repoData.description}
${features.length ? `\n**Features Seen in README:**\n${features.map((f) => `- ${f}`).join('\n')}` : ''}

**Codebase & Activity Facts:**
- **Tech Stack:** ${(analysis?.techStack || [repoData.language]).join(', ')}
- **Key Entry Files:** ${topFiles || 'No file tree available'}
- **Recent Activity:** ${repoData.metrics?.commitsLast30Days || 0} commits in the last 30 days${latestCommit ? ` (latest: *"${latestCommit.message}"* by ${latestCommit.author})` : ''}

**Top Lens Observations:**
${findingsText || '- Add a Gemini API key to ask deep custom questions about specific files and code flows.'}`,
    source: 'local',
  };
}

export async function askRepoPilot({ repoData, analysis, lens, history = [], userMessage, apiKey }) {
  const resolvedKey = resolveGeminiApiKey(apiKey);
  const headers = { 'Content-Type': 'application/json' };
  if (resolvedKey) {
    headers['x-gemini-key'] = resolvedKey;
  }

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      repoData,
      analysis,
      lens,
      history,
      userMessage,
    }),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Backend /api/chat endpoint returned a non-JSON response.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || `Chat failed with HTTP ${response.status}`);
  }

  if (data.fallbackRequired) {
    return buildLocalChatFallback({ repoData, analysis, lens });
  }

  return data;
}

export function buildMarkdownReport({ repoData, analysis, lens }) {
  const highlights = (analysis?.lensInsights?.highlights || [])
    .map((h) => `- **${h.label}:** ${h.value} — ${h.detail}`)
    .join('\n');

  const findings = (analysis?.lensInsights?.keyFindings || [])
    .map(
      (f) =>
        `### [${f.severity}] ${f.title}\n${f.explanation}\n\n**Next Step:** ${f.actionableNextStep}`
    )
    .join('\n\n');

  const questions = (analysis?.lensInsights?.suggestedQuestionsOrSteps || [])
    .map((q, idx) => `${idx + 1}. ${q}`)
    .join('\n');

  return `# GitAudit Report: ${repoData.fullName}

- **Repository:** ${repoData.htmlUrl}
- **Active Lens:** ${lens.label}
- **Overall Health & Readiness Score:** ${analysis.overallScore} / 100
- **Architecture Pattern:** ${analysis.architecturePattern}
- **Tech Stack:** ${(analysis.techStack || []).join(', ')}
- **Stars / Forks:** ${repoData.stars} stars · ${repoData.forks} forks
- **Generated:** ${new Date().toISOString()}

## What This Project Actually Does (Plain English)
${analysis.plainEnglishOverview}

## Technical Summary
${analysis.technicalSummary}

## Lens Highlights (${analysis.lensInsights?.lensTitle || lens.label})
${highlights || '_None_'}

## Key Findings
${findings || '_None_'}

## Suggested Questions & Next Steps
${questions || '_None_'}

## Visual System Map (Mermaid)
\`\`\`mermaid
${analysis.mermaidDiagram}
\`\`\`
`;
}
