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
main h1{font-size:28px!important}
.float{padding:9px 14px!important;font-size:13px!important;right:10px!important;bottom:10px!important}
body{padding-bottom:70px}
#compare{overflow-x:auto}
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
    $('#grid').innerHTML = list.map((i) => { const id = String(i.id); return `<article class="card">
      <img src="${esc(i.photos?.[0] || 'hero.svg')}" alt="${esc(i.project_name)}" loading="lazy">
      <button class="heart" type="button" data-id="${esc(id)}" aria-label="${t('Save', 'አስቀምጥ')}">${saved.has(id) ? '♥' : '♡'}</button>
      <h3>${esc(i.project_name)}</h3><p>${esc(i.location)} · ${type(i.category)}</p>
      <details><summary>${t('Details', 'ዝርዝር')}</summary><p>${t('Bedrooms', 'መኝታ ክፍሎች')}: ${esc(i.bedrooms ?? '-')}, ${t('bathrooms', 'መታጠቢያ ቤቶች')}: ${esc(i.bathrooms ?? '-')}, ${t('size', 'ስፋት')}: ${esc(i.size_m2 ?? '-')} m²<br>${esc(i.amenities)}</p></details>
      <label><input type="checkbox" value="${esc(id)}" ${picked.has(id) ? 'checked' : ''}> ${t('Compare', 'አወዳድር')}</label>
      <a class="btn" target="_blank" rel="noopener" href="https://wa.me/251937103600?text=${encodeURIComponent('Price for ' + i.project_name)}">${t('Ask price', 'ዋጋ ይጠይቁ')}</a></article>`; }).join('');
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
  // Replace a broken photo with the illustration
  $('#grid').addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG' && !e.target.src.endsWith('hero.svg')) e.target.src = 'hero.svg';
  }, true);
  ['#q', '#loc', '#cat'].forEach((s) => $(s).addEventListener('input', render));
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
  title.style.minHeight = '2.6em'; // stops the page jumping
  onLang.push(draw);
  draw();
  setInterval(() => {
    title.style.opacity = 0;
    setTimeout(() => { n = (n + 1) % TITLES.length; draw(); title.style.opacity = 1; }, 400);
  }, 3500);
}

// The hero photo is decoration: no text shows if it is missing
$$('.slides img').forEach((i) => { i.alt = ''; });
