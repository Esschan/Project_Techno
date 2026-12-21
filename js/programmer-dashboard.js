/* Sahlan – Dashboard Programmer */
(() => {
  let user = SahlanApp.requireUser('programmer');
  if (!user) return;
  SahlanApp.initTopbar(user);

  const { esc, rupiah, parseRp, formatRp } = SahlanApp;
  const $ = (id) => document.getElementById(id);

  // ---- Sapaan ----
  const isVerified = () => user.status === 'terverifikasi';
  $('greeting').textContent = `Halo, ${user.nama.split(' ')[0]}!`;
  $('subGreeting').textContent = [user.statusProgrammer, user.kota].filter(Boolean).join(' · ');

  function notify(message, type = 'success') {
    SahlanUI.showAlert($('pageAlert'), message, type);
    SahlanMotion.toTop();
  }

  if (SahlanApp.param('welcome')) {
    SahlanUI.showAlert($('pageAlert'), 'Akun berhasil dibuat! Hasil karyamu lagi dicek sama tim Sahlan.', 'success');
  }

  // ---- Data ----
  const lists = {};

  // Ambil ulang semua data dan isi angka ringkasan. Dipanggil lagi tiap ada perubahan.
  function refresh() {
    const offers = SahlanData.getProposalsByProgrammer(user.id);
    const won = offers.filter((o) => o.hasil === 'terpilih');
    lists.cari = SahlanData.getOpenProjectsFor(user.id);
    lists.penawaran = offers;
    lists.berjalan = won.filter((o) => o.project.status !== 'selesai');
    lists.selesai = won.filter((o) => o.project.status === 'selesai');
    // Klien sudah bayar, uangnya masih disimpan Sahlan
    const held = lists.berjalan.filter((o) => o.project.status !== 'menunggu_pembayaran');

    $('statRunning').textContent = lists.berjalan.length;
    $('statWaiting').textContent = offers.filter((o) => o.hasil === 'menunggu').length;
    $('statHeld').textContent = SahlanApp.rupiahShort(held.reduce((sum, o) => sum + o.harga, 0));
    $('verifyBadge').textContent = isVerified() ? '✔ Sudah dicek' : 'Lagi dicek tim Sahlan';
    $('verifyBadge').className = 'badge ' + (isVerified() ? 'badge--success' : 'badge--warn');
    renderProfile();
    render();
  }

  // ---- Profil ----
  function renderProfile() {
    const profile = SahlanData.getProgrammer(user.id);
    $('statRating').innerHTML = profile.rating == null ? '–' : `<span class="star">★</span> ${profile.rating.toFixed(1)}`;
    const rows = [
      ['Proyek selesai', String(profile.proyekSelesai)],
      ['Pengalaman', user.pengalaman],
      ['Email', user.email],
      ['WhatsApp', user.whatsapp],
      ['Portofolio', user.portofolio],
    ];
    $('profile').innerHTML = rows
      .map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value || '-')}</dd></div>`)
      .join('');
  }
  $('skills').innerHTML = (user.keahlian || []).map((k) => `<span class="tag">${esc(k)}</span>`).join('');

  // ---- Komponen ----
  const STATUS_LABEL = {
    menunggu_pembayaran: ['Nunggu klien bayar', 'warn'],
    dikerjakan: ['Lagi kamu kerjakan', 'primary'],
    direview: ['Lagi dicek klien', 'purple'],
    selesai: ['Selesai', 'success'],
  };
  const badge = ([label, type]) => `<span class="badge badge--${type}">${label}</span>`;

  function deadlineText(p) {
    const d = SahlanApp.daysLeft(p.deadline);
    return d > 0 ? `Deadline ${d} hari lagi` : d === 0 ? 'Deadline hari ini' : 'Lewat deadline';
  }

  // Tiap daftar diubah ke bentuk yang sama, dipakai buat kartu kotak dan jendela detail:
  // { id, project, client, badge, note, price, info, foot, extra, action }
  const myOffer = (o) => `
    <p class="sub-title">Penawaranmu</p>
    <p class="offer-card__msg">${esc(o.pesan)}</p>`;

  function openItem(p) {
    const n = SahlanData.countProposals(p.id);
    return {
      id: p.id,
      project: p,
      client: p.client,
      badge: SahlanApp.statusBadge(p.status),
      note: SahlanApp.timeAgo(p.createdAt),
      price: SahlanApp.budgetRange(p.budgetMin, p.budgetMax),
      info: deadlineText(p),
      foot: n ? `${n} penawaran` : 'Belum ada penawaran',
      extra: isVerified() ? '' : `
        <div class="alert alert--warn detail__note">
          Kamu bisa kirim penawaran setelah akunmu dicek tim Sahlan.
          <p class="demo-note" style="margin-top:6px">Mode demo: <button type="button" class="link-btn" data-action="verify">anggap sudah dicek</button></p>
        </div>`,
      action: isVerified()
        ? `<button type="button" class="btn btn--primary" data-action="offer" data-id="${esc(p.id)}">Kirim penawaran</button>` : '',
    };
  }

  const offerItem = (o) => ({
    id: o.id,
    project: o.project,
    client: o.client,
    badge: badge({
      menunggu: ['Nunggu jawaban', 'info'],
      terpilih: ['Kamu kepilih', 'success'],
      tidak_terpilih: ['Nggak kepilih', 'muted'],
    }[o.hasil]),
    note: SahlanApp.timeAgo(o.createdAt),
    price: rupiah(o.harga),
    info: `Selesai dalam ${o.estimasiHari} hari`,
    extra: myOffer(o),
    action: o.hasil === 'menunggu'
      ? `<button type="button" class="btn btn--danger-ghost" data-action="withdraw" data-id="${esc(o.id)}">Tarik penawaran</button>` : '',
  });

  // Rincian uang yang diterima programmer
  function moneyNote(o, label) {
    const { komisi, diterima } = SahlanData.splitPayment(o.harga);
    return `
      <p class="sub-title">Bayaranmu</p>
      <p>${label} <strong>${rupiah(diterima)}</strong> <span class="muted">(${rupiah(o.harga)} dipotong komisi Sahlan ${rupiah(komisi)})</span></p>`;
  }

  // Langkah berikutnya sesuai status proyek
  function nextStep(p) {
    if (p.status === 'menunggu_pembayaran') {
      return `<div class="alert alert--warn detail__note"><strong>Jangan mulai kerja dulu.</strong> Tunggu klien bayar ke Sahlan, biar bayaranmu aman.</div>`;
    }
    if (p.status === 'dikerjakan') {
      const revisi = p.revisi?.at(-1);
      return revisi
        ? `<div class="alert alert--warn detail__note"><strong>Klien minta revisi (ke-${p.revisi.length}):</strong> ${esc(revisi.catatan)}</div>` : '';
    }
    return `
      <div class="alert alert--info detail__note">
        <strong>Hasilmu lagi dicek klien.</strong> Uangnya dikirim ke kamu setelah klien setuju.
        ${p.hasil?.link ? `<p style="margin-top:6px"><a href="${esc(p.hasil.link)}" target="_blank" rel="noopener noreferrer" style="overflow-wrap:anywhere">${esc(p.hasil.link)}</a></p>` : ''}
        ${SahlanData.isSampleClient(p.clientId) ? `<p class="demo-note">Mode demo: <button type="button" class="link-btn" data-action="simulate-approve" data-id="${esc(p.id)}">anggap klien sudah setuju</button></p>` : ''}
      </div>`;
  }

  function runningItem(o) {
    const p = o.project;
    const nRevisi = p.revisi?.length || 0;
    return {
      id: o.id,
      project: p,
      client: o.client,
      badge: badge(STATUS_LABEL[p.status]),
      note: nRevisi && p.status === 'dikerjakan' ? `Revisi ke-${nRevisi}` : '',
      price: rupiah(o.harga),
      info: deadlineText(p),
      extra: nextStep(p) + myOffer(o) + moneyNote(o, 'Kamu bakal terima'),
      action: p.status === 'dikerjakan'
        ? `<button type="button" class="btn btn--primary" data-action="work" data-id="${esc(o.id)}">${nRevisi ? 'Kirim hasil revisi' : 'Kirim hasil kerja'}</button>` : '',
    };
  }

  function doneItem(o) {
    const u = o.project.ulasan;
    return {
      id: o.id,
      project: o.project,
      client: o.client,
      badge: badge(STATUS_LABEL.selesai),
      note: '',
      price: rupiah(o.harga),
      info: u ? `Rating ${u.rating} dari 5` : 'Belum ada ulasan',
      extra: (u ? `
        <p class="sub-title">Ulasan klien</p>
        <p class="offer-card__msg">${esc(SahlanApp.reviewText(u))}</p>` : '') + moneyNote(o, 'Sudah dikirim ke kamu'),
      action: '',
    };
  }

  const clientName = (c) => `<strong>${esc(c.namaUsaha)}</strong>, ${esc(c.kota)}`;

  // Kartu kotak. Klik di mana aja buat buka detail; tombol di judul buat pengguna keyboard.
  const boxHTML = (item) => `
    <article class="project-box project-box--open" data-open="${esc(item.id)}">
      <div class="project-box__top">${item.badge}<span>${item.note}</span></div>
      <h3 class="project-box__title"><button type="button" aria-haspopup="dialog">${esc(item.project.judul)}</button></h3>
      <p class="project-box__kategori">${esc(item.project.kategori)}</p>
      <div class="project-box__info"><strong>${item.price}</strong><span>${item.info}</span></div>
      <div class="project-box__foot">
        <span>${clientName(item.client)}</span>
        ${item.foot ? `<span>${item.foot}</span>` : ''}
      </div>
    </article>`;

  // ---- Jendela detail ----
  const detail = $('detailModal');

  function openDetail(item) {
    const p = item.project;
    $('detailBody').innerHTML = `
      <div class="project-box__top">${item.badge}<span>${item.note}</span></div>
      <h3 id="detailTitle" tabindex="-1" autofocus>${esc(p.judul)}</h3>
      <p class="detail__sub">${esc(p.kategori)} · ${clientName(item.client)}</p>
      <div class="project-box__info detail__info"><strong>${item.price}</strong><span>${item.info}</span></div>
      <p class="sub-title">Kebutuhan klien</p>
      <p class="prose">${esc(p.deskripsi)}</p>
      ${p.fitur?.length ? `<div class="tags">${p.fitur.map((f) => `<span class="tag">${esc(f)}</span>`).join('')}</div>` : ''}
      ${item.extra}`;
    $('detailActions').innerHTML = `<button type="button" class="btn btn--ghost" data-action="close">Tutup</button>${item.action}`;
    detail.showModal();
    detail.scrollTop = 0;
  }

  // ---- Tab ----
  const TABS = {
    cari: { label: 'Proyek buat kamu', item: openItem,
      empty: ['Belum ada proyek baru', 'Kalau ada UMKM yang posting proyek, munculnya di sini.'] },
    penawaran: { label: 'Penawaranmu', item: offerItem,
      empty: ['Belum ada penawaran', 'Penawaran yang kamu kirim ke klien bakal muncul di sini.'] },
    berjalan: { label: 'Lagi jalan', item: runningItem,
      empty: ['Belum ada proyek yang jalan', 'Kalau penawaranmu dipilih klien, proyeknya muncul di sini.'] },
    selesai: { label: 'Selesai', item: doneItem,
      empty: ['Belum ada proyek selesai', 'Proyek yang sudah beres dan ulasan klien bakal muncul di sini.'] },
  };
  let current = 'cari';
  let items = []; // isi tab yang lagi dibuka

  function render() {
    $('tabs').innerHTML = Object.entries(TABS).map(([key, t]) => `
      <button type="button" class="tab${key === current ? ' is-active' : ''}" aria-pressed="${key === current}" data-tab="${key}">
        ${t.label}<span class="tab__count">${lists[key].length}</span></button>`).join('');

    const t = TABS[current];
    items = lists[current].map(t.item);
    $('projectList').innerHTML = items.length
      ? items.map(boxHTML).join('')
      : `<div class="empty"><h3>${t.empty[0]}</h3><p style="margin-bottom:0">${t.empty[1]}</p></div>`;
    $('listNote').hidden = !items.length;
    $('listNote').textContent = current === 'cari'
      ? 'Klik kartunya buat lihat detail dan kirim penawaran.'
      : 'Klik kartunya buat lihat detail.';
    SahlanMotion.cards($('projectList'), '.project-box, .empty');
  }

  $('tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    current = btn.dataset.tab;
    render();
    $('tabs').querySelector('.is-active').focus();
  });

  // ---- Form kirim penawaran ----
  const modal = $('offerModal');
  const form = $('offerForm');
  let target = null; // proyek yang lagi ditawar

  function updateHints() {
    const harga = parseRp($('harga').value);
    const hari = parseRp($('estimasiHari').value);
    const sisa = SahlanApp.daysLeft(target.deadline);
    const overBudget = harga > target.budgetMax;
    const tooLong = hari > sisa;
    $('hargaHint').textContent = overBudget
      ? 'Di atas budget klien. Boleh, tapi jelasin alasannya di pesan.'
      : `Budget klien ${SahlanApp.budgetRange(target.budgetMin, target.budgetMax)}.`;
    $('hargaHint').classList.toggle('is-warn', overBudget);
    $('hariHint').textContent = tooLong
      ? `Lewat dari target klien (${sisa > 0 ? sisa + ' hari lagi' : SahlanApp.date(target.deadline)}).`
      : `Target klien ${sisa} hari lagi.`;
    $('hariHint').classList.toggle('is-warn', tooLong);
    $('pesanCounter').textContent = `${$('pesan').value.length}/500`;
  }

  function openForm(project) {
    target = project;
    form.reset();
    SahlanUI.clearAll(form);
    SahlanUI.hideAlert($('offerAlert'));
    $('offerInfo').textContent = `${project.judul} · ${project.client.namaUsaha}`;
    updateHints();
    modal.showModal();
    $('harga').focus();
  }

  $('harga').addEventListener('input', (e) => (e.target.value = formatRp(parseRp(e.target.value))));
  $('estimasiHari').addEventListener('input', (e) => (e.target.value = e.target.value.replace(/\D/g, '')));
  form.addEventListener('input', (e) => {
    SahlanUI.clearError(e.target);
    SahlanUI.hideAlert($('offerAlert'));
    updateHints();
  });
  $('offerCancel').addEventListener('click', () => modal.close());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    SahlanUI.clearAll(form);
    const harga = parseRp($('harga').value);
    const estimasiHari = parseRp($('estimasiHari').value);
    const pesan = $('pesan').value.trim();

    const errors = [];
    if (!harga) errors.push([$('harga'), 'Isi harga yang kamu tawarkan.']);
    else if (harga < 100000) errors.push([$('harga'), 'Harga minimal Rp100.000.']);
    if (!estimasiHari) errors.push([$('estimasiHari'), 'Isi berapa hari pengerjaannya.']);
    else if (estimasiHari > 365) errors.push([$('estimasiHari'), 'Maksimal 365 hari.']);
    if (pesan.length < 30) errors.push([$('pesan'), 'Tulis pesan minimal 30 huruf biar klien yakin.']);
    if (errors.length) {
      errors.forEach(([el, msg]) => SahlanUI.setError(el, msg));
      errors[0][0].focus();
      return;
    }

    const result = SahlanData.createProposal(target.id, user.id, { harga, estimasiHari, pesan });
    if (!result.ok) {
      SahlanUI.showAlert($('offerAlert'), result.message, 'error');
      return;
    }
    modal.close();
    current = 'penawaran';
    refresh();
    notify(`Penawaranmu sudah dikirim ke ${target.client.namaUsaha}. Tinggal tunggu jawabannya.`);
  });

  // ---- Form kirim hasil kerja ----
  const workModal = $('workModal');
  const workForm = $('workForm');
  let workProjectId = null;

  workForm.addEventListener('input', (e) => SahlanUI.clearError(e.target));
  $('workCancel').addEventListener('click', () => workModal.close());

  workForm.addEventListener('submit', (e) => {
    e.preventDefault();
    SahlanUI.clearAll(workForm);
    const link = SahlanUI.normalizeUrl($('linkHasil').value);
    const catatan = $('catatanHasil').value.trim();
    const errors = [];
    if (!link) errors.push([$('linkHasil'), 'Isi link yang benar, cth. https://websiteklien.com']);
    if (catatan.length < 10) errors.push([$('catatanHasil'), 'Tulis catatan minimal 10 huruf.']);
    if (errors.length) {
      errors.forEach(([el, msg]) => SahlanUI.setError(el, msg));
      errors[0][0].focus();
      return;
    }
    const result = SahlanData.submitWork(workProjectId, user.id, { link, catatan });
    workModal.close();
    refresh();
    notify(result.ok ? 'Hasil kerjamu sudah dikirim. Tinggal tunggu klien ngecek.' : result.message, result.ok ? 'success' : 'error');
  });

  $('projectList').addEventListener('click', (e) => {
    const box = e.target.closest('[data-open]');
    if (box) openDetail(items.find((item) => item.id === box.dataset.open));
  });

  // ---- Tombol di jendela detail ----
  detail.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action !== 'withdraw') detail.close(); // "tarik" nunggu konfirmasi dulu

    if (action === 'offer') openForm(lists.cari.find((p) => p.id === id));

    if (action === 'work') {
      const { project } = lists.berjalan.find((o) => o.id === id);
      workProjectId = project.id;
      workForm.reset();
      SahlanUI.clearAll(workForm);
      $('workInfo').textContent = project.judul;
      $('linkHasil').value = project.hasil?.link || '';
      workModal.showModal();
      $('linkHasil').focus();
    }

    if (action === 'simulate-approve') {
      const result = SahlanData.approveWork(id, { rating: 5, komentar: 'Hasilnya sesuai yang kami minta. Makasih!' });
      if (result.ok) current = 'selesai';
      refresh();
      notify(result.ok ? 'Klien setuju (mode demo). Bayaranmu sudah dikirim.' : result.message, result.ok ? 'success' : 'error');
    }

    if (action === 'verify') {
      user = SahlanAuth.updateUser(user.id, { status: 'terverifikasi' });
      refresh();
      notify('Akunmu dianggap sudah dicek (mode demo). Sekarang kamu bisa kirim penawaran.');
    }

    if (action === 'withdraw') {
      const offer = lists.penawaran.find((o) => o.id === id);
      const ok = await SahlanApp.confirmDialog({
        title: 'Tarik penawaran ini?',
        text: `Penawaranmu buat "${offer.project.judul}" bakal dihapus. Kamu masih bisa kirim lagi selama proyeknya terbuka.`,
        okText: 'Ya, tarik',
        danger: true,
      });
      if (!ok) return;
      detail.close();
      const result = SahlanData.withdrawProposal(id, user.id);
      refresh();
      notify(result.ok ? 'Penawaranmu sudah ditarik.' : result.message, result.ok ? 'info' : 'error');
    }
  });

  refresh();
})();
