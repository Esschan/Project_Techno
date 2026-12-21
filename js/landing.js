/* Sahlan – Landing page */
(() => {
  // Menu mobile
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  });
  // Tutup menu setelah klik link
  document.querySelectorAll('.nav__links a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );

  // Kalau sudah login, ganti tombol Masuk/Daftar dengan "Buka dashboard"
  const user = SahlanAuth.currentUser();
  if (user) {
    const actions = document.getElementById('navActions');
    actions.innerHTML = '';
    const link = document.createElement('a');
    link.className = 'btn btn--primary btn--sm';
    link.href = SahlanAuth.dashboardPath(user.role);
    link.textContent = 'Buka dashboard';
    actions.append(link);
  }
})();
