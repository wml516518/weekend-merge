// Server-side only. Production deployments MUST inject credentials through
// WEEKEND_AUTH_USERNAME / WEEKEND_AUTH_PASSWORD. The fallback below is a
// clearly-marked local-development placeholder: it is deliberately not a
// usable secret and must never protect a public deployment.
const DEV_USERNAME = 'weekend-local';
const DEV_PASSWORD = 'local-dev-only-not-a-secret';

export function resolveCredentials(env = {}) {
  return {
    username: env.WEEKEND_AUTH_USERNAME || DEV_USERNAME,
    password: env.WEEKEND_AUTH_PASSWORD || DEV_PASSWORD,
  };
}

export function siteAuthorization(env = {}) {
  const { username, password } = resolveCredentials(env);
  const credentials = `${username}:${password}`;
  return `Basic ${btoa(Array.from(new TextEncoder().encode(credentials), byte => String.fromCharCode(byte)).join(''))}`;
}

export function loginChallenge(header, env = {}) {
  if (header === siteAuthorization(env)) return;
  return new Response('请登录周末共识局。', { status: 401, headers: {
    'WWW-Authenticate': 'Basic realm="Weekend Merge", charset="UTF-8"',
    'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store',
  } });
}
