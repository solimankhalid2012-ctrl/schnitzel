"use strict";

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Preloader ---------- */
const preloader = $("#preloader");
const preFill = $("#preloaderFill");

let fakeProgress = 0;
const progressTimer = setInterval(() => {
  fakeProgress = Math.min(fakeProgress + Math.random() * 20, 90);
  if (preFill) preFill.style.width = fakeProgress + "%";
}, 180);

function finishPreload() {
  clearInterval(progressTimer);
  if (preFill) preFill.style.width = "100%";
  setTimeout(() => {
    preloader.classList.add("done");
    document.body.style.overflow = "";
  }, 500);
}

document.body.style.overflow = "hidden";
window.addEventListener("load", finishPreload);
setTimeout(finishPreload, 3500);

/* ---------- Navbar ---------- */
const navbar = $("#navbar");
const backTop = $("#backTop");
const scrollProgress = $("#scrollProgress");

function onScroll() {
  const y = window.scrollY;
  navbar.classList.toggle("scrolled", y > 40);
  backTop.classList.toggle("show", y > 600);
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (y / docH) * 100 + "%";
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Mobile menu ---------- */
const menuToggle = $("#menuToggle");
const mobileMenu = $("#mobileMenu");

menuToggle.addEventListener("click", () => {
  const open = mobileMenu.classList.toggle("open");
  menuToggle.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
});

$$("#mobileMenu a").forEach((link, i) => {
  link.style.transitionDelay = i * 0.06 + "s";
  link.addEventListener("click", () => {
    if (link.getAttribute("href").startsWith("#")) {
      mobileMenu.classList.remove("open");
      menuToggle.classList.remove("open");
      document.body.style.overflow = "";
    }
  });
});

/* ---------- Active nav link ---------- */
const sections = $$("main section[id]");
const navLinks = $$(".nav-link");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((l) =>
        l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id)
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

sections.forEach((s) => sectionObserver.observe(s));

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

$$(".reveal, .reveal-right").forEach((el) => revealObserver.observe(el));

/* ---------- Hero slideshow ---------- */
const slides = $$(".hero-slide");
const dotsWrap = $("#slideDots");
let currentSlide = 0;
let slideTimer;

slides.forEach((_, i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", "صورة " + (i + 1));
  b.addEventListener("click", () => goToSlide(i));
  dotsWrap.appendChild(b);
});
const slideBtns = $$("button", dotsWrap);

function goToSlide(i) {
  currentSlide = i % slides.length;
  slides.forEach((s, k) => {
    s.classList.toggle("active", k === currentSlide);
    if (k === currentSlide && !prefersReduced) {
      s.style.animation = "none";
      void s.offsetWidth;
      s.style.animation = "";
    }
  });
  slideBtns.forEach((d, k) => d.classList.toggle("active", k === currentSlide));
  restartSlides();
}

function restartSlides() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => goToSlide(currentSlide + 1), 6000);
}

goToSlide(0);

/* ---------- Menu tabs ---------- */
const tabButtons = $$(".tab-btn");
const tabPanels = $$(".tab-panel");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    tabPanels.forEach((p) => p.classList.remove("active"));
    const panel = $("#tab-" + btn.dataset.tab);
    if (panel) {
      panel.classList.add("active");
      $$(".reveal", panel).forEach((el) => el.classList.add("visible"));
    }
  });
});

/* ---------- Footer year ---------- */
$("#year").textContent = new Date().getFullYear();
