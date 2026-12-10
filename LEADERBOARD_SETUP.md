# Shared leaderboard setup

The static game calls the same-origin Vercel Node serverless function at `/api/leaderboard`. No browser-side Redis credentials or extra dependencies are used.

## Vercel environment variables

Create an Upstash Redis database with REST access enabled, then add the REST URL and REST token to the Vercel project as server-side environment variables:

- Preferred Vercel integration names: `KV_REST_API_URL` and `KV_REST_API_TOKEN`
- Also supported: `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`

Use the URL and token from the Upstash database's REST API panel. Keep the token private; do not add either value to HTML, source control, or client-side `NEXT_PUBLIC_` variables. Redeploy the Vercel project after setting the variables. The endpoint returns a clear configuration error until this is done.

The function creates/uses Redis sorted set `guess-word:leaderboard` and hash `guess-word:leaderboard:names`. It needs normal read/write access to those keys and Lua `EVAL` support. Scores are the highest submitted streak per case-insensitive player name; ties may share rank order. The API validates names and score bounds, and the update-max operation is atomic, but public submissions are not cheat-proof.

## Local verification

Run `node --test tests/leaderboard.test.js` from the repository root. Tests stub the Upstash REST request; they do not connect to a live Redis database or need real credentials.
