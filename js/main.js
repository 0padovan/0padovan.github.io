document.documentElement.classList.add('js');

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Tema claro/escuro ---------- */
$('#theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
});

/* ---------- Menu mobile ---------- */
const menu = $('#menu');
const burger = $('#menu-toggle');
const setMenu = (open) => {
  menu.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
$$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* ---------- Borda da navegação ao rolar ---------- */
const nav = $('.nav');
const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Animação de entrada ---------- */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('is-visible');
      revealObs.unobserve(en.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

$$('.reveal').forEach((el, i) => {
  // pequeno atraso em sequência para elementos irmãos (efeito cascata)
  const siblings = $$('.reveal', el.parentElement);
  el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 4) * 70}ms`;
  revealObs.observe(el);
});

/* ---------- Link ativo no menu ---------- */
const links = $$('.nav__menu a');
const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${en.target.id}`));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => sectionObs.observe(s));

/* ---------- Copiar e-mail ---------- */
const copyBtn = $('#copy-email');
const toast = $('#toast');
copyBtn.addEventListener('click', async () => {
  const email = $('#email').textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    // fallback para navegadores sem Clipboard API
    const ta = Object.assign(document.createElement('textarea'), { value: email });
    document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  copyBtn.classList.add('is-copied');
  $('.copy-label', copyBtn).textContent = 'Copiado ✓';
  toast.textContent = 'E-mail copiado para a área de transferência.';
  clearTimeout(copyBtn._t);
  copyBtn._t = setTimeout(() => {
    copyBtn.classList.remove('is-copied');
    $('.copy-label', copyBtn).textContent = 'Copiar e-mail';
    toast.textContent = '';
  }, 2200);
});

/* ---------- Ano no rodapé ---------- */
$('#year').textContent = new Date().getFullYear();
