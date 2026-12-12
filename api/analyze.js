import { runGeminiAuditServer } from './_lib/geminiCore.js';
import { readJsonBody, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await readJsonBody(req);
    const { repoData, lens } = body || {};

    if (!repoData || !lens) {
      return sendJson(res, 400, { error: 'Missing required fields: repoData and lens.' });
    }

    const headerKey = req.headers?.['x-gemini-key'];
    const clientKey = typeof headerKey === 'string' ? headerKey.trim() : '';
    const serverKey = (process.env.GEMINI_API_KEY || '').trim();
    const apiKey = clientKey || serverKey;

    if (!apiKey) {
      return sendJson(res, 200, {
        fallbackRequired: true,
        reason: 'No GEMINI_API_KEY configured on server or provided by client.',
      });
    }

    const audit = await runGeminiAuditServer({ repoData, lens, apiKey });
    return sendJson(res, 200, {
      ...audit,
      analysisSource: 'gemini',
      usedServerKey: !clientKey && Boolean(serverKey),
    });
  } catch (err) {
    return sendJson(res, 500, {
      error: err?.message || 'Failed to run Gemini analysis.',
    });
  }
}
