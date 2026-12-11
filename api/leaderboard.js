const MAX_NAME_LENGTH = 24;
const MAX_SCORE = 100000;
const TOP_LIMIT = 10;

// The update and top-score read happen in one Redis script. ZSCORE/ZADD are
// executed atomically, so concurrent submissions cannot replace a higher score.
const LEADERBOARD_SCRIPT = `
local action = ARGV[1]
if action == 'update' then
  local playerId = ARGV[2]
  local displayName = ARGV[3]
  local score = tonumber(ARGV[4])
  local previous = redis.call('ZSCORE', KEYS[1], playerId)
  if (not previous) or (score > tonumber(previous)) then
    redis.call('ZADD', KEYS[1], score, playerId)
    redis.call('HSET', KEYS[2], playerId, displayName)
  end
end

local entries = redis.call('ZREVRANGE', KEYS[1], 0, ${TOP_LIMIT - 1}, 'WITHSCORES')
local result = {}
for i = 1, #entries, 2 do
  local name = redis.call('HGET', KEYS[2], entries[i]) or entries[i]
  table.insert(result, { name, tonumber(entries[i + 1]) })
end
return result
`;

function validateSubmission(name, score) {
  if (typeof name !== 'string') return null;
  const displayName = name.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  const length = [...displayName].length;
  if (length < 1 || length > MAX_NAME_LENGTH) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .'-]*$/u.test(displayName)) return null;
  if (!Number.isSafeInteger(score) || score < 1 || score > MAX_SCORE) return null;
  return { displayName, playerId: displayName.toLowerCase(), score };
}

function sendJson(res, status, body) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(body);
}

function readRequestBody(req) {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch (_) {
      return null;
    }
  }
  return null;
}

module.exports = async function leaderboardHandler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  const method = (req.method || '').toUpperCase();
  if (method === 'OPTIONS') return res.status(204).end();
  if (method !== 'GET' && method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  const restUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const restToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!restUrl || !restToken) {
    return sendJson(res, 503, { error: 'Leaderboard storage is not configured yet.' });
  }
  try {
    if (new URL(restUrl).protocol !== 'https:') {
      return sendJson(res, 503, { error: 'Leaderboard storage is not configured yet.' });
    }
  } catch (_) {
    return sendJson(res, 503, { error: 'Leaderboard storage is not configured yet.' });
  }

  let args = ['read'];
  if (method === 'POST') {
    const body = readRequestBody(req);
    const submission = body && validateSubmission(body.name, body.score);
    if (!submission) {
      return sendJson(res, 400, {
        error: `Enter a name (1–${MAX_NAME_LENGTH} letters/numbers, spaces, apostrophes, periods or hyphens) and a whole-number score from 1 to ${MAX_SCORE}.`,
      });
    }
    args = ['update', submission.playerId, submission.displayName, String(submission.score)];
  }

  try {
    // Preview submissions must never pollute the public production board.
    const key = process.env.VERCEL_ENV === 'preview' ? 'guess-word:leaderboard:preview' : 'guess-word:leaderboard';
    const upstream = await fetch(restUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${restToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        'EVAL',
        LEADERBOARD_SCRIPT,
        '2',
        key,
        `${key}:names`,
        ...args,
      ]),
    });
    if (!upstream.ok) {
      return sendJson(res, 502, { error: 'Leaderboard is temporarily unavailable. Please try again.' });
    }
    const payload = await upstream.json();
    if (payload.error || !Array.isArray(payload.result)) {
      return sendJson(res, 502, { error: 'Leaderboard is temporarily unavailable. Please try again.' });
    }
    const scores = payload.result
      .filter((row) => Array.isArray(row) && typeof row[0] === 'string' && Number.isSafeInteger(Number(row[1])) && Number(row[1]) > 0)
      .slice(0, TOP_LIMIT)
      .map(([name, score]) => ({ name, score: Number(score) }));
    return sendJson(res, 200, { scores });
  } catch (_) {
    return sendJson(res, 502, { error: 'Leaderboard is temporarily unavailable. Please try again.' });
  }
};

module.exports._validateSubmission = validateSubmission;
module.exports._leaderboardScript = LEADERBOARD_SCRIPT;
