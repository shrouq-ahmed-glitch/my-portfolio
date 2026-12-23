const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;

/* ===== 1) Active link + 6) Scroll to top ===== */
const navLinks = $$('.nav-links a[href^="#"]');
// بناخد السكاشن اللي ليها لينك في الـ Navbar بس
const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
const topBtn = $('#scroll-to-top');

function onScroll() {
  let current = sections[0]?.id;
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top <= 120) current = s.id;
  });
  if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
    current = sections.at(-1)?.id;
  }
  navLinks.forEach((a) =>
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`)
  );

  const hidden = window.scrollY < 300;
  topBtn.classList.toggle('opacity-0', hidden);
  topBtn.classList.toggle('invisible', hidden);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ===== 2) Dark / Light ===== */
const themeBtn = $('#theme-toggle-button');

function setTheme(isDark) {
  root.classList.toggle('dark', isDark);
  themeBtn.setAttribute('aria-pressed', isDark);
}
setTheme(localStorage.getItem('theme') !== 'light'); // الموقع dark by default
themeBtn.addEventListener('click', () => {
  const isDark = !root.classList.contains('dark');
  setTheme(isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

/* ===== 3) Portfolio tabs ===== */
const filters = $$('.portfolio-filter');
const ACTIVE = ['active', 'bg-linear-to-r', 'from-primary', 'to-secondary', 'text-white',
  'hover:shadow-lg', 'hover:shadow-primary/50'];
const IDLE = ['bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300',
  'hover:bg-slate-100', 'dark:hover:bg-slate-700', 'border', 'border-slate-300', 'dark:border-slate-700'];

filters.forEach((btn) =>
  btn.addEventListener('click', () => {
    filters.forEach((b) => {
      const on = b === btn;
      b.classList.remove(...(on ? IDLE : ACTIVE));
      b.classList.add(...(on ? ACTIVE : IDLE));
      b.setAttribute('aria-pressed', on);
    });
    const filter = btn.dataset.filter;
    $$('.portfolio-item').forEach((item) => {
      item.classList.toggle('hidden', filter !== 'all' && item.dataset.category !== filter);
    });
  })
);

/* ===== 4) Testimonials carousel ===== */
const track = $('#testimonials-carousel');
const cards = $$('.testimonial-card');
const dotsBox = $('.carousel-indicator').parentElement;
let index = 0;
let dots = [];

// عدد الكروت الظاهرة (Tailwind هو اللي محدد عرض الكارت)
const perView = () =>
  Math.round(track.parentElement.offsetWidth / cards[0].offsetWidth) || 1;
const maxIndex = () => Math.max(0, cards.length - perView());

function render() {
  // الصفحة RTL فالحركة بالموجب
  track.style.transform = `translateX(${index * cards[0].offsetWidth}px)`;
  dots.forEach((dot, i) => {
    const on = i === index;
    dot.classList.toggle('bg-accent', on);
    dot.classList.toggle('scale-125', on);
    dot.classList.toggle('bg-slate-400', !on);
    dot.classList.toggle('dark:bg-slate-600', !on);
    dot.setAttribute('aria-selected', on);
  });
}

function goTo(i) {
  const max = maxIndex();
  index = i > max ? 0 : i < 0 ? max : i; // يلف من الآخر للأول والعكس
  render();
}

function buildDots() {
  index = Math.min(index, maxIndex());
  dotsBox.innerHTML = '';
  dots = Array.from({ length: maxIndex() + 1 }, (_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className =
      'carousel-indicator w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 cursor-pointer';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `التوصية ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsBox.appendChild(dot);
    return dot;
  });
  render();
}

$('#next-testimonial').addEventListener('click', () => goTo(index + 1));
$('#prev-testimonial').addEventListener('click', () => goTo(index - 1));
window.addEventListener('resize', buildDots);
buildDots();

/* ===== 5) Settings sidebar ===== */
const gear = $('#settings-toggle');
const sidebar = $('#settings-sidebar');

function toggleSidebar(open) {
  sidebar.classList.toggle('translate-x-full', !open);
  sidebar.setAttribute('aria-hidden', !open);
  sidebar.inert = !open;
  gear.setAttribute('aria-expanded', open);
  gear.style.right = open ? '20rem' : '0'; // الترس يتحرك مع الـ sidebar
}
toggleSidebar(false);
gear.addEventListener('click', () => toggleSidebar(gear.getAttribute('aria-expanded') !== 'true'));
$('#close-settings').addEventListener('click', () => toggleSidebar(false));
document.addEventListener('click', (e) => {
  if (!sidebar.contains(e.target) && !gear.contains(e.target)) toggleSidebar(false);
});

// Fonts
const fontBtns = $$('.font-option');

function setFont(font) {
  document.body.classList.remove('font-alexandria', 'font-tajawal', 'font-cairo');
  document.body.classList.add(`font-${font}`);
  fontBtns.forEach((b) => {
    const on = b.dataset.font === font;
    b.classList.toggle('active', on);
    b.classList.toggle('border-primary', on);
    b.setAttribute('aria-checked', on);
  });
  localStorage.setItem('font', font);
}
fontBtns.forEach((b) => b.addEventListener('click', () => setFont(b.dataset.font)));
setFont(localStorage.getItem('font') || 'tajawal');

// Colors: [primary, secondary, accent]
const palettes = [
  ['#6366f1', '#8b5cf6', '#ec4899'],
  ['#f97316', '#ef4444', '#f59e0b'],
  ['#10b981', '#059669', '#14b8a6'],
  ['#3b82f6', '#0ea5e9', '#06b6d4'],
  ['#ec4899', '#d946ef', '#f43f5e'],
  ['#ef4444', '#dc2626', '#fb7185'],
  ['#f59e0b', '#d97706', '#f97316'],
  ['#8b5cf6', '#7c3aed', '#a855f7'],
];
const COLOR_VARS = ['--color-primary', '--color-secondary', '--color-accent'];
const grid = $('#theme-colors-grid');

const swatches = palettes.map((colors, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110';
  btn.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`;
  btn.style.outlineOffset = '3px';
  btn.setAttribute('aria-label', `الثيم رقم ${i + 1}`);
  btn.addEventListener('click', () => setColors(i));
  grid.appendChild(btn);
  return btn;
});

function setColors(i) {
  if (!palettes[i]) i = 0;
  COLOR_VARS.forEach((name, j) => root.style.setProperty(name, palettes[i][j]));
  swatches.forEach((s, j) => {
    s.style.outline = j === i ? `2px solid ${palettes[i][0]}` : 'none';
    s.setAttribute('aria-pressed', j === i);
  });
  localStorage.setItem('palette', i);
}
setColors(Number(localStorage.getItem('palette')));

$('#reset-settings').addEventListener('click', () => {
  setFont('tajawal');
  setColors(0);
});

/* ===== 7) Custom select (نوع المشروع + الميزانية) ===== */
const selects = $$('.custom-select-wrapper').map((wrapper) => {
  const box = wrapper.querySelector('.custom-select');
  const list = wrapper.querySelector('.custom-options');
  const text = box.querySelector('.selected-text');
  const icon = box.querySelector('i');
  const placeholder = text.textContent.trim();
  const options = [...list.querySelectorAll('.custom-option')];

  function toggle(open) {
    list.classList.toggle('hidden', !open);
    icon.classList.toggle('rotate-180', open);
    box.setAttribute('aria-expanded', open);
  }

  function choose(option) {
    text.textContent = option ? option.dataset.value : placeholder;
    text.classList.toggle('text-slate-500', !option);
    text.classList.toggle('dark:text-slate-400', !option);
    options.forEach((o) => {
      o.classList.toggle('bg-primary/20', o === option);
      o.setAttribute('aria-selected', o === option);
    });
    toggle(false);
  }

  const isOpen = () => !list.classList.contains('hidden');

  box.addEventListener('click', () => {
    const open = !isOpen();
    selects.forEach((s) => s.toggle(false)); // اقفل القايمة التانية
    toggle(open);
  });

  options.forEach((option) => {
    option.tabIndex = 0;
    option.addEventListener('click', () => choose(option));
    option.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choose(option);
        box.focus();
      }
    });
  });

  wrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggle(false);
    if (e.target === box && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      box.click();
    }
  });

  return { wrapper, toggle, choose };
});

// الضغط برة يقفل القوايم
document.addEventListener('click', (e) => {
  selects.forEach((s) => !s.wrapper.contains(e.target) && s.toggle(false));
});
// لما الفورم يتعمله reset ترجع القوايم فاضية
document.addEventListener('reset', () => selects.forEach((s) => s.choose(null)));