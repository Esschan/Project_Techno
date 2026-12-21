/* =========================================================
   Sahlan – Data proyek & penawaran (PROTOTYPE, localStorage)
   Butuh: auth.js (SahlanStore, SahlanAuth)
   ========================================================= */

const SahlanData = (() => {
  const PROJECTS_KEY = 'sahlan_projects';
  const PROPOSALS_KEY = 'sahlan_proposals';
  const SEED_KEY = 'sahlan_seeded_v1';
  const SEED_KEY_2 = 'sahlan_seeded_v2'; // data contoh tambahan, ditambahkan tanpa menimpa data lama
  const DAY = 86400000;
  const KOMISI = 0.1; // komisi Sahlan, dipotong dari bayaran programmer

  // Status proyek (sesuai alur: terbuka → menunggu bayar → dikerjakan → direview → selesai)
  const STATUS = {
    terbuka:             { label: 'Terbuka',             badge: 'info',    group: 'terbuka' },
    menunggu_pembayaran: { label: 'Menunggu pembayaran', badge: 'warn',    group: 'berjalan' },
    dikerjakan:          { label: 'Sedang dikerjakan',   badge: 'primary', group: 'berjalan' },
    direview:            { label: 'Perlu kamu cek',      badge: 'purple',  group: 'berjalan' },
    selesai:             { label: 'Selesai',             badge: 'success', group: 'selesai' },
    dibatalkan:          { label: 'Dibatalkan',          badge: 'muted',   group: 'dibatalkan' },
  };

  // Programmer contoh (fiktif) untuk data demo
  const PROGRAMMERS = [
    { id: 'u-demo-programmer', nama: 'Andi Pratama',   kota: 'Semarang',         rating: 4.9, proyekSelesai: 12, keahlian: ['Frontend', 'Backend', 'UI/UX'],   terverifikasi: true },
    { id: 'p-dewi',            nama: 'Dewi Lestari',   kota: 'Semarang',         rating: 4.8, proyekSelesai: 8,  keahlian: ['WordPress / CMS', 'UI/UX'],       terverifikasi: true },
    { id: 'p-rizky',           nama: 'Rizky Ramadhan', kota: 'Yogyakarta',       rating: 4.7, proyekSelesai: 21, keahlian: ['Fullstack', 'Database'],          terverifikasi: true },
    { id: 'p-sinta',           nama: 'Sinta Maharani', kota: 'Semarang',         rating: 5.0, proyekSelesai: 5,  keahlian: ['Frontend', 'UI/UX'],              terverifikasi: true },
    { id: 'p-fajar',           nama: 'Fajar Nugroho',  kota: 'Surakarta (Solo)', rating: 4.6, proyekSelesai: 15, keahlian: ['Backend', 'Mobile App'],          terverifikasi: true },
  ];

  // UMKM contoh (fiktif), supaya programmer punya proyek untuk dilihat
  const CLIENTS = [
    { id: 'k-batik',   namaUsaha: 'Batik Sekar Arum',     kota: 'Pekalongan' },
    { id: 'k-laundry', namaUsaha: 'Laundry Bersih Wangi', kota: 'Semarang' },
    { id: 'k-kopi',    namaUsaha: 'Kopi Lereng Ungaran',  kota: 'Ungaran' },
    { id: 'k-bengkel', namaUsaha: 'Bengkel Jaya Motor',   kota: 'Semarang' },
    { id: 'k-katering', namaUsaha: 'Katering Bu Ratna',   kota: 'Semarang' },
    { id: 'k-tani',    namaUsaha: 'Toko Tani Makmur',     kota: 'Salatiga' },
    { id: 'k-foto',    namaUsaha: 'Studio Foto Cahaya',   kota: 'Semarang' },
    { id: 'k-mebel',   namaUsaha: 'Mebel Jati Lestari',   kota: 'Jepara' },
    { id: 'k-salon',   namaUsaha: 'Salon Ayu Melati',     kota: 'Semarang' },
  ];

  const SAMPLE_MESSAGES = [
    'Halo, saya tertarik dengan proyek ini. Saya sudah beberapa kali mengerjakan kebutuhan serupa untuk UMKM. Termasuk 2x revisi dan panduan cara pakai.',
    'Saya bisa kerjakan dengan tampilan yang ringan dan nyaman dibuka di HP. Progres akan saya laporkan setiap 3 hari.',
    'Siap membantu! Saya biasa bekerja dengan klien yang belum paham teknis, jadi akan saya jelaskan setiap tahapannya dengan bahasa sederhana.',
    'Proyek ini cocok dengan pengalaman saya. Setelah selesai, saya beri garansi perbaikan bug selama 1 bulan.',
  ];

  const iso = (offsetDays = 0) => new Date(Date.now() + offsetDays * DAY).toISOString();
  const dateOnly = (offsetDays) => iso(offsetDays).slice(0, 10);
  const uid = (prefix) => prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function readList(key) {
    try {
      return JSON.parse(SahlanStore.get(key)) || [];
    } catch {
      return [];
    }
  }
  const writeList = (key, list) => SahlanStore.set(key, JSON.stringify(list));

  // ---- Data demo untuk akun klien demo ----
  function seed() {
    if (SahlanStore.get(SEED_KEY)) return;
    const client = 'u-demo-klien';

    const projects = [
      {
        id: 'pr-demo-1', clientId: client,
        judul: 'Website toko online Roti Santoso',
        kategori: 'Toko online / katalog produk',
        deskripsi: 'Kami ingin website untuk menampilkan katalog roti dan kue, lengkap dengan harga dan tombol pesan via WhatsApp.\n\nPelanggan bisa melihat menu harian dan promo. Tampilan harus nyaman di HP karena kebanyakan pelanggan datang dari Instagram.',
        fitur: ['Katalog produk', 'Tombol pesan WhatsApp', 'Halaman profil usaha', 'Enak dibuka di HP'],
        budgetMin: 2500000, budgetMax: 4000000, deadline: dateOnly(21), referensi: '',
        status: 'terbuka', selectedProposalId: null, createdAt: iso(-2),
      },
      {
        id: 'pr-demo-2', clientId: client,
        judul: 'Sistem pencatatan stok bahan baku',
        kategori: 'Sistem kasir & stok',
        deskripsi: 'Butuh sistem sederhana untuk mencatat stok tepung, gula, mentega, dan bahan lain. Ada peringatan kalau stok menipis dan laporan pemakaian per minggu.',
        fitur: ['Fitur login', 'Halaman pengelola (admin)', 'Laporan'],
        budgetMin: 3000000, budgetMax: 5000000, deadline: dateOnly(14), referensi: '',
        status: 'dikerjakan', selectedProposalId: 'of-demo-4', createdAt: iso(-10),
      },
      {
        id: 'pr-demo-3', clientId: client,
        judul: 'Website profil usaha',
        kategori: 'Website profil usaha',
        deskripsi: 'Website profil Roti Santoso: cerita usaha, lokasi toko, jam buka, dan galeri foto produk.',
        fitur: ['Halaman profil usaha', 'Galeri foto', 'Peta lokasi'],
        budgetMin: 1000000, budgetMax: 2000000, deadline: dateOnly(-20), referensi: '',
        status: 'selesai', selectedProposalId: 'of-demo-6', createdAt: iso(-45),
        ulasan: { rating: 5, komentar: 'Hasilnya rapi dan cepat. Pelanggan jadi gampang menemukan lokasi toko.' },
      },
    ];

    const proposals = [
      { id: 'of-demo-1', projectId: 'pr-demo-1', programmerId: 'u-demo-programmer', harga: 3200000, estimasiHari: 14, createdAt: iso(-1.6),
        pesan: 'Halo Pak Budi, saya sudah beberapa kali membuat website katalog untuk UMKM kuliner. Tampilannya akan ringan di HP dan tombol pesan langsung terhubung ke WhatsApp. Sudah termasuk 2x revisi.' },
      { id: 'of-demo-2', projectId: 'pr-demo-1', programmerId: 'p-dewi', harga: 2800000, estimasiHari: 18, createdAt: iso(-1.2),
        pesan: 'Saya sarankan pakai WordPress supaya Bapak bisa mengganti menu dan harga sendiri dengan mudah. Termasuk pelatihan singkat cara mengelola website.' },
      { id: 'of-demo-3', projectId: 'pr-demo-1', programmerId: 'p-rizky', harga: 3800000, estimasiHari: 10, createdAt: iso(-0.5),
        pesan: 'Bisa saya selesaikan dalam 10 hari. Harga sudah termasuk domain .com dan hosting selama 1 tahun.' },
      { id: 'of-demo-4', projectId: 'pr-demo-2', programmerId: 'u-demo-programmer', harga: 4200000, estimasiHari: 21, createdAt: iso(-9),
        pesan: 'Saya buatkan sistem stok berbasis web yang bisa dibuka dari HP maupun laptop, lengkap dengan notifikasi stok menipis.' },
      { id: 'of-demo-5', projectId: 'pr-demo-2', programmerId: 'p-fajar', harga: 4800000, estimasiHari: 25, createdAt: iso(-8.5),
        pesan: 'Saya berpengalaman membuat sistem inventori. Bisa ditambah fitur cetak laporan PDF.' },
      { id: 'of-demo-6', projectId: 'pr-demo-3', programmerId: 'p-sinta', harga: 1500000, estimasiHari: 10, createdAt: iso(-44),
        pesan: 'Saya buatkan website profil yang bersih dan modern, lengkap dengan peta lokasi toko.' },
    ];

    writeList(PROJECTS_KEY, projects);
    writeList(PROPOSALS_KEY, proposals);
    SahlanStore.set(SEED_KEY, '1');
  }

  // ---- Data contoh tambahan: proyek Budi yang lain + proyek dari UMKM lain ----
  function seedMore() {
    if (SahlanStore.get(SEED_KEY_2)) return;
    const budi = 'u-demo-klien';
    const andi = 'u-demo-programmer';

    const project = (id, clientId, status, judul, kategori, budget, deadline, created, fitur, deskripsi, extra = {}) => ({
      id, clientId, judul, kategori, deskripsi, fitur,
      budgetMin: budget[0], budgetMax: budget[1], deadline: dateOnly(deadline), referensi: '',
      status, selectedProposalId: null, createdAt: iso(created), ...extra,
    });
    const offer = (id, projectId, programmerId, harga, estimasiHari, created, pesan) => ({
      id, projectId, programmerId, harga, estimasiHari, createdAt: iso(created), pesan,
    });

    const projects = [
      // Proyek lain milik klien demo (Roti Santoso)
      project('pr-demo-4', budi, 'terbuka', 'Form pesan kue ulang tahun online', 'Sistem pemesanan / reservasi',
        [1500000, 3000000], 30, -1, ['Tombol pesan WhatsApp', 'Galeri foto', 'Enak dibuka di HP'],
        'Pelanggan sering pesan kue ulang tahun lewat chat dan detailnya suka kelewat. Kami butuh form online: pilih ukuran, rasa, tulisan di kue, dan tanggal ambil.\n\nPesanan yang masuk dikirim ke WhatsApp toko.'),
      project('pr-demo-5', budi, 'menunggu_pembayaran', 'Halaman promo paket hampers', 'Halaman promosi',
        [800000, 1500000], 25, -5, ['Galeri foto', 'Tombol pesan WhatsApp'],
        'Satu halaman buat promosi paket hampers: foto paket, harga, isi paket, dan tombol pesan.',
        { selectedProposalId: 'of-demo-10' }),
      project('pr-demo-6', budi, 'selesai', 'Menu digital pakai QR', 'Aplikasi / sistem lainnya',
        [1000000, 2000000], -40, -70, ['Katalog produk', 'Enak dibuka di HP'],
        'Menu digital yang bisa dibuka dengan scan QR di meja, jadi nggak perlu cetak ulang tiap harga berubah.',
        { selectedProposalId: 'of-demo-12', ulasan: { rating: 5, komentar: 'Enak diajak diskusi, dan menu gampang diganti sendiri. Mantap!' } }),

      // Proyek terbuka dari UMKM lain
      project('pr-umkm-1', 'k-batik', 'terbuka', 'Katalog online batik tulis', 'Toko online / katalog produk',
        [3000000, 5000000], 35, -0.2, ['Katalog produk', 'Galeri foto', 'Tombol pesan WhatsApp'],
        'Kami punya sekitar 60 motif batik dan ingin pelanggan luar kota bisa lihat koleksinya. Setiap motif perlu foto, ukuran, harga, dan cerita singkat.'),
      project('pr-umkm-2', 'k-laundry', 'terbuka', 'Sistem kasir laundry + cek status cucian', 'Sistem kasir & stok',
        [3500000, 6000000], 40, -0.8, ['Fitur login', 'Laporan', 'Halaman pengelola (admin)'],
        'Saat ini nota masih ditulis tangan. Kami butuh sistem buat catat cucian masuk, hitung harga per kilo, dan pelanggan bisa cek cuciannya sudah jadi atau belum.'),
      project('pr-umkm-3', 'k-kopi', 'terbuka', 'Website kedai kopi dengan menu dan lokasi', 'Website profil usaha',
        [1500000, 2500000], 28, -1.5, ['Halaman profil usaha', 'Galeri foto', 'Peta lokasi'],
        'Kedai kami di Ungaran dan banyak pengunjung dari luar kota. Butuh website yang isinya menu, suasana tempat, jam buka, dan petunjuk arah.'),
      project('pr-umkm-4', 'k-bengkel', 'terbuka', 'Booking servis motor online', 'Sistem pemesanan / reservasi',
        [2500000, 4500000], 45, -3, ['Form kontak', 'Halaman pengelola (admin)', 'Enak dibuka di HP'],
        'Pelanggan sering antre lama di hari Sabtu. Kami mau mereka bisa pilih tanggal dan jam servis dari HP, lalu kami atur jadwalnya dari satu halaman.'),
      project('pr-umkm-5', 'k-katering', 'terbuka', 'Website pesan katering harian', 'Sistem pemesanan / reservasi',
        [2500000, 4000000], 32, -4, ['Katalog produk', 'Keranjang & checkout', 'Tombol pesan WhatsApp'],
        'Pelanggan kantor biasanya pesan mingguan. Kami butuh halaman menu per hari dan pesanan yang bisa dirangkum otomatis.'),
      project('pr-umkm-6', 'k-tani', 'terbuka', 'Pencatatan stok pupuk dan bibit', 'Sistem kasir & stok',
        [3000000, 4500000], 38, -6, ['Fitur login', 'Laporan'],
        'Stok masih dicatat di buku dan sering selisih. Butuh sistem sederhana buat catat barang masuk, barang keluar, dan sisa stok.'),

      // Proyek UMKM lain yang dikerjakan programmer demo (Andi)
      project('pr-umkm-7', 'k-foto', 'direview', 'Website portofolio studio foto', 'Website profil usaha',
        [2000000, 3000000], 5, -24, ['Galeri foto', 'Form kontak'],
        'Website buat pamer hasil foto wisuda, produk, dan prewedding, lengkap dengan daftar paket dan form kontak.',
        { selectedProposalId: 'of-umkm-5' }),
      project('pr-umkm-8', 'k-mebel', 'selesai', 'Katalog mebel jati', 'Toko online / katalog produk',
        [3000000, 5000000], -25, -60, ['Katalog produk', 'Galeri foto', 'Tombol pesan WhatsApp'],
        'Katalog online meja, kursi, dan lemari jati dengan foto dari beberapa sisi.',
        { selectedProposalId: 'of-umkm-6', ulasan: { rating: 5, komentar: 'Foto produk jadi kelihatan bagus dan websitenya cepat dibuka.' } }),
      project('pr-umkm-9', 'k-salon', 'selesai', 'Booking jadwal salon', 'Sistem pemesanan / reservasi',
        [2000000, 3500000], -55, -90, ['Form kontak', 'Enak dibuka di HP'],
        'Pelanggan bisa pilih layanan dan jam kosong tanpa harus telepon dulu.',
        { selectedProposalId: 'of-umkm-7', ulasan: { rating: 4, komentar: 'Hasilnya sesuai. Sempat revisi sekali dan ditanggapi dengan cepat.' } }),
    ];

    const proposals = [
      offer('of-demo-7', 'pr-demo-4', 'p-sinta', 2200000, 12, -0.8,
        'Saya buatkan form yang langkahnya jelas, jadi pelanggan tinggal pilih-pilih. Ada contoh gambar untuk tiap ukuran kue.'),
      offer('of-demo-8', 'pr-demo-4', 'p-fajar', 1800000, 16, -0.4,
        'Pesanan masuk ke WhatsApp dan juga tersimpan di daftar pesanan, jadi nggak ada yang kelewat.'),
      offer('of-demo-9', 'pr-demo-5', andi, 1400000, 7, -4.5,
        'Saya bisa buatkan halaman promo yang ringan dan gampang dibagikan ke WhatsApp atau Instagram.'),
      offer('of-demo-10', 'pr-demo-5', 'p-dewi', 1100000, 6, -4,
        'Saya biasa bikin halaman promosi. Foto dan harga paket nanti bisa diganti sendiri.'),
      offer('of-demo-11', 'pr-demo-6', 'p-rizky', 1900000, 8, -69,
        'Menu QR bisa selesai dalam seminggu, sudah termasuk desain kartu QR untuk meja.'),
      offer('of-demo-12', 'pr-demo-6', andi, 1600000, 9, -68.5,
        'Saya buatkan menu digital yang bisa Bapak ubah sendiri dari HP. Termasuk panduan cara pakainya.'),

      offer('of-umkm-1', 'pr-umkm-5', andi, 3400000, 18, -3.5,
        'Halo Bu Ratna, saya bisa buatkan menu per hari dan rekap pesanan otomatis setiap sore.'),
      offer('of-umkm-2', 'pr-umkm-5', 'p-rizky', 3900000, 14, -3,
        'Bisa saya selesaikan dalam 2 minggu, termasuk rekap pesanan ke Excel.'),
      offer('of-umkm-3', 'pr-umkm-6', andi, 3600000, 20, -5,
        'Saya baru saja mengerjakan sistem stok untuk usaha roti, jadi alurnya sudah paham. Bisa dibuka dari HP dan laptop.'),
      offer('of-umkm-4', 'pr-umkm-4', 'p-fajar', 3800000, 21, -2,
        'Saya buatkan jadwal booking dengan batas jumlah motor per jam supaya nggak numpuk.'),
      offer('of-umkm-5', 'pr-umkm-7', andi, 2600000, 16, -23,
        'Galeri fotonya saya buat ringan supaya tetap cepat dibuka walau fotonya banyak.'),
      offer('of-umkm-6', 'pr-umkm-8', andi, 4300000, 24, -59,
        'Katalognya saya kelompokkan per jenis mebel, lengkap dengan ukuran dan tombol tanya lewat WhatsApp.'),
      offer('of-umkm-7', 'pr-umkm-9', andi, 2900000, 18, -89,
        'Saya buatkan jadwal yang otomatis menutup jam yang sudah terisi.'),
    ];

    // Hanya menambah yang belum ada. Proyek buatan pengguna tidak disentuh.
    const merge = (key, items) => {
      const list = readList(key);
      const ids = new Set(list.map((x) => x.id));
      writeList(key, list.concat(items.filter((x) => !ids.has(x.id))));
    };
    merge(PROJECTS_KEY, projects);
    merge(PROPOSALS_KEY, proposals);
    SahlanStore.set(SEED_KEY_2, '1');
  }

  // "Ulangi demo": balikin data contoh ke awal.
  // Proyek milik akun yang didaftarkan sendiri (bukan akun demo) tetap disimpan.
  function resetDemo() {
    const isOwn = (p) => SahlanAuth.findById(p.clientId)?.isDemo === false;
    const ownProjects = readList(PROJECTS_KEY).filter(isOwn);
    const ownIds = new Set(ownProjects.map((p) => p.id));
    const ownProposals = readList(PROPOSALS_KEY).filter((o) => ownIds.has(o.projectId));

    SahlanStore.remove(SEED_KEY);
    SahlanStore.remove(SEED_KEY_2);
    seed(); // menulis ulang dari nol
    seedMore();
    writeList(PROJECTS_KEY, readList(PROJECTS_KEY).concat(ownProjects));
    writeList(PROPOSALS_KEY, readList(PROPOSALS_KEY).concat(ownProposals));
    ['u-demo-klien', 'u-demo-programmer'].forEach((id) => SahlanAuth.updateUser(id, { foto: null }));
  }

  function allProjects() {
    seed();
    seedMore();
    return readList(PROJECTS_KEY);
  }
  function allProposals() {
    seed();
    seedMore();
    return readList(PROPOSALS_KEY);
  }

  // ---- Programmer ----
  // Proyek yang disetujui lewat aplikasi (punya approvedAt) menambah jumlah proyek & rating
  function withNewReviews(p) {
    const offerIds = new Set(allProposals().filter((o) => o.programmerId === p.id).map((o) => o.id));
    const ratings = allProjects()
      .filter((x) => x.approvedAt && offerIds.has(x.selectedProposalId))
      .map((x) => x.ulasan.rating);
    if (!ratings.length) return p;
    const total = p.proyekSelesai + ratings.length;
    const sum = (p.rating || 0) * p.proyekSelesai + ratings.reduce((a, b) => a + b, 0);
    return { ...p, proyekSelesai: total, rating: sum / total };
  }

  function getProgrammer(id) {
    const known = PROGRAMMERS.find((p) => p.id === id);
    const user = SahlanAuth.findById(id);
    if (known) return withNewReviews({ ...known, foto: user?.foto });
    if (user) {
      return withNewReviews({
        id: user.id, nama: user.nama, foto: user.foto, kota: user.kota, rating: null, proyekSelesai: 0,
        keahlian: user.keahlian || [], terverifikasi: user.status === 'terverifikasi',
      });
    }
    return { id, nama: 'Programmer', kota: '-', rating: null, proyekSelesai: 0, keahlian: [], terverifikasi: false };
  }

  // ---- Klien ----
  function getClient(id) {
    const known = CLIENTS.find((c) => c.id === id);
    if (known) return known;
    const user = SahlanAuth.findById(id);
    return { id, namaUsaha: user?.namaUsaha || user?.nama || 'Klien', kota: user?.kota || '-' };
  }

  // ---- Sisi programmer ----
  // Semua penawaran milik programmer + proyeknya, dengan hasil: menunggu | terpilih | tidak_terpilih
  function getProposalsByProgrammer(programmerId) {
    const projects = new Map(allProjects().map((p) => [p.id, p]));
    return allProposals()
      .filter((o) => o.programmerId === programmerId && projects.has(o.projectId))
      .map((o) => {
        const project = projects.get(o.projectId);
        let hasil = 'tidak_terpilih';
        if (project.selectedProposalId === o.id && project.status !== 'dibatalkan') hasil = 'terpilih';
        else if (project.status === 'terbuka') hasil = 'menunggu';
        return { ...o, hasil, project, client: getClient(project.clientId) };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  // Proyek terbuka yang belum ditawar programmer ini
  function getOpenProjectsFor(programmerId) {
    const offered = new Set(allProposals().filter((o) => o.programmerId === programmerId).map((o) => o.projectId));
    return allProjects()
      .filter((p) => p.status === 'terbuka' && !offered.has(p.id))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((p) => ({ ...p, client: getClient(p.clientId) }));
  }

  // ---- Proyek ----
  function getProjectsByClient(clientId) {
    return allProjects()
      .filter((p) => p.clientId === clientId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function getProject(id) {
    return allProjects().find((p) => p.id === id) || null;
  }

  function createProject(clientId, data) {
    const project = {
      id: uid('pr'),
      clientId,
      ...data,
      status: 'terbuka',
      selectedProposalId: null,
      createdAt: new Date().toISOString(),
    };
    const list = allProjects();
    list.push(project);
    writeList(PROJECTS_KEY, list);
    return project;
  }

  function updateProject(id, patch) {
    const list = allProjects();
    const i = list.findIndex((p) => p.id === id);
    if (i < 0) return null;
    list[i] = { ...list[i], ...patch, updatedAt: new Date().toISOString() };
    writeList(PROJECTS_KEY, list);
    return list[i];
  }

  // ---- Penawaran ----
  function getProposals(projectId) {
    return allProposals()
      .filter((o) => o.projectId === projectId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((o) => ({ ...o, programmer: getProgrammer(o.programmerId) }));
  }

  function countProposals(projectId) {
    return allProposals().filter((o) => o.projectId === projectId).length;
  }

  // Programmer mengirim penawaran. Dicek ulang di sini karena data bisa berubah di tab lain.
  function createProposal(projectId, programmerId, { harga, estimasiHari, pesan }) {
    const project = getProject(projectId);
    if (!project || project.status !== 'terbuka') {
      return { ok: false, message: 'Proyek ini sudah ditutup, jadi nggak bisa ditawar lagi.' };
    }
    if (!getProgrammer(programmerId).terverifikasi) {
      return { ok: false, message: 'Akunmu harus dicek tim Sahlan dulu sebelum bisa kirim penawaran.' };
    }
    const list = allProposals();
    if (list.some((o) => o.projectId === projectId && o.programmerId === programmerId)) {
      return { ok: false, message: 'Kamu sudah kirim penawaran buat proyek ini.' };
    }
    const proposal = { id: uid('of'), projectId, programmerId, harga, estimasiHari, pesan, createdAt: new Date().toISOString() };
    list.push(proposal);
    writeList(PROPOSALS_KEY, list);
    return { ok: true, proposal };
  }

  // Tarik penawaran, hanya selama klien belum memilih
  function withdrawProposal(proposalId, programmerId) {
    const list = allProposals();
    const proposal = list.find((o) => o.id === proposalId && o.programmerId === programmerId);
    if (!proposal || getProject(proposal.projectId)?.status !== 'terbuka') {
      return { ok: false, message: 'Penawaran ini sudah nggak bisa ditarik.' };
    }
    writeList(PROPOSALS_KEY, list.filter((o) => o !== proposal));
    return { ok: true };
  }

  // Pindah status hanya kalau status sekarang cocok (bisa saja sudah berubah di tab lain)
  function moveStatus(projectId, from, patch) {
    if (getProject(projectId)?.status !== from) {
      return { ok: false, message: 'Status proyek ini sudah berubah. Tampilannya sudah kami perbarui.' };
    }
    return { ok: true, project: updateProject(projectId, patch) };
  }

  const selectProposal = (projectId, proposalId) =>
    moveStatus(projectId, 'terbuka', { status: 'menunggu_pembayaran', selectedProposalId: proposalId });

  const unselectProposal = (projectId) =>
    moveStatus(projectId, 'menunggu_pembayaran', { status: 'terbuka', selectedProposalId: null });

  const cancelProject = (projectId) => moveStatus(projectId, 'terbuka', { status: 'dibatalkan' });

  // ---- Pembayaran & hasil kerja (SIMULASI, tidak ada uang sungguhan) ----
  const getDeal = (project) => allProposals().find((o) => o.id === project?.selectedProposalId) || null;

  // Pembagian uang: klien bayar sesuai harga, komisi dipotong dari bagian programmer
  function splitPayment(harga) {
    const komisi = Math.round(harga * KOMISI);
    return { harga, komisi, diterima: harga - komisi };
  }

  // Klien bayar → uang disimpan Sahlan, programmer mulai kerja
  function payProject(projectId, metode) {
    const deal = getDeal(getProject(projectId));
    return moveStatus(projectId, 'menunggu_pembayaran', {
      status: 'dikerjakan',
      pembayaran: { metode, jumlah: deal?.harga || 0, at: new Date().toISOString() },
    });
  }

  // Programmer kirim hasil → klien cek
  function submitWork(projectId, programmerId, { link, catatan }) {
    const deal = getDeal(getProject(projectId));
    if (!deal || deal.programmerId !== programmerId) {
      return { ok: false, message: 'Ini bukan proyek yang kamu kerjakan.' };
    }
    return moveStatus(projectId, 'dikerjakan', {
      status: 'direview',
      hasil: { link, catatan, at: new Date().toISOString() },
    });
  }

  // Klien minta revisi → balik dikerjakan
  function requestRevision(projectId, catatan) {
    const revisi = getProject(projectId)?.revisi || [];
    return moveStatus(projectId, 'direview', {
      status: 'dikerjakan',
      revisi: [...revisi, { catatan, at: new Date().toISOString() }],
    });
  }

  // Klien setuju → uang dikirim ke programmer, proyek selesai
  function approveWork(projectId, { rating, komentar }) {
    return moveStatus(projectId, 'direview', {
      status: 'selesai',
      ulasan: { rating, komentar },
      approvedAt: new Date().toISOString(),
    });
  }

  // Mode demo: buat penawaran contoh dari programmer fiktif
  function addSampleProposals(projectId, count = 3) {
    const project = getProject(projectId);
    if (!project) return 0;
    const list = allProposals();
    const already = new Set(list.filter((o) => o.projectId === projectId).map((o) => o.programmerId));
    const candidates = PROGRAMMERS.filter((p) => !already.has(p.id))
      .sort(() => Math.random() - 0.5)
      .slice(0, count);

    const min = project.budgetMin;
    const max = Math.max(project.budgetMax, min);
    candidates.forEach((p, i) => {
      const harga = Math.round((min + Math.random() * (max - min)) / 50000) * 50000;
      list.push({
        id: uid('of'),
        projectId,
        programmerId: p.id,
        harga: Math.max(harga, 50000),
        estimasiHari: 7 + Math.floor(Math.random() * 15),
        pesan: SAMPLE_MESSAGES[(i + already.size) % SAMPLE_MESSAGES.length],
        createdAt: new Date(Date.now() + i * 1000).toISOString(),
      });
    });
    writeList(PROPOSALS_KEY, list);
    return candidates.length;
  }

  return {
    STATUS,
    resetDemo,
    getProgrammer,
    getClient,
    getProposalsByProgrammer,
    getOpenProjectsFor,
    getProjectsByClient,
    getProject,
    createProject,
    updateProject,
    getProposals,
    countProposals,
    createProposal,
    withdrawProposal,
    selectProposal,
    unselectProposal,
    cancelProject,
    isSampleClient: (id) => CLIENTS.some((c) => c.id === id),
    getDeal,
    splitPayment,
    payProject,
    submitWork,
    requestRevision,
    approveWork,
    addSampleProposals,
  };
})();
