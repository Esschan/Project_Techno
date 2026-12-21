/* Sahlan – Bayar Proyek (Klien). SIMULASI: tidak terhubung ke payment gateway. */
(() => {
  const user = SahlanApp.requireUser('klien');
  if (!user) return;
  SahlanApp.initTopbar(user);

  const { esc, rupiah } = SahlanApp;
  const $ = (id) => document.getElementById(id);
  const project = SahlanData.getProject(SahlanApp.param('id'));
  const deal = SahlanData.getDeal(project);

  if (!project || project.clientId !== user.id) {
    $('backLink').textContent = '← Kembali ke dashboard';
    SahlanUI.showAlert($('pageAlert'), 'Proyek tidak ditemukan.', 'error');
    return;
  }

  const projectUrl = 'proyek.html?id=' + encodeURIComponent(project.id);
  $('backLink').href = projectUrl;

  // Belum pilih programmer atau sudah dibayar → balik ke detail proyek
  if (project.status !== 'menunggu_pembayaran' || !deal) {
    location.replace(projectUrl);
    return;
  }

  const programmer = SahlanData.getProgrammer(deal.programmerId);
  $('payProject').textContent = project.judul;
  $('paySummary').innerHTML = [
    ['Programmer', esc(programmer.nama)],
    ['Selesai dalam', `${deal.estimasiHari} hari`],
    ['Total bayar', rupiah(deal.harga)],
  ].map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
  $('payBtn').textContent = `Bayar ${rupiah(deal.harga)} (simulasi)`;
  $('payPage').hidden = false;

  $('payForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const metode = e.target.querySelector('[name="metode"]:checked').value;
    const result = SahlanData.payProject(project.id, metode);
    $('payBtn').disabled = true;
    $('payBtn').textContent = 'Memproses...';
    location.replace(projectUrl + (result.ok ? '&paid=1' : ''));
  });
})();
