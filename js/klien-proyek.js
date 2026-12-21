/* Sahlan – Detail Proyek & Penawaran (Klien) */
(() => {
  const user = SahlanApp.requireUser('klien');
  if (!user) return;
  SahlanApp.initTopbar(user);

  const { esc, rupiah, confirmDialog } = SahlanApp;
  const $ = (id) => document.getElementById(id);
  const root = $('detail');
  const alertBox = $('pageAlert');
  const projectId = SahlanApp.param('id');
  let sortBy = 'waktu';

  function notify(message, type = 'success') {
    SahlanUI.showAlert(alertBox, message, type);
    SahlanMotion.toTop();
  }

  // Posisi uang di tiap status
  const MONEY = {
    menunggu_pembayaran: 'Belum dibayar',
    dikerjakan: 'Disimpan Sahlan',
    direview: 'Disimpan Sahlan',
    selesai: 'Sudah dikirim ke programmer',
  };

  // ---- Komponen ----
  function offerCard(o, { selectable = false, selected = false, labels = [] } = {}) {
    const p = o.programmer;
    const sub = [
      SahlanApp.stars(p.rating),
      `${p.proyekSelesai} proyek selesai`,
      esc(p.kota),
    ].join(' · ');
    return `
      <article class="offer-card${selected ? ' is-selected' : ''}">
        <div class="offer-card__top">
          <span class="avatar">${SahlanUI.avatarImg(p.foto) || esc(SahlanUI.initials(p.nama))}</span>
          <div>
            <div class="offer-card__name">
              ${esc(p.nama)}
              ${p.terverifikasi ? '<span class="verified" title="Sudah dicek tim Sahlan">✓</span>' : ''}
              ${labels.map((l) => `<span class="badge badge--info" style="margin-left:4px">${l}</span>`).join('')}
            </div>
            <div class="offer-card__sub">${sub}</div>
          </div>
          <div class="offer-card__price">
            <strong>${rupiah(o.harga)}</strong>
            <small>Selesai dalam ${o.estimasiHari} hari</small>
          </div>
        </div>
        ${p.keahlian.length ? `<div class="tags" style="margin:0">${p.keahlian.map((k) => `<span class="tag">${esc(k)}</span>`).join('')}</div>` : ''}
        <p class="offer-card__msg">${esc(o.pesan)}</p>
        <div class="offer-card__actions">
          ${selected ? '<span class="badge badge--success">✓ Programmer terpilih</span>' : ''}
          ${selectable ? `<button type="button" class="btn btn--primary btn--sm" data-action="select" data-id="${esc(o.id)}">Pilih programmer ini</button>` : ''}
        </div>
      </article>`;
  }

  function statusPanel(p, chosen) {
    const name = chosen ? esc(chosen.programmer.nama) : 'programmer';
    switch (p.status) {
      case 'terbuka':
        return '';
      case 'menunggu_pembayaran':
        return `
          <div class="alert alert--warn" style="margin:0">
            <strong>Langkah berikutnya: bayar dulu</strong>
            <p style="margin-top:4px">Kamu milih <strong>${name}</strong> dengan harga <strong>${rupiah(chosen?.harga)}</strong>.
            Bayar ke Sahlan dulu ya, biar programmer bisa mulai kerja. Tenang, uangnya kami simpan dan baru dikirim ke programmer setelah kamu puas sama hasilnya.</p>
            <div class="offer-card__actions" style="justify-content:flex-start;margin-top:12px">
              <a class="btn btn--primary btn--sm" href="bayar.html?id=${encodeURIComponent(p.id)}">Bayar sekarang</a>
              <button type="button" class="btn btn--ghost btn--sm" data-action="unselect">Ganti programmer</button>
            </div>
          </div>`;
      case 'dikerjakan':
        return `<div class="alert alert--info" style="margin:0"><strong>Lagi dikerjakan sama ${name}.</strong>
          Uang ${rupiah(chosen?.harga)} aman disimpan Sahlan, dan baru dikirim ke programmer setelah kamu setuju sama hasilnya.
          ${p.revisi?.length ? `<p style="margin-top:8px"><strong>Revisi ke-${p.revisi.length} yang kamu minta:</strong> ${esc(p.revisi.at(-1).catatan)}</p>` : ''}
          <p class="demo-note">Mode demo: <button type="button" class="link-btn" data-action="simulate-work">anggap programmer sudah kirim hasil</button></p></div>`;
      case 'direview':
        return `<div class="alert alert--info" style="margin:0">
          <strong>${name} sudah kirim hasil kerjanya.</strong> Cek dulu, terus setujui atau minta revisi.
          ${p.hasil?.link ? `<p style="margin-top:8px"><a href="${esc(p.hasil.link)}" target="_blank" rel="noopener noreferrer" style="overflow-wrap:anywhere">${esc(p.hasil.link)}</a></p>` : ''}
          ${p.hasil ? `<p class="prose" style="margin-top:8px">"${esc(p.hasil.catatan)}"</p>` : ''}
          <div class="offer-card__actions" style="justify-content:flex-start;margin-top:14px">
            <button type="button" class="btn btn--primary btn--sm" data-action="approve">Setujui hasilnya</button>
            <button type="button" class="btn btn--ghost btn--sm" data-action="revise">Minta revisi</button>
          </div></div>`;
      case 'selesai': {
        const u = p.ulasan;
        return `<div class="alert alert--success" style="margin:0"><strong>Proyek selesai!</strong> Uangnya sudah dikirim ke ${name}.
          ${u ? `<p style="margin-top:6px">${esc(SahlanApp.reviewText(u))}</p>` : ''}</div>`;
      }
      case 'dibatalkan':
        return `<div class="alert alert--warn" style="margin:0"><strong>Proyek ini dibatalkan.</strong> Programmer sudah nggak bisa kirim penawaran lagi.</div>`;
      default:
        return '';
    }
  }

  function proposalsSection(p, proposals, chosen) {
    // Sudah memilih programmer → tampilkan yang terpilih saja
    if (chosen) {
      return `
        <section>
          <h2 class="section-title">Programmer terpilih</h2>
          ${offerCard(chosen, { selected: true })}
        </section>`;
    }
    if (p.status !== 'terbuka') return '';

    if (!proposals.length) {
      return `
        <section>
          <h2 class="section-title">Penawaran masuk</h2>
          <div class="empty">
            <h3>Belum ada penawaran</h3>
            <p>Biasanya programmer mulai kirim penawaran dalam 1×24 jam. Nanti muncul di sini.</p>
            <button type="button" class="btn btn--ghost" data-action="simulate">Simulasikan penawaran masuk</button>
            <p class="demo-note">Mode demo: menambahkan penawaran contoh, biar nggak perlu nunggu programmer.</p>
          </div>
        </section>`;
    }

    // Label pembanding
    const cheapest = proposals.reduce((a, b) => (b.harga < a.harga ? b : a));
    const fastest = proposals.reduce((a, b) => (b.estimasiHari < a.estimasiHari ? b : a));
    const best = proposals.reduce((a, b) => ((b.programmer.rating || 0) > (a.programmer.rating || 0) ? b : a));
    const labelsFor = (o) => {
      if (proposals.length < 2) return [];
      const l = [];
      if (o === cheapest) l.push('Termurah');
      if (o === fastest) l.push('Tercepat');
      if (o === best && o.programmer.rating) l.push('Rating tertinggi');
      return l;
    };

    const sorters = {
      waktu: (a, b) => a.createdAt.localeCompare(b.createdAt),
      harga: (a, b) => a.harga - b.harga,
      rating: (a, b) => (b.programmer.rating || 0) - (a.programmer.rating || 0),
      cepat: (a, b) => a.estimasiHari - b.estimasiHari,
    };
    const sorted = [...proposals].sort(sorters[sortBy]);
    const sortTab = (key, label) =>
      `<button type="button" class="tab${sortBy === key ? ' is-active' : ''}" data-sort="${key}">${label}</button>`;

    return `
      <section>
        <h2 class="section-title">Penawaran masuk (${proposals.length})</h2>
        <div class="tabs" aria-label="Urutkan penawaran">
          ${sortTab('waktu', 'Terbaru masuk')}${sortTab('harga', 'Termurah')}${sortTab('rating', 'Rating tertinggi')}${sortTab('cepat', 'Tercepat')}
        </div>
        <div class="offer-list">
          ${sorted.map((o) => offerCard(o, { selectable: true, labels: labelsFor(o) })).join('')}
        </div>
        <p class="demo-note">Mode demo: <button type="button" class="link-btn" data-action="simulate">tambah penawaran contoh</button></p>
      </section>`;
  }

  function deadlineNote(p) {
    if (p.status === 'selesai' || p.status === 'dibatalkan') return '';
    const d = SahlanApp.daysLeft(p.deadline);
    return d > 0 ? `${d} hari lagi` : d === 0 ? 'Hari ini' : 'Lewat deadline';
  }

  // ---- Render utama ----
  function render() {
    const p = projectId ? SahlanData.getProject(projectId) : null;
    if (!p || p.clientId !== user.id) {
      root.innerHTML = `
        <div class="empty">
          <h3>Proyek tidak ditemukan</h3>
          <p>Proyek ini mungkin sudah dihapus atau bukan milik akunmu.</p>
          <a class="btn btn--primary" href="dashboard.html">Kembali ke dashboard</a>
        </div>`;
      return;
    }

    const proposals = SahlanData.getProposals(p.id);
    const chosen = proposals.find((o) => o.id === p.selectedProposalId) || null;
    document.title = `${p.judul} · Sahlan`;

    root.innerHTML = `
      <div class="detail-head">
        ${SahlanApp.statusBadge(p.status)}
        <h1>${esc(p.judul)}</h1>
        <p class="detail-head__meta">${esc(p.kategori)} · Diposting ${SahlanApp.timeAgo(p.createdAt)}</p>
      </div>

      <div class="layout-2">
        <div style="display:grid;gap:24px;min-width:0">
          ${statusPanel(p, chosen)}

          <section class="card card--flat">
            <h2>Kebutuhanmu</h2>
            <p class="prose">${esc(p.deskripsi)}</p>
            ${p.fitur?.length ? `
              <p class="sub-title">Fitur yang dibutuhkan</p>
              <div class="tags">${p.fitur.map((f) => `<span class="tag">${esc(f)}</span>`).join('')}</div>` : ''}
            ${p.referensi ? `
              <p class="sub-title">Contoh website yang kamu suka</p>
              <a href="${esc(p.referensi)}" target="_blank" rel="noopener noreferrer" style="word-break:break-all">${esc(p.referensi)}</a>` : ''}
          </section>

          ${proposalsSection(p, proposals, chosen)}
        </div>

        <aside class="side-sticky">
          <div class="card card--flat">
            <h2>Ringkasan</h2>
            <dl class="meta-list">
              <div><dt>Status</dt><dd>${SahlanApp.statusBadge(p.status)}</dd></div>
              <div><dt>Budget</dt><dd>${rupiah(p.budgetMin)}<small>s/d ${rupiah(p.budgetMax)}</small></dd></div>
              <div><dt>Target selesai</dt><dd>${SahlanApp.date(p.deadline)}<small>${deadlineNote(p)}</small></dd></div>
              <div><dt>Penawaran</dt><dd>${proposals.length}</dd></div>
              ${chosen ? `<div><dt>Harga deal</dt><dd>${rupiah(chosen.harga)}</dd></div>` : ''}
              ${chosen && MONEY[p.status] ? `<div><dt>Uangmu</dt><dd>${MONEY[p.status]}${p.pembayaran ? `<small>${esc(p.pembayaran.metode)}, ${SahlanApp.dateTime(p.pembayaran.at)}</small>` : ''}</dd></div>` : ''}
            </dl>
          </div>
          ${p.status === 'terbuka' ? '<button type="button" class="btn btn--danger-ghost btn--block" data-action="cancel">Batalkan proyek</button>' : ''}
          <div class="alert alert--info" style="margin:0">
            <strong>Uangmu aman.</strong> Baru kami kirim ke programmer setelah kamu puas sama hasilnya.
          </div>
        </aside>
      </div>`;
    SahlanMotion.cards(root, '.offer-card');
  }

  // ---- Aksi ----
  root.addEventListener('click', async (e) => {
    const sortBtn = e.target.closest('[data-sort]');
    if (sortBtn) {
      sortBy = sortBtn.dataset.sort;
      render();
      return;
    }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'simulate') {
      const n = SahlanData.addSampleProposals(projectId);
      render();
      notify(n ? `${n} penawaran contoh ditambahkan (mode demo).` : 'Semua programmer contoh sudah mengirim penawaran.', 'info');
    }

    if (action === 'select') {
      const offer = SahlanData.getProposals(projectId).find((o) => o.id === btn.dataset.id);
      if (!offer) return;
      const ok = await confirmDialog({
        title: `Pilih ${offer.programmer.nama}?`,
        text: `Harganya ${rupiah(offer.harga)}, selesai dalam ${offer.estimasiHari} hari. Habis ini kamu tinggal bayar ke Sahlan (uangnya kami simpan dulu), dan penawaran lain otomatis ditutup.`,
        okText: 'Ya, pilih dia',
      });
      if (!ok) return;
      const result = SahlanData.selectProposal(projectId, offer.id);
      render();
      if (!result.ok) return notify(result.message, 'error');
      notify(`Kamu milih ${offer.programmer.nama}. Sekarang tinggal bayar biar proyeknya bisa mulai.`);
    }

    if (action === 'unselect') {
      const ok = await confirmDialog({
        title: 'Ganti programmer?',
        text: 'Pilihanmu dibatalkan dan proyek dibuka lagi buat penawaran.',
        okText: 'Ya, ganti',
      });
      if (!ok) return;
      const result = SahlanData.unselectProposal(projectId);
      render();
      if (!result.ok) return notify(result.message, 'error');
      notify('Oke, pilihanmu dibatalkan. Silakan pilih penawaran lain.', 'info');
    }

    if (action === 'cancel') {
      const ok = await confirmDialog({
        title: 'Batalkan proyek ini?',
        text: 'Proyek bakal ditutup dan programmer nggak bisa kirim penawaran lagi. Ini nggak bisa di-undo.',
        okText: 'Ya, batalkan',
        danger: true,
      });
      if (!ok) return;
      const result = SahlanData.cancelProject(projectId);
      render();
      if (!result.ok) return notify(result.message, 'error');
      notify('Proyek telah dibatalkan.', 'info');
    }

    if (action === 'simulate-work') {
      const deal = SahlanData.getDeal(SahlanData.getProject(projectId));
      const result = SahlanData.submitWork(projectId, deal?.programmerId, {
        link: '',
        catatan: 'Halo, pekerjaannya sudah selesai. Silakan dicek dulu, kalau ada yang kurang pas kabari ya.',
      });
      render();
      if (!result.ok) return notify(result.message, 'error');
      notify('Hasil kerja contoh sudah masuk (mode demo). Sekarang giliranmu ngecek.', 'info');
    }

    if (action === 'approve') {
      const deal = SahlanData.getDeal(SahlanData.getProject(projectId));
      $('approveForm').reset();
      SahlanUI.clearAll($('approveForm'));
      $('approveText').textContent = `Uang ${rupiah(deal.harga)} yang kami simpan bakal dikirim ke ${SahlanData.getProgrammer(deal.programmerId).nama}. Ini nggak bisa dibatalkan.`;
      $('approveModal').showModal();
    }

    if (action === 'revise') {
      $('reviseForm').reset();
      SahlanUI.clearAll($('reviseForm'));
      $('reviseModal').showModal();
      $('catatanRevisi').focus();
    }
  });

  // ---- Form setujui & minta revisi ----
  [$('approveModal'), $('reviseModal')].forEach((modal) => {
    modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
    modal.addEventListener('input', (e) => SahlanUI.clearError(e.target));
  });

  $('approveForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const picked = e.target.querySelector('[name="rating"]:checked');
    if (!picked) {
      const first = e.target.querySelector('[name="rating"]');
      SahlanUI.setError(first, 'Pilih nilainya dulu ya.');
      first.focus();
      return;
    }
    const result = SahlanData.approveWork(projectId, { rating: Number(picked.value), komentar: $('komentar').value.trim() });
    $('approveModal').close();
    render();
    if (!result.ok) return notify(result.message, 'error');
    notify('Proyek selesai! Uangnya sudah dikirim ke programmer (simulasi). Makasih ulasannya.');
  });

  $('reviseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const catatan = $('catatanRevisi').value.trim();
    if (catatan.length < 10) {
      SahlanUI.setError($('catatanRevisi'), 'Tulis minimal 10 huruf biar programmer paham.');
      $('catatanRevisi').focus();
      return;
    }
    const result = SahlanData.requestRevision(projectId, catatan);
    $('reviseModal').close();
    render();
    if (!result.ok) return notify(result.message, 'error');
    notify('Permintaan revisi sudah dikirim. Uangmu tetap kami simpan.', 'info');
  });

  render();

  if (SahlanApp.param('paid')) {
    notify('Pembayaran berhasil (simulasi)! Uangmu kami simpan, dan programmer sudah bisa mulai kerja.');
    history.replaceState(null, '', 'proyek.html?id=' + encodeURIComponent(projectId));
  }
  if (SahlanApp.param('created')) {
    notify('Proyek berhasil diposting! Tunggu ya, programmer bakal mulai kirim penawaran.');
    history.replaceState(null, '', 'proyek.html?id=' + encodeURIComponent(projectId));
  }
})();
