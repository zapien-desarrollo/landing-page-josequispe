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

  /* ---------- Formulario de a un paso → /api/contacto (si falla, mensaje de WhatsApp) ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    const pasos = [...form.querySelectorAll('.paso')];
    const atras = document.getElementById('form-atras');
    const seguir = document.getElementById('form-seguir');
    const contador = document.getElementById('form-paso');
    const barra = form.querySelector('progress');
    const listo = document.getElementById('form-listo');
    let paso = 0;

    const ver = (i, enfocar = true) => {
      paso = i;
      pasos.forEach((p, j) => { p.hidden = j !== i; });
      atras.hidden = i === 0;
      seguir.textContent = i === pasos.length - 1 ? 'Coordinar llamada' : 'Siguiente';
      contador.textContent = `Paso ${i + 1} de ${pasos.length}`;
      barra.max = pasos.length;
      barra.value = i + 1;
      if (enfocar) (pasos[i].querySelector('.form__row input') || pasos[i].querySelector('legend')).focus();
    };

    const aviso = (p) => p.querySelector('.form__error');
    const limpiar = (p) => {
      aviso(p).hidden = true;
      p.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
    };
    const vacio = (c) => c.type !== 'radio' && !c.value.trim();
    const revisar = (p) => {
      limpiar(p);
      const mal = [...p.querySelectorAll('input')].find((c) => !c.validity.valid || vacio(c));
      if (!mal) return true;
      aviso(p).textContent = mal.dataset.error || 'Elegí una opción para seguir.';
      aviso(p).hidden = false;
      if (mal.type !== 'radio') mal.setAttribute('aria-invalid', 'true');
      mal.focus();
      return false;
    };

    form.addEventListener('input', (e) => limpiar(e.target.closest('.paso')));
    atras.addEventListener('click', () => ver(paso - 1));
    // Los botones de los planes traen al formulario con ese plan ya elegido
    document.querySelectorAll('[data-plan]').forEach((boton) => {
      boton.addEventListener('click', () => {
        const opcion = [...form.elements.plan].find((o) => o.value === boton.dataset.plan);
        if (opcion) opcion.checked = true;
      });
    });

    const enlaceWhatsapp = (data) => Object.assign(document.createElement('a'), {
      className: 'btn btn--dark',
      target: '_blank',
      rel: 'noopener',
      textContent: 'Escribinos por WhatsApp',
      href: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent([
        `Hola Zapien, soy ${data.nombre}. Quiero coordinar una llamada.`,
        `Teléfono: ${data.telefono}`,
        `Correo: ${data.correo}`,
        `Vendo: ${data.rubro}`,
        `Cómo vendo hoy: ${data.situacion}`,
        `Plan que me interesa: ${data.plan}`,
      ].join('\n'))}`,
    });

    const terminar = (guardado, data) => {
      const titulo = Object.assign(document.createElement('h3'), {
        className: 'paso__title',
        textContent: guardado ? '¡Listo! Ya tenemos tus datos' : 'Falta un paso: mandanos tus datos',
      });
      const texto = Object.assign(document.createElement('p'), {
        textContent: guardado
          ? `Te vamos a llamar al ${data.telefono} para conocer tu negocio. Si preferís, también podés escribirnos.`
          : 'No pudimos guardarlos desde acá. Tocá el botón y envianos el mensaje, que ya está escrito.',
      });
      listo.replaceChildren(titulo, texto, enlaceWhatsapp(data));
      form.hidden = true;
      listo.hidden = false;
      listo.focus();
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (seguir.disabled || !revisar(pasos[paso])) return;
      if (paso < pasos.length - 1) { ver(paso + 1); return; }

      const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
      // Si el número ya vino con + (autocompletado o pegado), trae su propio código de país
      if (!data.telefono.startsWith('+')) data.telefono = `${data.codigo} ${data.telefono}`;
      seguir.disabled = true;
      atras.disabled = true;
      seguir.textContent = 'Enviando…';
      let guardado = false;
      try {
        const respuesta = await fetch('/api/contacto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout(10000),
        });
        guardado = respuesta.ok;
      } catch { /* sin conexión: queda el mensaje de WhatsApp */ }
      if (guardado) trackContact();
      terminar(guardado, data);
    });
    ver(0, false);

    const flotante = document.querySelector('.wa-float');
    new IntersectionObserver(([e]) => flotante.classList.toggle('is-oculto', e.isIntersecting)).observe(form.parentElement);
  }

  /* ---------- Vitrina de demos del hero ---------- */
  // Una entrada por demo, en el mismo orden que las capturas y los puntos del HTML
  const DEMOS = [
    {
      label: 'Coirón',
      link: 'https://landing-page-tienda-deportiva.vercel.app',
    },
    {
      label: 'Nácar',
      link: 'https://landing-page-joyeria-zapien.vercel.app',
    },
    {
      label: 'Cedrón',
      link: 'https://landing-page-perfumeria.vercel.app',
    },
    {
      label: 'Batista',
      link: 'https://landing-page-ropa.vercel.app',
    },
    {
      label: 'Cumbre',
      link: 'https://landing-page-camping.vercel.app',
    },
  ];
  const showcase = document.querySelector('.showcase');
  if (showcase) {
    const screens = [...showcase.querySelectorAll('.browser__screen > img')];
    const antesImgs = [...showcase.querySelectorAll('.comparador__antes img')];
    const phones = [...showcase.querySelectorAll('.phone__page')];
    const dots = [...document.querySelectorAll('.showcase__dots button')];
    const label = document.getElementById('showcase-label');
    const link = document.getElementById('showcase-link');
    let current = 0;

    const show = (i) => {
      current = i;
      [screens, antesImgs, phones].forEach((imgs) => imgs.forEach((img, j) => img.classList.toggle('is-active', j === i)));
      dots.forEach((d, j) => {
        d.classList.toggle('is-active', j === i);
        d.setAttribute('aria-pressed', String(j === i));
      });
      label.textContent = DEMOS[i].label;
      // Un link interno (#...) baja a esa sección; uno externo abre el sitio en otra pestaña
      link.href = DEMOS[i].link;
      const externo = DEMOS[i].link.startsWith('http');
      link.target = externo ? '_blank' : '';
      link.rel = externo ? 'noopener' : '';
      link.textContent = externo ? 'Ver demo' : 'Ver ejemplo';
    };

    /* Antes y después: la barra sigue al dedo o al mouse. Se puede agarrar desde cualquier punto de la captura */
    const comparador = document.getElementById('comparador');
    const rango = comparador.querySelector('.comparador__rango');
    const CENTRO = 38; // el medio de lo que se ve: el teléfono tapa el costado derecho
    let agarrada = false;
    let inicio = null; // dónde se apoyó el dedo, hasta saber si desliza la barra o baja la página
    let ultimoUso = -Infinity;
    const comparando = () => agarrada || performance.now() - ultimoUso < 4000;
    const cortar = (pct) => {
      const v = Math.max(0, Math.min(100, pct));
      comparador.style.setProperty('--corte', `${v}%`);
      rango.value = v;
      rango.setAttribute('aria-valuetext', `${Math.round(v)}% antes, ${Math.round(100 - v)}% después`);
    };
    const seguir = (e) => {
      const r = comparador.getBoundingClientRect();
      cortar(((e.clientX - r.left) / r.width) * 100);
      usar();
    };
    const usar = () => { ultimoUso = performance.now(); };
    const soltar = () => { if (!agarrada) return; agarrada = false; ultimoUso = performance.now(); comparador.classList.remove('is-dragging'); };
    comparador.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      agarrada = true;
      comparador.setPointerCapture(e.pointerId);
      comparador.classList.add('is-dragging');
      // Con el dedo se espera al movimiento: puede estar bajando la página
      inicio = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
      if (!inicio) seguir(e); else usar();
    });
    comparador.addEventListener('pointermove', (e) => {
      if (!agarrada) return;
      if (inicio) {
        const dx = Math.abs(e.clientX - inicio.x);
        if (dx < 6 || dx < Math.abs(e.clientY - inicio.y)) return;
        inicio = null;
      }
      seguir(e);
    });
    comparador.addEventListener('pointerup', (e) => { if (agarrada) seguir(e); soltar(); });
    comparador.addEventListener('pointercancel', soltar);
    rango.addEventListener('input', () => { usar(); cortar(+rango.value); });

    cortar(CENTRO);

    /* El teléfono se aparta cuando alguien se acerca a la PC y crece cuando se acercan a él */
    const telefono = showcase.querySelector('.phone');
    const CERCA = 28; // píxeles alrededor de cada uno que ya cuentan como acercarse
    let mirando = '';
    let pendiente = null;
    let relojMirar = 0;
    const mirar = (que, demora = 0) => {
      if (que === pendiente) return;
      clearTimeout(relojMirar);
      pendiente = null;
      if (que === mirando) return;
      pendiente = que;
      relojMirar = setTimeout(() => {
        pendiente = null;
        mirando = que;
        showcase.classList.toggle('mira-pc', que === 'pc');
        showcase.classList.toggle('mira-telefono', que === 'telefono');
      }, demora);
    };
    // Se mide con la posición de reposo y no con la animada: si no, el teléfono iría y vendría bajo el mouse
    let c = 0; // cuánto se corre: hasta donde haya lugar, para que no lo corte el borde de la pantalla
    const ubicar = () => {
      const ancho = telefono.offsetWidth;
      const lugar = document.documentElement.clientWidth - showcase.getBoundingClientRect().right;
      c = Math.min(ancho * 0.42, Math.max(ancho * 0.2, lugar));
      showcase.style.setProperty('--corrida', `${c}px`);
    };
    const acercarse = (e) => {
      if (e.pointerType === 'touch') return;
      if (agarrada) { mirar('pc'); return; }
      const caja = showcase.getBoundingClientRect();
      const x = e.clientX - caja.left;
      const y = e.clientY - caja.top;
      const dentro = (el, margen, izq = 0, der = 0) => x > el.offsetLeft + izq - margen && x < el.offsetLeft + el.offsetWidth + der + margen
        && y > el.offsetTop - margen && y < el.offsetTop + el.offsetHeight + margen;
      const enTelefono = mirando === 'pc' ? dentro(telefono, 0, c, c) : dentro(telefono, 12, 0, mirando ? c : 0);
      if (enTelefono) mirar('telefono');
      else if (dentro(comparador.parentElement, CERCA)) mirar('pc');
      else mirar('', 200);
    };
    ubicar();
    addEventListener('resize', ubicar);
    addEventListener('pointermove', acercarse, { passive: true });
    document.documentElement.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && !agarrada) mirar('', 200); });
    // En pantallas táctiles no hay "acercarse": responde al toque y vuelve solo
    addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (telefono.contains(e.target)) { mirar('telefono'); return; }
      if (!comparador.contains(e.target)) mirar('');
    }, { passive: true });
    comparador.addEventListener('pointermove', (e) => { if (agarrada && !inicio && e.pointerType === 'touch') mirar('pc'); });
    ['pointerup', 'pointercancel'].forEach((ev) => comparador.addEventListener(ev, (e) => {
      if (e.pointerType === 'touch') { if (mirando === 'pc') mirar('', 1400); } else acercarse(e);
    }));
    rango.addEventListener('focus', () => { if (rango.matches(':focus-visible')) mirar('pc'); });
    rango.addEventListener('blur', () => mirar(''));

    // Las capturas largas pesan: cada una se carga un turno antes de mostrarse
    const cargar = (i) => [antesImgs[i], ...phones[i].children].filter((img) => img.dataset.src).forEach((img) => {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });

    // Recorrido del teléfono: se desliza como con el dedo (arranque corto, impulso y frenado)
    // y encadena una deslizada con otra casi sin detenerse. Cada demo dura unos 13 segundos.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ARRASTRE = 0.18; // segundos con el dedo apoyado
    const RECORRIDO = 11.2; // segundos de scroll por demo, repartidos entre sus paradas
    const azar = (a, b) => a + Math.random() * (b - a);
    let y = 0;       // posición, en píxeles de la captura
    let tramo = null; // { desde, hasta, dura, t }
    let espera = 0;
    let paso = 0;
    let frame = 0;
    let antes = 0;
    let visible = true;

    const mover = () => {
      const page = phones[current];
      const [img, barra] = page.children;
      const escala = page.clientWidth / 390;
      img.style.transform = `translate3d(0, ${-y * escala}px, 0)`;
      barra.classList.toggle('is-on', y > +page.dataset.barra);
    };
    const avance = ({ t, dura }) => {
      if (t < ARRASTRE) return 0.2 * (t / ARRASTRE) ** 2;
      const k = 1.9; // sigue con la misma velocidad que traía el dedo y se va frenando
      const fin = 1 - Math.exp(-k * (dura - ARRASTRE));
      return 0.2 + 0.8 * (1 - Math.exp(-k * (t - ARRASTRE))) / fin;
    };
    const tick = (ahora) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((ahora - antes) / 1000, 0.05);
      antes = ahora;
      const page = phones[current];
      if (!page.firstElementChild.naturalWidth) return; // todavía se está cargando
      if (tramo) {
        tramo.t = Math.min(tramo.t + dt, tramo.dura);
        y = tramo.desde + (tramo.hasta - tramo.desde) * avance(tramo);
        mover();
        if (tramo.t < tramo.dura) return;
        tramo = null;
        // Solo se detiene al llegar al final, antes de pasar a la otra demo
        espera = paso >= page.dataset.paradas.split(',').length ? 0.7 : 0;
        return;
      }
      espera -= dt;
      if (espera > 0) return;
      const paradas = page.dataset.paradas.split(',').map(Number);
      if (paso >= paradas.length) {
        if (comparando()) return; // no se cambia de demo mientras alguien mueve la barra
        mostrar((current + 1) % DEMOS.length);
        return;
      }
      const hasta = paradas[paso++];
      tramo = { desde: y, hasta, dura: (RECORRIDO / paradas.length) * azar(0.92, 1.08), t: 0 };
    };
    const mostrar = (i) => {
      cargar(i);
      show(i);
      y = 0;
      paso = 0;
      tramo = null;
      espera = 1.1;
      mover();
      if (!reduce) cargar((i + 1) % DEMOS.length);
    };
    // Se frena si la vitrina no está a la vista, y no se mueve si la persona prefiere menos movimiento
    const andar = () => {
      cancelAnimationFrame(frame);
      if (reduce || !visible) return;
      antes = performance.now();
      frame = requestAnimationFrame(tick);
    };
    dots.forEach((d, i) => d.addEventListener('click', () => mostrar(i)));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; andar(); }).observe(showcase);
    addEventListener('resize', mover);
    addEventListener('load', () => { if (!reduce) cargar(1); });
    espera = 1.1;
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
     El HTML trae los dólares. /api/precios responde con la moneda y los precios del país de la visita
     (en Argentina, pesos con cuotas sin interés: cuántas, lo dice data-cuotas-n de cada plan).
     Los precios en pesos solo los manda el servidor a quien entra desde Argentina. */
  if (document.querySelector('.plans')) {
    const monto = (n) => '$' + Math.round(n).toLocaleString('es-AR');
    fetch('/api/precios').then((r) => r.json()).then(({ moneda, precios }) => {
      if (moneda !== 'ARS' || !precios) return;
      document.querySelectorAll('[data-precio]').forEach((el) => { el.textContent = monto(precios[el.dataset.precio]); });
      document.querySelectorAll('[data-moneda]').forEach((el) => { el.textContent = 'ARS'; });
      document.querySelectorAll('[data-cuotas]').forEach((el) => {
        const n = Number(el.dataset.cuotasN);
        el.textContent = `Hasta ${n} cuotas sin interés de ${monto(precios[el.dataset.cuotas] / n)}`;
        el.hidden = false;
      });
      document.querySelector('.plans').classList.add('is-ars');
    }).catch(() => {});
  }
})();
