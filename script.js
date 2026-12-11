document.addEventListener("DOMContentLoaded", () => {

  /* ---------- Décodage des images en arrière-plan ---------- */
  document.querySelectorAll("img").forEach(im => { im.decoding = "async"; });

  /* ---------- Mode écoute immersive (page des sons) ---------- */
  const cards = document.querySelectorAll(".sound-card");
  let active = null;
  let timer = null;

  cards.forEach(card => {
    const iframe = card.querySelector("iframe");
    if (!iframe) return;

    const activate = () => {
      clearTimeout(timer);
      document.querySelectorAll(".immersive-active").forEach(c => c.classList.remove("immersive-active"));
      card.classList.add("immersive-active");
      document.body.classList.add("immersive");
      active = card;
    };

    iframe.addEventListener("mouseenter", activate);
    iframe.addEventListener("focus", activate);

    card.addEventListener("mouseleave", () => {
      timer = setTimeout(() => {
        if (active === card) {
          document.body.classList.remove("immersive");
          card.classList.remove("immersive-active");
          active = null;
        }
      }, 1200);
    });
  });

  /* ---------- Apparition douce ---------- */
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.05 });
    document.querySelectorAll(".sound-card, .photo-grid img, .section-title, .atelier-text, .about").forEach(el => {
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  /* ---------- Agrandissement des photos ---------- */
  const lb = document.getElementById("lightbox");
  if (lb) {
    const lbImg = lb.querySelector("img");
    const lbCap = lb.querySelector(".lb-cap");
    const btnPrev = lb.querySelector(".lb-prev");
    const btnNext = lb.querySelector(".lb-next");
    const btnClose = lb.querySelector(".lb-close");
    let group = [];
    let idx = 0;

    const show = n => {
      idx = (n + group.length) % group.length;
      const im = group[idx];
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt;
      lbCap.textContent = im.alt;
    };

    const openLb = img => {
      const g = img.closest(".photo-grid");
      group = g ? Array.from(g.querySelectorAll("img")) : [img];
      show(group.indexOf(img));
      const multi = group.length > 1;
      btnPrev.style.display = multi ? "" : "none";
      btnNext.style.display = multi ? "" : "none";
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      btnClose.focus();
    };

    const closeLb = () => {
      lb.hidden = true;
      lbImg.src = "";
      document.body.style.overflow = "";
    };

    document.querySelectorAll(".photo-grid img, .portrait").forEach(im => {
      im.tabIndex = 0;
      im.addEventListener("click", () => openLb(im));
      im.addEventListener("keydown", e => { if (e.key === "Enter") openLb(im); });
    });

    btnClose.addEventListener("click", closeLb);
    btnPrev.addEventListener("click", e => { e.stopPropagation(); show(idx - 1); });
    btnNext.addEventListener("click", e => { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
    lbImg.addEventListener("click", e => e.stopPropagation());

    document.addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft" && group.length > 1) show(idx - 1);
      if (e.key === "ArrowRight" && group.length > 1) show(idx + 1);
    });
  }

  /* ---------- Carte des prises de son (page des sons) ---------- */
  const mapEl = document.getElementById("map");
  if (mapEl) {
    let mapStarted = false;

    const initMap = () => {
      const map = L.map("map", {
        scrollWheelZoom: false,
        dragging: !L.Browser.mobile,
        tap: false
      }).setView([46.2, 2.6], 5);

      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 18,
        attribution: "&copy; OpenStreetMap &copy; CARTO"
      }).addTo(map);

      const M = "Mammifères sauvages", O = "Chants d'oiseaux", I = "Insectes",
            T = "Troupeaux", G = "Géophonie", P = "Paysages sonores", A = "Anthropophonie";
      const anchor = {};
      anchor[M] = "mammiferes"; anchor[O] = "oiseaux"; anchor[I] = "insectes";
      anchor[T] = "troupeaux"; anchor[G] = "geophonie"; anchor[P] = "paysages-sonores"; anchor[A] = "anthropophonie";

      const places = [
        ["Vercors",                    45.05,  5.45, [M, G]],
        ["Mercantour",                 44.15,  7.00, [M, T]],
        ["Dévoluy",                    44.68,  5.92, [G]],
        ["Hérault",                    43.65,  3.40, [O]],
        ["Isère",                      45.25,  5.50, [O, I, P]],
        ["Drôme (forêt de Saou)",      44.70,  5.07, [M]],
        ["Ardèche",                    44.85,  4.60, [G]],
        ["Var",                        43.45,  6.30, [O]],
        ["Aude (Port Leucate)",        42.91,  3.04, [P]],
        ["Alpes-de-Haute-Provence",    43.97,  5.83, [P]],
        ["Finistère",                  48.00, -4.40, [P]],
        ["Lozère",                     44.50,  3.50, [A]],
        ["Grenoble",                   45.19,  5.72, [A]],
        ["Chambéry",                   45.57,  5.92, [A]],
        ["Madère",                     32.75, -16.95, [O]]
      ];

      places.forEach(pl => {
        const links = pl[3].map(c => '<a href="#' + anchor[c] + '">' + c + "</a>").join("");
        L.circleMarker([pl[1], pl[2]], {
          radius: 8, color: "#f3b66c", weight: 2, fillColor: "#f3b66c", fillOpacity: 0.35
        }).addTo(map).bindPopup("<strong>" + pl[0] + "</strong>" + links);
      });

      setTimeout(() => map.invalidateSize(), 300);
    };

    const loadMap = () => {
      if (mapStarted) return;
      mapStarted = true;
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(css);
      const js = document.createElement("script");
      js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
      js.onload = initMap;
      document.head.appendChild(js);
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries, obs) => {
        if (entries.some(e => e.isIntersecting)) { loadMap(); obs.disconnect(); }
      }, { rootMargin: "800px" }).observe(mapEl);
    } else {
      loadMap();
    }
  }
});