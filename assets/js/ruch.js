// Ruch makiety: nagłówki słowo po słowie, rozjaśnianie zdania, paralaksa zdjęć,
// kropki kroków, chowany nagłówek, kolejność wejścia elementów list.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Dzieli tekst elementu na słowa (tylko węzły tekstowe, twarda spacja zostaje w słowie). */
const splitWords = (el, cls) => {
  const walk = (node) => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === Node.ELEMENT_NODE) { walk(n); continue; }
      if (n.nodeType !== Node.TEXT_NODE || !n.textContent.trim()) continue;
      const frag = document.createDocumentFragment();
      for (const part of n.textContent.split(/( +)/)) {
        if (!part) continue;
        if (/^ +$/.test(part)) { frag.append(' '); continue; }
        const w = document.createElement('span');
        w.className = cls;
        const inner = document.createElement('span');
        inner.textContent = part;
        w.append(inner);
        frag.append(w);
      }
      n.replaceWith(frag);
    }
  };
  walk(el);
  el.querySelectorAll(`.${cls}`).forEach((w, i) => w.style.setProperty('--i', String(i)));
};

/** Numer kolejny dla opóźnień w CSS. */
const indexChildren = (selector) => {
  for (const el of document.querySelectorAll(selector)) {
    el.style.setProperty('--i', String([...el.parentElement.children].indexOf(el)));
  }
};
indexChildren('.sits > .sit');
indexChildren('.facts__list > li');
indexChildren('.mega__list > li');
indexChildren('.faq__list > .qa');
indexChildren('.drawer__nav > *');
indexChildren('.ftr__map > div');

// nagłówki sekcji: słowa spod maski
const heads = [...document.querySelectorAll('.area__head h2, .how h2, .about__head h2, .reviews h2, .faq h2, .end h2, .phero h1, .ptop h1, .sec__head h2, .rel__head h2, .scope > h2, .lead-who h2')];
heads.forEach((h) => { splitWords(h, 'w'); h.classList.add('split'); });
const lead = document.querySelector('.facts__lead');
const leadWords = lead ? (splitWords(lead, 'sw'), [...lead.querySelectorAll('.sw')]) : [];

const io = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
}, { rootMargin: '0px 0px -10% 0px' });
heads.forEach((h) => io.observe(h));

// przewijanie: paralaksa, zdanie, kropki kroków, chowany nagłówek
const photos = [...document.querySelectorAll('.ph img, .phero__img img')];
const steps = document.querySelector('.steps');
const stepItems = steps ? [...steps.children] : [];
const hdr = document.querySelector('.hdr');
let lastY = scrollY;
let ticking = false;

const frame = () => {
  ticking = false;
  const vh = innerHeight;
  const y = scrollY;

  for (const img of photos) {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) continue;
    const p = (r.top + r.height / 2 - vh / 2) / vh;
    img.style.transform = `translate3d(0, ${(p * -7).toFixed(2)}%, 0) scale(1.14)`;
  }

  if (lead && leadWords.length) {
    const r = lead.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (r.height + vh * 0.35)));
    const lit = Math.round(p * leadWords.length * 1.15);
    leadWords.forEach((w, i) => w.classList.toggle('on', i < lit));
  }

  if (steps) {
    const p = Number(getComputedStyle(steps).getPropertyValue('--p')) || 0;
    stepItems.forEach((li, i) => li.classList.toggle('on', p >= i / stepItems.length + 0.02));
  }

  if (hdr) {
    const d = y - lastY;
    const busy = document.querySelector('.nav__btn[aria-expanded="true"], .drawer.is-open, .hdr:focus-within');
    if (y < 200 || d < -6 || busy) hdr.classList.remove('is-hidden');
    else if (d > 6) hdr.classList.add('is-hidden');
    lastY = y;
  }
};
const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

if (reduced) {
  document.querySelectorAll('.split, .sw').forEach((el) => el.classList.add('is-in', 'on'));
} else {
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  frame();
}
