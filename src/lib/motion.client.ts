// Smooth scroll (Lenis) + reveal-on-scroll (IntersectionObserver + GSAP tween).
// Reveal via IO = affidabile su load e scroll nativo, indipendente da Lenis.
// Rispetta prefers-reduced-motion. Fallback: se il JS non parte, <noscript> mostra tutto.
import Lenis from "lenis";
import { gsap } from "gsap";

const prefersReduced =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initReveal() {
  const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (prefersReduced || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-revealed"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        const delay = parseFloat(el.dataset.revealDelay || "0");
        el.classList.add("is-revealed");
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 30 },
          { autoAlpha: 1, y: 0, duration: 0.8, delay, ease: "power2.out", clearProps: "transform" }
        );
        io.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.04 }
  );
  els.forEach((el) => io.observe(el));

  // safety net: se qualcosa resta osservato oltre 4s (es. errore tween), mostralo comunque
  window.setTimeout(() => els.forEach((el) => el.classList.add("is-revealed")), 4000);
}

function initLenis() {
  if (prefersReduced) return;
  const lenis = new Lenis({
    duration: 1.1,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  function raf(time: number) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // anchor links interni → scroll morbido
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target as HTMLElement, { offset: -80 });
      }
    });
  });
}

function init() {
  initReveal();
  initLenis();
}

if (document.readyState !== "loading") init();
else document.addEventListener("DOMContentLoaded", init);
