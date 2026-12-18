const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });
});

window.addEventListener('load', () => {
  document.body.classList.add('loaded');
  if (typeof window.startTyping === 'function') {
    window.setTimeout(window.startTyping, reducedMotion ? 0 : 500);
  }
});

const progressBar = document.querySelector('.scroll-progress span');
const doodles = [...document.querySelectorAll('.dd')];
let scrollFrame = null;

function updateScrollEffects() {
  const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = Math.min(window.scrollY / scrollable, 1);
  if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
  if (!reducedMotion) {
    doodles.forEach((doodle, index) => {
      const speed = (index % 3 + 1) * 0.03;
      const direction = index % 2 === 0 ? 1 : -1;
      doodle.style.transform = `translateY(${window.scrollY * speed * direction}px) rotate(${direction * progress * 8}deg)`;
    });
  }
  scrollFrame = null;
}

window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollEffects);
}, { passive: true });
updateScrollEffects();

(function profileTyping() {
  const lines = [
    { text: '// Sai Amulya Pingili', html: '<span class="t-cmnt">// Sai Amulya Pingili</span>' },
    { text: '{', html: '{' },
    { text: '  "role": "AI Solutions + Cloud",', html: '  <span class="t-key">"role"</span>: <span class="t-str">"AI Solutions + Cloud"</span>,' },
    { text: '  "focus": ["backend", "retrieval", "data"],', html: '  <span class="t-key">"focus"</span>: [<span class="t-str">"backend"</span>, <span class="t-str">"retrieval"</span>, <span class="t-str">"data"</span>],' },
    { text: '  "school": "Arizona State University",', html: '  <span class="t-key">"school"</span>: <span class="t-str">"Arizona State University"</span>,' },
    { text: '  "gpa": 3.97,', html: '  <span class="t-key">"gpa"</span>: <span class="t-num">3.97</span>,' },
    { text: '  "open_to": "full-time roles"', html: '  <span class="t-key">"open_to"</span>: <span class="t-str">"full-time roles"</span>' },
    { text: '}', html: '}' },
  ];

  const block = document.getElementById('profile-json');
  if (!block) return;
  let completed = [];
  let lineIndex = 0;
  let characterIndex = 0;

  function render(partial) {
    const finished = completed.map(line => `<div>${line}</div>`).join('');
    const active = partial !== undefined ? `<div>${partial}<span class="t-cursor">▋</span></div>` : '';
    block.innerHTML = finished + active;
  }

  function tick() {
    if (lineIndex >= lines.length) { render(); return; }
    if (reducedMotion) {
      completed = lines.map(item => item.html);
      lineIndex = lines.length;
      render();
      return;
    }
    const line = lines[lineIndex];
    if (characterIndex <= line.text.length) {
      render(line.text.slice(0, characterIndex));
      characterIndex += 1;
      window.setTimeout(tick, 24);
    } else {
      completed.push(line.html);
      lineIndex += 1;
      characterIndex = 0;
      window.setTimeout(tick, 90);
    }
  }
  window.startTyping = tick;
})();

const themeButton = document.getElementById('theme-toggle');
const themeIcon = themeButton?.querySelector('i');
if (localStorage.getItem('theme') === 'light') {
  document.body.classList.add('light-mode');
  themeIcon?.classList.replace('fa-moon', 'fa-sun');
}
themeButton?.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light-mode');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
  themeIcon?.classList.toggle('fa-moon', !isLight);
  themeIcon?.classList.toggle('fa-sun', isLight);
});

if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  window.addEventListener('pointermove', event => {
    document.documentElement.style.setProperty('--cursor-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--cursor-y', `${event.clientY}px`);
  }, { passive: true });
}

const revealTargets = [
  ...document.querySelectorAll('.section, .signal-strip, .contact-wrap'),
  ...document.querySelectorAll('.exp-card, .sg, .cert-card')
];
revealTargets.forEach((element, index) => {
  element.classList.add('reveal');
  if (element.matches('.exp-card, .sg, .cert-card')) {
    element.classList.add(`reveal-delay-${(index % 3) + 1}`);
  }
});
if ('IntersectionObserver' in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach(element => revealObserver.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add('is-visible'));
}

const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${visible.target.id}`;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }, { threshold: [0.2, 0.45, 0.7], rootMargin: '-18% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

const metricNumbers = [...document.querySelectorAll('.sp-num')];
function animateMetric(element) {
  const match = element.textContent.trim().match(/^([^\d]*)(\d+)(.*)$/);
  if (!match) return;
  const [, prefix, number, suffix] = match;
  const target = Number(number);
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / 900, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
const statRow = document.querySelector('.stat-row');
if (statRow && 'IntersectionObserver' in window && !reducedMotion) {
  const metricObserver = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    metricNumbers.forEach(animateMetric);
    metricObserver.disconnect();
  }, { threshold: .5 });
  metricObserver.observe(statRow);
}

if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`);
      card.style.setProperty('--tilt-y', `${(x - 0.5) * 6}deg`);
      card.style.setProperty('--shine-x', `${x * 100}%`);
      card.style.setProperty('--shine-y', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      ['--tilt-x', '--tilt-y', '--shine-x', '--shine-y'].forEach(property => card.style.removeProperty(property));
    });
  });
}

const palette = document.getElementById('command-palette');
const paletteInput = document.getElementById('command-input');
const commandItems = [...document.querySelectorAll('.command-item')];
let activeCommandIndex = 0;
let previousFocus = null;
const visibleCommands = () => commandItems.filter(item => !item.hidden);

function setActiveCommand(index) {
  const visible = visibleCommands();
  if (!visible.length) return;
  activeCommandIndex = (index + visible.length) % visible.length;
  commandItems.forEach(item => item.classList.remove('is-active'));
  visible[activeCommandIndex].classList.add('is-active');
  visible[activeCommandIndex].scrollIntoView({ block: 'nearest' });
}
function openPalette() {
  if (!palette) return;
  previousFocus = document.activeElement;
  palette.hidden = false;
  document.body.classList.add('command-open');
  paletteInput.value = '';
  commandItems.forEach(item => { item.hidden = false; });
  setActiveCommand(0);
  window.setTimeout(() => paletteInput.focus(), 20);
}
function closePalette() {
  if (!palette || palette.hidden) return;
  palette.hidden = true;
  document.body.classList.remove('command-open');
  previousFocus?.focus();
}
function activateCommand(item) {
  const targetSelector = item?.dataset.target;
  if (targetSelector) {
    closePalette();
    document.querySelector(targetSelector)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  } else if (item?.tagName === 'A') {
    closePalette();
    window.open(item.href, '_blank', 'noopener,noreferrer');
  }
}

document.querySelectorAll('[data-command-open]').forEach(button => button.addEventListener('click', openPalette));
document.querySelectorAll('[data-command-close]').forEach(button => button.addEventListener('click', closePalette));
commandItems.forEach(item => item.addEventListener('click', event => {
  if (item.dataset.target) {
    event.preventDefault();
    activateCommand(item);
  } else {
    closePalette();
  }
}));
paletteInput?.addEventListener('input', () => {
  const query = paletteInput.value.trim().toLowerCase();
  commandItems.forEach(item => { item.hidden = query !== '' && !item.textContent.toLowerCase().includes(query); });
  setActiveCommand(0);
});

document.addEventListener('keydown', event => {
  const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    palette?.hidden ? openPalette() : closePalette();
    return;
  }
  if (event.key === '/' && !typing && palette?.hidden) {
    event.preventDefault();
    openPalette();
    return;
  }
  if (!palette || palette.hidden) return;
  if (event.key === 'Escape') closePalette();
  if (event.key === 'ArrowDown') { event.preventDefault(); setActiveCommand(activeCommandIndex + 1); }
  if (event.key === 'ArrowUp') { event.preventDefault(); setActiveCommand(activeCommandIndex - 1); }
  if (event.key === 'Enter' && document.activeElement === paletteInput) {
    event.preventDefault();
    activateCommand(visibleCommands()[activeCommandIndex]);
  }
});
