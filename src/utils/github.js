const GITHUB_API_BASE = 'https://api.github.com';
const MANIFEST_FILES = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'go.mod',
  'Cargo.toml',
];

export class GitHubApiError extends Error {
  constructor(message, { status = 500, isRateLimit = false, resetTime = null } = {}) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.isRateLimit = isRateLimit;
    this.resetTime = resetTime;
  }
}

/**
 * Parses either "owner/repo" or full GitHub URLs into { owner, repo, fullName }.
 */
export function parseRepoInput(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') {
    throw new Error('Please enter a GitHub repository URL or owner/repo.');
  }

  let cleaned = rawInput.trim();
  if (!cleaned) {
    throw new Error('Please enter a GitHub repository URL or owner/repo.');
  }

  cleaned = cleaned.replace(/^https?:\/\//i, '').replace(/^www\./i, '');
  if (cleaned.toLowerCase().startsWith('github.com/')) {
    cleaned = cleaned.slice('github.com/'.length);
  }

  cleaned = cleaned.split('?')[0].split('#')[0].replace(/\.git$/i, '');
  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length < 2) {
    throw new Error('Invalid format. Use "owner/repo" or "https://github.com/owner/repo".');
  }

  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, '');

  const validPattern = /^[A-Za-z0-9_.-]+$/;
  if (!validPattern.test(owner) || !validPattern.test(repo)) {
    throw new Error('Repository owner or name contains invalid characters.');
  }

  return {
    owner,
    repo,
    fullName: `${owner}/${repo}`,
  };
}

function buildHeaders(githubToken) {
  const headers = {
    Accept: 'application/vnd.github+json',
  };
  if (githubToken && githubToken.trim()) {
    headers.Authorization = `Bearer ${githubToken.trim()}`;
  }
  return headers;
}

async function githubFetchJson(url, githubToken) {
  let response;
  try {
    response = await fetch(url, { headers: buildHeaders(githubToken) });
  } catch {
    throw new GitHubApiError(
      'Network error reaching GitHub API. Check your internet connection or try an Instant Demo.',
      { status: 0 }
    );
  }

  const remaining = response.headers.get('X-RateLimit-Remaining');
  const resetEpoch = response.headers.get('X-RateLimit-Reset');
  const resetTime = resetEpoch ? new Date(Number(resetEpoch) * 1000) : null;

  if (response.status === 403 || response.status === 429) {
    const isRateLimit = remaining === '0' || response.status === 429;
    if (isRateLimit) {
      const resetMsg = resetTime
        ? ` Rate limit resets around ${resetTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
        : '';
      throw new GitHubApiError(
        `GitHub public API rate limit reached (60 requests/hour unauthenticated).${resetMsg} You can still use the Instant Cached Demos or add an optional GitHub token in settings.`,
        { status: response.status, isRateLimit: true, resetTime }
      );
    }
    throw new GitHubApiError('Access forbidden by GitHub API for this repository.', {
      status: response.status,
    });
  }

  if (response.status === 404) {
    throw new GitHubApiError(
      'Repository not found or private. GitAudit can only inspect public GitHub repositories.',
      { status: 404 }
    );
  }

  if (!response.ok) {
    throw new GitHubApiError(`GitHub API error (${response.status}). Please try again.`, {
      status: response.status,
    });
  }

  return response.json();
}

async function fetchRawText(owner, repo, branch, filePath, maxChars = 6000) {
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${encodedPath}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const text = await res.text();
    return text.slice(0, maxChars);
  } catch {
    return null;
  }
}

function selectRepresentativeFiles(allBlobPaths = []) {
  const readmePath =
    allBlobPaths.find((p) => /^readme(\.(md|mdx|txt|rst))?$/i.test(p)) ||
    allBlobPaths.find((p) => /\/readme(\.(md|mdx|txt))?$/i.test(p)) ||
    null;

  const isCodeFile = /\.(js|jsx|ts|tsx|py|go|rs|java|rb|php|cs|vue|svelte)$/i;
  const ignorePattern = /(node_modules|dist\/|build\/|\.test\.|\.spec\.|__tests__|config\.|eslint|tailwind|postcss|tsconfig|\.d\.ts$|migrations\/)/i;
  const priorityScore = (p) => {
    const lower = p.toLowerCase();
    let score = 0;
    if (/^(src\/)?(app\/)?(app|main|index|server|page|layout|router|routes)\./i.test(lower)) score += 100;
    if (/\/(app|main|index|server|page|route|router|api|agent|analyzer|client|controller|model)\./i.test(lower)) score += 60;
    if (lower.startsWith('src/') || lower.startsWith('app/') || lower.startsWith('api/') || lower.startsWith('lib/')) score += 25;
    if (lower.split('/').length <= 2) score += 15;
    return score;
  };

  const codePaths = allBlobPaths
    .filter((p) => isCodeFile.test(p) && !ignorePattern.test(p))
    .sort((a, b) => priorityScore(b) - priorityScore(a) || a.length - b.length)
    .slice(0, 4);

  return { readmePath, codePaths };
}

export function formatRelativeDate(isoDate) {
  if (!isoDate) return 'Unknown';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${Math.max(1, diffMins)}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${Math.floor(diffMonths / 12)}y ago`;
}

export function computeRepoMetrics(metadata, treePaths = [], commits = [], manifests = {}) {
  const sourceExtensions = /\.(js|jsx|ts|tsx|py|go|rs|java|kt|rb|php|cs|cpp|c|swift|vue|svelte)$/i;
  const testPattern = /(test|spec|__tests__|__mocks__|\.test\.|\.spec\.)/i;
  const boilerplatePattern = /(node_modules|dist\/|build\/|\.lock$|package-lock\.json|yarn\.lock|pnpm-lock\.yaml|\.min\.)/i;

  const totalFiles = treePaths.length;
  const sourceFiles = treePaths.filter((p) => sourceExtensions.test(p) && !boilerplatePattern.test(p)).length;
  const testFiles = treePaths.filter((p) => testPattern.test(p)).length;
  const hasReadme = treePaths.some((p) => /^readme\.md$/i.test(p));
  const hasCi = treePaths.some((p) => p.startsWith('.github/workflows/'));
  const hasDocker = treePaths.some((p) => /dockerfile|docker-compose/i.test(p));

  const now = Date.now();
  const msDay = 86400000;
  let commitsLast7Days = 0;
  let commitsLast30Days = 0;
  const authorSet = new Set();
  const dayBuckets = {};

  const parsedCommits = commits.map((c) => {
    const dateStr = c.commit?.author?.date || c.commit?.committer?.date || null;
    const author = c.commit?.author?.name || c.author?.login || 'Unknown';
    const message = (c.commit?.message || '').split('\n')[0].trim();
    const ts = dateStr ? new Date(dateStr).getTime() : 0;

    if (author && author !== 'Unknown') authorSet.add(author);
    if (ts) {
      const ageDays = (now - ts) / msDay;
      if (ageDays <= 7) commitsLast7Days += 1;
      if (ageDays <= 30) commitsLast30Days += 1;
      const dayKey = new Date(ts).toISOString().slice(0, 10);
      dayBuckets[dayKey] = (dayBuckets[dayKey] || 0) + 1;
    }

    return {
      sha: (c.sha || '').slice(0, 7),
      message,
      author,
      date: dateStr,
    };
  });

  const commitTimeline = Object.entries(dayBuckets)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-10)
    .map(([date, count]) => ({ date, count }));

  let sprintConcentrationPct = 0;
  if (parsedCommits.length >= 2 && parsedCommits[0].date) {
    const latestTs = new Date(parsedCommits[0].date).getTime();
    const within48h = parsedCommits.filter(
      (c) => c.date && latestTs - new Date(c.date).getTime() <= 48 * 3600 * 1000
    ).length;
    sprintConcentrationPct = Math.round((within48h / parsedCommits.length) * 100);
  }

  let activityVelocity = 'Steady';
  if (commitsLast7Days >= 10 || commitsLast30Days >= 20) activityVelocity = 'High';
  else if (commitsLast7Days >= 3 || commitsLast30Days >= 8) activityVelocity = 'Moderate';
  else if (commitsLast30Days === 0) activityVelocity = 'Low';

  const sourceRatio = totalFiles > 0 ? sourceFiles / totalFiles : 0.4;
  let originality = Math.round(
    52 +
      Math.min(28, sourceRatio * 45) +
      (testFiles > 0 ? 10 : 0) +
      (parsedCommits.length >= 8 ? 10 : parsedCommits.length)
  );
  if (Object.keys(manifests).length === 0 && sourceFiles < 3) {
    originality = Math.max(30, originality - 20);
  }
  originality = Math.min(98, Math.max(25, originality));

  return {
    totalFiles,
    sourceFiles,
    testFiles,
    hasReadme,
    hasCi,
    hasDocker,
    commitCountSampled: parsedCommits.length,
    commitsLast7Days,
    commitsLast30Days,
    uniqueAuthorsCount: Math.max(1, authorSet.size),
    sprintConcentrationPct,
    activityVelocity,
    codeOriginalityScore: originality,
    commitTimeline,
    recentCommits: parsedCommits,
    pushedRelative: formatRelativeDate(metadata.pushed_at),
  };
}

async function fetchGitHubRepoDirect(rawInput, githubToken = '') {
  const { owner, repo, fullName } = parseRepoInput(rawInput);

  const metadata = await githubFetchJson(`${GITHUB_API_BASE}/repos/${owner}/${repo}`, githubToken);
  const defaultBranch = metadata.default_branch || 'main';

  const [treeResult, commitsResult] = await Promise.allSettled([
    githubFetchJson(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`,
      githubToken
    ).catch(() =>
      githubFetchJson(
        `${GITHUB_API_BASE}/repos/${owner}/${repo}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
        githubToken
      )
    ),
    githubFetchJson(`${GITHUB_API_BASE}/repos/${owner}/${repo}/commits?per_page=30`, githubToken),
  ]);

  const treeRaw =
    treeResult.status === 'fulfilled' && Array.isArray(treeResult.value?.tree)
      ? treeResult.value.tree
      : [];

  const allBlobPaths = treeRaw
    .filter((item) => item.type === 'blob' && item.path)
    .map((item) => item.path);

  const treePaths = allBlobPaths.slice(0, 140);
  const treeTruncated = allBlobPaths.length > 140;

  const commitsRaw =
    commitsResult.status === 'fulfilled' && Array.isArray(commitsResult.value)
      ? commitsResult.value
      : [];

  const manifestCandidates =
    allBlobPaths.length > 0
      ? MANIFEST_FILES.filter((name) => allBlobPaths.includes(name))
      : ['package.json', 'requirements.txt'];

  const { readmePath, codePaths } = selectRepresentativeFiles(allBlobPaths);
  const readmeCandidate = readmePath || 'README.md';

  const [manifestEntries, readmeSnippet, keyFileEntries] = await Promise.all([
    Promise.all(
      manifestCandidates.map(async (filePath) => {
        const content = await fetchRawText(owner, repo, defaultBranch, filePath, 6000);
        return content ? [filePath, content] : null;
      })
    ),
    fetchRawText(owner, repo, defaultBranch, readmeCandidate, 6500),
    Promise.all(
      codePaths.map(async (filePath) => {
        const content = await fetchRawText(owner, repo, defaultBranch, filePath, 2800);
        return content ? [filePath, content] : null;
      })
    ),
  ]);

  const manifests = Object.fromEntries(manifestEntries.filter(Boolean));
  const keyFileSnippets = Object.fromEntries(keyFileEntries.filter(Boolean));
  const metrics = computeRepoMetrics(
    metadata,
    allBlobPaths.length > 0 ? allBlobPaths : treePaths,
    commitsRaw,
    manifests
  );

  return {
    id: fullName.toLowerCase(),
    isPreset: false,
    owner,
    repo,
    fullName: metadata.full_name || fullName,
    htmlUrl: metadata.html_url || `https://github.com/${fullName}`,
    description: metadata.description || 'No description provided on GitHub.',
    stars: metadata.stargazers_count ?? 0,
    forks: metadata.forks_count ?? 0,
    openIssues: metadata.open_issues_count ?? 0,
    language: metadata.language || 'Multi-language',
    topics: Array.isArray(metadata.topics) ? metadata.topics : [],
    license: metadata.license?.spdx_id || metadata.license?.name || 'Unspecified',
    defaultBranch,
    createdAt: metadata.created_at,
    pushedAt: metadata.pushed_at,
    treePaths,
    totalTreeCount: allBlobPaths.length,
    treeTruncated,
    manifests,
    readmeSnippet: readmeSnippet || '',
    keyFileSnippets,
    metrics,
  };
}

/**
 * Fetches repository data via the Vercel /api/github backend proxy first,
 * falling back to direct browser GitHub calls only if the backend route is unavailable.
 */
export async function fetchGitHubRepo(rawInput, githubToken = '') {
  const { fullName } = parseRepoInput(rawInput);

  try {
    const headers = {};
    if (githubToken && githubToken.trim()) {
      headers['x-github-token'] = githubToken.trim();
    }

    const res = await fetch(`/api/github?repo=${encodeURIComponent(fullName)}`, { headers });
    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const data = await res.json();
      if (!res.ok) {
        throw new GitHubApiError(data?.error || `GitHub backend error (${res.status}).`, {
          status: res.status,
          isRateLimit: Boolean(data?.isRateLimit),
          resetTime: data?.resetTime ? new Date(data.resetTime) : null,
        });
      }
      return data;
    }
  } catch (err) {
    if (err instanceof GitHubApiError) {
      throw err;
    }
    // If backend endpoint is unavailable (e.g., static-only preview), fall through to direct fetch
  }

  return fetchGitHubRepoDirect(fullName, githubToken);
}
