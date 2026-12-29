const API = 'https://wytudirswupnjhkkzrls.supabase.co/rest/v1/';
const KEY = 'sb_publishable_7l-22dfmFNAfwg6OBOWYpA_ZfcEofQJ';
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Phone styles (added here so no other file needs editing)
document.head.appendChild(document.createElement('style')).textContent = `
@media (max-width:900px){
header{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:8px!important;padding:8px 12px!important;height:auto!important}
header>a:first-child{order:1;flex:1;min-width:0}
#lang{order:2}
#menu{order:3;display:block!important}
#lang,#menu{width:40px!important;height:36px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;flex:none!important;font-size:15px!important}
header .explore{display:none!important}
header nav{display:none!important;order:4;width:100%!important}
header nav.open{display:flex!important;flex-direction:column!important;position:static!important;transform:none!important;opacity:1!important;visibility:visible!important;max-height:65vh;overflow-y:auto}
header nav a{padding:10px!important}
main button,main .btn,main select,main input:not([type=range]):not([type=checkbox]){min-height:40px!important;height:auto!important;padding:8px 12px!important;font-size:16px!important}
.float{padding:9px 14px!important;font-size:13px!important;right:12px!important;bottom:calc(56px + env(safe-area-inset-bottom,0px))!important}
body{padding-bottom:70px}
#compare{overflow-x:auto}
}`;

// Headline sizes and spacing
document.head.appendChild(document.createElement('style')).textContent = `
main h1{font-size:clamp(26px,3.6vw,42px)!important;line-height:1.25!important;margin:0 0 12px!important}
main h2{font-size:clamp(20px,2.2vw,26px)!important;margin:24px 0 10px!important}
.hero{height:auto!important;min-height:0!important}
.hero .copy{position:relative!important;inset:auto!important;transform:none!important;z-index:1;padding:48px 16px 32px!important}
.hero .copy h1{min-height:1.25em}
.hero .copy p{margin:0 0 20px!important}
main:not(.home){max-width:860px;margin:0 auto!important;padding:24px 16px!important}
main:not(.home) .box{width:auto!important;max-width:100%;margin:0 0 12px!important}
#listings{padding-top:20px!important}
.more{display:block;margin:20px auto;cursor:pointer}
@media (max-width:900px){
main h1{font-size:26px!important}
.hero .copy{padding:24px 12px!important}
.hero .copy h1{min-height:2.5em}
}`;

let lang = 'en';
try { lang = localStorage.getItem('lang') === 'am' ? 'am' : 'en'; } catch {}
const t = (en, am) => lang === 'am' ? am : en;
const onLang = []; // redraws text made by script

// Mobile menu
const setMenu = (open) => {
  $('nav')?.classList.toggle('open', open);
  $('#menu')?.setAttribute('aria-expanded', open);
  if ($('#menu')) $('#menu').textContent = open ? '✕' : '☰';
};
$('#menu')?.addEventListener('click', () => setMenu(!$('nav').classList.contains('open')));
$$('nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

// Keep filter values in English when labels change
$$('#cat option').forEach((o) => o.setAttribute('value', o.value));

const WORDS = [
  ['#loc option[value=""]', 'All locations', 'ሁሉም ቦታዎች'],
  ['#cat option[value=""]', 'All types', 'ሁሉም ዓይነቶች'],
  ['#cat option[value="Apartments"]', 'Apartments', 'አፓርታማዎች'],
  ['#cat option[value="Shops"]', 'Shops', 'ሱቆች'],
  ['#months option[value="12"]', '12 months', '12 ወራት'],
  ['#months option[value="24"]', '24 months', '24 ወራት'],
  ['#months option[value="36"]', '36 months', '36 ወራት'],
  ['.box small', 'Estimate only, without interest or fees.', 'ግምት ብቻ፤ ወለድና ክፍያዎችን አያካትትም።']
];
const HINTS = [
  ['#q', 'Search', 'ፈልግ'],
  ['#fq', 'Search', 'ፈልግ'],
  ['#price', 'Price (ETB)', 'ዋጋ (ብር)'],
  ['#lead [name="name"]', 'Name', 'ስም'],
  ['#lead [name="phone"]', 'Phone', 'ስልክ'],
  ['#lead [name="message"]', 'Project', 'ፕሮጀክት']
];

function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  $$('[data-am]').forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = el.dataset[l];
  });
  WORDS.forEach(([s, en, am]) => $$(s).forEach((el) => { el.textContent = t(en, am); }));
  HINTS.forEach(([s, en, am]) => $$(s).forEach((el) => { el.placeholder = t(en, am); }));
  const first = $('#down')?.parentNode.firstChild;
  if (first?.nodeType === 3) first.nodeValue = t('Down payment', 'ቅድመ ክፍያ');
  if ($('#lang')) $('#lang').textContent = t('አማ', 'EN');
  try { localStorage.setItem('lang', l); } catch {}
  onLang.forEach((fn) => fn());
}
$('#lang')?.addEventListener('click', () => setLang(lang === 'en' ? 'am' : 'en'));

$('#fq')?.addEventListener('input', (e) => {
  $$('.faq').forEach((d) => { d.hidden = !d.textContent.toLowerCase().includes(e.target.value.toLowerCase()); });
});

$('#lead')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target, out = form.querySelector('output'), btn = form.querySelector('button');
  btn.disabled = true;
  try {
    const r = await fetch(API + 'inquiries', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (!r.ok) throw 0;
    form.reset();
    out.textContent = t('Sent', 'ተልኳል');
  } catch { out.textContent = t('Not sent. Please call', 'አልተላከም። እባክዎ ይደውሉ') + ' +251 937 103 600'; }
  btn.disabled = false;
});

if ($('#price')) {
  const calc = () => {
    const p = +$('#price').value, d = +$('#down').value, m = +$('#months').value;
    const f = (n) => Math.round(n).toLocaleString('en') + t(' ETB', ' ብር');
    $('#dv').textContent = ` ${d}%`;
    const down = f(p * d / 100), monthly = f(p * (100 - d) / 100 / m);
    $('#calc').textContent = p > 0 ? t(`Down ${down}, then ${monthly} per month`, `ቅድመ ክፍያ ${down}፣ ከዚያ በወር ${monthly}`) : '';
  };
  ['#price', '#down', '#months'].forEach((s) => $(s).addEventListener('input', calc));
  onLang.push(calc);
}

if ($('#grid')) {
  let items = [], state = 'loading';
  const picked = new Set(), saved = new Set();
  const STEP = 6;
  let limit = STEP;
  const more = document.createElement('button');
  more.type = 'button'; more.className = 'btn more'; more.hidden = true;
  $('#grid').after(more);
  more.addEventListener('click', () => { limit += STEP; render(); });
  const render = () => {
    if (state !== 'ready') {
      $('#status').textContent = state === 'loading' ? t('Loading…', 'በመጫን ላይ…')
        : t('Could not load properties. Please call', 'ንብረቶቹን መጫን አልተቻለም። እባክዎ ይደውሉ') + ' +251 937 103 600';
      return;
    }
    const q = $('#q').value.toLowerCase(), loc = $('#loc').value, cat = $('#cat').value;
    const list = items.filter((i) => (!loc || i.location === loc) && (!cat || i.category === cat) &&
      `${i.project_name} ${i.location} ${i.amenities}`.toLowerCase().includes(q));
    const type = (c) => c === 'Shops' ? t('Shops', 'ሱቆች') : t('Apartments', 'አፓርታማዎች');
    $('#status').textContent = `${list.length} ${t('properties', 'ንብረቶች')}`;
    $('#grid').innerHTML = list.slice(0, limit).map((i) => { const id = String(i.id); return `<article class="card">
      ${i.photos?.[0] ? `<img src="${esc(i.photos[0])}" alt="${esc(i.project_name)}" loading="lazy">` : '<div class="ph">AG</div>'}
      <button class="heart" type="button" data-id="${esc(id)}" aria-label="${t('Save', 'አስቀምጥ')}">${saved.has(id) ? '♥' : '♡'}</button>
      <h3>${esc(i.project_name)}</h3><p>${esc(i.location)} · ${type(i.category)}</p>
      <details><summary>${t('Details', 'ዝርዝር')}</summary><p>${t('Bedrooms', 'መኝታ ክፍሎች')}: ${esc(i.bedrooms ?? '-')}, ${t('bathrooms', 'መታጠቢያ ቤቶች')}: ${esc(i.bathrooms ?? '-')}, ${t('size', 'ስፋት')}: ${esc(i.size_m2 ?? '-')} m²<br>${esc(i.amenities)}</p></details>
      <label><input type="checkbox" value="${esc(id)}" ${picked.has(id) ? 'checked' : ''}> ${t('Compare', 'አወዳድር')}</label>
      <a class="btn" target="_blank" rel="noopener" href="https://wa.me/251937103600?text=${encodeURIComponent('Price for ' + i.project_name)}">${t('Ask price', 'ዋጋ ይጠይቁ')}</a></article>`; }).join('');
    more.hidden = list.length <= limit;
    more.textContent = `${t('Show more', 'ተጨማሪ አሳይ')} (${list.length - limit})`;
    const c = items.filter((i) => picked.has(String(i.id)));
    const rows = [['project_name', t('Project', 'ፕሮጀክት')], ['location', t('Location', 'ቦታ')], ['bedrooms', t('Bedrooms', 'መኝታ ክፍሎች')], ['size_m2', t('Size (m²)', 'ስፋት (m²)')]];
    $('#compare').innerHTML = c.length < 2 ? '' : `<h3>${t('Comparison', 'ንጽጽር')}</h3><table>` +
      rows.map(([k, name]) => `<tr><th>${name}</th>${c.map((i) => `<td>${esc(i[k] ?? '-')}</td>`).join('')}</tr>`).join('') + '</table>';
  };
  onLang.push(render);
  $('#grid').addEventListener('change', (e) => {
    if (e.target.type !== 'checkbox') return;
    e.target.checked ? picked.add(e.target.value) : picked.delete(e.target.value);
    render();
  });
  $('#grid').addEventListener('click', (e) => {
    const h = e.target.closest('.heart');
    if (!h) return;
    saved.has(h.dataset.id) ? saved.delete(h.dataset.id) : saved.add(h.dataset.id);
    h.textContent = saved.has(h.dataset.id) ? '♥' : '♡';
  });
  // Remove a broken photo
  $('#grid').addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') e.target.outerHTML = '<div class="ph">AG</div>';
  }, true);
  ['#q', '#loc', '#cat'].forEach((s) => $(s).addEventListener('input', () => { limit = STEP; render(); }));
  const clean = (r) => {
    let photos = r.photos?.length ? r.photos : r.image_url || [];
    if (typeof photos === 'string') photos = [photos];
    const type = String(r.category || r.property_type || '');
    return { ...r,
      project_name: r.project_name || r.title || 'Property',
      location: r.location || r.area || 'Addis Ababa',
      category: /shop|commercial|retail/i.test(type) ? 'Shops' : 'Apartments',
      bedrooms: r.bedrooms ?? r.beds, bathrooms: r.bathrooms ?? r.baths,
      amenities: r.amenities || '', photos };
  };
  fetch(API + 'properties?select=*', { headers: { apikey: KEY } })
    .then((r) => r.ok ? r.json() : Promise.reject(r.status))
    .then((rows) => {
      items = rows.filter((r) => r.active !== false && r.is_active !== false)
        .sort((x, y) => String(y.created_at || '').localeCompare(String(x.created_at || ''))).map(clean);
      [...new Set(items.map((i) => i.location))].forEach((l) => $('#loc').add(new Option(l, l)));
      state = 'ready';
      render();
    })
    .catch((err) => { console.error('Properties failed to load:', err); state = 'error'; render(); });
}

// Put your profile links here; empty ones stay hidden
const SOCIAL = { telegram: 'https://t.me/amaregetachew', whatsapp: 'https://wa.me/251937103600', instagram: '', tiktok: '', youtube: '', linkedin: '', facebook: '' };
if ($('#social')) $('#social').innerHTML = Object.entries(SOCIAL).filter(([, u]) => u).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener"><img src="assets/icons/${n}.png" alt="${n}"></a>`).join('');
if (/^\/(index\.html)?$/.test(location.pathname)) history.replaceState(null, '', '/home' + location.hash);
$('#search')?.addEventListener('submit', (e) => { e.preventDefault(); $('#listings').scrollIntoView({ behavior: 'smooth' }); });

let slide = 0;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  const s = $$('.slides img');
  if (s.length < 2) return;
  s.forEach((i) => i.classList.remove('on'));
  s[++slide % s.length].classList.add('on');
}, 5000);

setLang(lang);

// Changing headline on the home page
const title = $('.hero h1');
if (title) {
  const TITLES = [
    ['Own your dream property', 'የህልምዎ ንብረት ባለቤት ይሁኑ'],
    ['Find your new apartment', 'አዲሱን አፓርታማዎን ያግኙ'],
    ['Open your shop in Addis', 'ሱቅዎን በአዲስ አበባ ይክፈቱ'],
    ['Pay in installments', 'በየደረጃው ይክፈሉ']
  ];
  let n = 0;
  const draw = () => { title.textContent = t(...TITLES[n]); };
  title.style.transition = 'opacity .4s';
  onLang.push(draw);
  draw();
  setInterval(() => {
    title.style.opacity = 0;
    setTimeout(() => { n = (n + 1) % TITLES.length; draw(); title.style.opacity = 1; }, 400);
  }, 3500);
}

// The hero photo is decoration: no text shows if it is missing
$$('.slides img').forEach((i) => { i.alt = ''; });

// Design polish for every page
document.head.appendChild(document.createElement('style')).textContent = `
html{scroll-behavior:smooth;scroll-padding-top:80px}
#grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))!important;gap:18px!important;max-width:1040px;margin:0 auto!important;padding:0 14px}
#status{max-width:1040px;margin:0 auto 14px!important;padding:0 14px}
.card{display:flex;flex-direction:column;gap:8px;position:relative}
.card h3,.card p{margin:0!important}
.card img:first-child,.card .ph{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:10px}
.ph{display:grid;place-items:center;background:linear-gradient(135deg,#132640,#24476f);color:#dfb55c;font:700 30px Georgia,serif}
.card .btn{margin-top:auto;text-align:center}
a.btn,button{transition:filter .2s}
a.btn:hover,button:hover{filter:brightness(1.1)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid #f4d58d;outline-offset:2px}
#lead{display:flex;flex-direction:column;gap:10px}
#lead h2{margin:0!important}
footer{line-height:1.8;padding:24px 16px!important}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media (max-width:900px){body{overflow-x:hidden}footer{padding-bottom:40px!important}}
`;

// If a social icon file is missing, show its name instead
$$('#social img').forEach((img) => {
  const asText = () => img.replaceWith(img.alt[0].toUpperCase() + img.alt.slice(1));
  img.addEventListener('error', asText);
  if (img.complete && !img.naturalWidth) asText();
});

// Opening screen: a building goes up. Once per visit, with a skip button
(() => {
  try {
    if (sessionStorage.getItem('intro')) return;
    sessionStorage.setItem('intro', '1');
  } catch {}
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.head.appendChild(document.createElement('style'));
  css.textContent = `
#intro{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:linear-gradient(#0b1c36,#1d3d66);color:#fff;text-align:center;transition:opacity .5s}
#intro svg{width:min(92vw,480px);max-height:60vh}
#intro p{margin:0;height:1.6em;font-size:18px;font-weight:700;color:#f4d58d}
#intro button{position:absolute;bottom:24px;right:16px;background:none;border:1px solid #fff6;color:#fff;border-radius:8px;padding:8px 16px}
#intro .rise{animation:rise .45s ease-out both}
#intro .lit{animation:lit .4s both}
#intro .dig{transform-box:view-box;transform-origin:70px 228px;animation:dig .5s ease-in-out 3 alternate}
#intro .hole{animation:show .9s ease .2s both}
#intro .machine{animation:hide .5s 1.6s both}
#intro .crane{animation:show .4s 1.6s both,hide .5s 4.3s forwards}
#intro .done{animation:show .7s 4.4s both}
@keyframes rise{from{opacity:0;transform:translateY(-24px)}}
@keyframes show{from{opacity:0}}
@keyframes hide{to{opacity:0}}
@keyframes lit{from{fill:#29466e}}
@keyframes dig{to{transform:rotate(22deg)}}`;

  // Six floors, one after another, then the windows light up
  let floors = '';
  for (let f = 0; f < 6; f++) {
    let windows = '';
    for (let w = 0; w < 4; w++) windows += `<rect class="lit" x="${130 + w * 27}" y="${214 - f * 26}" width="16" height="15" fill="#ffd97a" style="animation-delay:${4.2 + f * 0.1 + w * 0.05}s"/>`;
    floors += `<g class="rise" style="animation-delay:${2 + f * 0.35}s"><rect x="120" y="${208 - f * 26}" width="120" height="26" fill="#d9e2ef" stroke="#8fa3bf"/>${windows}</g>`;
  }

  const box = document.body.appendChild(document.createElement('div'));
  box.id = 'intro';
  box.innerHTML = `
<svg viewBox="0 0 360 270" aria-hidden="true">
  <rect y="234" width="360" height="36" fill="#6b4a2f"/>
  <path class="hole" d="M115 234H245L232 250H128Z" fill="#3d2918"/>
  <g class="machine" fill="#e5a823">
    <rect x="22" y="214" width="55" height="14" rx="3"/><rect x="30" y="196" width="28" height="20"/>
    <rect x="20" y="227" width="62" height="10" rx="5" fill="#222"/>
    <g class="dig"><path d="M62 212L94 188L122 224" fill="none" stroke="#e5a823" stroke-width="7"/><path d="M112 220h22l-8 16h-12z"/></g>
  </g>
  <rect class="rise" x="112" y="232" width="136" height="12" fill="#9aa3ad" style="animation-delay:1.4s"/>
  <g class="crane" stroke="#e5a823" stroke-width="4" fill="none">
    <path d="M278 234V35M300 35H160M278 18L300 35M278 18L190 35"/><path d="M190 35v30" stroke-width="2"/>
  </g>
  ${floors}
  <g class="done">
    <rect x="150" y="56" width="60" height="22" rx="4" fill="#07172c" stroke="#dfb55c" stroke-width="2"/>
    <text x="180" y="73" text-anchor="middle" fill="#dfb55c" font="700 16px serif" font-weight="700">AG</text>
    <rect x="168" y="212" width="24" height="22" fill="#07172c"/>
    <path d="M90 234v-22M270 234v-22" stroke="#7a5230" stroke-width="5"/>
    <circle cx="90" cy="204" r="15" fill="#3f9d5a"/><circle cx="270" cy="204" r="15" fill="#3f9d5a"/>
  </g>
</svg>
<p></p>
<button type="button">${t('Skip', 'ዝለል')}</button>`;

  const caption = box.querySelector('p');
  const say = (en, am) => { caption.textContent = t(en, am); };
  const timers = [];
  const close = () => {
    timers.forEach(clearTimeout);
    box.style.opacity = 0;
    setTimeout(() => { box.remove(); css.remove(); }, 500);
  };
  box.querySelector('button').addEventListener('click', close);
  if (still) {
    css.textContent += '#intro *{animation:none!important}#intro .machine,#intro .crane{display:none}';
    say('Amare Getachew', 'አማረ ጌታቸው');
    timers.push(setTimeout(close, 1500));
    return;
  }
  say('Breaking ground', 'ቁፋሮ');
  [[1400, 'Laying the foundation', 'መሠረት መጣል'], [2000, 'Building the floors', 'ወለሎችን መገንባት'],
   [4200, 'Finishing', 'ማጠናቀቅ'], [5000, 'Welcome to your new home', 'እንኳን ወደ አዲሱ ቤትዎ በደህና መጡ']]
    .forEach(([ms, en, am]) => timers.push(setTimeout(say, ms, en, am)));
  timers.push(setTimeout(close, 6500));
})();
