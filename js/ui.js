/* =========================================================
   Sahlan – Helper UI form
   ========================================================= */

const SahlanUI = {
  setError(input, message) {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.add('has-error');
    const el = field.querySelector('.field__error');
    if (el) el.textContent = message;
    input.setAttribute('aria-invalid', 'true');
  },

  clearError(input) {
    const field = input && input.closest && input.closest('.field');
    if (!field) return;
    field.classList.remove('has-error');
    field.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
  },

  clearAll(form) {
    form.querySelectorAll('.field.has-error').forEach((f) => f.classList.remove('has-error'));
    form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
  },

  showAlert(el, message, type = 'error') {
    el.className = 'alert alert--' + type;
    el.textContent = message;
    el.hidden = false;
  },

  hideAlert(el) {
    el.hidden = true;
  },

  initPasswordToggles(root = document) {
    root.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      const input = document.getElementById(btn.dataset.togglePassword);
      if (!input) return;
      btn.addEventListener('click', () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Sembunyikan' : 'Lihat';
        btn.setAttribute('aria-pressed', String(show));
      });
    });
  },

  isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  },

  // Tambah https:// bila belum ada, kembalikan null jika tidak valid
  normalizeUrl(value) {
    let v = String(value || '').trim();
    if (!v) return null;
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    try {
      const url = new URL(v);
      return url.hostname.includes('.') ? url.href : null;
    } catch {
      return null;
    }
  },

  // Foto profil jadi <img>, atau '' kalau belum ada foto
  avatarImg(foto) {
    return /^data:image\/jpeg;base64,[\w+/=]+$/.test(foto || '') ? `<img src="${foto}" alt="">` : '';
  },

  // Isi lingkaran avatar: foto kalau ada, kalau nggak ada pakai inisial nama
  setAvatar(el, { nama, foto }) {
    const img = SahlanUI.avatarImg(foto);
    if (img) el.innerHTML = img;
    else el.textContent = SahlanUI.initials(nama);
  },

  initials(name) {
    return String(name || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  },
};
