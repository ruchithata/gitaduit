import { sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  return sendJson(res, 200, {
    ok: true,
    runtime: 'vercel-serverless',
    geminiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
    githubTokenConfigured: Boolean((process.env.GITHUB_TOKEN || '').trim()),
  });
}
