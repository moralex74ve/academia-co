/* ═══════════════════════════════════════════════════════════
   LUMIÈRE Academy of Arts — Interacciones
   ═══════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── Navegación ──────────────────────────────────────── */
  const nav      = $(".nav");
  const navMenu  = $("#navMenu");
  const navToggle = $("#navToggle");

  const onScrollNav = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScrollNav();
  addEventListener("scroll", onScrollNav, { passive: true });

  navToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.style.overflow = open ? "hidden" : "";
  });
  // Cierra el menú al navegar a una sección
  $$("#navMenu a").forEach(a =>
    a.addEventListener("click", () => {
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    })
  );

  /* ── Reveal on scroll ────────────────────────────────── */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

  $$(".reveal").forEach(el => revealObserver.observe(el));

  /* ── Contadores animados ─────────────────────────────── */
  const animateCount = el => {
    const target  = Number(el.dataset.count || 0);
    const prefix  = el.dataset.prefix || "";
    const suffix  = el.dataset.suffix || "";
    const dur     = 1600;
    const t0      = performance.now();

    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        if (reduceMotion) {
          const el = e.target;
          el.textContent = (el.dataset.prefix || "") + el.dataset.count + (el.dataset.suffix || "");
        } else {
          animateCount(e.target);
        }
        countObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  $$(".stat__num").forEach(el => countObserver.observe(el));

  /* ── Parallax del hero ───────────────────────────────── */
  const parallaxLayers = $$("[data-parallax]");
  if (!reduceMotion && parallaxLayers.length) {
    let rafPending = false;
    const applyParallax = () => {
      const y = window.scrollY;
      parallaxLayers.forEach(layer => {
        const speed = Number(layer.dataset.parallax) || 0.3;
        layer.style.translate = `0 ${y * speed}px`;
      });
      rafPending = false;
    };
    addEventListener("scroll", () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(applyParallax);
      }
    }, { passive: true });
  }

  /* ── Partículas doradas del hero (DOM) ───────────────── */
  const heroParticles = $("#heroParticles");
  if (heroParticles && !reduceMotion) {
    const COUNT = 26;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < COUNT; i++) {
      const s = document.createElement("span");
      s.className = "spark";
      const size = 2 + Math.random() * 4;
      s.style.width = s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}%`;
      s.style.setProperty("--dur", `${7 + Math.random() * 9}s`);
      s.style.setProperty("--delay", `${Math.random() * 10}s`);
      s.style.setProperty("--s", (0.6 + Math.random() * 0.9).toFixed(2));
      frag.appendChild(s);
    }
    heroParticles.appendChild(frag);
  }

  /* ── Constelación de la sección Seguridad (canvas) ──── */
  const canvas = $("#securityStars");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let stars = [], W = 0, H = 0, rafId = null;

    const resize = () => {
      W = canvas.width  = canvas.offsetWidth  * devicePixelRatio;
      H = canvas.height = canvas.offsetHeight * devicePixelRatio;
      const n = Math.min(140, Math.floor(canvas.offsetWidth / 9));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: (Math.random() * 1.6 + 0.4) * devicePixelRatio,
        tw: Math.random() * Math.PI * 2,
        ts: 0.008 + Math.random() * 0.02,
        vx: (Math.random() - 0.5) * 0.12 * devicePixelRatio,
        vy: -(0.05 + Math.random() * 0.18) * devicePixelRatio,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const st of stars) {
        st.tw += st.ts;
        st.x += st.vx; st.y += st.vy;
        if (st.y < -4) { st.y = H + 4; st.x = Math.random() * W; }
        if (st.x < -4) st.x = W + 4;
        if (st.x > W + 4) st.x = -4;

        const alpha = 0.35 + Math.sin(st.tw) * 0.45;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 184, 75, ${alpha.toFixed(3)})`;
        ctx.shadowColor = "rgba(232,184,75,.8)";
        ctx.shadowBlur = st.r * 4;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    // Solo anima mientras la sección es visible
    const visObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        resize();
        draw();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }, { threshold: 0.05 });
    visObserver.observe(canvas);
    addEventListener("resize", () => { if (rafId) resize(); }, { passive: true });
  }

  /* ── Carrusel infinito de alumnos (duplicar pista) ───── */
  const stripTrack = $("#studentsStrip");
  if (stripTrack) {
    stripTrack.innerHTML += stripTrack.innerHTML; // duplicado para bucle translateX(-50%)
    stripTrack.setAttribute("aria-hidden", "true"); // decorativo: las fotos ya tienen alt en la primera copia...
    // Mejor accesible: quitamos aria-hidden y dejamos que sea contenido normal.
    stripTrack.removeAttribute("aria-hidden");
  }

  /* ── Carrusel de profesores ──────────────────────────── */
  const teachersCarousel = $("#teachersCarousel");
  if (teachersCarousel) {
    const track = $(".carousel__track", teachersCarousel);

    const stepSize = () => {
      const card = $(".teacher", track);
      return card ? card.getBoundingClientRect().width + 25 : 275;
    };

    $$(".carousel__btn", teachersCarousel).forEach(btn => {
      btn.addEventListener("click", () => {
        track.scrollBy({ left: Number(btn.dataset.dir) * stepSize(), behavior: reduceMotion ? "auto" : "smooth" });
      });
    });

    // Autoplay pausable (se detiene con hover o foco dentro)
    let autoTimer = null;
    const startAuto = () => {
      if (reduceMotion || autoTimer) return;
      autoTimer = setInterval(() => {
        const maxLeft = track.scrollWidth - track.clientWidth;
        if (track.scrollLeft >= maxLeft - 4) {
          track.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          track.scrollBy({ left: stepSize(), behavior: "smooth" });
        }
      }, 4200);
    };
    const stopAuto = () => { clearInterval(autoTimer); autoTimer = null; };

    ["mouseenter", "focusin"].forEach(ev => track.addEventListener(ev, stopAuto));
    ["mouseleave", "focusout"].forEach(ev => track.addEventListener(ev, startAuto));
    startAuto();

    // Arrastre con el ratón
    let isDown = false, startX = 0, startScroll = 0;
    track.addEventListener("pointerdown", e => {
      isDown = true; startX = e.clientX; startScroll = track.scrollLeft;
      stopAuto();
    });
    addEventListener("pointermove", e => {
      if (!isDown) return;
      track.scrollLeft = startScroll - (e.clientX - startX);
    });
    addEventListener("pointerup", () => { isDown = false; startAuto(); });
  }

  /* ── Lightbox de galería ─────────────────────────────── */
  const lightbox = $("#lightbox");
  if (lightbox) {
    const stage   = $("#lightboxStage");
    const caption = $("#lightboxCaption");
    const closeBtn = $("#lightboxClose");

    $$(".masonry__item").forEach(item => {
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `Ampliar: ${item.dataset.caption || ""}`);

      const open = () => {
        const img = $("img", item);
        stage.style.backgroundImage = img ? `url("${img.src}")` : "";
        stage.style.background =
          stage.style.background ||
          getComputedStyle(item).background; // hereda placeholder si no hay foto
        stage.className = "lightbox__stage " + [...item.classList].filter(c => c.startsWith("ph-")).join(" ");
        caption.textContent = item.dataset.caption || "";
        lightbox.showModal();
      };

      item.addEventListener("click", open);
      item.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
    });

    closeBtn.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", e => { if (e.target === lightbox) lightbox.close(); });
  }

  /* ── Cursor nota musical (sección experiencia) ──────── */
  const splitSection = $("#experiencia");
  if (splitSection && matchMedia("(hover:hover) and (pointer:fine)").matches && !reduceMotion) {
    const note = document.createElement("span");
    note.textContent = "🎵";
    Object.assign(note.style, {
      position: "fixed", zIndex: "80", pointerEvents: "none",
      fontSize: "22px", opacity: "0", willChange: "transform",
      transition: "opacity .25s ease",
    });
    document.body.appendChild(note);

    let tx = 0, ty = 0, cx = 0, cy = 0, trailingRaf = null;
    const follow = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      note.style.transform = `translate(${cx}px, ${cy}px) rotate(${(tx - cx) * 0.6}deg)`;
      trailingRaf = requestAnimationFrame(follow);
    };

    splitSection.addEventListener("mouseenter", () => { note.style.opacity = "1"; });
    splitSection.addEventListener("mouseleave", () => {
      note.style.opacity = "0";
      cancelAnimationFrame(trailingRaf);
    });
    splitSection.addEventListener("mousemove", e => {
      tx = e.clientX + 14; ty = e.clientY + 16;
      if (!trailingRaf) follow();
    });
  }

  /* ── Formulario de inscripción (validación demo) ────── */
  const form = $("#signupForm");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault(); // Demo local: no envía aún. Cambia esto al conectar backend real.
      const status = $("#formStatus");
      const required = $$("input[required], select[required]", form);
      let firstInvalid = null;

      required.forEach(field => {
        const ok = field.checkValidity() && field.value.trim() !== "";
        field.classList.toggle("is-invalid", !ok);
        if (!ok && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        status.textContent = "Por favor completa los campos marcados.";
        status.classList.add("is-error");
        firstInvalid.focus();
        return;
      }

      status.classList.remove("is-error");
      status.textContent = "✨ ¡Solicitud recibida! Te contactaremos en menos de 24 horas.";
      form.reset();

      // TODO producción: enviar a https://forms.tuacademia.com/inscripcion
      // form.submit();
    });

    form.addEventListener("input", e => e.target.classList.remove("is-invalid"));
  }

  /* ── Año dinámico ────────────────────────────────────── */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
