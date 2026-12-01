const { createHash, createHmac, randomBytes, timingSafeEqual } = require('node:crypto');
const MAX_AGE = 8 * 60 * 60;
const secure = () => process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
const cookieName = () => secure() ? '__Host-nodeb_session' : 'nodeb_session';
const key = () => process.env.DASHBOARD_ACCESS_KEY || '';
const username = () => process.env.DASHBOARD_USERNAME || '';
const password = () => process.env.DASHBOARD_PASSWORD || '';
const ready = () => Buffer.byteLength(key()) >= 32 && !!username() && !!password() &&
  (!secure() || password().length >= 16);
const hash = value => createHash('sha256').update(value).digest();
function matches(user, pass) {
  if (!ready() || typeof user !== 'string' || typeof pass !== 'string') return false;
  const userMatches = timingSafeEqual(hash(user), hash(username()));
  const passMatches = timingSafeEqual(hash(pass), hash(password()));
  return userMatches && passMatches;
}
const sign = value => createHmac('sha256', key()).update('nodeb:session:v2:')
  .update(hash(JSON.stringify([username(), password()]))).update(value).digest('base64url');

function sessionCookie(clear = false) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const body = `${exp}.${randomBytes(18).toString('base64url')}`;
  const value = clear ? '' : `${body}.${sign(body)}`;
  return `${cookieName()}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${clear ? 0 : MAX_AGE}${secure() ? '; Secure' : ''}`;
}

function authorized(req) {
  if (!ready()) return false;
  const prefix = `${cookieName()}=`;
  const token = req.headers.cookie?.split(';').map(v => v.trim()).find(v => v.startsWith(prefix))?.slice(prefix.length);
  const match = token?.match(/^(\d{10})\.([a-zA-Z0-9_-]{24})\.([a-zA-Z0-9_-]{43})$/);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(Buffer.from(sign(`${match[1]}.${match[2]}`)), Buffer.from(match[3]));
}

module.exports = { authorized, matches, ready, sessionCookie };
