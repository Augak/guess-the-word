const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/leaderboard.js');

function mockResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    end() { return this; },
  };
}

async function invoke(req, { env = {}, fetchImpl } = {}) {
  const savedEnv = { ...process.env };
  const originalFetch = global.fetch;
  for (const key of ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) {
    delete process.env[key];
  }
  Object.assign(process.env, env);
  global.fetch = fetchImpl || (async () => ({ ok: true, json: async () => ({ result: [] }) }));
  const res = mockResponse();
  try {
    await handler(req, res);
    return res;
  } finally {
    for (const key of ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) {
      delete process.env[key];
      if (savedEnv[key] !== undefined) process.env[key] = savedEnv[key];
    }
    global.fetch = originalFetch;
  }
}

const configured = {
  KV_REST_API_URL: 'https://example-upstash.test',
  KV_REST_API_TOKEN: 'test-only-token',
};

test('validates and normalizes player names and whole-number scores', () => {
  assert.deepEqual(handler._validateSubmission('  Zoë   Augak  ', 4), {
    displayName: 'Zoë Augak', playerId: 'zoë augak', score: 4,
  });
  for (const [name, score] of [
    ['', 1], ['A'.repeat(25), 1], ['<script>', 1], ['x', 0], ['x', 1.5], ['x', 100001], ['x', '3'],
  ]) assert.equal(handler._validateSubmission(name, score), null, `${JSON.stringify([name, score])} should be rejected`);
});

test('GET returns public scores from the Redis REST response', async () => {
  const res = await invoke({ method: 'GET' }, {
    env: configured,
    fetchImpl: async (_url, options) => {
      assert.equal(options.method, 'POST');
      assert.equal(options.headers.Authorization, 'Bearer test-only-token');
      assert.equal(JSON.parse(options.body)[0], 'EVAL');
      return { ok: true, json: async () => ({ result: [['Ada', 8], ['Lin', 5]] }) };
    },
  });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { scores: [{ name: 'Ada', score: 8 }, { name: 'Lin', score: 5 }] });
  assert.equal(res.headers['Cache-Control'], 'no-store');
});

test('POST uses one atomic update-max Redis script and never returns the token', async () => {
  const res = await invoke({ method: 'POST', body: { name: 'Mina', score: 12 } }, {
    env: configured,
    fetchImpl: async (_url, options) => {
      const command = JSON.parse(options.body);
      assert.equal(command[0], 'EVAL');
      assert.equal(command[2], '2');
      assert.equal(command[5], 'update');
      assert.equal(command[6], 'mina');
      assert.equal(command[7], 'Mina');
      assert.equal(command[8], '12');
      assert.match(command[1], /ZSCORE/);
      assert.match(command[1], /score > tonumber\(previous\)/);
      assert.match(command[1], /ZADD/);
      return { ok: true, json: async () => ({ result: [['Mina', 12]] }) };
    },
  });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { scores: [{ name: 'Mina', score: 12 }] });
  assert.equal(JSON.stringify(res.body).includes('test-only-token'), false);
});

test('rejects invalid submissions before making a Redis request', async () => {
  let called = false;
  const res = await invoke({ method: 'POST', body: { name: '<img>', score: 2 } }, {
    env: configured,
    fetchImpl: async () => { called = true; throw new Error('should not run'); },
  });
  assert.equal(res.statusCode, 400);
  assert.equal(called, false);
});

test('reports missing configuration without exposing credentials', async () => {
  const res = await invoke({ method: 'GET' }, { fetchImpl: async () => { throw new Error('should not run'); } });
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.error, 'Leaderboard storage is not configured yet.');
});

test('uses alternate Upstash environment names and rejects non-HTTPS URLs', async () => {
  const res = await invoke({ method: 'GET' }, {
    env: { UPSTASH_REDIS_REST_URL: 'http://example.test', UPSTASH_REDIS_REST_TOKEN: 'test-only-token' },
    fetchImpl: async () => { throw new Error('should not run'); },
  });
  assert.equal(res.statusCode, 503);
});

test('returns a sanitized 502 when Upstash fails', async () => {
  const res = await invoke({ method: 'GET' }, {
    env: configured,
    fetchImpl: async () => ({ ok: false, status: 500, json: async () => ({ error: 'private details' }) }),
  });
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.error, 'Leaderboard is temporarily unavailable. Please try again.');
});

test('allows only GET and POST', async () => {
  const res = await invoke({ method: 'DELETE' });
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'GET, POST, OPTIONS');
});


test('allows public cross-origin requests and handles preflight without storage', async () => {
  const res = await invoke({ method: 'OPTIONS' });
  assert.equal(res.statusCode, 204);
  assert.equal(res.headers['Access-Control-Allow-Origin'], '*');
  assert.equal(res.headers['Access-Control-Allow-Methods'], 'GET, POST, OPTIONS');
  assert.equal(res.headers['Access-Control-Allow-Headers'], 'Content-Type');
});
