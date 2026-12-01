const { matches, ready, sessionCookie } = require('../lib/auth.cjs');

async function requestBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let body = typeof req.body === 'string' ? req.body : '';
  if (req.body === undefined) {
    for await (const chunk of req) {
      body += chunk;
      if (Buffer.byteLength(body) > 2048) return null;
    }
  }
  return Buffer.byteLength(body) <= 2048 ? JSON.parse(body) : null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Metode tidak didukung.' });
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '') ||
      Number(req.headers['content-length']) > 2048) {
    return res.status(400).json({ error: 'Permintaan tidak valid.' });
  }
  let body;
  try { body = await requestBody(req); } catch {}
  if (body?.action === 'logout') {
    res.setHeader('Set-Cookie', sessionCookie(true));
    return res.status(200).json({ ok: true });
  }
  if (!ready()) return res.status(503).json({ error: 'Login belum dikonfigurasi di server.' });
  if (body?.action !== 'login' || !matches(body.username, body.password)) {
    return res.status(401).json({ error: 'Username atau sandi salah.' });
  }
  res.setHeader('Set-Cookie', sessionCookie());
  return res.status(200).json({ ok: true });
};
