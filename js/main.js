document.documentElement.classList.add('js');

/* ---------- Ao abrir/atualizar, sempre começar pela apresentação ----------
   Sem isso, o navegador volta para a última posição ou para o #ancora do endereço. */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
window.scrollTo(0, 0);
addEventListener('pageshow', () => window.scrollTo(0, 0));

/* Links internos (#secao) rolam até a seção sem gravar o #secao no endereço */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target && id) return;
  e.preventDefault();
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
});

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- Fundo aleatório ----------
   Cada visita sorteia uma paleta e a posição, o tamanho e o ritmo de cada bolha.
   O vidro (backdrop-filter) desfoca esse fundo e dá o efeito "liquid glass". */
const PALETTES = [
  ['#2dd4bf', '#38bdf8', '#a78bfa', '#f0abfc', '#5eead4'], // lagoa
  ['#fb7185', '#f59e0b', '#fde047', '#f472b6', '#fdba74'], // pôr do sol
  ['#34d399', '#a3e635', '#22d3ee', '#4ade80', '#bef264'], // floresta
  ['#818cf8', '#c084fc', '#60a5fa', '#e879f9', '#93c5fd'], // aurora
  ['#14b8a6', '#f97316', '#0ea5e9', '#facc15', '#ec4899'], // vibrante
];
const bg = $('#bg');
const BLOBS = matchMedia('(max-width: 640px)').matches ? 5 : 7;
for (let i = 0; i < BLOBS; i++) bg.insertBefore(document.createElement('span'), bg.firstChild).className = 'blob';

// 1ª pintura sempre com a paleta "floresta" (verde); o botão de sortear volta a ser aleatório
function paintBackground(palette = pick(PALETTES)) {
  $$('.blob', bg).forEach((b, i) => {
    const c1 = palette[i % palette.length];
    const c2 = palette[(i + 2) % palette.length];
    const props = {
      '--x': `${rand(-5, 105)}%`,
      '--y': `${rand(-5, 105)}%`,
      '--s': `${rand(38, 70)}vmax`,
      '--c1': c1,
      '--c2': `${c2}aa`,
      '--d': `${rand(18, 34)}s`,
      '--delay': `${rand(-30, 0)}s`,
      '--dx': `${rand(6, 16)}vw`,
      '--dy': `${rand(6, 16)}vh`,
    };
    Object.entries(props).forEach(([k, v]) => b.style.setProperty(k, v));
  });
}
paintBackground(PALETTES[2]);

$('#shuffle').addEventListener('click', (e) => {
  paintBackground(pick(PALETTES));
  e.currentTarget.classList.remove('spin');
  void e.currentTarget.offsetWidth; // reinicia a animação
  e.currentTarget.classList.add('spin');
});

/* ---------- Reflexo do vidro segue o ponteiro (só com mouse) ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let raf = 0, last;
  addEventListener('pointermove', (e) => {
    last = e;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      $$('.glass').forEach((g) => {
        const r = g.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        g.style.setProperty('--mx', `${last.clientX - r.left}px`);
        g.style.setProperty('--my', `${last.clientY - r.top}px`);
      });
    });
  }, { passive: true });
}

/* ---------- Colagem em parallax (Sobre mim) ----------
   Cada foto anda em Y numa velocidade própria (data-speed) conforme a rolagem.
   No celular o efeito é mais suave, e some se o usuário pedir menos movimento. */
const snaps = $$('[data-speed]');
if (snaps.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let ticking = false;
  const update = () => {
    ticking = false;
    const factor = innerWidth < 640 ? 0.8 : 1.7;
    const mid = innerHeight / 2;
    snaps.forEach((el, i) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const dist = r.top + r.height / 2 - mid;
      const speed = parseFloat(el.dataset.speed);
      const offset = dist * speed * factor;
      // além de subir/descer, cada foto balança para o lado e gira um pouco
      const side = (i % 2 ? 1 : -1) * dist * 0.03 * factor;
      const turn = dist * speed * 0.025;
      el.style.setProperty('--py', `${offset.toFixed(1)}px`);
      el.style.setProperty('--px', `${side.toFixed(1)}px`);
      el.style.setProperty('--pr', `${turn.toFixed(2)}deg`);
    });
  };
  const onScrollParallax = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScrollParallax, { passive: true });
  addEventListener('resize', onScrollParallax);
  update();
}

/* ---------- Foto do hero em camadas (efeito 3D) ----------
   Ao rolar, o cenário desce e a pessoa sobe; com o mouse, as camadas se movem em sentidos opostos. */
const depth = $('#depth');
if (depth && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let mx = 0, my = 0, queued = false;
  const paint = () => {
    queued = false;
    // progresso de 0 a 1 enquanto a foto sai da tela (no celular isso acontece com pouca rolagem)
    const r = depth.getBoundingClientRect();
    const p = Math.min(Math.max(scrollY / (r.bottom + scrollY), 0), 1);
    const k = 1;
    // cenário: desce e aproxima; pessoa: sobe e cresce um pouco (efeito "dolly")
    depth.style.setProperty('--bx', `${(-mx * 12 * k).toFixed(1)}px`);
    depth.style.setProperty('--by', `${((p * 60 - my * 10) * k).toFixed(1)}px`);
    depth.style.setProperty('--bs', (1.3 + p * 0.06).toFixed(3));
    depth.style.setProperty('--fx', `${(mx * 8 * k).toFixed(1)}px`);
    depth.style.setProperty('--fy', `${((-p * 14 + my * 4) * k).toFixed(1)}px`);
    depth.style.setProperty('--fs', (1 + p * 0.06).toFixed(3));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', queue, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      mx = (e.clientX / innerWidth) * 2 - 1;
      my = (e.clientY / innerHeight) * 2 - 1;
      queue();
    }, { passive: true });
  }
  paint();
}

/* ---------- Tema claro/escuro ---------- */
$('#theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
});

/* ---------- Animação de entrada ---------- */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('is-visible');
      revealObs.unobserve(en.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

$$('.reveal').forEach((el) => {
  const siblings = $$(':scope > .reveal', el.parentElement);
  el.style.transitionDelay = `${Math.min(Math.max(siblings.indexOf(el), 0), 4) * 70}ms`;
  revealObs.observe(el);
});

/* ---------- Aba ativa no menu (e rolagem da aba para a vista no celular) ---------- */
const menu = $('#menu');
const links = $$('a', menu);
const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    links.forEach((l) => {
      const on = l.getAttribute('href') === `#${en.target.id}`;
      l.classList.toggle('is-active', on);
      if (on && menu.scrollWidth > menu.clientWidth) {
        menu.scrollTo({ left: l.offsetLeft - 12, behavior: 'smooth' });
      }
    });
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

/* ---------- Rodapé: ano e "atualizado em" ---------- */
$('#year').textContent = new Date().getFullYear();
const mod = new Date(document.lastModified);
if (!isNaN(mod) && mod.getFullYear() >= 2026) {
  const el = $('#updated');
  el.dateTime = mod.toISOString().slice(0, 10);
  el.textContent = mod.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}
