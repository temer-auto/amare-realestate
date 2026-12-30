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
      showcase(items);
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

// Opening screen: full-screen construction scene. Once per visit
(() => {
  try {
    if (sessionStorage.getItem('intro')) return;
    sessionStorage.setItem('intro', '1');
  } catch {}
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.head.appendChild(document.createElement('style'));
  css.textContent = `
#intro{position:fixed;inset:0;z-index:9999;overflow:hidden;background:linear-gradient(#10254a 0,#4a6fa5 45%,#f2b880 80%,#3a2618 80%);transition:opacity .6s}
#intro svg{position:absolute;inset:0;width:100%;height:100%}
#intro p{position:absolute;top:7%;left:12px;right:12px;margin:0;text-align:center;color:#fff;font-size:22px;font-weight:700;text-shadow:0 2px 10px #000}
#intro button{position:absolute;bottom:calc(20px + env(safe-area-inset-bottom,0px));right:16px;background:#0008;border:1px solid #fff8;color:#fff;border-radius:20px;padding:8px 18px}
#intro .rise{animation:rise .5s cubic-bezier(.2,.8,.3,1) both}
#intro .fade{animation:show .6s both}
#intro .out{animation:hide .6s both}
#intro .crane{animation:show .5s 1.4s both,hide .7s 5s forwards}
#intro .load{animation:lift .9s ease-in-out 1.8s 3 alternate}
#intro .dig{transform-box:view-box;transform-origin:92px 520px;animation:dig .5s ease-in-out 3 alternate}
@keyframes rise{from{opacity:0;transform:translateY(-30px)}}
@keyframes show{from{opacity:0}}
@keyframes hide{to{opacity:0;visibility:hidden}}
@keyframes lift{from{transform:translateY(150px)}}
@keyframes dig{to{transform:rotate(24deg)}}`;

  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const delay = (s) => `style="animation-delay:${s}s"`;

  // Distant city
  let city = '';
  [60, 110, 80, 150, 95, 130, 70, 120, 90].forEach((h, i) => { city += rect(i * 42 - 6, 540 - h, 36, h, '#2c456b', 'opacity=".55"'); });

  // Concrete frame first, then glass walls, then warm lights
  let frame = '', glass = '';
  for (let f = 0; f < 8; f++) {
    const y = 502 - f * 38;
    let col = rect(80, y, 200, 7, 'url(#concrete)');
    for (let c = 0; c < 5; c++) col += rect(82 + c * 47, y + 7, 8, 31, 'url(#concrete)');
    frame += `<g class="rise" ${delay(2 + f * 0.27)}>${col}</g>`;
    let panes = rect(80, y, 200, 38, '#e8e4dc');
    for (let w = 0; w < 6; w++) {
      const x = 86 + w * 32;
      panes += rect(x, y + 7, 28, 27, 'url(#glass)') +
        `<path d="M${x + 3} ${y + 33}L${x + 17} ${y + 8}h6L${x + 9} ${y + 33}z" fill="#fff" opacity=".22"/>`;
      if ((f * 3 + w * 5) % 4 < 2) panes += rect(x, y + 7, 28, 27, '#ffcf73', `opacity=".75" class="fade" ${delay(5.3 + f * 0.08 + w * 0.04)}`);
      panes += rect(x - 1, y + 27, 30, 2, '#3b4252');
    }
    glass += `<g class="fade" ${delay(4.4 + f * 0.1)}>${panes}${rect(78, y + 35, 204, 4, '#b9b3a8')}</g>`;
  }

  // Lattice crane
  let lattice = 'M306 540V150M322 540V150';
  for (let y = 540; y > 160; y -= 26) lattice += `M306 ${y}L322 ${y - 26}M306 ${y - 26}H322`;
  for (let x = 306; x > 100; x -= 22) lattice += `M${x} 168L${x - 11} 150L${x - 22} 168`;

  const tree = (x, s) => `<g transform="translate(${x} 540) scale(${s})">${rect(-3, -22, 6, 22, '#5b3b23')}<circle cy="-34" r="18" fill="#2f7a45"/><circle cx="-10" cy="-25" r="12" fill="#3f9556"/><circle cx="10" cy="-27" r="13" fill="#27683a"/></g>`;

  const box = document.body.appendChild(document.createElement('div'));
  box.id = 'intro';
  box.innerHTML = `
<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMax ${innerHeight > innerWidth ? 'slice' : 'meet'}" aria-hidden="true">
<defs>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#bfe3ff"/><stop offset=".5" stop-color="#4d7fae"/><stop offset="1" stop-color="#1b3658"/></linearGradient>
  <linearGradient id="concrete" x1="0" x2="1"><stop stop-color="#d6d2ca"/><stop offset="1" stop-color="#8d887f"/></linearGradient>
  <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8a5f3c"/><stop offset="1" stop-color="#2e1d12"/></linearGradient>
  <radialGradient id="sun"><stop stop-color="#fff6d5"/><stop offset=".3" stop-color="#ffd27a"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
</defs>
<circle cx="60" cy="380" r="90" fill="url(#sun)"/>
${city}
${rect(-1000, 540, 2360, 120, 'url(#soil)')}
<ellipse cx="200" cy="548" rx="140" ry="10" fill="#000" opacity=".3"/>
<g class="out" ${delay(1.5)}><path d="M80 540h200l-22 30H102z" fill="#2b190e"/></g>
<g class="rise" ${delay(1.4)}>${rect(72, 540, 216, 14, 'url(#concrete)')}</g>
${frame}${glass}
<g class="crane">
  <path d="${lattice}" fill="none" stroke="#f2b01e" stroke-width="2.5"/>
  <path d="M314 118L314 150M314 118L110 150M314 118L350 154M322 154h30" fill="none" stroke="#f2b01e" stroke-width="2"/>
  ${rect(332, 154, 22, 16, '#6d6a66')}${rect(298, 170, 22, 18, '#dce9f5', 'stroke="#f2b01e" stroke-width="2"')}
  <g class="load"><path d="M130 168V210M112 224l18-14 18 14" stroke="#ddd" fill="none"/>${rect(105, 224, 50, 9, '#a4553a')}</g>
</g>
<g class="out" ${delay(1.6)}>
  ${rect(18, 525, 92, 17, '#181818', 'rx="8"')}${rect(30, 502, 68, 24, '#f0a814', 'rx="4"')}${rect(34, 478, 34, 26, '#f0a814', 'rx="4"')}${rect(39, 483, 24, 17, 'url(#glass)')}
  <g class="dig"><path d="M92 510L130 474L162 530" fill="none" stroke="#f0a814" stroke-width="10" stroke-linejoin="round"/><path d="M150 526h30l-10 22h-18z" fill="#444"/></g>
</g>
<g class="fade" ${delay(5.4)}>
  ${rect(140, 196, 80, 28, '#07172c', 'rx="5" stroke="#dfb55c" stroke-width="2"')}
  <text x="180" y="217" text-anchor="middle" fill="#dfb55c" font-family="Georgia,serif" font-size="20" font-weight="700">AG</text>
  ${rect(160, 506, 40, 34, '#07172c', 'stroke="#dfb55c" stroke-width="2"')}
  ${tree(56, 1.3)}${tree(304, 1.15)}${tree(338, .9)}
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
    setTimeout(() => { box.remove(); css.remove(); }, 600);
  };
  box.querySelector('button').addEventListener('click', close);
  if (still) {
    css.textContent += '#intro *{animation:none!important}#intro .out,#intro .crane{display:none}';
    say('Amare Getachew', 'አማረ ጌታቸው');
    timers.push(setTimeout(close, 1500));
    return;
  }
  say('Breaking ground', 'ቁፋሮ');
  [[1400, 'Laying the foundation', 'መሠረት መጣል'], [2000, 'Raising the structure', 'ወለሎችን መገንባት'],
   [4400, 'Finishing', 'ማጠናቀቅ'], [5600, 'Welcome to your new home', 'እንኳን ወደ አዲሱ ቤትዎ በደህና መጡ']]
    .forEach(([ms, en, am]) => timers.push(setTimeout(say, ms, en, am)));
  timers.push(setTimeout(close, 7500));
})();

// Less empty space on the home page
document.head.appendChild(document.createElement('style')).textContent = `
main.home{padding-top:0!important}
.hero{display:block!important;padding:0!important;margin:0!important}
.hero .copy{min-height:0!important;margin:0 auto!important;padding:32px 16px 12px!important}
.hero .search{margin-bottom:0!important}
#listings{margin-top:0!important;padding-top:8px!important}
@media (max-width:900px){.hero .copy{padding:18px 12px 8px!important}}`;

// ===== Project showcase. Fill in developers and photos here =====
// Use the location name exactly as it shows in "All locations".
const PROJECTS = {
  // 'Sarbet': { developer: 'Developer name', photo: 'images/sarbet.jpg' },
};

function showcase(items) {
  const places = [...new Set(items.map((i) => i.location))];
  if (!places.length || $('#show')) return;
  document.head.appendChild(document.createElement('style')).textContent = `
#show{max-width:1040px;margin:8px auto 24px;padding:0 14px}
.stage{display:grid;grid-template-columns:1.7fr 1fr;border:1px solid #ffffff2e;border-radius:18px;overflow:hidden;background:#10233f;animation:appear .6s}
.pic{position:relative;min-height:300px;display:grid;place-items:center;overflow:hidden;background:linear-gradient(135deg,#1b3a66,#0b1a30);color:#f4d58d;font-size:26px;font-weight:700;text-align:center}
.pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:zoom 6s ease-out both}
.pic small{display:block;color:#c9d6e8;font-size:13px;font-weight:400}
.facts{padding:22px;display:flex;flex-direction:column;justify-content:center;gap:8px}
.facts h2,.facts p{margin:0!important}
.facts .btn{text-align:center}
.tabs{display:flex;gap:8px;overflow-x:auto;padding:10px 0}
.tabs button{flex:none;width:auto!important;padding:6px 14px!important;border-radius:20px;border:1px solid #dfb55c88;background:transparent;color:#fff;cursor:pointer}
.tabs button[aria-pressed=true]{background:#dfb55c;color:#07172c;font-weight:700}
@keyframes appear{from{opacity:.2}}
@keyframes zoom{from{transform:scale(1.1)}}
@media (max-width:700px){.stage{grid-template-columns:1fr}.pic{min-height:200px}.facts{padding:16px}}
@media (prefers-reduced-motion:reduce){.stage,.pic img{animation:none}}`;

  const box = document.createElement('section');
  box.id = 'show';
  $('#listings').before(box);
  let n = 0, paused = false, startX = 0;

  const draw = () => {
    const place = places[n], extra = PROJECTS[place] || {};
    const here = items.filter((i) => i.location === place);
    const beds = [...new Set(here.map((i) => i.bedrooms).filter(Boolean))].sort((a, b) => a - b);
    const photo = extra.photo || here.find((i) => i.photos?.[0])?.photos[0];
    const scroll = box.querySelector('.tabs')?.scrollLeft || 0;
    box.innerHTML = `<div class="stage">
      <div class="pic"><div>${esc(place)}<small>${t('Photo coming soon', 'ፎቶ በቅርቡ')}</small></div>${photo ? `<img src="${esc(photo)}" alt="${esc(place)}">` : ''}</div>
      <div class="facts">
        <h2>${esc(place)}</h2>
        <p>${t('Developer', 'አልሚ')}: <b>${esc(extra.developer || t('To be added', 'ይጨመራል'))}</b></p>
        <p>${here.length} ${t('properties', 'ንብረቶች')}${beds.length ? ` · ${esc(beds.join(', '))} ${t('bedrooms', 'መኝታ')}` : ''}</p>
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/251937103600?text=${encodeURIComponent('Price for ' + place)}">${t('Ask price', 'ዋጋ ይጠይቁ')}</a>
        <button type="button" class="btn view">${t('View properties', 'ንብረቶቹን ይመልከቱ')}</button>
      </div></div>
      <div class="tabs">${places.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${i === n}">${esc(p)}</button>`).join('')}</div>`;
    box.querySelector('.tabs').scrollLeft = scroll;
    box.querySelector('img')?.addEventListener('error', (e) => e.target.remove());
  };
  const go = (i) => { n = (i + places.length) % places.length; draw(); };

  box.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-i]');
    if (tab) { paused = true; go(+tab.dataset.i); }
    if (e.target.closest('.view')) {
      $('#loc').value = places[n];
      $('#loc').dispatchEvent(new Event('input'));
      $('#listings').scrollIntoView({ behavior: 'smooth' });
    }
  });
  box.addEventListener('mouseenter', () => { paused = true; });
  box.addEventListener('mouseleave', () => { paused = false; });
  box.addEventListener('touchstart', (e) => { paused = true; startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    const move = e.changedTouches[0].clientX - startX;
    if (!e.target.closest('.tabs') && Math.abs(move) > 50) go(n + (move < 0 ? 1 : -1));
  }, { passive: true });
  setInterval(() => { if (!paused) go(n + 1); }, 5000);
  onLang.push(draw);
  draw();
}

// Tap a property card: the top background changes to that property
(() => {
  const hero = $('.hero'), grid = $('#grid');
  if (!hero || !grid) return;
  document.head.appendChild(document.createElement('style')).textContent = `
.hero{position:relative!important;overflow:hidden}
.hero .copy{position:relative!important;z-index:2}
#herobg{position:absolute;inset:0;z-index:1;background-size:cover;background-position:center;opacity:0;transition:opacity .6s;pointer-events:none}
#herobg.on{opacity:1}
#picked{display:block;margin:12px auto 0;width:auto!important;max-width:100%;background:#000a;color:#fff;border:1px solid #dfb55c;border-radius:20px;padding:6px 14px!important;cursor:pointer}
#picked[hidden]{display:none}
.card{cursor:pointer}
.card.chosen{outline:2px solid #dfb55c}`;
  const bg = document.createElement('div'), chip = document.createElement('button');
  bg.id = 'herobg';
  chip.id = 'picked'; chip.type = 'button'; chip.hidden = true;
  hero.prepend(bg);
  hero.querySelector('.copy').append(chip);
  const shade = 'linear-gradient(#07101fb3,#07101f80),';

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card || e.target.closest('a,button,input,label,details')) return;
    const name = card.querySelector('h3').textContent;
    const img = card.querySelector('img');
    // Real photo if it loaded, otherwise a colour made from the name
    const hue = [...name].reduce((h, c) => (h + c.charCodeAt(0) * 7) % 360, 0);
    bg.style.backgroundImage = shade + (img?.naturalWidth
      ? `url("${img.src.replace(/"/g, '%22')}")`
      : `linear-gradient(135deg,hsl(${hue} 55% 38%),hsl(${(hue + 60) % 360} 60% 18%))`);
    bg.classList.add('on');
    chip.textContent = `${name}  ✕`;
    chip.hidden = false;
    grid.querySelectorAll('.chosen').forEach((c) => c.classList.remove('chosen'));
    card.classList.add('chosen');
    hero.scrollIntoView({ behavior: 'smooth' });
  });
  chip.addEventListener('click', () => {
    bg.classList.remove('on');
    chip.hidden = true;
    grid.querySelectorAll('.chosen').forEach((c) => c.classList.remove('chosen'));
  });
})();

// Calmer layout on phones
document.head.appendChild(document.createElement('style')).textContent = `
.float{transition:opacity .3s,transform .3s}
.float.away{opacity:0;transform:translateY(80px);pointer-events:none}
@media (max-width:700px){
body{font-size:15px;line-height:1.55}
header{padding:6px 12px!important}
main h1{font-size:23px!important}
main h2{font-size:19px!important;margin:0 0 10px!important}
.hero .copy{padding:18px 14px 8px!important}
.hero .copy h1{min-height:2.5em;display:flex;align-items:center;justify-content:center;margin:0!important}
.hero .copy p{font-size:14px;margin:0 0 12px!important}
.hero .search{display:grid!important;grid-template-columns:1fr 1fr;gap:8px!important;padding:10px!important}
.hero .search>*{width:100%!important;min-width:0;margin:0!important}
.hero .search input,.hero .search button{grid-column:1/-1}
main button,main .btn,main select,main input:not([type=range]):not([type=checkbox]){min-height:42px!important;padding:8px 12px!important;font-size:16px!important;border-radius:10px!important}
main .btn,main button{font-size:14px!important}
#show{margin:16px auto 24px;padding:0 14px}
.pic{min-height:170px;font-size:21px}
.facts{padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}
.facts h2,.facts p{grid-column:1/-1;font-size:14px}
.facts h2{font-size:18px!important}
.tabs button{min-height:36px!important}
#status{margin:8px 0 12px!important}
#grid{gap:16px!important}
.box{padding:18px 16px!important;margin:0 14px 20px!important}
main:not(.home) .box{margin:0 0 16px!important}
.box input,.box select,.box textarea{margin-bottom:10px}
#lead input,#lead textarea{margin:0!important}
.box textarea{min-height:80px!important;font-size:16px!important}
footer{font-size:13px;padding:24px 20px 32px!important}
.float{font-size:12px!important;padding:10px 14px!important;box-shadow:0 4px 14px #0006!important}
}`;

// Hide the green button while the request form or footer is on screen
(() => {
  const float = $('.float');
  if (!float || !window.IntersectionObserver) return;
  const seen = new Set();
  const watch = new IntersectionObserver((list) => {
    list.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    float.classList.toggle('away', seen.size > 0);
  }, { threshold: 0.15 });
  [$('#lead'), $('footer')].forEach((el) => el && watch.observe(el));
})();
