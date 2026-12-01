const { getDashboard } = require('../lib/sheets.cjs');
const { authorized } = require('../lib/auth.cjs');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Metode tidak didukung.' });
  }
  if (!authorized(req)) return res.status(401).json({ error: 'Silakan masuk dulu.' });
  try {
    return res.status(200).json(await getDashboard());
  } catch (error) {
    console.error('Gagal sinkronisasi Google Sheets:', error.message);
    return res.status(502).json({ error: 'Sumber Google Sheets tidak dapat dimuat atau formatnya berubah.' });
  }
};
