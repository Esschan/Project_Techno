/* Sahlan – Halaman Login */
(() => {
  // Sudah login? langsung ke dashboard
  const existing = SahlanAuth.currentUser();
  if (existing) {
    location.replace(SahlanAuth.dashboardPath(existing.role));
    return;
  }

  const form = document.getElementById('loginForm');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const remember = document.getElementById('remember');
  const alertBox = document.getElementById('loginAlert');
  const submitBtn = form.querySelector('button[type="submit"]');

  SahlanUI.initPasswordToggles();

  // Pesan setelah logout
  if (new URLSearchParams(location.search).get('logout')) {
    SahlanUI.showAlert(alertBox, 'Kamu sudah keluar. Sampai jumpa lagi!', 'success');
  }

  form.addEventListener('input', (e) => {
    SahlanUI.clearError(e.target);
    SahlanUI.hideAlert(alertBox);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    SahlanUI.clearAll(form);
    SahlanUI.hideAlert(alertBox);

    const emailVal = email.value.trim();
    let valid = true;

    if (!emailVal) {
      SahlanUI.setError(email, 'Email wajib diisi.');
      valid = false;
    } else if (!SahlanUI.isEmail(emailVal)) {
      SahlanUI.setError(email, 'Format email belum benar, contoh: nama@email.com');
      valid = false;
    }
    if (!password.value) {
      SahlanUI.setError(password, 'Password wajib diisi.');
      valid = false;
    }
    if (!valid) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const result = SahlanAuth.login(emailVal, password.value, remember.checked);
    if (!result.ok) {
      SahlanUI.showAlert(alertBox, result.message, 'error');
      password.select();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Masuk...';
    location.href = SahlanAuth.dashboardPath(result.user.role);
  });

  // Tombol akun demo: isi otomatis lalu login
  document.querySelectorAll('[data-demo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      email.value = btn.dataset.demo;
      password.value = SahlanAuth.DEMO_PASSWORD;
      form.requestSubmit();
    });
  });

  // Balikin data demo ke awal
  document.getElementById('resetDemo').addEventListener('click', async () => {
    const ok = await SahlanApp.confirmDialog({
      title: 'Ulangi demo dari awal?',
      text: 'Semua perubahan di akun Budi dan Andi bakal dihapus, termasuk foto profil dan proyek yang dibuat pakai akun Budi. Akun yang kamu daftarin sendiri dan proyeknya tetap aman.',
      okText: 'Ya, ulangi',
      danger: true,
    });
    if (!ok) return;
    SahlanData.resetDemo();
    SahlanUI.showAlert(alertBox, 'Data demo sudah balik ke awal. Silakan mulai lagi.', 'success');
  });

  document.getElementById('forgotLink').addEventListener('click', (e) => {
    e.preventDefault();
    SahlanUI.showAlert(
      alertBox,
      'Fitur reset password belum tersedia di prototype. Gunakan akun demo atau buat akun baru.',
      'info'
    );
  });
})();
