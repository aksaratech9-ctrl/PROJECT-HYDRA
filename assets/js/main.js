/* Muhammad Hamzah Rifai — Biografi */
(() => {
  'use strict';

  // GANTI: alamat email tujuan formulir kontak
  const CONTACT_EMAIL = 'email@contoh.com';

  /* ---------- Navigasi: latar saat scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Tutup menu' : 'Buka menu';
    links.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Tautan aktif sesuai bagian yang terlihat ---------- */
  const navAnchors = [...links.querySelectorAll('a')];
  const sections = navAnchors.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach((a) => {
          const active = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('is-active', active);
          if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));

    /* ---------- Animasi muncul ---------- */
    const reveal = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Lightbox galeri ---------- */
  const dialog = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCap = document.getElementById('lightboxCaption');
  const items = [...document.querySelectorAll('#galleryGrid button')];
  let current = 0;
  let opener = null;

  const show = (i) => {
    current = (i + items.length) % items.length;
    const btn = items[current];
    const thumb = btn.querySelector('img');
    lbImg.src = btn.dataset.full;
    lbImg.alt = thumb.alt;
    lbCap.textContent = `${thumb.alt} — ${current + 1} / ${items.length}`;
  };

  if (dialog && typeof dialog.showModal === 'function') {
    items.forEach((btn, i) => btn.addEventListener('click', () => {
      opener = btn;
      show(i);
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    }));
    dialog.addEventListener('click', (e) => {
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (action === 'close' || e.target === dialog) dialog.close();
      else if (action === 'prev') show(current - 1);
      else if (action === 'next') show(current + 1);
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    dialog.addEventListener('close', () => {
      document.body.style.overflow = '';
      opener?.focus();
    });
    // Geser (swipe) di layar sentuh
    let startX = null;
    dialog.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
  } else {
    // Peramban lama: buka foto di tab baru
    items.forEach((btn) => btn.addEventListener('click', () => window.open(btn.dataset.full, '_blank', 'noopener')));
  }

  /* ---------- Formulir kontak ---------- */
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const rules = {
    email: (v) => !v ? 'Email wajib diisi.' : (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Format email belum benar, contoh: nama@email.com.'),
    name: (v) => (v ? '' : 'Nama lengkap wajib diisi.'),
    message: (v) => (v.length >= 10 ? '' : 'Pesan minimal 10 karakter.'),
  };
  const validate = (input) => {
    const msg = rules[input.name](input.value.trim());
    const field = input.closest('.field');
    field.classList.toggle('is-invalid', Boolean(msg));
    input.setAttribute('aria-invalid', String(Boolean(msg)));
    document.getElementById(`${input.name}-error`).textContent = msg;
    return !msg;
  };
  form.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('blur', () => { if (input.value.trim()) validate(input); });
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('is-invalid')) validate(input); });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const inputs = [...form.querySelectorAll('input, textarea')];
    const results = inputs.map(validate);
    const firstInvalid = inputs[results.indexOf(false)];
    if (firstInvalid) { firstInvalid.focus(); status.textContent = ''; return; }

    const data = Object.fromEntries(new FormData(form));
    const subject = encodeURIComponent(`Pesan dari ${data.name} melalui website biografi`);
    const body = encodeURIComponent(`${data.message}\n\n—\n${data.name}\n${data.email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    status.textContent = 'Aplikasi email Anda sedang dibuka untuk mengirim pesan. Terima kasih!';
    form.reset();
  });

  /* ---------- Tahun di footer ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
