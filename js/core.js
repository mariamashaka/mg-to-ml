// Общие вещи: язык, прогресс, данные, пиксельные картинки
const ROOT = location.pathname.includes('/pages/') ? '../' : './';
const INTERVALS = [1, 3, 7, 21];
let memory = {};

function load(key, fallback) {
  try { const v = localStorage.getItem('medgym.' + key); return v ? JSON.parse(v) : fallback; }
  catch (e) { return memory[key] ?? fallback; }
}
function save(key, value) {
  memory[key] = value;
  try { localStorage.setItem('medgym.' + key, JSON.stringify(value)); } catch (e) {}
}
let lang = load('lang', 'ru');
let UI = {}, ICONS = {};
const t = v => v[lang];
const ui = k => UI[k][lang];
const getJSON = p => fetch(ROOT + p).then(r => { if (!r.ok) throw new Error(p); return r.json(); });

function today(plus = 0) {
  const d = new Date(); d.setDate(d.getDate() + plus);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}
const progress = () => load('progress', {});
const status = id => { const p = progress()[id]; return !p ? '' : p.step > 0 ? 'done' : 'passed'; };
const dueIds = () => Object.entries(progress()).filter(([, p]) => p.due && p.due <= today()).map(([id]) => id);

function passLesson(id) {
  const all = progress();
  if (!all[id]) all[id] = { step: 0, due: today(INTERVALS[0]) };
  save('progress', all);
}
function reviewed(id, ok) {
  const all = progress(), p = all[id];
  p.step = ok ? p.step + 1 : 0;
  p.due = today(INTERVALS[Math.min(p.step, INTERVALS.length - 1)]);
  save('progress', all);
}

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false) n.setAttribute(k, v);
  }
  n.append(...kids.flat(Infinity).filter(x => x !== null && x !== undefined));
  return n;
}
function icon(name, size = 60) {
  const c = el('canvas', { width: 10, height: 10, class: 'pix', style: `width:${size}px;height:${size}px`, 'aria-hidden': 'true' });
  const g = c.getContext('2d');
  (ICONS.icons[name] || []).forEach((row, y) => [...row].forEach((ch, x) => {
    if (ICONS.palette[ch]) { g.fillStyle = ICONS.palette[ch]; g.fillRect(x, y, 1, 1); }
  }));
  return c;
}
function header(title, back) {
  return el('header', {},
    back ? el('a', { class: 'btn', href: back, 'aria-label': ui('back') }, '←') : null,
    el('h1', {}, title),
    el('button', { class: 'btn', onclick: () => { lang = lang === 'ru' ? 'en' : 'ru'; save('lang', lang); render(); } }, lang === 'ru' ? 'EN' : 'RU'));
}
let render;
async function start(page) {
  const main = document.querySelector('main');
  try {
    [UI, ICONS] = await Promise.all([getJSON('data/ui.json'), getJSON('data/icons.json')]);
    const draw = await page();
    render = () => { document.documentElement.lang = lang; main.replaceChildren(...draw().flat(Infinity).filter(Boolean)); };
    render();
    window.addEventListener('pageshow', e => { if (e.persisted) render(); });
  } catch (e) {
    main.textContent = 'Не получилось загрузить данные / Could not load the data';
    console.error(e);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {});
}
