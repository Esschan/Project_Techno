/* Sahlan – Dashboard Klien */
(() => {
  const user = SahlanApp.requireUser('klien');
  if (!user) return;
  SahlanApp.initTopbar(user);

  const { esc } = SahlanApp;
  const $ = (id) => document.getElementById(id);

  // ---- Sapaan ----
  $('greeting').textContent = `Halo, ${user.nama.split(' ')[0]}!`;
  $('subGreeting').textContent = [user.namaUsaha, user.kota].filter(Boolean).join(' · ');

  if (SahlanApp.param('welcome')) {
    SahlanUI.showAlert($('pageAlert'), 'Akun berhasil dibuat! Yuk posting proyek pertamamu.', 'success');
  }

  // ---- Data ----
  const projects = SahlanData.getProjectsByClient(user.id);
  const groupOf = (p) => SahlanData.STATUS[p.status]?.group || 'terbuka';
  const inGroup = (g) => projects.filter((p) => groupOf(p) === g);

  const openProjects = inGroup('terbuka');
  $('statOpen').textContent = openProjects.length;
  $('statRunning').textContent = inGroup('berjalan').length;
  $('statDone').textContent = inGroup('selesai').length;
  $('statOffers').textContent = openProjects.reduce((sum, p) => sum + SahlanData.countProposals(p.id), 0);

  // ---- Tab filter ----
  const FILTERS = [
    ['semua', 'Semua'],
    ['terbuka', 'Terbuka'],
    ['berjalan', 'Berjalan'],
    ['selesai', 'Selesai'],
    ['dibatalkan', 'Dibatalkan'],
  ];
  let current = 'semua';

  function renderTabs() {
    $('tabs').innerHTML = FILTERS.map(([key, label]) => {
      const count = key === 'semua' ? projects.length : inGroup(key).length;
      if (key === 'dibatalkan' && !count) return '';
      const active = key === current;
      return `<button type="button" class="tab${active ? ' is-active' : ''}" role="tab" aria-selected="${active}" data-filter="${key}">
        ${label}<span class="tab__count">${count}</span></button>`;
    }).join('');
  }

  $('tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    current = btn.dataset.filter;
    renderTabs();
    renderList();
  });

  // ---- Daftar proyek ----
  function sideInfo(p) {
    if (p.status === 'terbuka') {
      const n = SahlanData.countProposals(p.id);
      return n ? `<strong>${n} penawaran</strong>` : 'Belum ada penawaran';
    }
    if (p.selectedProposalId) {
      const chosen = SahlanData.getProposals(p.id).find((o) => o.id === p.selectedProposalId);
      if (chosen) return `Programmer: <strong>${esc(chosen.programmer.nama)}</strong>`;
    }
    return '';
  }

  function deadlineText(p) {
    if (p.status === 'selesai' || p.status === 'dibatalkan') return 'Deadline ' + SahlanApp.date(p.deadline);
    const d = SahlanApp.daysLeft(p.deadline);
    if (d > 0) return `Deadline ${d} hari lagi`;
    if (d === 0) return 'Deadline hari ini';
    return 'Lewat deadline';
  }

  function itemHTML(p) {
    return `
      <a class="project-box" href="proyek.html?id=${encodeURIComponent(p.id)}">
        <div class="project-box__top">
          ${SahlanApp.statusBadge(p.status)}
          <span>${SahlanApp.timeAgo(p.createdAt)}</span>
        </div>
        <h3 class="project-box__title">${esc(p.judul)}</h3>
        <p class="project-box__kategori">${esc(p.kategori)}</p>
        <div class="project-box__info">
          <strong>${SahlanApp.budgetRange(p.budgetMin, p.budgetMax)}</strong>
          <span>${deadlineText(p)}</span>
        </div>
        <div class="project-box__foot">${sideInfo(p) || '&nbsp;'}</div>
      </a>`;
  }

  function renderList() {
    fillList();
    SahlanMotion.cards($('projectList'), '.project-box, .empty');
  }

  function fillList() {
    const list = current === 'semua' ? projects : inGroup(current);

    if (!projects.length) {
      $('projectList').innerHTML = `
        <div class="empty">
          <h3>Belum ada proyek</h3>
          <p>Ceritain kamu butuh apa buat usahamu. Nanti programmer yang sudah dicek bakal kasih penawaran harga dan berapa lama pengerjaannya.</p>
          <a class="btn btn--primary" href="buat-proyek.html">+ Posting proyek pertama</a>
        </div>`;
      return;
    }
    if (!list.length) {
      $('projectList').innerHTML = `<div class="empty"><p style="margin:0">Tidak ada proyek dengan status ini.</p></div>`;
      return;
    }
    $('projectList').innerHTML = list.map(itemHTML).join('');
  }

  renderTabs();
  renderList();
})();
