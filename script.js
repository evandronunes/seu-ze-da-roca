// ============================================================================
// Configurações da Página de Vendas — 150 Receitas Naturais do Seu Zé da Roça
// ============================================================================
const CONFIG = {
  CHECKOUT_URL: "https://pay.wiapy.com/stJtbnn2oQK",
  FORWARD_UTM: true,
};

function buildCheckoutUrl(baseUrl, forwardUtm) {
  if (!forwardUtm || !window.location.search) {
    return baseUrl;
  }
  try {
    const target = new URL(baseUrl, window.location.href);
    const incoming = new URLSearchParams(window.location.search);
    incoming.forEach((value, key) => {
      if (!target.searchParams.has(key)) {
        target.searchParams.set(key, value);
      }
    });
    return target.toString();
  } catch {
    const sep = baseUrl.includes("?") ? "&" : "?";
    return baseUrl + sep + window.location.search.replace(/^\?/, "");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Links de checkout reais (com repasse automático de UTMs quando ativo)
  const finalCheckoutUrl = buildCheckoutUrl(CONFIG.CHECKOUT_URL, CONFIG.FORWARD_UTM);
  document.querySelectorAll(".js-checkout-link").forEach((link) => {
    link.setAttribute("href", finalCheckoutUrl);
  });

  // 2. Carrossel dos 6 prints reais das páginas internas
  const track = document.getElementById("printsTrack");
  const prevBtn = document.getElementById("carPrev");
  const nextBtn = document.getElementById("carNext");
  const dotsWrap = document.getElementById("carDots");
  const slides = track ? Array.from(track.querySelectorAll(".print-slide")) : [];

  if (track && slides.length && dotsWrap) {
    slides.forEach((slide, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "car-dot" + (idx === 0 ? " active" : "");
      dot.setAttribute("aria-label", `Ver página ${idx + 1}`);
      dot.addEventListener("click", () => {
        track.scrollTo({
          left: slide.offsetLeft - track.offsetLeft,
          behavior: "smooth",
        });
      });
      dotsWrap.appendChild(dot);
    });

    const dots = Array.from(dotsWrap.querySelectorAll(".car-dot"));
    const updateDots = () => {
      const currentScroll = track.scrollLeft;
      let activeIndex = 0;
      let bestDistance = Infinity;
      slides.forEach((slide, idx) => {
        const dist = Math.abs((slide.offsetLeft - track.offsetLeft) - currentScroll);
        if (dist < bestDistance) {
          bestDistance = dist;
          activeIndex = idx;
        }
      });
      dots.forEach((dot, idx) => dot.classList.toggle("active", idx === activeIndex));
    };

    track.addEventListener("scroll", updateDots, { passive: true });

    const stepWidth = () => (slides[0]?.offsetWidth || 300) + 20;
    prevBtn?.addEventListener("click", () => {
      track.scrollBy({ left: -stepWidth(), behavior: "smooth" });
    });
    nextBtn?.addEventListener("click", () => {
      track.scrollBy({ left: stepWidth(), behavior: "smooth" });
    });
  }

  // 3. Lightbox para ampliar prints reais em leitura confortável
  const lightbox = document.getElementById("printLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.src = "";
  };

  document.querySelectorAll(".js-zoom-print").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      const src = trigger.getAttribute("data-src") || "";
      const caption = trigger.getAttribute("data-caption") || "";
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      lightboxCaption.textContent = caption;
      lightbox.classList.add("is-open");
      document.body.classList.add("lightbox-open");
      document.body.style.overflow = "hidden";
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox?.classList.contains("is-open")) {
      closeLightbox();
    }
  });

  // 4. Barra fixa mobile inteligente: oculta no Hero, oculta com #oferta na tela e com Lightbox aberto
  const stickyBar = document.querySelector(".sticky-mobile");
  const heroCta = document.querySelector(".hero-cta-wrap");
  const ofertaSection = document.getElementById("oferta");

  if (stickyBar && heroCta) {
    const updateStickyVisibility = () => {
      const heroRect = heroCta.getBoundingClientRect();
      const passedHeroCta = heroRect.bottom < 20;

      let ofertaVisible = false;
      if (ofertaSection) {
        const ofertaRect = ofertaSection.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        ofertaVisible = ofertaRect.top < vh - 90 && ofertaRect.bottom > 90;
      }

      const isLightboxOpen = document.body.classList.contains("lightbox-open");
      stickyBar.classList.toggle("is-visible", passedHeroCta && !ofertaVisible && !isLightboxOpen);
    };

    window.addEventListener("scroll", updateStickyVisibility, { passive: true });
    window.addEventListener("resize", updateStickyVisibility, { passive: true });
    updateStickyVisibility();
  }

  // 5. Acordeão limpo no FAQ (ao abrir um item, fecha os outros)
  const faqItems = Array.from(document.querySelectorAll(".faq-list details"));
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      }
    });
  });
});
