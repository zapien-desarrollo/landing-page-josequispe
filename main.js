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
      label: 'Coirón',
      url: 'landing-page-tienda-deportiva.vercel.app',
      msgLabel: 'Asistente 24 hs · 23:47',
      msg: '"¿Qué número llevo para trail?" "Medio más que el tuyo: en las bajadas el pie va para adelante."',
      link: 'https://landing-page-tienda-deportiva.vercel.app',
    },
    {
      label: 'Nácar',
      url: 'landing-page-joyeria-zapien.vercel.app',
      msgLabel: 'Asistente 24 hs · 22:31',
      msg: '"No sé su talle de anillo" "Apoyá uno que use sobre la guía y elegí el círculo. Si no le queda, el cambio es gratis."',
      link: 'https://landing-page-joyeria-zapien.vercel.app',
    },
    {
      label: 'Cedrón',
      url: 'landing-page-perfumeria.vercel.app',
      msgLabel: 'Asistente 24 hs · 23:12',
      msg: '"Busco uno para la noche" "Te recomiendo Cuero de Ñandubay: tabaco, cedro y cuero. Probalo primero en decant de 5 ml."',
      link: 'https://landing-page-perfumeria.vercel.app',
    },
    {
      label: 'Batista',
      url: 'landing-page-ropa.vercel.app',
      msgLabel: 'Asistente 24 hs · 21:47',
      msg: '"Mido 94 de busto, ¿qué talle soy?" "Sos talle M. Si tu cadera es más grande, fijate con el buscador de talle."',
      link: 'https://landing-page-ropa.vercel.app',
    },
    {
      label: 'Cumbre',
      url: 'landing-page-camping.vercel.app',
      msgLabel: 'Asistente 24 hs · 23:58',
      msg: '"¿Qué bolsa llevo para 0 °C?" "La Tupungato: confort 0 °C. Sumale un aislante, sin él el frío del suelo pasa igual."',
      link: 'https://landing-page-camping.vercel.app',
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
      // Un link interno (#...) baja a esa sección; uno externo abre el sitio en otra pestaña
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

  /* ---------- Carrusel de ejemplos en cilindro ---------- */
  const track = document.querySelector('.demos__track');
  if (track) {
    const originals = [...track.querySelectorAll('.demo')];
    // Se duplica la tanda para cerrar la vuelta: la card que sale por un lado
    // reaparece por el otro pasando por detrás del cilindro, donde no se ve.
    // Con pocas demos se repiten las tandas hasta tener al menos 8 cards, para que el cilindro cierre.
    do {
      originals.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
        track.append(clone);
      });
    } while (track.children.length < 8);
    const cards = [...track.querySelectorAll('.demo')];
    const total = cards.length;
    const dots = [...document.querySelectorAll('.demos__dots button')];
    const [prev, next] = document.querySelectorAll('.demos__arrow');
    const STEP = 34; // grados entre una card y la siguiente sobre el cilindro
    const EASE = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.09;
    const mod = (a, n) => ((a % n) + n) % n;

    let pos = 0;    // posición actual, en cards (no se acota: el cilindro da vueltas)
    let target = 0; // posición hacia la que se desliza
    let active = -1;
    let frame = 0;

    const setActive = (i) => {
      if (i === active) return;
      active = i;
      cards.forEach((c, j) => c.classList.toggle('is-active', j === i));
      dots.forEach((d, j) => {
        d.classList.toggle('is-active', j === i % originals.length);
        d.setAttribute('aria-pressed', String(j === i % originals.length));
      });
    };

    const render = () => {
      const radius = cards[0].offsetWidth / (STEP * Math.PI / 180);
      cards.forEach((card, i) => {
        const d = mod(i - pos + total / 2, total) - total / 2;
        const angle = d * STEP;
        const rad = angle * Math.PI / 180;
        const x = radius * Math.sin(rad);
        const z = radius * (Math.cos(rad) - 1);
        card.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${angle}deg)`;
        card.style.opacity = String(1 - Math.min(Math.abs(d), 1) * 0.8);
        card.style.visibility = Math.abs(angle) > 100 ? 'hidden' : '';
      });
      setActive(mod(Math.round(pos), total));
    };

    // Se acerca a la posición destino un poco en cada cuadro: frena suave al llegar
    const tick = () => {
      pos += (target - pos) * EASE;
      if (Math.abs(target - pos) < 0.0005) pos = target;
      render();
      frame = pos !== target || dragging ? requestAnimationFrame(tick) : 0;
    };
    const animate = () => { if (!frame) frame = requestAnimationFrame(tick); };

    const go = (i) => {
      // Va hacia la copia más cercana de esa card, sin dar la vuelta larga
      const n = originals.length;
      target = Math.round(target) + mod(i - Math.round(target) + n / 2, n) - n / 2;
      animate();
    };

    /* Arrastre con inercia (mouse y touch); el scroll vertical sigue siendo de la página */
    let dragging = false;
    let moved = false;
    let startX = 0, startY = 0, startPos = 0, lastX = 0, lastT = 0, velocity = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      startX = lastX = e.clientX;
      startY = e.clientY;
      startPos = pos;
      lastT = e.timeStamp;
      velocity = 0;
      moved = false;
      dragging = true;
    });
    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved) {
        if (Math.abs(e.clientY - startY) > Math.abs(dx) && Math.abs(e.clientY - startY) > 6) { dragging = false; return; }
        if (Math.abs(dx) < 6) return;
        moved = true;
        track.setPointerCapture(e.pointerId);
        track.classList.add('is-dragging');
      }
      const width = cards[0].offsetWidth;
      const dt = Math.max(1, e.timeStamp - lastT);
      velocity = 0.8 * velocity + 0.2 * (-(e.clientX - lastX) / width / dt);
      lastX = e.clientX;
      lastT = e.timeStamp;
      pos = target = startPos - dx / width;
      animate();
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      if (!moved) return;
      setTimeout(() => { moved = false; }); // después del click que dispara soltar
      // Un gesto rápido avanza más de una card, como si girara por impulso
      const fling = Math.max(-2, Math.min(2, velocity * 220));
      target = Math.round(pos + fling);
      animate();
    };
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);

    // Trackpad / rueda horizontal: desliza libre y se acomoda en la card más cercana
    let wheelTimer;
    track.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      target += e.deltaX / cards[0].offsetWidth;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => { target = Math.round(target); animate(); }, 140);
      animate();
    }, { passive: false });

    // Tocar una card lateral la trae al frente; después de arrastrar no se abre ningún link
    cards.forEach((card, i) => {
      card.addEventListener('click', (e) => {
        if (moved || i !== active) {
          e.preventDefault();
          e.stopPropagation();
          if (!moved) go(i);
        }
      }, true);
      card.addEventListener('focusin', () => { if (i !== active) go(i); });
    });
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    prev.addEventListener('click', () => { target = Math.round(target) - 1; animate(); });
    next.addEventListener('click', () => { target = Math.round(target) + 1; animate(); });
    track.addEventListener('keydown', (e) => {
      if (e.target !== track || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      target = Math.round(target) + (e.key === 'ArrowRight' ? 1 : -1);
      animate();
    });

    window.addEventListener('resize', render);
    render();
  }

  /* ---------- Precios según el país ----------
     En Argentina, pesos con cuotas sin interés (cuántas, lo dice data-cuotas-n de cada plan); en el resto, dólares.
     El país lo da /api/pais (Vercel). Si la persona elige una moneda, se respeta en sus próximas visitas. */
  const PRECIOS = {
    USD: { tienda: 450, clientes: 650, ia: 2500, mant: 29, 'mes-clientes': 97, 'mes-ia': 197 },
    ARS: { tienda: 450000, clientes: 650000, ia: 1600000, mant: 29000, 'mes-clientes': 67000, 'mes-ia': 119000 },
  };
  const plansEl = document.querySelector('.plans');
  if (plansEl) {
    const pesos = (n) => '$' + Math.round(n).toLocaleString('es-AR');
    const setMoneda = (m) => {
      const p = PRECIOS[m];
      document.querySelectorAll('[data-precio]').forEach((el) => { el.textContent = pesos(p[el.dataset.precio]); });
      document.querySelectorAll('[data-moneda]').forEach((el) => { el.textContent = m; });
      document.querySelectorAll('[data-cuotas]').forEach((el) => {
        el.hidden = m !== 'ARS';
        const n = Number(el.dataset.cuotasN);
        el.textContent = `Hasta ${n} cuotas sin interés de ${pesos(p[el.dataset.cuotas] / n)}`;
      });
      document.querySelectorAll('[data-moneda-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.monedaBtn === m)));
      document.querySelectorAll('[data-wa-plan]').forEach((a) => {
        const texto = `Hola Zapien, me interesa el plan ${a.dataset.waPlan}${m === 'ARS' ? ' (precio en pesos)' : ''}.`;
        a.href = 'https://wa.me/5491164112313?text=' + encodeURIComponent(texto);
      });
      plansEl.classList.toggle('is-ars', m === 'ARS');
    };
    document.querySelectorAll('[data-moneda-btn]').forEach((b) => b.addEventListener('click', () => {
      setMoneda(b.dataset.monedaBtn);
      try { localStorage.setItem('zapien-moneda', b.dataset.monedaBtn); } catch (e) { /* sin almacenamiento */ }
    }));
    let elegida = null;
    try { elegida = localStorage.getItem('zapien-moneda'); } catch (e) { /* sin almacenamiento */ }
    if (PRECIOS[elegida]) setMoneda(elegida);
    else fetch('/api/pais').then((r) => r.json()).then(({ pais }) => { if (pais === 'AR') setMoneda('ARS'); }).catch(() => {});
  }
})();
