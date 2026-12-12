import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { fetchGitHubRepo } from '../utils/github.js';
import { analyzeRepository } from '../utils/analyzer.js';
import { CACHED_PRESETS } from '../utils/presets.js';

function getPresetRows(lens) {
  return Object.values(CACHED_PRESETS).map((preset) => {
    const repo = preset.repoData;
    const analysis = preset.analysesByLens[lens.id] || preset.analysesByLens.universal;
    return {
      fullName: repo.fullName,
      overallScore: analysis.overallScore,
      activityVelocity: repo.metrics.activityVelocity,
      commits30d: repo.metrics.commitsLast30Days,
      codeOriginality: repo.metrics.codeOriginalityScore,
      techStack: analysis.techStack || [repo.language],
      summary: analysis.plainEnglishOverview,
      repoData: repo,
      analysis,
    };
  });
}

export default function BatchCompareModal({
  isOpen,
  onClose,
  lens,
  apiKey,
  githubToken,
  onSelectRepoFromCompare,
}) {
  const [inputs, setInputs] = useState([
    'hackathon-demo/ai-study-buddy',
    'expressjs/express',
    'tiangolo/fastapi',
  ]);
  const [rows, setRows] = useState(() => getPresetRows(lens));
  const [isComparing, setIsComparing] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleInputChange = (index, value) => {
    setInputs((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const handleAddSlot = () => {
    if (inputs.length >= 4) return;
    setInputs((prev) => [...prev, '']);
  };

  const handleRemoveSlot = (index) => {
    if (inputs.length <= 2) return;
    setInputs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLoadDemos = () => {
    setError('');
    setInputs([
      'hackathon-demo/ai-study-buddy',
      'expressjs/express',
      'tiangolo/fastapi',
    ]);
    setRows(getPresetRows(lens));
  };

  const handleRunCompare = async (e) => {
    e.preventDefault();
    const cleanedInputs = inputs.map((s) => s.trim()).filter(Boolean);
    if (cleanedInputs.length < 2) {
      setError('Enter at least 2 repositories to compare side-by-side.');
      return;
    }

    setIsComparing(true);
    setError('');

    try {
      const results = await Promise.all(
        cleanedInputs.map(async (target) => {
          const normalized = target.toLowerCase();
          const preset = CACHED_PRESETS[normalized];
          const repoData = preset ? preset.repoData : await fetchGitHubRepo(target, githubToken);
          const analysis = await analyzeRepository({ repoData, lens, apiKey });
          return {
            fullName: repoData.fullName,
            overallScore: analysis.overallScore,
            activityVelocity: repoData.metrics.activityVelocity,
            commits30d: repoData.metrics.commitsLast30Days,
            codeOriginality: repoData.metrics.codeOriginalityScore,
            techStack: analysis.techStack || [repoData.language],
            summary: analysis.plainEnglishOverview,
            repoData,
            analysis,
          };
        })
      );

      results.sort((a, b) => b.overallScore - a.overallScore);
      setRows(results);
    } catch (err) {
      setError(err.message || 'Unable to compare one or more repositories.');
    } finally {
      setIsComparing(false);
    }
  };

  const sortedRows = [...rows].sort((a, b) => b.overallScore - a.overallScore);

  const velocityBadgeClass = (vel) => {
    if (vel === 'High') return 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30';
    if (vel === 'Moderate') return 'bg-teal-500/15 text-teal-300 ring-teal-500/30';
    if (vel === 'Steady') return 'bg-zinc-700/40 text-zinc-200 ring-zinc-600/50';
    return 'bg-amber-500/15 text-amber-300 ring-amber-500/30';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="glass-card relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/90 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Batch Compare Leaderboard</h2>
              <p className="text-xs text-zinc-400">
                Compare 2–4 repositories side-by-side through the{' '}
                <span className="text-emerald-300">{lens.label}</span> lens
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadDemos}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              Load 3 Demo Repos
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Repo inputs */}
          <form onSubmit={handleRunCompare} className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Repositories to Compare (2–4)
              </p>
              {inputs.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 transition hover:text-emerald-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Repo Slot
                </button>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {inputs.map((val, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleInputChange(idx, e.target.value)}
                    placeholder={`owner/repo or GitHub URL #${idx + 1}`}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                  {inputs.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      title="Remove slot"
                      className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isComparing}
                className="btn-primary-glow inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {isComparing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Comparing Repositories...
                  </>
                ) : (
                  <>
                    <Layers className="h-4 w-4" />
                    Compare Repositories
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Leaderboard Table */}
          <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/90 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <th className="px-4 py-3">Rank & Repository</th>
                  <th className="px-4 py-3">Overall Score</th>
                  <th className="px-4 py-3">Activity Velocity</th>
                  <th className="px-4 py-3">Code Originality</th>
                  <th className="px-4 py-3">Tech Stack</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 text-sm">
                {sortedRows.map((row, idx) => (
                  <tr
                    key={row.fullName}
                    className="transition hover:bg-zinc-900/90"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            idx === 0
                              ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                              : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          {idx === 0 ? <Award className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <div>
                          <div className="font-mono font-semibold text-white">
                            {row.fullName}
                          </div>
                          <p className="mt-0.5 line-clamp-2 max-w-xs text-xs text-zinc-400">
                            {row.summary}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-white">{row.overallScore}</span>
                        <span className="text-xs text-zinc-500">/ 100</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className={`h-full rounded-full ${
                            row.overallScore >= 85
                              ? 'bg-emerald-400'
                              : row.overallScore >= 70
                              ? 'bg-teal-400'
                              : 'bg-amber-400'
                          }`}
                          style={{ width: `${row.overallScore}%` }}
                        />
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${velocityBadgeClass(
                          row.activityVelocity
                        )}`}
                      >
                        {row.activityVelocity}
                      </span>
                      <div className="mt-1 text-xs text-zinc-400">
                        {row.commits30d} commits / 30d
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="font-semibold text-zinc-100">{row.codeOriginality}%</span>
                      <div className="text-xs text-zinc-400">Custom vs. boilerplate</div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex max-w-[200px] flex-wrap gap-1">
                        {row.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRepoFromCompare(row.repoData, row.analysis);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20 hover:text-white"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
