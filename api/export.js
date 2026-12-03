const { authorized } = require('../lib/auth.cjs');
const { getDashboard } = require('../lib/sheets.cjs');
const { exportHtml } = require('../scripts/build.cjs');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Metode tidak didukung.');
    return;
  }
  if (!authorized(req)) {
    res.writeHead(303, { Location: '/login.html?next=export' }).end();
    return;
  }
  try {
    const data = await getDashboard();
    const html = exportHtml(data);
    const stamp = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Jakarta', dateStyle: 'short', timeStyle: 'medium'
    }).format(new Date(data.checkedAt)).replace(/\D/g, '');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="REPETITIVE_INCIDENT_NODEB_${stamp}_WIB.html"`
    }).end(html);
  } catch (error) {
    console.error('Gagal export dashboard:', error.message);
    res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' })
      .end('Data terbaru dari Google Sheets tidak dapat dimuat. Coba buka /export lagi.');
  }
};
