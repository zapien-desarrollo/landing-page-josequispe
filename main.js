(() => {
  'use strict';

  const WHATSAPP = '5491164112313';

  /* ---------- Píxel de Meta: evento Contact al ir a WhatsApp ---------- */
  const trackContact = () => {
    if (typeof window.fbq === 'function') window.fbq('track', 'Contact');
  };
  // Menú, hero, botón flotante y cualquier otro enlace a wa.me
  document.addEventListener('click', (e) => {
    if (e.target.closest('a[href*="wa.me/"]')) trackContact();
  });

  /* ---------- Año en el footer ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header con borde al hacer scroll ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menú móvil ---------- */
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };
    toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Link activo según sección visible ---------- */
  const links = [...document.querySelectorAll('.nav__link')];
  const sections = links
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((l) =>
            l.classList.toggle('is-active', l.getAttribute('href') === `#${e.target.id}`)
          );
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Aparición al hacer scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && reveals.length && !reduceMotion) {
    document.documentElement.classList.add('js-reveal');
    const revealer = new IntersectionObserver(
      (entries) => {
        // Los que entran juntos (ej. una grilla de tarjetas) aparecen escalonados
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            e.target.style.setProperty('--reveal-delay', `${i * 90}ms`);
            e.target.classList.add('is-visible');
            revealer.unobserve(e.target);
          });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );
    reveals.forEach((el) => revealer.observe(el));
  }

  /* ---------- Problema: un texto por vez al scrollear ---------- */
  const story = document.querySelector('.story');
  if (story && !reduceMotion) {
    const slides = [...story.querySelectorAll('.story__slide')];
    const bar = story.querySelector('.story__progress');
    story.style.setProperty('--slides', slides.length);
    story.classList.add('is-scrolly');
    let current = -1;
    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = story.getBoundingClientRect();
      const run = story.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / run));
      bar.style.setProperty('--progress', progress.toFixed(3));
      const i = Math.min(slides.length - 1, Math.floor(progress * slides.length));
      if (i === current) return;
      current = i;
      slides.forEach((s, j) => {
        s.classList.toggle('is-active', j === i);
        s.classList.toggle('is-past', j < i);
      });
    };
    const onStoryScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onStoryScroll, { passive: true });
    window.addEventListener('resize', onStoryScroll);
    update();
  }

  /* ---------- Formulario → mensaje de WhatsApp ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    const error = document.getElementById('form-error');
    const nombre = form.elements.nombre;

    nombre.addEventListener('input', () => {
      nombre.removeAttribute('aria-invalid');
      error.hidden = true;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(
        [...new FormData(form)].map(([k, v]) => [k, String(v).trim()])
      );

      if (!data.nombre) {
        nombre.setAttribute('aria-invalid', 'true');
        error.hidden = false;
        nombre.focus();
        return;
      }

      const lineas = [`Hola Zapien, soy ${data.nombre}${data.negocio ? ` de ${data.negocio}` : ''}.`];
      if (data.pais) lineas.push(`País: ${data.pais}.`);
      if (data.rubro) lineas.push(`Vendo: ${data.rubro}.`);
      if (data.situacion) lineas.push(`Cómo vendo hoy: ${data.situacion}.`);
      if (data.servicio) lineas.push(`Plan que me interesa: ${data.servicio}.`);
      if (data.mensaje) lineas.push('', data.mensaje);

      trackContact();
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lineas.join('\n'))}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ---------- Vitrina de demos del hero ---------- */
  // Una entrada por demo, en el mismo orden que las capturas y los puntos del HTML
  const DEMOS = [
    {
      label: 'CUMBRE',
      url: 'adventure35.mitiendanube.com',
      msgLabel: 'Nueva venta · 02:14',
      msg: 'Campera Cordón, talle M. Pagada y con envío elegido. Vos estabas durmiendo.',
      link: '#ejemplo',
    },
    {
      label: 'TRAZO',
      url: 'landing-page-tienda-deportiva.vercel.app',
      msgLabel: 'Asistente 24 hs · 23:47',
      msg: '"¿Tenés la Calza Core en M?" "¡Sí! Quedan 14. Elegí tu talle y pagás acá mismo."',
      link: 'https://landing-page-tienda-deportiva.vercel.app',
    },
  ];
  const showcase = document.querySelector('.showcase');
  if (showcase) {
    const screens = [...showcase.querySelectorAll('.browser__screen img')];
    const phones = [...showcase.querySelectorAll('.phone__screen img')];
    const dots = [...document.querySelectorAll('.showcase__dots button')];
    const url = document.getElementById('showcase-url');
    const msg = document.getElementById('showcase-msg');
    const msgLabel = document.getElementById('showcase-msg-label');
    const label = document.getElementById('showcase-label');
    const link = document.getElementById('showcase-link');
    let current = 0;
    let timer;
    let msgTimer;

    const show = (i) => {
      current = i;
      [screens, phones].forEach((imgs) => imgs.forEach((img, j) => img.classList.toggle('is-active', j === i)));
      dots.forEach((d, j) => {
        d.classList.toggle('is-active', j === i);
        d.setAttribute('aria-pressed', String(j === i));
      });
      url.textContent = DEMOS[i].url;
      label.textContent = DEMOS[i].label;
      // CUMBRE baja a la sección de ejemplo; las demás demos abren su sitio en otra pestaña
      link.href = DEMOS[i].link;
      const externo = DEMOS[i].link.startsWith('http');
      link.target = externo ? '_blank' : '';
      link.rel = externo ? 'noopener' : '';
      link.textContent = externo ? 'Ver demo' : 'Ver ejemplo';
      msg.classList.add('is-changing');
      clearTimeout(msgTimer);
      msgTimer = setTimeout(() => {
        msgLabel.textContent = DEMOS[i].msgLabel;
        msg.textContent = DEMOS[i].msg;
        msg.classList.remove('is-changing');
      }, 300);
    };

    // Rota sola si hay más de una demo, salvo que el usuario prefiera menos movimiento
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = () => {
      if (reduce || DEMOS.length < 2) return;
      clearInterval(timer);
      timer = setInterval(() => show((current + 1) % DEMOS.length), 5000);
    };
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
    start();
  }
})();
