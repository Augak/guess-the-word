const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('leaderboard.js', 'utf8');
const start = source.indexOf("  const publicApi =");
const end = source.indexOf('  async function loadScores()', start);
function setup(fetch, origin = 'https://preview.example') {
  const context = { fetch, URL, location: { protocol: 'https:', origin } };
  vm.runInNewContext(source.slice(start, end) + '\nthis.requestScores = requestScores;', context);
  return context.requestScores;
}
const html = {ok: false, headers: {get: () => 'text/html'}};
const json = {ok: true, headers: {get: () => 'application/json'}, json: async () => ({scores: []})};
test('HTML on preview falls back to public JSON service', async () => {
 const urls = []; const request = setup(async url => {urls.push(url);return urls.length === 1 ? html : json});
 const data = await request({method: 'GET'});
 assert.equal(data.scores.length, 0);
 assert.equal(urls[1], 'https://kastine-word-quest.vercel.app/api/leaderboard');
});
test('score submission preserves the POST when falling back', async () => {
 const calls = []; const request = setup(async (url, options) => {calls.push({url, options});return calls.length === 1 ? html : json});
 const options = {method: 'POST', body: JSON.stringify({name:'Test',score:3})};
 await request(options); assert.equal(calls[1].options.body, options.body); assert.equal(calls[1].options.method, 'POST');
});
test('HTML on production shows a readable error', async () => {
 const request = setup(async () => html, 'https://kastine-word-quest.vercel.app');
 await assert.rejects(request({}), /service is unavailable/);
});
test('failed requests give a readable connection error', async () => {
 const request = setup(async () => {throw new Error('Network error')});
 await assert.rejects(request({}), /Check your connection/);
});
