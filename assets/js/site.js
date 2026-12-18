// Makieta Adwokaci Dziemianowicz: nagłówek, menu, ruch, linia kroków, formularz.
import './ruch.js?v=3.0.0';

const root = document.documentElement;
root.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const loaded = () => requestAnimationFrame(() => document.body.classList.add('is-loaded'));
if (document.readyState === 'complete') loaded(); else addEventListener('load', loaded);
setTimeout(loaded, 1800);

// nagłówek i pasek telefonów
const hdr = document.querySelector('.hdr');
const callbar = document.querySelector('.callbar');
const firstScreen = document.querySelector('.hero, .phero');
const onScroll = () => {
  const y = scrollY;
  hdr?.classList.toggle('is-solid', y > 40);
  if (callbar && firstScreen) callbar.classList.toggle('is-on', y > firstScreen.offsetHeight * 0.6);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// rozwijane menu usług (klik, najechanie myszą, Escape, klik poza)
const megaBtns = [...document.querySelectorAll('.nav__btn')];
let megaTimer;
const setMega = (btn, open) => {
  for (const b of megaBtns) {
    const on = b === btn && open;
    b.setAttribute('aria-expanded', String(on));
    const panel = document.getElementById(b.getAttribute('aria-controls'));
    if (!panel) continue;
    panel.hidden = !on;
    panel.classList.toggle('is-open', on);
  }
};
const openBtn = () => megaBtns.find((b) => b.getAttribute('aria-expanded') === 'true');
for (const btn of megaBtns) {
  const panel = document.getElementById(btn.getAttribute('aria-controls'));
  btn.addEventListener('click', () => setMega(btn, btn.getAttribute('aria-expanded') !== 'true'));
  for (const el of [btn, panel]) {
    el?.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(megaTimer); megaTimer = setTimeout(() => setMega(btn, true), 90); });
    el?.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(megaTimer); megaTimer = setTimeout(() => setMega(btn, false), 220); });
  }
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setMega(btn, true); panel?.querySelector('a')?.focus(); }
  });
}
addEventListener('keydown', (e) => {
  const b = openBtn();
  if (e.key === 'Escape' && b) { setMega(b, false); b.focus(); }
});
document.addEventListener('click', (e) => { if (openBtn() && !e.target.closest('.hdr')) setMega(null, false); });
document.addEventListener('focusin', (e) => { if (openBtn() && !e.target.closest('.hdr')) setMega(null, false); });
document.querySelectorAll('.mega a').forEach((a) => a.addEventListener('click', () => setMega(null, false)));

// menu na telefonie
const drawer = document.getElementById('menu');
const menuBtn = document.querySelector('.menu-btn');
const setMenu = (open) => {
  drawer.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  (open ? drawer.querySelector('.drawer__close') : menuBtn).focus();
};
menuBtn?.addEventListener('click', () => setMenu(true));
drawer?.querySelector('.drawer__close').addEventListener('click', () => setMenu(false));
drawer?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer?.classList.contains('is-open')) setMenu(false); });

// pojawianie się sekcji
const io = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rv').forEach((el) => io.observe(el));

// linia kroków „Jak pracujemy”
const steps = document.querySelector('.steps');
let ticking = false;
const frame = () => {
  ticking = false;
  const vh = innerHeight;
  if (steps) {
    const r = steps.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5)));
    steps.style.setProperty('--p', reduced ? 1 : p.toFixed(3));
  }
};
const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
frame();

// formularz: wybór ścieżki zmienia adresata; wysyłka tylko pokazowa
const LAWYERS = { b2b: 'adw. Krzysztofa Dziemianowicza', b2c: 'adw. Michała Dziemianowicza' };
document.querySelectorAll('.form').forEach((form) => {
  const to = form.querySelector('.form__to b');
  form.addEventListener('change', (e) => {
    if (e.target.name !== 'sciezka') return;
    form.dataset.path = e.target.value;
    if (to) to.textContent = LAWYERS[e.target.value];
  });
  form.addEventListener('input', (e) => {
    const f = e.target;
    if (f.getAttribute('aria-invalid') !== 'true') return;
    const ok = f.type === 'checkbox' ? f.checked : f.value.trim();
    if (ok) { f.setAttribute('aria-invalid', 'false'); const err = form.querySelector(`#${f.id}-err`); if (err) err.textContent = ''; }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    form.querySelectorAll('[required]').forEach((f) => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim();
      f.setAttribute('aria-invalid', String(bad));
      const err = form.querySelector(`#${f.id}-err`);
      if (err) err.textContent = bad ? (f.type === 'checkbox' ? 'Zaznacz zgodę, abyśmy mogli odpowiedzieć.' : 'Uzupełnij to pole.') : '';
      if (bad && !first) first = f;
    });
    if (first) { first.focus(); return; }
    const ok = document.createElement('p');
    ok.className = 'form__ok';
    ok.setAttribute('role', 'status');
    ok.textContent = `Dziękujemy. Wiadomość trafi do ${LAWYERS[form.dataset.path || 'b2b']}. To makieta, nic nie zostało wysłane.`;
    form.replaceChildren(ok);
  });
});
