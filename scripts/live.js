(() => {
  let loading = false;
  let installed = false;
  let lastPayload = '';
  const state = $('sync-state');
  const format = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium', timeStyle: 'medium', timeZone: 'Asia/Jakarta'
  });
  let lastSuccess = '';

  const fullscreen = $('fullscreen');
  if (document.fullscreenEnabled) {
    fullscreen.hidden = false;
    fullscreen.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        state.textContent = 'Mode layar penuh tidak tersedia. Coba gunakan F11.';
      }
    };
    document.addEventListener('fullscreenchange', () => {
      fullscreen.textContent = document.fullscreenElement ? 'Keluar Layar Penuh' : 'Layar Penuh';
      fitSlide();
    });
  }

  $('logout').onclick = async () => {
    try {
      const response = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' })
      });
      if (!response.ok) throw new Error();
      location.replace('/login.html');
    } catch {
      state.textContent = 'Tidak bisa keluar. Coba lagi.';
    }
  };

  async function refresh() {
    if (loading || document.hidden) return;
    loading = true;
    try {
      const response = await fetch('/api/dashboard', { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
      if (response.status === 401) {
        document.body.setAttribute('data-loading', '');
        location.replace('/login.html');
        return;
      }
      if (!response.ok) throw new Error('Sumber belum bisa dibaca.');
      const data = await response.json();
      if (!Array.isArray(data.S) || !data.S.length || !Array.isArray(data.D) ||
          !data.period || !Array.isArray(data.warnings)) throw new Error('Format data tidak valid.');

      const checked = format.format(new Date(data.checkedAt)) + ' WIB';
      const payload = JSON.stringify([data.S, data.D, data.period, data.warnings, data.totalExcludesKendala]);
      if (payload !== lastPayload) {
        presentDashboard(data, installed);
        lastPayload = payload;
        installed = true;
      }
      lastSuccess = checked;
      state.textContent = `Google Sheets terhubung · Terakhir dicek ${checked}.`;
    } catch {
      state.textContent = lastSuccess
        ? `Sinkronisasi gagal. Menampilkan data terakhir yang berhasil dimuat (${lastSuccess}).`
        : 'Google Sheets belum dapat dimuat. Dashboard akan mencoba lagi otomatis.';
    } finally {
      loading = false;
    }
  }

  refresh();
  setInterval(refresh, 60_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
})();
