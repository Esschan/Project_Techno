/* =========================================================
   Sahlan – Penyimpanan & Autentikasi (PROTOTYPE)
   ---------------------------------------------------------
   Data disimpan di localStorage browser. Ini HANYA untuk
   prototype/demo: password tersimpan apa adanya dan data
   tidak dibagikan antar perangkat. Versi produksi wajib
   memakai backend + password yang di-hash.
   ========================================================= */

/* ---------- Storage aman (fallback ke memori jika diblokir) ---------- */
const SahlanStore = (() => {
  function safe(type) {
    try {
      const s = window[type];
      s.setItem('__sahlan_test', '1');
      s.removeItem('__sahlan_test');
      return s;
    } catch {
      return null;
    }
  }
  const memory = new Map();
  const wrap = (store) => ({
    get: (k) => (store ? store.getItem(k) : memory.get(k) ?? null),
    set: (k, v) => (store ? store.setItem(k, v) : memory.set(k, v)),
    remove: (k) => (store ? store.removeItem(k) : memory.delete(k)),
  });
  return { ...wrap(safe('localStorage')), session: wrap(safe('sessionStorage')) };
})();

/* ---------- Autentikasi ---------- */
const SahlanAuth = (() => {
  const USERS_KEY = 'sahlan_users';
  const SESSION_KEY = 'sahlan_session';
  const DEMO_PASSWORD = 'demo1234';

  // Akun demo (selalu tersedia)
  const DEMO_USERS = [
    {
      id: 'u-demo-klien',
      role: 'klien',
      nama: 'Budi Santoso',
      email: 'klien.demo@sahlan.id',
      password: DEMO_PASSWORD,
      whatsapp: '081234567890',
      kota: 'Semarang',
      namaUsaha: 'Roti Santoso',
      bidangUsaha: 'Kuliner / Makanan & Minuman',
      kebutuhan: 'Toko online / katalog produk',
      medsosUsaha: '',
      isDemo: true,
      createdAt: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'u-demo-programmer',
      role: 'programmer',
      nama: 'Andi Pratama',
      email: 'programmer.demo@sahlan.id',
      password: DEMO_PASSWORD,
      whatsapp: '082345678901',
      kota: 'Semarang',
      statusProgrammer: 'Mahasiswa',
      keahlian: ['Frontend', 'Backend', 'UI/UX'],
      pengalaman: '1–3 tahun',
      portofolio: 'https://portfolio-andi.example.com/',
      status: 'terverifikasi',
      isDemo: true,
      createdAt: '2026-12-01T08:00:00.000Z',
    },
  ];

  const normEmail = (e) => String(e || '').trim().toLowerCase();

  function getUsers() {
    let users = [];
    try {
      users = JSON.parse(SahlanStore.get(USERS_KEY)) || [];
    } catch {
      users = [];
    }
    DEMO_USERS.forEach((demo) => {
      if (!users.some((u) => u.email === demo.email)) users.push({ ...demo });
    });
    return users;
  }

  function saveUsers(users) {
    SahlanStore.set(USERS_KEY, JSON.stringify(users));
  }

  function findByEmail(email) {
    const e = normEmail(email);
    return getUsers().find((u) => u.email === e) || null;
  }

  function findById(id) {
    return getUsers().find((u) => u.id === id) || null;
  }

  function updateUser(id, patch) {
    const users = getUsers();
    const i = users.findIndex((u) => u.id === id);
    if (i < 0) return null;
    users[i] = { ...users[i], ...patch };
    saveUsers(users);
    return users[i];
  }

  // Session: "Ingat saya" → localStorage, selain itu sessionStorage
  function startSession(user, remember) {
    SahlanStore.remove(SESSION_KEY);
    SahlanStore.session.remove(SESSION_KEY);
    const payload = JSON.stringify({ userId: user.id, at: Date.now() });
    (remember ? SahlanStore : SahlanStore.session).set(SESSION_KEY, payload);
  }

  function currentUser() {
    const raw = SahlanStore.session.get(SESSION_KEY) || SahlanStore.get(SESSION_KEY);
    if (!raw) return null;
    try {
      return findById(JSON.parse(raw).userId);
    } catch {
      return null;
    }
  }

  function logout() {
    SahlanStore.remove(SESSION_KEY);
    SahlanStore.session.remove(SESSION_KEY);
  }

  function login(email, password, remember = false) {
    const user = findByEmail(email);
    if (!user || user.password !== password) {
      return { ok: false, message: 'Email atau password salah. Coba lagi atau gunakan akun demo.' };
    }
    startSession(user, remember);
    return { ok: true, user };
  }

  function register(data) {
    const users = getUsers();
    const email = normEmail(data.email);
    if (users.some((u) => u.email === email)) {
      return { ok: false, field: 'email', message: 'Email ini sudah terdaftar. Silakan masuk.' };
    }
    const user = {
      ...data,
      email,
      id: 'u-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    if (user.role === 'programmer') user.status = 'menunggu_verifikasi';

    users.push(user);
    saveUsers(users);
    startSession(user, true);
    return { ok: true, user };
  }

  // Path dashboard relatif dari folder root project
  function dashboardPath(role) {
    if (role === 'programmer') return 'programmer/dashboard.html';
    if (role === 'admin') return 'admin/dashboard.html';
    return 'klien/dashboard.html';
  }

  return { login, register, logout, currentUser, findByEmail, findById, updateUser, dashboardPath, DEMO_PASSWORD };
})();
