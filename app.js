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
  const STEP = innerWidth <= 700 ? 2 : 3; // cards shown at a time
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

// Opening screen: website name, then a 3D building. Once per visit
(() => {
  try {
    if (sessionStorage.getItem('intro3d')) return;
    sessionStorage.setItem('intro3d', '1');
  } catch {}
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.head.appendChild(document.createElement('style'));
  css.textContent = `
#intro{position:fixed;inset:0;z-index:9999;overflow:hidden;background:linear-gradient(#0a1730,#35578a 55%,#e9a878 80%,#3b4046);transition:opacity .8s}
#intro canvas{position:absolute;inset:0;opacity:0;transform:scale(1.35);transition:opacity 1.1s,transform 1.8s cubic-bezier(.2,.8,.2,1)}
#intro.go canvas{opacity:1;transform:none}
#brand{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;background:#070f1a;color:#fff;text-align:center;transition:opacity .9s,transform 1.1s ease-in}
#brand b{width:92px;height:92px;display:grid;place-items:center;border:2px solid #dfb55c;border-radius:22px;color:#dfb55c;font:700 38px Georgia,serif;animation:up .8s ease both}
#brand span{font:700 clamp(24px,7vw,40px) Georgia,serif;animation:up .8s ease .3s both}
#brand small{color:#dfb55c;font-size:15px;letter-spacing:.08em;animation:up .8s ease .6s both}
#intro.go #brand{opacity:0;transform:scale(2.4);pointer-events:none}
#skip{position:absolute;right:16px;bottom:calc(20px + env(safe-area-inset-bottom,0px));width:42px;height:42px;border-radius:50%;border:1px solid #fff8;background:#0007;color:#fff;font-size:18px}
@keyframes up{from{opacity:0;transform:translateY(22px)}}`;
  const box = document.body.appendChild(document.createElement('div'));
  box.id = 'intro';
  box.innerHTML = `<div id="brand"><b>AG</b><span>${t('Amare Getachew', 'አማረ ጌታቸው')}</span><small>amaregetachew.com</small></div><button id="skip" type="button" aria-label="${t('Skip', 'ዝለል')}">✕</button>`;

  let frame = 0, renderer, closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    box.style.opacity = 0;
    setTimeout(() => {
      cancelAnimationFrame(frame);
      renderer?.dispose(); renderer?.forceContextLoss();
      box.remove(); css.remove();
    }, 800);
  };
  box.querySelector('#skip').addEventListener('click', close);
  if (still) return void setTimeout(close, 1800);

  const shown = performance.now();
  const giveUp = setTimeout(close, 6000);
  const lib = document.createElement('script');
  lib.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  lib.onerror = close;
  lib.onload = () => {
    clearTimeout(giveUp);
    setTimeout(() => { if (!closed) { try { build(); } catch (e) { console.error(e); close(); } } },
      Math.max(0, 2200 - (performance.now() - shown)));
  };
  document.head.appendChild(lib);

  function build() {
    const T = window.THREE, scene = new T.Scene();
    const aspect = innerWidth / innerHeight;
    const camera = new T.PerspectiveCamera(40, aspect, 0.1, 200);
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    box.prepend(renderer.domElement);

    // A painted sky for the glass to reflect
    const sky = () => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), fill = g.createLinearGradient(0, 0, 0, 128);
      [[0, '#1c3562'], [0.55, '#8fb6e8'], [0.7, '#ffd2a0'], [1, '#4a4038']].forEach(([s, col]) => fill.addColorStop(s, col));
      g.fillStyle = fill; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#ffffff55';
      for (let i = 0; i < 6; i++) g.fillRect(i * 23, 70 - (i % 3) * 14, 12, 40);
      return c;
    };
    const env = new T.CubeTexture([sky(), sky(), sky(), sky(), sky(), sky()]);
    env.needsUpdate = true;

    const mat = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
    const white = mat('#e9e5dc'), stone = mat('#b9a58c'), dark = mat('#252d38', { metalness: 0.6, roughness: 0.4 });
    const wood = mat('#8a5a36'), yellow = mat('#e6a817', { roughness: 0.5 }), leaf = mat('#2f6b3c', { flatShading: true });
    const rail = mat('#cfeaff', { metalness: 0.5, roughness: 0.05, envMap: env, transparent: true, opacity: 0.38 });
    const add = (parent, geo, m, x, y, z) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z); o.castShadow = m !== rail; o.receiveShadow = true;
      parent.add(o); return o;
    };
    const cube = (parent, w, h, d, m, x, y, z) => add(parent, new T.BoxGeometry(w, h, d), m, x, y, z);

    scene.add(new T.HemisphereLight('#bcd4ff', '#5a4636', 0.7));
    const sun = new T.DirectionalLight('#ffd9a8', 1.15);
    sun.position.set(-9, 14, 12); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.001;
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 16, bottom: -6 });
    scene.add(sun);
    const glow = new T.PointLight('#ffb35c', 0, 14);
    glow.position.set(0, 1.5, 5); scene.add(glow);

    // Ground, road, trees, street lamps, neighbours
    cube(scene, 80, 0.2, 80, mat('#4b5055'), 0, -0.1, 0);
    cube(scene, 11, 0.12, 8, mat('#a49d90'), 0, 0.05, 0);
    cube(scene, 80, 0.02, 3, mat('#22262c'), 0, 0.02, 6.4);
    for (let x = -30; x < 30; x += 2.4) cube(scene, 1, 0.02, 0.1, white, x, 0.04, 6.4);
    [[-4.6, 3], [4.6, 3], [-5, -1], [5.1, -1.5]].forEach(([x, z]) => {
      add(scene, new T.CylinderGeometry(0.08, 0.12, 0.9, 8), wood, x, 0.5, z);
      [[0, 1.35, 0.6], [0.3, 1.1, 0.4], [-0.3, 1.15, 0.42]].forEach(([dx, y, r]) => add(scene, new T.IcosahedronGeometry(r, 1), leaf, x + dx, y, z));
    });
    const bulb = mat('#fff1c4', { emissive: '#ffcf73', emissiveIntensity: 0 });
    [-3.2, 3.2].forEach((x) => {
      cube(scene, 0.07, 1.6, 0.07, dark, x, 0.8, 4.5);
      add(scene, new T.SphereGeometry(0.13, 12, 12), bulb, x, 1.65, 4.5);
    });
    const far = mat('#3d5273');
    [[-13, 6], [-9, 9], [9, 7], [13, 10], [-5, 5], [6, 4]].forEach(([x, h], i) => cube(scene, 2.8, h, 2, far, x, h / 2, -12 - (i % 3) * 2));

    // Tower crane
    const crane = new T.Group(); scene.add(crane);
    [-0.2, 0.2].forEach((dx) => cube(crane, 0.07, 13, 0.07, yellow, 4.3 + dx, 6.5, -2.4));
    for (let y = 0.4; y < 12.8; y += 0.6) cube(crane, 0.56, 0.05, 0.05, yellow, 4.3, y, -2.4).rotation.z = (Math.round(y / 0.6) % 2 ? 0.75 : -0.75);
    cube(crane, 9.5, 0.16, 0.16, yellow, 1, 13, -2.4);
    cube(crane, 0.8, 0.5, 0.5, dark, 5.4, 12.7, -2.4);
    const cable = cube(crane, 0.025, 1, 0.025, dark, -1, 12, -2.4);
    const load = cube(crane, 1.6, 0.2, 0.5, stone, -1, 11.5, -2.4);

    // Floors: first the concrete frame, then glass, balconies and lights
    const frames = [], fronts = [], lamps = [];
    const window3d = (g, x, y, z, w, turn) => {
      const glass = mat('#3f6f9c', { metalness: 0.85, roughness: 0.08, envMap: env, emissive: '#ffbe6b', emissiveIntensity: 0 });
      const pane = new T.Group(); pane.position.set(x, y, z); pane.rotation.y = turn; g.add(pane);
      cube(pane, w, 0.82, 0.05, glass, 0, 0, 0);
      cube(pane, 0.04, 0.84, 0.08, dark, 0, 0, 0);
      cube(pane, w + 0.06, 0.04, 0.09, dark, 0, 0.42, 0);
      lamps.push(glass);
    };
    for (let f = 0; f < 9; f++) {
      const y = 0.1 + f * 1.1;
      const frameG = new T.Group(), front = new T.Group(); scene.add(frameG, front);
      cube(frameG, 6.3, 0.14, 4.3, white, 0, y + 1.05, 0);
      [-2.9, -1, 1, 2.9].forEach((x) => [-1.9, 1.9].forEach((z) => cube(frameG, 0.18, 1, 0.18, stone, x, y + 0.5, z)));
      cube(front, 5.7, 0.98, 3.6, stone, 0, y + 0.49, -0.05);
      [-2.3, -1.15, 0, 1.15, 2.3].forEach((x) => window3d(front, x, y + 0.52, 1.8, 0.92, 0));
      [-1.1, 0.3].forEach((z) => { window3d(front, 2.87, y + 0.52, z, 1, Math.PI / 2); window3d(front, -2.87, y + 0.52, z, 1, Math.PI / 2); });
      cube(front, 0.35, 1.1, 0.5, wood, 0.58, y + 0.55, 1.95);
      if (f > 0) [-1.75, 1.75].forEach((x) => {
        cube(front, 2.1, 0.1, 0.85, white, x, y + 0.02, 2.4);
        cube(front, 2.1, 0.45, 0.03, rail, x, y + 0.3, 2.81);
        [-1.04, 1.04].forEach((dx) => cube(front, 0.03, 0.45, 0.8, rail, x + dx, y + 0.3, 2.41));
        cube(front, 2.14, 0.035, 0.06, dark, x, y + 0.54, 2.81);
        if ((f + (x > 0)) % 2) { add(front, new T.IcosahedronGeometry(0.17, 0), leaf, x + 0.75, y + 0.25, 2.55); }
      });
      frameG.visible = front.visible = false;
      frames.push(frameG); fronts.push(front);
    }
    const roof = new T.Group(); scene.add(roof);
    cube(roof, 6.4, 0.3, 4.4, dark, 0, 10.2, 0);
    cube(roof, 2.2, 0.7, 1.6, white, -0.8, 10.7, -0.4);
    roof.visible = false;

    const ease = (v) => { const x = Math.min(1, Math.max(0, v)); return 1 - Math.pow(1 - x, 3); };
    const rise = (g, p, drop) => { g.visible = p > 0; g.position.y = (1 - ease(p)) * drop; };
    const start = performance.now();
    box.classList.add('go');
    const tick = (now) => {
      const s = (now - start) / 1000;
      frames.forEach((g, f) => rise(g, (s - 0.5 - f * 0.28) / 0.5, 2.5));
      fronts.forEach((g, f) => rise(g, (s - 2 - f * 0.28) / 0.6, -0.5));
      rise(roof, (s - 4.8) / 0.6, 2);
      lamps.forEach((m, i) => { if ((i * 7) % 11 < 7) m.emissiveIntensity = 0.85 * ease((s - 5.3 - ((i * 13) % 17) * 0.08) / 0.5); });
      glow.intensity = 1.4 * ease((s - 5.5) / 1);
      bulb.emissiveIntensity = ease((s - 5.5) / 1);
      sun.intensity = 1.15 - 0.55 * ease((s - 5) / 2);
      const top = Math.min(10, Math.max(1.5, (s - 0.5) * 3.6));
      load.position.y = top + 1.2; cable.scale.y = 13 - top - 1.2; cable.position.y = (13 + top + 1.2) / 2;
      crane.position.y = -16 * ease((s - 5.6) / 1.4);
      const far3 = Math.max(21, 10.5 / (0.728 * aspect));
      const angle = 0.75 - 0.45 * ease(s / 7.5), dist = far3 * (1.12 - 0.12 * ease(s / 7));
      camera.position.set(Math.sin(angle) * dist, 3.5 + 4 * ease(s / 6), Math.cos(angle) * dist);
      camera.lookAt(0, 3 + 2.4 * ease(s / 5), 0);
      renderer.render(scene, camera);
      if (s > 8.3) close();
      if (!closed || s < 9.2) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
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
  let n = 0, paused = false, startX = 0, until = 0;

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
    const tabs = box.querySelector('.tabs'), on = tabs.children[n];
    tabs.scrollLeft = scroll;
    tabs.scrollTo({ left: on.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
    box.querySelector('img')?.addEventListener('error', (e) => e.target.remove());
  };
  const go = (i) => { n = (i + places.length) % places.length; draw(); };

  box.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-i]');
    if (tab) { hold(); go(+tab.dataset.i); }
    if (e.target.closest('.view')) {
      $('#loc').value = places[n];
      $('#loc').dispatchEvent(new Event('input'));
      $('#listings').scrollIntoView({ behavior: 'smooth' });
    }
  });
  const hold = () => { until = Date.now() + 6000; };
  box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') paused = true; });
  box.addEventListener('pointerleave', () => { paused = false; });
  box.addEventListener('touchstart', (e) => { hold(); startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    const move = e.changedTouches[0].clientX - startX;
    if (!e.target.closest('.tabs') && Math.abs(move) > 50) go(n + (move < 0 ? 1 : -1));
  }, { passive: true });
  setInterval(() => { if (!paused && Date.now() > until) go(n + 1); }, 4000);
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

// Glowing WhatsApp button, shorter cards, no empty space at the bottom
document.head.appendChild(document.createElement('style')).textContent = `
body{padding-bottom:0!important;min-height:0!important}
footer{margin-bottom:0!important;padding-bottom:16px!important}
#social{margin-bottom:0!important}
.float{bottom:90px!important;right:20px!important;font-size:16px!important;padding:14px 22px!important;z-index:50;animation:glow 1.6s ease-in-out infinite!important}
.float:hover{animation-play-state:paused!important}
@keyframes glow{0%,100%{filter:drop-shadow(0 0 3px #25d366)}50%{filter:drop-shadow(0 0 16px #5dff9b) brightness(1.12)}}
@media (max-width:700px){
.float{bottom:calc(48px + env(safe-area-inset-bottom,0px))!important;right:12px!important;font-size:13px!important;padding:12px 16px!important}
footer{padding:18px 16px 14px!important}
.card img:first-child,.card .ph{aspect-ratio:16/8!important}
.card{padding:12px!important;gap:6px}
}
@media (prefers-reduced-motion:reduce){.float{animation:none!important;filter:drop-shadow(0 0 8px #25d366)}}`;

// Chat button: soft glow, and it can be dragged up and down
document.head.appendChild(document.createElement('style')).textContent = `
.float{animation:soft 3.5s ease-in-out infinite!important;touch-action:none;user-select:none;-webkit-user-drag:none}
@keyframes soft{0%,70%,100%{filter:drop-shadow(0 2px 4px #0006)}85%{filter:drop-shadow(0 0 7px #25d36699)}}
.facts{display:grid!important;grid-template-columns:1fr;align-content:center}
@media (max-width:700px){.facts{grid-template-columns:1fr 1fr}}
@media (prefers-reduced-motion:reduce){.float{animation:none!important}}`;

(() => {
  const chat = $('.float');
  if (!chat) return;
  let startY = 0, startBottom = 0, moved = false, held = false;
  const place = (px) => {
    const max = innerHeight - chat.offsetHeight - 90; // stay below the header
    chat.style.setProperty('bottom', `${Math.max(12, Math.min(max, px))}px`, 'important');
  };
  try { const saved = +localStorage.getItem('chatY'); if (saved) place(saved); } catch {}
  chat.addEventListener('pointerdown', (e) => {
    held = true; moved = false;
    startY = e.clientY;
    startBottom = parseFloat(getComputedStyle(chat).bottom);
    chat.setPointerCapture(e.pointerId);
  });
  chat.addEventListener('pointermove', (e) => {
    if (!held) return;
    if (Math.abs(e.clientY - startY) > 8) moved = true;
    if (moved) place(startBottom + startY - e.clientY);
  });
  const drop = () => {
    held = false;
    if (moved) try { localStorage.setItem('chatY', parseFloat(chat.style.bottom)); } catch {}
  };
  chat.addEventListener('pointerup', drop);
  chat.addEventListener('pointercancel', drop);
  chat.addEventListener('dragstart', (e) => e.preventDefault());
  // A drag must not open WhatsApp
  chat.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } });
})();
