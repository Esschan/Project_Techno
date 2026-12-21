/* Sahlan – Halaman Daftar (mode Klien / Programmer) */
(() => {
  const existing = SahlanAuth.currentUser();
  if (existing) {
    location.replace(SahlanAuth.dashboardPath(existing.role));
    return;
  }

  const $ = (id) => document.getElementById(id);
  const val = (id) => $(id).value.trim();

  const form = $('registerForm');
  const alertBox = $('registerAlert');
  const submitBtn = $('registerBtn');
  const sections = { klien: $('sectionKlien'), programmer: $('sectionProgrammer') };

  SahlanUI.initPasswordToggles();

  // ---- Ganti mode Klien / Programmer ----
  function setRole(role) {
    Object.entries(sections).forEach(([r, el]) => {
      const active = r === role;
      el.hidden = !active;
      el.disabled = !active;
    });
    submitBtn.textContent = role === 'programmer' ? 'Daftar sebagai Programmer' : 'Daftar sebagai Klien';
    SahlanUI.hideAlert(alertBox);
  }

  // Bisa dibuka langsung sebagai programmer: daftar.html?role=programmer
  const initialRole = new URLSearchParams(location.search).get('role') === 'programmer' ? 'programmer' : 'klien';
  form.elements.role.value = initialRole;
  setRole(initialRole);

  form.addEventListener('change', (e) => {
    if (e.target.name === 'role') setRole(e.target.value);
    else SahlanUI.clearError(e.target);
  });
  form.addEventListener('input', (e) => {
    SahlanUI.clearError(e.target);
    SahlanUI.hideAlert(alertBox);
  });

  // ---- Submit ----
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    SahlanUI.clearAll(form);
    SahlanUI.hideAlert(alertBox);

    const role = form.elements.role.value;
    const errors = [];
    const err = (elOrId, msg) => errors.push([typeof elOrId === 'string' ? $(elOrId) : elOrId, msg]);

    // Data akun
    if (val('nama').length < 3) err('nama', 'Nama lengkap minimal 3 huruf.');

    const email = val('email');
    if (!email) err('email', 'Email wajib diisi.');
    else if (!SahlanUI.isEmail(email)) err('email', 'Format email belum benar, contoh: nama@email.com');
    else if (SahlanAuth.findByEmail(email)) err('email', 'Email ini sudah terdaftar. Silakan masuk.');

    const wa = val('whatsapp').replace(/[\s-]/g, '');
    if (!wa) err('whatsapp', 'Nomor WhatsApp wajib diisi.');
    else if (!/^(\+62|62|0)8\d{7,11}$/.test(wa)) err('whatsapp', 'Format nomor belum benar, contoh: 081234567890');

    if (!val('kota')) err('kota', 'Kota domisili wajib diisi.');

    const pw = $('password').value;
    if (pw.length < 8) err('password', 'Password minimal 8 karakter.');
    else if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) err('password', 'Gunakan kombinasi huruf dan angka.');

    const pw2 = $('password2').value;
    if (!pw2) err('password2', 'Ulangi password kamu.');
    else if (pw2 !== pw) err('password2', 'Password tidak sama.');

    // Data sesuai peran
    let extra = {};
    if (role === 'klien') {
      if (!val('namaUsaha')) err('namaUsaha', 'Nama usaha wajib diisi.');
      if (!val('bidangUsaha')) err('bidangUsaha', 'Pilih bidang usaha.');
      if (!val('kebutuhan')) err('kebutuhan', 'Pilih kebutuhan utama.');
      extra = {
        namaUsaha: val('namaUsaha'),
        bidangUsaha: val('bidangUsaha'),
        kebutuhan: val('kebutuhan'),
        medsosUsaha: val('medsosUsaha'),
      };
    } else {
      const keahlian = [...form.querySelectorAll('input[name="keahlian"]:checked')].map((c) => c.value);
      const portofolio = SahlanUI.normalizeUrl(val('portofolio'));

      if (!val('statusProgrammer')) err('statusProgrammer', 'Pilih status kamu saat ini.');
      if (!val('pengalaman')) err('pengalaman', 'Pilih lama pengalaman.');
      if (!keahlian.length) err(form.querySelector('input[name="keahlian"]'), 'Pilih minimal 1 keahlian.');
      if (!val('portofolio')) err('portofolio', 'Link portofolio wajib diisi biar bisa kami cek.');
      else if (!portofolio) err('portofolio', 'Link belum valid, contoh: https://github.com/namakamu');

      extra = {
        statusProgrammer: val('statusProgrammer'),
        pengalaman: val('pengalaman'),
        keahlian,
        portofolio,
      };
    }

    if (!$('setuju').checked) err('setuju', 'Kamu perlu menyetujui syarat & ketentuan.');

    if (errors.length) {
      errors.forEach(([el, msg]) => SahlanUI.setError(el, msg));
      SahlanUI.showAlert(alertBox, `Ada ${errors.length} isian yang perlu diperbaiki.`, 'error');
      const first = errors[0][0];
      first.closest('.field').scrollIntoView({ behavior: 'smooth', block: 'center' });
      first.focus({ preventScroll: true });
      return;
    }

    const result = SahlanAuth.register({
      role,
      nama: val('nama'),
      email,
      whatsapp: wa,
      kota: val('kota'),
      password: pw,
      ...extra,
    });

    if (!result.ok) {
      if (result.field) SahlanUI.setError($(result.field), result.message);
      SahlanUI.showAlert(alertBox, result.message, 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Membuat akun...';
    location.href = SahlanAuth.dashboardPath(role) + '?welcome=1';
  });
})();
