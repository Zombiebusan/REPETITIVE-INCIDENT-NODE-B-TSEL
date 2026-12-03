const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const dashboard = require('../api/dashboard.js');
const session = require('../api/session.js');
const download = require('../api/export.js');
const { ready } = require('../lib/auth.cjs');

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/live.js', ['live.js', 'text/javascript; charset=utf-8']],
  ['/present.js', ['present.js', 'text/javascript; charset=utf-8']],
  ['/roadmap.js', ['roadmap.js', 'text/javascript; charset=utf-8']],
  ['/login.html', ['login.html', 'text/html; charset=utf-8']],
  ['/login.js', ['login.js', 'text/javascript; charset=utf-8']]
]);
const port = Number(process.argv[2] || 3000);
const server = http.createServer(async (req, res) => {
  const pathname = req.url.split('?')[0];
  if (pathname === '/export' || pathname === '/api/export') return download(req, res);
  if (pathname === '/api/dashboard' || pathname === '/api/session') {
    res.status = code => { res.statusCode = code; return res; };
    res.json = value => res.end(JSON.stringify(value));
    return (pathname === '/api/dashboard' ? dashboard : session)(req, res);
  }
  const file = files.get(pathname);
  if (!file) {
    res.writeHead(404).end('Tidak ditemukan.');
    return;
  }
  try {
    const contents = await fs.readFile(path.join(__dirname, '..', 'public', file[0]));
    res.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-store' }).end(contents);
  } catch {
    res.writeHead(500).end('Build dashboard tidak dapat dibaca.');
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} sudah dipakai. Coba: npm start -- 3001` : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`Buka http://127.0.0.1:${server.address().port}`);
  if (!ready()) console.warn('Atur DASHBOARD_USERNAME, DASHBOARD_PASSWORD dan DASHBOARD_ACCESS_KEY di .env.local, lalu restart server.');
});
