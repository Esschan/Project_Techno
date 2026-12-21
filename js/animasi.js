/* =========================================================
   Sahlan – Animasi
   - Lenis               : scroll halus di semua halaman
   - Motion              : card masuk & efek hover
   - GSAP + ScrollTrigger: judul muncul per kata (landing)
   Kalau library gagal dimuat, atau pengguna mematikan animasi di
   perangkatnya, halaman tetap tampil normal tanpa animasi.
   ========================================================= */

const SahlanMotion = (() => {
  const { Motion, Lenis, gsap, ScrollTrigger, SplitText } = window;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Scroll halus (Lenis) ----
  const lenis = Lenis && !calm ? new Lenis({
    anchors: true,
    autoRaf: !gsap,
    // Isi dialog & kotak teks panjang tetap bisa di-scroll sendiri
    prevent: (el) => el.tagName === 'DIALOG' || (el.tagName === 'TEXTAREA' && el.scrollHeight > el.clientHeight),
  }) : null;

  if (lenis && gsap) {
    // Satu jam yang sama buat Lenis dan ScrollTrigger biar nggak patah-patah
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function toTop() {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---- Card (Motion) ----
  const CARDS = [
    '.problem-card', '.solution-banner', '.step-card', '.usp-card', '.compare', '.service', '.dev-card', '.faq details',
    '.demo-btn', '.role-card', '.stat',
  ].join(', ');
  const NO_HOVER = '.solution-banner, .compare, .faq details, .stat, .empty';
  const SPRING = { type: 'spring', stiffness: 320, damping: 22 };
  const running = new WeakMap(); // root → fungsi untuk berhenti mengamati

  function addHover(el) {
    const icon = el.querySelector('.feature-icon, .step-card__num, .role-icon');
    el.classList.add('is-lift');
    Motion.hover(el, () => {
      Motion.animate(el, { y: -6 }, SPRING);
      if (icon) Motion.animate(icon, { scale: 1.12, rotate: -6 }, SPRING);
      return () => {
        Motion.animate(el, { y: 0 }, SPRING);
        if (icon) Motion.animate(icon, { scale: 1, rotate: 0 }, SPRING);
      };
    });
  }

  // Card di dalam `root` muncul bergantian waktu kelihatan di layar.
  // Panggil lagi setelah isi `root` diganti lewat innerHTML.
  function cards(root = document, selector = CARDS) {
    if (!Motion || calm) return;
    running.get(root)?.();
    const items = [...root.querySelectorAll(selector)];
    if (!items.length) return;

    items.forEach((el) => {
      el.style.opacity = '0';
      if (!el.matches(NO_HOVER)) addHover(el);
    });

    // Card yang kelihatan bersamaan dianimasikan sebagai satu rombongan
    let batch = [];
    running.set(root, Motion.inView(items, (el) => {
      if (!batch.length) {
        queueMicrotask(() => {
          Motion.animate(batch, { opacity: [0, 1], y: [28, 0] }, {
            type: 'spring', stiffness: 170, damping: 22, delay: Motion.stagger(0.08),
          });
          batch = [];
        });
      }
      batch.push(el);
    }, { margin: '0px 0px -40px 0px' }));
  }

  // Ilustrasi di bagian paling atas landing
  function heroCard() {
    const card = document.querySelector('.mock__card');
    if (!Motion || calm || !card) return;
    const pop = { type: 'spring', stiffness: 170, damping: 20 };
    Motion.animate(card, { opacity: [0, 1], y: [40, 0] }, { ...pop, delay: 0.15 });
    Motion.animate('.mock-offer', { opacity: [0, 1], x: [24, 0] }, { ...pop, delay: Motion.stagger(0.12, { startDelay: 0.45 }) });
    Motion.animate('.mock__float', { opacity: [0, 1], scale: [0.8, 1] }, { ...pop, delay: Motion.stagger(0.15, { startDelay: 0.9 }) });
  }

  // ---- Judul per kata (GSAP + ScrollTrigger) ----
  function titles() {
    if (!gsap || !ScrollTrigger || !SplitText || calm) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const splitWords = (el) => SplitText.create(el, { type: 'words', tag: 'span' }).words;

    // Judul utama langsung kelihatan, jadi jalan sendiri waktu halaman dibuka
    const hero = document.querySelector('.hero__title');
    if (hero) gsap.from(splitWords(hero), { opacity: 0, y: 28, duration: 0.6, ease: 'power3.out', stagger: 0.06 });

    // Judul lain ngikutin scroll: makin di-scroll, makin banyak kata yang muncul
    document.querySelectorAll('.section__title, .cta-band h2').forEach((el) => {
      gsap.from(splitWords(el), {
        opacity: 0,
        y: 24,
        ease: 'power2.out',
        stagger: 0.25,
        scrollTrigger: { trigger: el, start: 'top 90%', end: 'clamp(top 55%)', scrub: 0.5 },
      });
    });

    // Buka/tutup tanya jawab mengubah tinggi halaman
    document.querySelectorAll('.faq details').forEach((d) => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
  }

  titles();
  heroCard();
  cards();

  return { cards, toTop, lenis };
})();
