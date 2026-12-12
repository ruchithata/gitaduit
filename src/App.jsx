import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FileCode2,
  FolderGit2,
  GitBranch,
  GitCommit,
  GitFork,
  KeyRound,
  Layers,
  Loader2,
  MessageSquarePlus,
  Pencil,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import MermaidChart from './components/MermaidChart.jsx';
import AiAssistantDrawer from './components/AiAssistantDrawer.jsx';
import BatchCompareModal from './components/BatchCompareModal.jsx';
import { fetchGitHubRepo } from './utils/github.js';
import {
  analyzeRepository,
  askRepoPilot,
  buildMarkdownReport,
  checkBackendHealth,
  resolveGeminiApiKey,
} from './utils/analyzer.js';
import { BUILTIN_LENSES, CACHED_PRESETS } from './utils/presets.js';

const DEFAULT_REPO_ID = 'hackathon-demo/ai-study-buddy';

function ScoreRing({ score }) {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safeScore / 100) * circumference;

  let colorClass = 'text-emerald-400';
  let label = 'Strong';
  if (safeScore < 60) {
    colorClass = 'text-amber-400';
    label = 'Needs Work';
  } else if (safeScore < 80) {
    colorClass = 'text-teal-400';
    label = 'Solid';
  }

  return (
    <div className="glass-inset flex flex-col items-center justify-center rounded-2xl px-5 py-4">
      <div className="relative flex h-24 w-24 items-center justify-center">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-zinc-800"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`${colorClass} transition-all duration-700`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tracking-tight text-white">{safeScore}</span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            / 100
          </span>
        </div>
      </div>
      <span className={`mt-1.5 text-xs font-semibold ${colorClass}`}>
        Readiness: {label}
      </span>
    </div>
  );
}

function SeverityBadge({ severity }) {
  if (severity === 'Positive') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Positive
      </span>
    );
  }
  if (severity === 'High Risk') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30">
        <AlertCircle className="h-3.5 w-3.5" />
        High Risk
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30">
      <AlertTriangle className="h-3.5 w-3.5" />
      Watch
    </span>
  );
}

export default function App() {
  // Initial preloaded state (zero latency, zero API key needed)
  const initialPreset = CACHED_PRESETS[DEFAULT_REPO_ID];

  const [repoInput, setRepoInput] = useState(DEFAULT_REPO_ID);
  const [repoData, setRepoData] = useState(initialPreset.repoData);
  const [activeLens, setActiveLens] = useState(BUILTIN_LENSES[0]);
  const [customLensDraft, setCustomLensDraft] = useState('');
  const [showCustomLensInput, setShowCustomLensInput] = useState(false);

  const [analysis, setAnalysis] = useState({
    ...initialPreset.analysesByLens.universal,
    analysisSource: 'preset',
  });
  const [isLoadingRepo, setIsLoadingRepo] = useState(false);
  const [isAnalyzingLens, setIsAnalyzingLens] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  // Runtime API Keys (stored in localStorage for convenience)
  const [runtimeGeminiKey, setRuntimeGeminiKey] = useState(() => {
    try {
      return localStorage.getItem('gitaudit_gemini_key') || '';
    } catch {
      return '';
    }
  });
  const [runtimeGithubToken, setRuntimeGithubToken] = useState(() => {
    try {
      return localStorage.getItem('gitaudit_github_token') || '';
    } catch {
      return '';
    }
  });
  const [isKeyDrawerOpen, setIsKeyDrawerOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState(runtimeGeminiKey);
  const [ghTokenDraft, setGhTokenDraft] = useState(runtimeGithubToken);

  // Modals / Drawers
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [showRepoDetails, setShowRepoDetails] = useState(false);
  const [showTechnicalSummary, setShowTechnicalSummary] = useState(true);

  // AI Assistant state
  const [chatHistory, setChatHistory] = useState([]);
  const [isSendingChat, setIsSendingChat] = useState(false);

  // Cache analyses per repo + lens + key status so switching back is instant
  const analysisCacheRef = useRef({});
  const [backendStatus, setBackendStatus] = useState({
    ok: false,
    geminiConfigured: false,
    githubTokenConfigured: false,
  });

  useEffect(() => {
    const syncHealth = () => {
      checkBackendHealth().then(setBackendStatus);
    };
    syncHealth();
    window.addEventListener('focus', syncHealth);
    return () => window.removeEventListener('focus', syncHealth);
  }, []);

  // Re-sync server key status whenever the AI Assistant or Key Settings modal opens
  useEffect(() => {
    if (isAssistantOpen || isKeyDrawerOpen) {
      checkBackendHealth().then(setBackendStatus);
    }
  }, [isAssistantOpen, isKeyDrawerOpen]);

  const effectiveGeminiKey = resolveGeminiApiKey(runtimeGeminiKey);
  const hasGeminiKey = Boolean(effectiveGeminiKey) || backendStatus.geminiConfigured;
  const isEnvKey = !runtimeGeminiKey.trim() && Boolean(import.meta.env.VITE_GEMINI_API_KEY);

  const getLensCacheKey = (repoId, lens, hasAi) => {
    const lensKey = lens.id === 'custom' ? `custom:${lens.label.toLowerCase()}` : lens.id;
    return `${repoId}::${lensKey}::${hasAi ? 'ai' : 'local'}`;
  };

  const runAnalysisForRepoAndLens = useCallback(
    async (
      targetRepoData,
      targetLens,
      keyOverride = effectiveGeminiKey,
      serverHasAi = backendStatus.geminiConfigured
    ) => {
      const hasAi = Boolean(keyOverride) || serverHasAi;
      const cacheKey = getLensCacheKey(targetRepoData.id, targetLens, hasAi);

      if (analysisCacheRef.current[cacheKey]) {
        setAnalysis(analysisCacheRef.current[cacheKey]);
        return;
      }

      setIsAnalyzingLens(true);
      setErrorBanner('');
      try {
        const result = await analyzeRepository({
          repoData: targetRepoData,
          lens: targetLens,
          apiKey: keyOverride,
        });
        analysisCacheRef.current[cacheKey] = result;
        setAnalysis(result);
      } catch (err) {
        setErrorBanner(
          `AI analysis failed: ${err.message}. Showing local heuristic preview instead.`
        );
        const fallback = await analyzeRepository({
          repoData: targetRepoData,
          lens: targetLens,
          apiKey: '',
        });
        setAnalysis(fallback);
      } finally {
        setIsAnalyzingLens(false);
      }
    },
    [effectiveGeminiKey, backendStatus.geminiConfigured]
  );

  // Load either a cached preset or live GitHub repo
  const handleLoadRepository = async (targetInput) => {
    const query = (targetInput ?? repoInput).trim();
    if (!query) return;

    setRepoInput(query);
    setErrorBanner('');
    setChatHistory([]);

    const normalized = query.toLowerCase().replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
    const preset = CACHED_PRESETS[normalized];

    if (preset) {
      setRepoData(preset.repoData);
      await runAnalysisForRepoAndLens(preset.repoData, activeLens);
      return;
    }

    setIsLoadingRepo(true);
    try {
      const liveRepo = await fetchGitHubRepo(query, runtimeGithubToken);
      setRepoData(liveRepo);
      await runAnalysisForRepoAndLens(liveRepo, activeLens);
    } catch (err) {
      setErrorBanner(err.message || 'Failed to fetch repository from GitHub.');
    } finally {
      setIsLoadingRepo(false);
    }
  };

  const handleSelectLens = async (lensObj) => {
    setActiveLens(lensObj);
    if (lensObj.id !== 'custom') {
      setShowCustomLensInput(false);
    }
    await runAnalysisForRepoAndLens(repoData, lensObj);
  };

  const handleApplyCustomLens = async (e) => {
    e.preventDefault();
    const label = customLensDraft.trim();
    if (!label) return;
    const customObj = {
      id: 'custom',
      emoji: '✏️',
      label,
      shortLabel: label.length > 22 ? `${label.slice(0, 20)}…` : label,
      description: `Custom perspective tailored specifically for: ${label}`,
    };
    await handleSelectLens(customObj);
  };

  const [isCheckingBackend, setIsCheckingBackend] = useState(false);

  const handleRefreshBackendStatus = async () => {
    setIsCheckingBackend(true);
    try {
      const fresh = await checkBackendHealth();
      setBackendStatus(fresh);
      if (fresh.geminiConfigured && (!repoData.isPreset || activeLens.id === 'custom')) {
        await runAnalysisForRepoAndLens(repoData, activeLens, effectiveGeminiKey, true);
      }
    } finally {
      setIsCheckingBackend(false);
    }
  };

  const handleSaveKeys = async (e) => {
    e.preventDefault();
    const cleanedGemini = keyDraft.trim();
    const cleanedGh = ghTokenDraft.trim();
    setRuntimeGeminiKey(cleanedGemini);
    setRuntimeGithubToken(cleanedGh);
    try {
      if (cleanedGemini) localStorage.setItem('gitaudit_gemini_key', cleanedGemini);
      else localStorage.removeItem('gitaudit_gemini_key');
      if (cleanedGh) localStorage.setItem('gitaudit_github_token', cleanedGh);
      else localStorage.removeItem('gitaudit_github_token');
    } catch {
      // ignore storage quota errors
    }
    const fresh = await checkBackendHealth();
    setBackendStatus(fresh);
    setIsKeyDrawerOpen(false);
    const resolved = resolveGeminiApiKey(cleanedGemini);
    if (!repoData.isPreset || activeLens.id === 'custom') {
      runAnalysisForRepoAndLens(repoData, activeLens, resolved, fresh.geminiConfigured);
    }
  };

  const handleSendChat = async (messageText) => {
    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: messageText,
    };
    const nextHistory = [...chatHistory, userMsg];
    setChatHistory(nextHistory);
    setIsSendingChat(true);

    try {
      const reply = await askRepoPilot({
        repoData,
        analysis,
        lens: activeLens,
        history: chatHistory,
        userMessage: messageText,
        apiKey: effectiveGeminiKey,
      });
      setChatHistory((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: reply.text,
        },
      ]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          content: `**Error reaching Gemini:** ${err.message}. Please verify your API key in the top bar.`,
        },
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleAskQuestionFromDashboard = (question) => {
    setIsAssistantOpen(true);
    handleSendChat(question);
  };

  const handleExportMarkdown = () => {
    const md = buildMarkdownReport({ repoData, analysis, lens: activeLens });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitaudit-${repoData.owner}-${repoData.repo}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSelectFromCompare = (selectedRepoData, selectedAnalysis) => {
    setRepoInput(selectedRepoData.fullName);
    setRepoData(selectedRepoData);
    setAnalysis(selectedAnalysis);
    setChatHistory([]);
    setErrorBanner('');
  };

  // Sync drafts when opening key modal
  useEffect(() => {
    if (isKeyDrawerOpen) {
      setKeyDraft(runtimeGeminiKey);
      setGhTokenDraft(runtimeGithubToken);
    }
  }, [isKeyDrawerOpen, runtimeGeminiKey, runtimeGithubToken]);

  const maxTimelineCount = useMemo(() => {
    const counts = (repoData.metrics?.commitTimeline || []).map((b) => b.count);
    return Math.max(1, ...counts);
  }, [repoData]);

  const analysisBadge = useMemo(() => {
    if (analysis.analysisSource === 'preset') {
      return {
        label: 'Instant Cached Demo',
        classes: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
      };
    }
    if (analysis.analysisSource === 'gemini') {
      return {
        label: 'Gemini AI Audit',
        classes: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
      };
    }
    return {
      label: 'Heuristic Preview (Add Gemini Key for AI)',
      classes: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    };
  }, [analysis.analysisSource]);

  return (
    <div className="bg-audit-grid min-h-screen text-zinc-100">
      {/* Top Navigation Bar */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-zinc-950 shadow-lg shadow-emerald-500/20">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white">GitAudit</span>
                <span className="hidden rounded-full border border-white/10 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-300 sm:inline-block">
                  {backendStatus.ok ? 'Fullstack API' : 'Client Mode'}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Universal GitHub Intelligence &amp; AI Assistant
              </p>
            </div>
          </div>

          {/* Nav Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900/80 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-zinc-800 hover:text-white"
            >
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>Batch Compare</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAssistantOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 hover:text-white"
            >
              <Bot className="h-4 w-4" />
              <span>AI Assistant</span>
            </button>

            <button
              type="button"
              onClick={() => setIsKeyDrawerOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                hasGeminiKey
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:text-white'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>
                {runtimeGeminiKey.trim()
                  ? 'API Key: Custom'
                  : backendStatus.geminiConfigured
                  ? 'Backend AI: Active'
                  : isEnvKey
                  ? 'API Key: Env Active'
                  : 'API Key: Optional'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative mx-auto max-w-7xl space-y-6 px-4 py-6 pb-24 sm:px-6">
        {/* Hero / Smart Repo Input + Instant Cached Demos */}
        <section className="glass-card animate-fade-in-up rounded-2xl p-6">
          <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Understand any GitHub repository in seconds
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Paste any public GitHub URL or <code className="text-emerald-300">owner/repo</code>, or explore an instant demo below—no setup required.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>
                {backendStatus.ok
                  ? 'Powered by Vercel Serverless API · Keys stay private on server'
                  : 'Client-side mode · Keys stay in your browser'}
              </span>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLoadRepository(repoInput);
            }}
            className="flex flex-col gap-2.5 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="e.g. vercel/next.js or https://github.com/facebook/react"
                className="w-full rounded-xl border border-white/10 bg-zinc-950/80 py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={isLoadingRepo || isAnalyzingLens}
              className="btn-primary-glow inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50"
            >
              {isLoadingRepo ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Fetching Repo...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze Repository</span>
                </>
              )}
            </button>
          </form>

          {/* Instant Cached Demo Presets */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-400">Instant Cached Demos:</span>
            {Object.values(CACHED_PRESETS).map(({ repoData: preset }) => {
              const isSelected = repoData.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadRepository(preset.fullName)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/10 bg-zinc-950/60 text-zinc-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <Zap className="h-3 w-3 text-amber-400" />
                  <span className="font-mono">{preset.fullName}</span>
                  <span className="hidden text-[11px] text-zinc-400 sm:inline">
                    · {preset.presetTag}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Universal Lens Selector */}
        <section className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Choose Your Perspective (Universal Lens)
              </h2>
              <p className="text-xs text-zinc-400">
                GitAudit adapts its vocabulary, visual map, insights, and AI Assistant to match who you are.
              </p>
            </div>
            {isAnalyzingLens && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Adapting insights...
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {BUILTIN_LENSES.map((lens) => {
              const active = activeLens.id === lens.id;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => handleSelectLens(lens)}
                  title={lens.description}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                    active
                      ? 'border-emerald-400/70 bg-emerald-500/15 text-white shadow-sm shadow-emerald-500/10'
                      : 'border-white/10 bg-zinc-950/60 text-zinc-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span>{lens.emoji}</span>
                  <span>{lens.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowCustomLensInput((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                activeLens.id === 'custom' || showCustomLensInput
                  ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                  : 'border-dashed border-zinc-700 bg-zinc-950/40 text-zinc-300 hover:border-zinc-500 hover:text-white'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>
                {activeLens.id === 'custom'
                  ? `Custom: ${activeLens.shortLabel}`
                  : 'Custom Lens...'}
              </span>
            </button>
          </div>

          {showCustomLensInput && (
            <form
              onSubmit={handleApplyCustomLens}
              className="mt-3 flex flex-col gap-2 rounded-xl border border-amber-500/30 bg-zinc-950/80 p-3 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={customLensDraft}
                onChange={(e) => setCustomLensDraft(e.target.value)}
                placeholder='Type any role or goal (e.g. "Security Reviewer", "Product Manager", "Journalist", "High School Beginner")'
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!customLensDraft.trim() || isAnalyzingLens}
                className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-40"
              >
                Apply Custom Lens
              </button>
            </form>
          )}
        </section>

        {/* Error / Notice Banner */}
        {errorBanner && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="rounded p-1 text-amber-300/80 hover:bg-amber-500/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Universal Snapshot Card */}
        <section className="glass-card animate-fade-in-up rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="flex-1 space-y-4">
              {/* Top metadata row */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800/90 px-2.5 py-1 font-mono text-sm font-semibold text-white ring-1 ring-white/10">
                  <FolderGit2 className="h-4 w-4 text-emerald-400" />
                  {repoData.fullName}
                </span>

                <a
                  href={repoData.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300 transition hover:border-white/20 hover:text-white"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${analysisBadge.classes}`}
                >
                  {analysisBadge.label}
                </span>
              </div>

              {/* Plain-English Overview */}
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  What This Project Actually Does (Plain English)
                </p>
                <p className="text-base leading-relaxed text-zinc-100">
                  {analysis.plainEnglishOverview}
                </p>
              </div>

              {/* Collapsible Technical Summary */}
              <div className="glass-inset rounded-xl p-3.5">
                <button
                  type="button"
                  onClick={() => setShowTechnicalSummary((v) => !v)}
                  className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-200"
                >
                  <span className="flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-amber-400" />
                    Technical Architecture &amp; Pattern: {analysis.architecturePattern}
                  </span>
                  {showTechnicalSummary ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {showTechnicalSummary && (
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    {analysis.technicalSummary}
                  </p>
                )}
              </div>

              {/* Stats & Tech Stack Badges */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 text-xs text-zinc-300">
                  <Star className="h-3.5 w-3.5 text-amber-400" />
                  <strong>{repoData.stars.toLocaleString()}</strong> stars
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 text-xs text-zinc-300">
                  <GitFork className="h-3.5 w-3.5 text-teal-400" />
                  <strong>{repoData.forks.toLocaleString()}</strong> forks
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 text-xs text-zinc-300">
                  <Activity className="h-3.5 w-3.5 text-emerald-400" />
                  Last push: <strong>{repoData.metrics?.pushedRelative || 'Recent'}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 text-xs text-zinc-300">
                  <GitBranch className="h-3.5 w-3.5 text-zinc-400" />
                  {repoData.defaultBranch}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(analysis.techStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/10 bg-zinc-900/90 px-2.5 py-1 text-xs font-medium text-emerald-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Score & Export */}
            <div className="flex shrink-0 flex-row items-center justify-between gap-4 lg:flex-col lg:items-stretch">
              <ScoreRing score={analysis.overallScore} />

              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-emerald-500/40 hover:bg-zinc-900 hover:text-white"
              >
                <Download className="h-4 w-4 text-emerald-400" />
                <span>Export Report (.md)</span>
              </button>
            </div>
          </div>
        </section>

        {/* Commit Sprint Pulse & Repo Anatomy Strip */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="glass-card rounded-2xl p-4 md:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitCommit className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">
                  Recent Commit Velocity &amp; Sprint Pulse
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {repoData.metrics?.commitsLast30Days || 0} commits in 30d ·{' '}
                {repoData.metrics?.sprintConcentrationPct || 0}% in final 48h window
              </span>
            </div>

            {(repoData.metrics?.commitTimeline || []).length > 0 ? (
              <div className="flex h-20 items-end gap-2 pt-2">
                {repoData.metrics.commitTimeline.map((bucket) => {
                  const pct = Math.max(14, Math.round((bucket.count / maxTimelineCount) * 100));
                  return (
                    <div
                      key={bucket.date}
                      className="group flex flex-1 flex-col items-center gap-1"
                    >
                      <div className="relative flex w-full flex-1 items-end justify-center">
                        <div
                          className="w-full max-w-[34px] rounded-t-md bg-gradient-to-t from-emerald-600 to-amber-400 transition-all group-hover:from-emerald-400 group-hover:to-amber-300"
                          style={{ height: `${pct}%` }}
                          title={`${bucket.date}: ${bucket.count} commit(s)`}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500">
                        {bucket.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-4 text-xs text-zinc-500">
                No recent commit timeline data available for this repository.
              </p>
            )}
          </div>

          <div className="glass-card grid grid-cols-2 gap-3 rounded-2xl p-4">
            <div className="glass-inset rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <FileCode2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Files Indexed</span>
              </div>
              <div className="mt-1 text-lg font-bold text-white">
                {repoData.metrics?.totalFiles || 0}
              </div>
              <div className="text-[11px] text-zinc-500">
                {repoData.metrics?.sourceFiles || 0} code files
              </div>
            </div>

            <div className="glass-inset rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Users className="h-3.5 w-3.5 text-teal-400" />
                <span>Contributors</span>
              </div>
              <div className="mt-1 text-lg font-bold text-white">
                {repoData.metrics?.uniqueAuthorsCount || 1}
              </div>
              <div className="text-[11px] text-zinc-500">in recent commits</div>
            </div>

            <div className="glass-inset rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Tests Found</span>
              </div>
              <div className="mt-1 text-lg font-bold text-white">
                {repoData.metrics?.testFiles || 0}
              </div>
              <div className="text-[11px] text-zinc-500">
                {repoData.metrics?.hasCi ? 'CI Workflow Yes' : 'No CI detected'}
              </div>
            </div>

            <div className="glass-inset rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Layers className="h-3.5 w-3.5 text-amber-400" />
                <span>Originality</span>
              </div>
              <div className="mt-1 text-lg font-bold text-white">
                {repoData.metrics?.codeOriginalityScore || 75}%
              </div>
              <div className="text-[11px] text-zinc-500">custom vs config</div>
            </div>
          </div>
        </section>

        {/* Lens-Tailored Insights Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{activeLens.emoji}</span>
              <h2 className="text-lg font-bold text-white">
                {analysis.lensInsights?.lensTitle || activeLens.label}
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Tailored insights &amp; actionable next steps
            </span>
          </div>

          {/* Highlights Cards */}
          {(analysis.lensInsights?.highlights || []).length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3">
              {analysis.lensInsights.highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="glass-card glass-card-hover rounded-2xl p-4"
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-xl font-bold text-white">{item.value}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                </div>
              ))}
            </div>
          )}

          {/* Key Findings + Suggested Questions */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Key Findings (2 columns) */}
            <div className="space-y-3 lg:col-span-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Key Audit Findings
              </h3>
              {(analysis.lensInsights?.keyFindings || []).map((finding, idx) => (
                <div
                  key={idx}
                  className="glass-card glass-card-hover rounded-2xl p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-semibold text-white">{finding.title}</h4>
                    <SeverityBadge severity={finding.severity} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    {finding.explanation}
                  </p>
                  {finding.actionableNextStep && (
                    <div className="glass-inset mt-3 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300">
                      <span className="font-semibold text-emerald-400">Recommended Next Step: </span>
                      {finding.actionableNextStep}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Suggested Questions / Next Steps (1 column) */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Suggested Questions &amp; Steps
              </h3>
              <div className="glass-card space-y-2.5 rounded-2xl p-4">
                <p className="text-xs text-zinc-400">
                  Click any item to ask <strong className="text-emerald-300">RepoPilot</strong> directly:
                </p>
                {(analysis.lensInsights?.suggestedQuestionsOrSteps || []).map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAskQuestionFromDashboard(q)}
                    className="group flex w-full items-start gap-2.5 rounded-xl border border-white/10 bg-zinc-950/70 p-3 text-left text-sm text-zinc-200 transition hover:border-emerald-500/45 hover:bg-zinc-900 hover:text-white"
                  >
                    <MessageSquarePlus className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400 transition group-hover:scale-110" />
                    <span>{q}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Visual System Map (Mermaid.js) */}
        <MermaidChart
          chart={analysis.mermaidDiagram}
          title="Visual System Map"
          caption={`How the core parts of ${repoData.fullName} connect (${analysis.architecturePattern}).`}
        />

        {/* Collapsible Evidence Explorer (Files & Recent Commits) */}
        <section className="glass-card rounded-2xl p-5">
          <button
            type="button"
            onClick={() => setShowRepoDetails((v) => !v)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-semibold text-white">
                Inspect Raw Evidence (File Tree &amp; Recent Commits)
              </span>
              <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                {repoData.treePaths?.length || 0} paths ·{' '}
                {repoData.metrics?.recentCommits?.length || 0} commits
              </span>
            </div>
            {showRepoDetails ? (
              <ChevronUp className="h-4 w-4 text-zinc-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-zinc-400" />
            )}
          </button>

          {showRepoDetails && (
            <div className="mt-4 grid gap-4 border-t border-zinc-800 pt-4 md:grid-cols-2">
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Code2 className="h-3.5 w-3.5" />
                  Indexed File Tree {repoData.treeTruncated ? '(first 140 paths)' : ''}
                </h4>
                <div className="glass-inset max-h-64 overflow-y-auto rounded-xl p-3 font-mono text-xs text-zinc-300">
                  {(repoData.treePaths || []).map((path) => (
                    <div key={path} className="py-0.5 hover:text-emerald-300">
                      {path}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <GitCommit className="h-3.5 w-3.5" />
                  Recent Commit Trail
                </h4>
                <div className="glass-inset max-h-64 space-y-2 overflow-y-auto rounded-xl p-3">
                  {(repoData.metrics?.recentCommits || []).map((c, idx) => (
                    <div
                      key={`${c.sha}_${idx}`}
                      className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 text-zinc-400">
                        <span className="font-mono text-emerald-400">{c.sha || 'commit'}</span>
                        <span>{c.date ? new Date(c.date).toLocaleString() : 'Unknown date'}</span>
                      </div>
                      <p className="mt-1 font-medium text-zinc-200">{c.message}</p>
                      <p className="mt-0.5 text-[11px] text-zinc-400">by {c.author}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Floating Bottom-Right AI Assistant Button */}
      <button
        type="button"
        onClick={() => setIsAssistantOpen(true)}
        className="btn-primary-glow fixed bottom-6 right-6 z-30 inline-flex items-center gap-2.5 rounded-full px-5 py-3.5 text-sm font-semibold ring-1 ring-emerald-300/40"
      >
        <Bot className="h-5 w-5" />
        <span>Ask RepoPilot</span>
      </button>

      {/* Contextual AI Assistant Drawer */}
      <AiAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        repoData={repoData}
        lens={activeLens}
        messages={chatHistory}
        isSending={isSendingChat}
        hasApiKey={hasGeminiKey}
        onSendMessage={handleSendChat}
        onClearHistory={() => setChatHistory([])}
        onOpenApiKeyModal={() => setIsKeyDrawerOpen(true)}
      />

      {/* Batch Compare Modal */}
      <BatchCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        lens={activeLens}
        apiKey={effectiveGeminiKey}
        githubToken={runtimeGithubToken}
        onSelectRepoFromCompare={handleSelectFromCompare}
      />

      {/* Runtime API Key Settings Drawer/Modal */}
      {isKeyDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsKeyDrawerOpen(false)}
          />
          <div className="glass-card relative z-10 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Backend &amp; API Key Settings</h2>
                  <p className="text-xs text-zinc-400">
                    {backendStatus.geminiConfigured
                      ? 'Server GEMINI_API_KEY is active (.env / Vercel).'
                      : 'Configure server .env or optional browser override'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsKeyDrawerOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Option B Server Environment Status */}
            <div className="glass-inset mb-4 rounded-xl p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold uppercase tracking-wider text-zinc-300">
                  Server Environment (.env / Vercel)
                </span>
                <button
                  type="button"
                  onClick={handleRefreshBackendStatus}
                  disabled={isCheckingBackend}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:border-emerald-500/40 hover:text-white disabled:opacity-50"
                >
                  {isCheckingBackend ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Zap className="h-3 w-3" />
                  )}
                  <span>Re-check</span>
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-2">
                  <div className="text-[11px] text-zinc-400">GEMINI_API_KEY</div>
                  <div
                    className={`mt-0.5 font-semibold ${
                      backendStatus.geminiConfigured ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {backendStatus.geminiConfigured ? 'Active on Server' : 'Not Set in .env'}
                  </div>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-2">
                  <div className="text-[11px] text-zinc-400">GITHUB_TOKEN</div>
                  <div
                    className={`mt-0.5 font-semibold ${
                      backendStatus.githubTokenConfigured ? 'text-emerald-400' : 'text-zinc-400'
                    }`}
                  >
                    {backendStatus.githubTokenConfigured ? 'Active (5k req/hr)' : 'Optional (60/hr)'}
                  </div>
                </div>
              </div>
              {!backendStatus.geminiConfigured && (
                <p className="mt-2 leading-relaxed text-zinc-400">
                  Paste your key into <code className="text-emerald-300">.env</code> (locally) or Vercel
                  Environment Variables, then click <strong>Re-check</strong>.{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 font-medium text-emerald-400 underline decoration-emerald-500/40 hover:text-emerald-300"
                  >
                    Get free key
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              )}
            </div>

            <form onSubmit={handleSaveKeys} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Google Gemini API Key Override (Optional)
                </label>
                <input
                  type="password"
                  value={keyDraft}
                  onChange={(e) => setKeyDraft(e.target.value)}
                  placeholder={
                    import.meta.env.VITE_GEMINI_API_KEY
                      ? 'Using VITE_GEMINI_API_KEY from env (or paste override)'
                      : 'AIzaSy...'
                  }
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-400 focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-zinc-400">
                  Powers deep structured JSON audits &amp; Ask RepoPilot for any live GitHub repository.{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 font-medium text-emerald-400 underline decoration-emerald-500/40 hover:text-emerald-300"
                  >
                    Get free key at Google AI Studio
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Optional GitHub Token (Raises Rate Limit)
                </label>
                <input
                  type="password"
                  value={ghTokenDraft}
                  onChange={(e) => setGhTokenDraft(e.target.value)}
                  placeholder="ghp_... (optional, only if you hit 60 req/hr limit)"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setKeyDraft('');
                    setGhTokenDraft('');
                  }}
                  className="rounded-lg border border-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  className="btn-primary-glow rounded-lg px-4 py-2 text-xs font-semibold"
                >
                  Save &amp; Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
