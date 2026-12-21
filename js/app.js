/* =========================================================
   Sahlan – Helper halaman aplikasi (setelah login)
   Butuh: auth.js, ui.js, data.js
   ========================================================= */

const SahlanApp = {
  // Pastikan sudah login dengan peran yang benar
  requireUser(role, base = '../') {
    const user = SahlanAuth.currentUser();
    if (!user) {
      location.replace(base + 'login.html');
      return null;
    }
    if (role && user.role !== role) {
      location.replace(base + SahlanAuth.dashboardPath(user.role));
      return null;
    }
    return user;
  },

  // Isi topbar: avatar (klik buat ganti foto), nama, menu aktif, tombol keluar
  initTopbar(user, base = '../') {
    const avatars = document.querySelectorAll('[data-avatar]');
    const renderAvatars = () => avatars.forEach((el) => SahlanUI.setAvatar(el, user));
    renderAvatars();
    avatars.forEach((el) => el.addEventListener('click', () => SahlanFoto.open(user, renderAvatars)));
    document.querySelectorAll('[data-user]').forEach((el) => {
      el.textContent = user[el.dataset.user] || '-';
    });
    const page = document.body.dataset.page;
    document.querySelectorAll('[data-nav]').forEach((a) => {
      if (a.dataset.nav === page) a.classList.add('is-active');
    });
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
      SahlanAuth.logout();
      location.href = base + 'login.html?logout=1';
    });
  },

  // Escape teks sebelum dimasukkan ke HTML
  esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
  },

  rupiah(n) {
    return 'Rp' + Number(n || 0).toLocaleString('id-ID');
  },

  // 2500000 → "Rp2,5 jt"
  rupiahShort(n) {
    n = Number(n || 0);
    if (n >= 1e6) return 'Rp' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
    if (n >= 1e3) return 'Rp' + (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' rb';
    return SahlanApp.rupiah(n);
  },

  budgetRange(min, max) {
    if (!max || min === max) return SahlanApp.rupiahShort(min);
    return SahlanApp.rupiahShort(min) + ' – ' + SahlanApp.rupiahShort(max).replace('Rp', '');
  },

  date(value) {
    if (!value) return '-';
    const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + 'T00:00:00') : new Date(value);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  timeAgo(value) {
    const diff = (Date.now() - new Date(value).getTime()) / 1000;
    if (diff < 60) return 'baru saja';
    if (diff < 3600) return Math.floor(diff / 60) + ' menit lalu';
    if (diff < 86400) return Math.floor(diff / 3600) + ' jam lalu';
    if (diff < 86400 * 30) return Math.floor(diff / 86400) + ' hari lalu';
    return SahlanApp.date(value);
  },

  // Sisa hari menuju tanggal (YYYY-MM-DD)
  daysLeft(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr + 'T00:00:00');
    return Math.round((target - today) / 86400000);
  },

  statusBadge(status) {
    const s = SahlanData.STATUS[status] || { label: status, badge: 'muted' };
    return `<span class="badge badge--${s.badge}">${SahlanApp.esc(s.label)}</span>`;
  },

  stars(rating) {
    return rating == null ? '<span class="muted">Baru</span>' : `<span class="star">★</span> ${rating.toFixed(1)}`;
  },

  // Tanggal + jam, cth. "19 Des 2026, 14.30"
  dateTime(value) {
    return new Date(value).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  },

  // Ulasan klien: bintang + komentar (kalau ada)
  reviewText(u) {
    return '★'.repeat(u.rating) + (u.komentar ? ` "${u.komentar}"` : '');
  },

  // "1.500.000" ↔ 1500000
  parseRp(text) {
    return Number(String(text).replace(/\D/g, '')) || 0;
  },
  formatRp(n) {
    return n ? n.toLocaleString('id-ID') : '';
  },

  // Dialog konfirmasi. Butuh <dialog id="confirmModal"> di halaman. Hasilnya Promise<boolean>.
  confirmDialog({ title, text, okText = 'Ya', danger = false }) {
    const $ = (id) => document.getElementById(id);
    const modal = $('confirmModal');
    if (typeof modal.showModal !== 'function') return Promise.resolve(window.confirm(title + '\n\n' + text));
    return new Promise((resolve) => {
      $('modalTitle').textContent = title;
      $('modalText').textContent = text;
      const ok = $('modalOk');
      ok.textContent = okText;
      ok.className = 'btn ' + (danger ? 'btn--danger' : 'btn--primary');
      const done = (value) => {
        ok.onclick = $('modalCancel').onclick = modal.oncancel = null;
        modal.close();
        resolve(value);
      };
      ok.onclick = () => done(true);
      $('modalCancel').onclick = () => done(false);
      modal.oncancel = (e) => {
        e.preventDefault();
        done(false);
      };
      modal.showModal();
    });
  },

  param(name) {
    return new URLSearchParams(location.search).get(name);
  },
};
