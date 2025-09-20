// app.js — versión con loader "perro" + mejoras previas
(function () {
  /* ───────────────── Tema persistente ───────────────── */
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');
  if (saved) root.setAttribute('data-theme', saved);

const themeButtons = document.querySelectorAll('.theme-pill');
const syncThemeButtons = (value) => {
  themeButtons.forEach(btn => {
    const pressed = btn.getAttribute('data-theme') === value;
    btn.setAttribute('aria-pressed', String(pressed));
  });
};

// sincróniza estado inicial de las pills
const currentTheme = root.getAttribute('data-theme') || 'obsidian-rose';
syncThemeButtons(currentTheme);

// listeners de las pills
themeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const value = btn.getAttribute('data-theme');
    applyTheme(value);
    syncThemeButtons(value);
  });
});

  function applyTheme(value) {
    root.setAttribute('data-theme', value);
    localStorage.setItem('theme', value);
    const selects = [
      document.getElementById('themeSelect'),
      document.getElementById('themeSelectMobile')
    ].filter(Boolean);
    selects.forEach(s => { if (s && s.value !== value) s.value = value; });
  }

  const selects = [document.getElementById('themeSelect'), document.getElementById('themeSelectMobile')];
  selects.forEach(sel => {
    if (!sel) return;
    sel.addEventListener('change', e => applyTheme(e.target.value));
    const current = root.getAttribute('data-theme') || 'obsidian-rose';
    sel.value = current;
  });

  /* ───────────────── Loader (barrita de carga) ───────────────── */
  const loaderEl = document.getElementById('siteLoader');
  const loaderBar = document.getElementById('loaderBar');
  const loaderPct = document.getElementById('loaderPct');

  let progress = 10;
  const setProgress = (n) => {
    progress = Math.max(0, Math.min(100, n));
    if (loaderBar) loaderBar.style.width = progress + '%';
    if (loaderPct) loaderPct.textContent = Math.round(progress) + '%';
  };
  setProgress(progress);

  // Fake avance hasta ~90% mientras carga todo
  let ticking = true;
  const fakeTick = () => {
    if (!ticking) return;
    const target = 90;
    if (progress < target) setProgress(progress + Math.max(0.2, (target - progress) * 0.06));
    requestAnimationFrame(fakeTick);
  };
  requestAnimationFrame(fakeTick);

  const hideLoader = () => {
    ticking = false;
    setProgress(100);
    if (loaderEl) {
      loaderEl.classList.add('is-hidden');
      setTimeout(() => loaderEl.remove?.(), 700);
    }
  };

  // Failsafe: si todo tarda demasiado, cerramos loader
  const MAX_WAIT_MS = 8000;
  const failsafeTimer = setTimeout(hideLoader, MAX_WAIT_MS);

  /* ───────────────── Menú móvil (ARIA) ───────────────── */
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileBtn && mobileMenu) {
  mobileBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('is-open');
    mobileBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
  });
}


  /* ───────────────── Año footer ───────────────── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ───────────────── Smooth scroll anchors ───────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (mobileMenu && mobileMenu.classList.contains('is-open')) {
  mobileMenu.classList.remove('is-open');
  mobileBtn?.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
}

      }
    });
  });

  /* ───────────────── Reveal on scroll ───────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    }, { threshold: 0.12, rootMargin: '80px 0px' });
    revealEls.forEach(el => io.observe(el));
  }

  /* ───────────────── Lazy/Hover videos en tarjetas ───────────────── */
  const thumbVideos = document.querySelectorAll('.thumb-video');
  const supportsHover = window.matchMedia('(hover: hover)').matches;

  thumbVideos.forEach(v => {
    let loaded = false;
    const loadSrc = () => {
      if (loaded) return;
      const src = v.getAttribute('data-src');
      if (src) {
        v.src = src;
        v.load();
        loaded = true;
      }
    };

    // Cargar al asomar en viewport (móvil/scroll)
    const o = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) loadSrc(); });
    }, { threshold: 0.3 });
    o.observe(v);

    // Reproducir sólo si hay hover real (no táctiles)
    if (supportsHover) {
      v.addEventListener('mouseenter', () => { loadSrc(); v.play().catch(()=>{}); });
      v.addEventListener('mouseleave', () => { v.pause(); });
    }
  });

  /* ───────────────── Video de fondo ───────────────── */
  const heroVideo = document.getElementById('heroVideo');
  const soundBtn = document.getElementById('videoSoundBtn');
  const pauseBtn = document.getElementById('videoPauseBtn');

  // Prefiere menos movimiento
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced && heroVideo) {
    heroVideo.removeAttribute('autoplay');
    try { heroVideo.pause(); } catch {}
  }

  // Avances del loader según eventos del video
  if (heroVideo) {
    heroVideo.addEventListener('loadedmetadata', () => { if (progress < 55) setProgress(55); }, { once: true });
    heroVideo.addEventListener('canplaythrough', () => { if (progress < 85) setProgress(85); }, { once: true });
  }

  // Ocultar loader al terminar de cargar la página
  window.addEventListener('load', () => {
    clearTimeout(failsafeTimer);
    // pequeño delay para que se vea el 100%
    setTimeout(hideLoader, 250);
  });

  // Pausa si la pestaña queda en background
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && heroVideo && !heroVideo.paused) {
      try { heroVideo.pause(); } catch {}
    }
  });

  if (heroVideo && soundBtn) {
    soundBtn.addEventListener('click', () => {
      heroVideo.muted = !heroVideo.muted;
      soundBtn.textContent = `Sonido: ${heroVideo.muted ? 'OFF' : 'ON'}`;
      if (!heroVideo.muted) {
        heroVideo.play().catch(()=>{ /* autoplay bloqueado */ });
      }
    });
  }

  if (heroVideo && pauseBtn) {
    let paused = false;
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      if (paused) {
        try { heroVideo.pause(); } catch {}
        pauseBtn.textContent = 'Reanudar fondo';
      } else {
        heroVideo.play().catch(()=>{});
        pauseBtn.textContent = 'Pausar fondo';
      }
    });
  }
})();
