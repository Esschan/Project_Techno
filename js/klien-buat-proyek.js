/* Sahlan – Form Buat Proyek (Klien) */
(() => {
  const user = SahlanApp.requireUser('klien');
  if (!user) return;
  SahlanApp.initTopbar(user);

  const $ = (id) => document.getElementById(id);
  const val = (id) => $(id).value.trim();
  const form = $('projectForm');
  const alertBox = $('formAlert');

  // ---- Isi awal ----
  // Jenis proyek mengikuti "kebutuhan utama" saat daftar (jika ada di pilihan)
  const kategori = $('kategori');
  if ([...kategori.options].some((o) => o.value === user.kebutuhan)) kategori.value = user.kebutuhan;

  // Tanggal minimal = hari ini + 3
  const toDateInput = (d) => {
    const z = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  };
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  $('deadline').min = toDateInput(minDate);

  // ---- Penghitung karakter ----
  [['judul', 80], ['deskripsi', 1000]].forEach(([id, max]) => {
    const update = () => ($(id + 'Counter').textContent = `${$(id).value.length}/${max}`);
    $(id).addEventListener('input', update);
    update();
  });

  // ---- Input rupiah (format 1.000.000) ----
  const { parseRp, formatRp } = SahlanApp;
  ['budgetMin', 'budgetMax'].forEach((id) => {
    $(id).addEventListener('input', (e) => {
      e.target.value = formatRp(parseRp(e.target.value));
      highlightPreset();
    });
  });

  // ---- Tombol preset budget ----
  const presetBtns = [...document.querySelectorAll('#presets [data-min]')];
  function highlightPreset() {
    const min = parseRp($('budgetMin').value);
    const max = parseRp($('budgetMax').value);
    presetBtns.forEach((b) => b.classList.toggle('is-active', +b.dataset.min === min && +b.dataset.max === max));
  }
  presetBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      $('budgetMin').value = formatRp(+btn.dataset.min);
      $('budgetMax').value = formatRp(+btn.dataset.max);
      SahlanUI.clearError($('budgetMin'));
      SahlanUI.clearError($('budgetMax'));
      highlightPreset();
    })
  );

  form.addEventListener('input', (e) => {
    SahlanUI.clearError(e.target);
    SahlanUI.hideAlert(alertBox);
  });
  form.addEventListener('change', (e) => SahlanUI.clearError(e.target));

  // ---- Submit ----
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    SahlanUI.clearAll(form);
    SahlanUI.hideAlert(alertBox);

    const errors = [];
    const err = (id, msg) => errors.push([$(id), msg]);

    const judul = val('judul');
    if (judul.length < 10) err('judul', 'Judul minimal 10 karakter agar jelas, cth. "Website katalog untuk toko kue".');

    if (!val('kategori')) err('kategori', 'Pilih jenis proyek.');

    const deskripsi = val('deskripsi');
    if (deskripsi.length < 30) err('deskripsi', 'Ceritain kebutuhanmu minimal 30 huruf ya.');

    const budgetMin = parseRp($('budgetMin').value);
    const budgetMax = parseRp($('budgetMax').value);
    if (!budgetMin) err('budgetMin', 'Isi budget minimal.');
    else if (budgetMin < 300000) err('budgetMin', 'Budget minimal Rp300.000.');
    if (!budgetMax) err('budgetMax', 'Isi budget maksimal.');
    else if (budgetMin && budgetMax < budgetMin) err('budgetMax', 'Harus lebih besar atau sama dengan budget minimal.');

    const deadline = val('deadline');
    if (!deadline) err('deadline', 'Pilih target tanggal selesai.');
    else if (deadline < $('deadline').min) err('deadline', 'Minimal 3 hari dari sekarang.');

    let referensi = '';
    if (val('referensi')) {
      referensi = SahlanUI.normalizeUrl(val('referensi'));
      if (!referensi) err('referensi', 'Link belum valid, cth. https://contoh.com');
    }

    if (errors.length) {
      errors.forEach(([el, msg]) => SahlanUI.setError(el, msg));
      SahlanUI.showAlert(alertBox, `Ada ${errors.length} isian yang perlu diperbaiki.`, 'error');
      const first = errors[0][0];
      first.closest('.field').scrollIntoView({ behavior: 'smooth', block: 'center' });
      first.focus({ preventScroll: true });
      return;
    }

    const fitur = [...form.querySelectorAll('input[name="fitur"]:checked')].map((c) => c.value);
    const project = SahlanData.createProject(user.id, {
      judul,
      kategori: val('kategori'),
      deskripsi,
      fitur,
      budgetMin,
      budgetMax,
      deadline,
      referensi,
    });

    $('submitBtn').disabled = true;
    $('submitBtn').textContent = 'Memposting...';
    location.href = 'proyek.html?id=' + encodeURIComponent(project.id) + '&created=1';
  });
})();
