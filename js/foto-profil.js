/* =========================================================
   Sahlan – Ganti foto profil
   Butuh: auth.js, ui.js
   Foto dipotong jadi kotak dan dikecilkan di browser, lalu disimpan
   di data akun (localStorage). Versi produksi: simpan di server.
   ========================================================= */

const SahlanFoto = (() => {
  const SIZE = 320; // ukuran hasil, dalam piksel
  const MAX_MB = 15;
  const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  let modal, el, ctx, user, onChange;
  let photo = null; // foto baru yang lagi diatur: { img, zoom, x, y }

  function build() {
    modal = document.createElement('dialog');
    modal.className = 'modal foto-modal';
    modal.setAttribute('aria-labelledby', 'fotoTitle');
    modal.innerHTML = `
      <h3 id="fotoTitle">Foto profil</h3>
      <p data-el="info"></p>
      <div class="alert" role="alert" data-el="alert" hidden></div>
      <div class="foto-modal__view">
        <span class="avatar foto-modal__now" data-el="now"></span>
        <canvas class="foto-modal__canvas" data-el="canvas" width="${SIZE}" height="${SIZE}" tabindex="0" role="img"
          aria-label="Foto barumu. Geser dengan mouse, jari, atau tombol panah."></canvas>
      </div>
      <label class="foto-modal__zoom" data-el="zoomRow">
        <span>Perbesar</span>
        <input type="range" min="1" max="3" step="0.01" value="1" data-el="zoom">
      </label>
      <input type="file" accept="${TYPES.join(',')}" data-el="file" aria-label="Pilih foto" hidden>
      <div class="modal__actions">
        <button type="button" class="btn btn--danger-ghost btn--sm" data-el="remove">Hapus foto</button>
        <button type="button" class="btn btn--ghost btn--sm" data-el="cancel">Batal</button>
        <button type="button" class="btn btn--sm" data-el="pick"></button>
        <button type="button" class="btn btn--primary btn--sm" data-el="save">Simpan</button>
      </div>`;
    document.body.append(modal);

    el = {};
    modal.querySelectorAll('[data-el]').forEach((node) => (el[node.dataset.el] = node));
    ctx = el.canvas.getContext('2d');

    el.pick.addEventListener('click', () => el.file.click());
    el.file.addEventListener('change', () => {
      const file = el.file.files[0];
      el.file.value = ''; // supaya file yang sama bisa dipilih lagi
      if (file) load(file);
    });
    el.cancel.addEventListener('click', () => modal.close());
    el.save.addEventListener('click', () => store(el.canvas.toDataURL('image/jpeg', 0.85)));
    el.remove.addEventListener('click', () => store(null));
    el.zoom.addEventListener('input', () => zoomTo(Number(el.zoom.value)));

    // Geser foto pakai mouse / jari
    let last = null;
    el.canvas.addEventListener('pointerdown', (e) => {
      last = e;
      el.canvas.setPointerCapture(e.pointerId);
    });
    el.canvas.addEventListener('pointermove', (e) => {
      if (!last) return;
      const ratio = SIZE / el.canvas.clientWidth;
      move((e.clientX - last.clientX) * ratio, (e.clientY - last.clientY) * ratio);
      last = e;
    });
    ['pointerup', 'pointercancel'].forEach((type) => el.canvas.addEventListener(type, () => (last = null)));

    // Geser foto pakai tombol panah
    const ARROWS = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    el.canvas.addEventListener('keydown', (e) => {
      if (!ARROWS[e.key]) return;
      e.preventDefault();
      move(...ARROWS[e.key]);
    });
  }

  const showError = (message) => SahlanUI.showAlert(el.alert, message, 'error');

  function load(file) {
    SahlanUI.hideAlert(el.alert);
    if (!TYPES.includes(file.type)) return showError('Filenya harus foto JPG, PNG, atau WebP.');
    if (file.size > MAX_MB * 1024 * 1024) return showError(`Fotonya kegedean, maksimal ${MAX_MB} MB.`);

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = SIZE / Math.min(img.naturalWidth, img.naturalHeight);
      photo = { img, zoom: 1, x: (SIZE - img.naturalWidth * scale) / 2, y: (SIZE - img.naturalHeight * scale) / 2 };
      el.zoom.value = 1;
      draw();
      show();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showError('Fotonya nggak bisa dibuka. Coba foto lain ya.');
    };
    img.src = url;
  }

  const scaleOf = ({ img, zoom }) => (SIZE / Math.min(img.naturalWidth, img.naturalHeight)) * zoom;

  function draw() {
    const w = photo.img.naturalWidth * scaleOf(photo);
    const h = photo.img.naturalHeight * scaleOf(photo);
    // Foto harus selalu menutupi seluruh kotak
    photo.x = Math.min(0, Math.max(SIZE - w, photo.x));
    photo.y = Math.min(0, Math.max(SIZE - h, photo.y));
    ctx.fillStyle = '#fff'; // latar buat PNG transparan
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(photo.img, photo.x, photo.y, w, h);
  }

  function move(dx, dy) {
    photo.x += dx;
    photo.y += dy;
    draw();
  }

  // Perbesar dari tengah kotak
  function zoomTo(zoom) {
    const ratio = zoom / photo.zoom;
    photo.x = SIZE / 2 - (SIZE / 2 - photo.x) * ratio;
    photo.y = SIZE / 2 - (SIZE / 2 - photo.y) * ratio;
    photo.zoom = zoom;
    draw();
  }

  // Tampilkan tombol yang sesuai: belum pilih foto baru, atau lagi mengatur foto baru
  function show() {
    const editing = Boolean(photo);
    el.info.textContent = editing
      ? 'Geser fotonya sampai pas, terus klik Simpan.'
      : 'Pakai foto yang jelas biar orang lebih percaya sama kamu.';
    SahlanUI.setAvatar(el.now, user);
    el.now.hidden = editing;
    el.canvas.hidden = el.zoomRow.hidden = el.save.hidden = !editing;
    el.remove.hidden = editing || !user.foto;
    el.pick.textContent = editing || user.foto ? 'Ganti foto' : 'Pilih foto';
    el.pick.className = 'btn btn--sm ' + (editing ? 'btn--ghost' : 'btn--primary');
  }

  function store(foto) {
    let saved = null;
    try {
      saved = SahlanAuth.updateUser(user.id, { foto });
    } catch {
      // penyimpanan browser penuh
    }
    if (!saved) return showError('Fotonya gagal disimpan. Penyimpanan browsermu mungkin penuh.');
    user.foto = foto;
    modal.close();
    onChange?.(user);
  }

  function open(currentUser, changed) {
    if (!modal) build();
    user = currentUser;
    onChange = changed;
    photo = null;
    SahlanUI.hideAlert(el.alert);
    show();
    modal.showModal();
    el.pick.focus();
  }

  return { open };
})();
