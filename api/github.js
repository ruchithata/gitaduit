import { fetchGitHubRepoServer, GitHubBackendError } from './_lib/githubCore.js';
import { getQueryParam, readJsonBody, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    let repoInput = getQueryParam(req, 'repo');
    if (!repoInput && req.method === 'POST') {
      const body = await readJsonBody(req);
      repoInput = body?.repo || '';
    }

    const headerToken = req.headers?.['x-github-token'];
    const token =
      (typeof headerToken === 'string' && headerToken.trim()) ||
      (process.env.GITHUB_TOKEN || '').trim();

    const repoData = await fetchGitHubRepoServer(repoInput, token);
    return sendJson(res, 200, repoData);
  } catch (err) {
    if (err instanceof GitHubBackendError) {
      return sendJson(res, err.status, {
        error: err.message,
        isRateLimit: err.isRateLimit,
        resetTime: err.resetTime,
      });
    }
    return sendJson(res, 500, {
      error: err?.message || 'Unexpected error fetching repository from GitHub.',
    });
  }
}
