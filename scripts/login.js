const form = document.getElementById('login');
const username = document.getElementById('username');
const password = document.getElementById('password');
const button = form.querySelector('button');
const error = document.getElementById('error');

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  error.textContent = '';
  try {
    const response = await fetch('/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', username: username.value, password: password.value })
    });
    if (response.ok) {
      password.value = '';
      if (new URLSearchParams(location.search).get('next') === 'export') {
        form.hidden = true;
        document.getElementById('export-ready').hidden = false;
        location.replace('/export');
        return;
      }
      location.replace('/');
      return;
    }
    const data = await response.json();
    error.textContent = data.error || 'Tidak bisa masuk. Coba lagi.';
    password.select();
  } catch {
    error.textContent = 'Tidak dapat terhubung ke server. Coba lagi.';
  } finally {
    button.disabled = false;
  }
});
