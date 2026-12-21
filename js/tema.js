/* =========================================================
   Sahlan – Mode terang / gelap
   Dimuat di <head> supaya warnanya langsung pas, nggak kedip
   putih dulu waktu halaman dibuka. Pilihannya disimpan di browser.
   ========================================================= */
(function () {
  'use strict';

  const KEY = 'sahlan_theme';
  const root = document.documentElement;
  const isDark = () => root.dataset.theme === 'dark';

  function read() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }

  function apply(theme) {
    // Matikan transisi sebentar supaya semua warna ganti barengan
    root.classList.add('is-switching');
    if (theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    void root.offsetWidth;
    setTimeout(() => root.classList.remove('is-switching'), 50);
    updateButtons();
  }

  function updateButtons() {
    const label = isDark() ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.title = label;
      btn.setAttribute('aria-label', label);
    });
  }

  apply(read());

  document.addEventListener('DOMContentLoaded', updateButtons);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-theme-toggle]')) return;
    const next = isDark() ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* tetap ganti, cuma nggak tersimpan */ }
    apply(next);
  });
  // Tab lain yang kebuka ikut ganti
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) apply(e.newValue);
  });
})();
