'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Theme */
const themeBtn = $('#themeBtn');
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
  try { localStorage.setItem('theme', t); } catch (e) {}
}
let saved;
try { saved = localStorage.getItem('theme'); } catch (e) {}
setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeBtn.addEventListener('click', () =>
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

/* Mobile menu */
const menu = $('#menu'), menuBtn = $('#menuBtn');
const toggleMenu = open => {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
};
menuBtn.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
$$('#menu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

/* Scroll progress and active link */
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#bar').style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  $('#nav').classList.toggle('stuck', scrollY > 10);
  let current = '';
  $$('main section').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
  if (max > 0 && scrollY >= max - 4) current = 'contact';
  $$('#menu a').forEach(a => a.classList.toggle('active', a.hash === '#' + current));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Skill filter */
$$('.filters button').forEach(btn => btn.addEventListener('click', () => {
  $$('.filters button').forEach(b => b.setAttribute('aria-pressed', b === btn));
  $$('#skillList li').forEach(li => { li.hidden = btn.dataset.f !== 'all' && li.dataset.c !== btn.dataset.f; });
}));

/* Journey */
const journey = [
  { when: '2015', title: 'Class X', where: 'CBSE Board', text: 'Completed secondary schooling.' },
  { when: '2017', title: 'Class XII', where: 'Madhya Pradesh Board', text: 'Completed senior secondary schooling.' },
  { when: '2020', title: 'Bachelor of Arts', where: 'Dr. Hari Singh Gour University, Sagar', text: 'Completed my undergraduate degree.' },
  { when: 'Now', title: 'Individual Group Leader', where: 'Paytm', text: 'About one year of professional experience, with progression into a group leader role. Also pursuing an M.A. from Bundelkhand University, Jhansi.' }
];
const steps = $('#steps'), panel = $('#panel');
function show(i) {
  $$('button', steps).forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  const j = journey[i];
  panel.innerHTML = `<h3>${j.title}</h3><p class="where">${j.where}</p><p>${j.text}</p>`;
}
journey.forEach((j, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.role = 'tab'; b.textContent = j.when;
  b.addEventListener('click', () => show(i));
  b.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const n = (i + d + journey.length) % journey.length;
    show(n); steps.children[n].focus();
  });
  steps.append(b);
});
show(journey.length - 1);

/* Copy buttons */
$$('[data-copy]').forEach(btn => {
  const label = btn.textContent;
  btn.addEventListener('click', async () => {
    const el = document.getElementById(btn.dataset.copy);
    try { await navigator.clipboard.writeText(el.textContent); btn.textContent = 'Copied'; }
    catch (e) {
      const range = document.createRange(); range.selectNodeContents(el);
      getSelection().removeAllRanges(); getSelection().addRange(range);
      btn.textContent = 'Selected, now copy';
    }
    setTimeout(() => { btn.textContent = label; }, 2500);
  });
});

/* Contact form: builds an email, nothing is sent from the page */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#name').value.trim(), msg = $('#msg').value.trim(), topic = $('#topic').value;
  if (!name || !msg) {
    $('#note').textContent = 'Add your name and a message first.';
    $('#draft').hidden = true;
    return;
  }
  $('#note').textContent = '';
  const body = `Hello Anil,\n\n${msg}\n\nRegards,\n${name}`;
  $('#draftText').textContent = `To: anilbishwakarma784@gmail.com\nSubject: ${topic}\n\n${body}`;
  $('#openMail').href = `mailto:anilbishwakarma784@gmail.com?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
  $('#draft').hidden = false;
});

/* Profile card tilt */
const card = $('#idCard');
if (!still && matchMedia('(pointer: fine)').matches) {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
}

/* Hero network: connected points, a picture of a coordinated team */
const canvas = $('#net'), ctx = canvas.getContext('2d');
let w, h, dots = [], visible = true;
function size() {
  const ratio = devicePixelRatio || 1;
  w = canvas.clientWidth; h = canvas.clientHeight;
  canvas.width = w * ratio; canvas.height = h * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.min(70, Math.round(w * h / 16000));
  dots = Array.from({ length: count }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35
  }));
  draw();
}
function draw() {
  ctx.clearRect(0, 0, w, h);
  dots.forEach((a, i) => {
    ctx.fillStyle = i % 9 === 0 ? '#ffb547' : '#7f9cf5';
    ctx.beginPath(); ctx.arc(a.x, a.y, i % 9 === 0 ? 3.5 : 2, 0, Math.PI * 2); ctx.fill();
    for (let j = i + 1; j < dots.length; j++) {
      const b = dots[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(127,156,245,${(1 - d / 130) * 0.45})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  });
}
function tick() {
  if (visible) {
    dots.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    });
    draw();
  }
  requestAnimationFrame(tick);
}
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
addEventListener('resize', size);
size();
if (!still) tick();
