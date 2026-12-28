const API = 'https://wytudirswupnjhkkzrls.supabase.co/rest/v1/';
const KEY = 'sb_publishable_7l-22dfmFNAfwg6OBOWYpA_ZfcEofQJ';
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

$('#menu').onclick = () => $('nav').classList.toggle('open');

let lang = 'en';
try { lang = localStorage.getItem('lang') || 'en'; } catch {}
function setLang(l) {
  lang = l;
  $$('[data-am]').forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = el.dataset[l];
  });
  document.documentElement.lang = l;
  $('#lang').textContent = l === 'am' ? 'EN' : 'አማ';
  try { localStorage.setItem('lang', l); } catch {}
}
$('#lang').onclick = () => setLang(lang === 'en' ? 'am' : 'en');
setLang(lang);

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
    out.textContent = 'Sent / ተልኳል';
  } catch { out.textContent = 'Not sent. Please call +251 937 103 600.'; }
  btn.disabled = false;
});

if ($('#price')) {
  const calc = () => {
    const p = +$('#price').value, d = +$('#down').value, m = +$('#months').value;
    const f = (n) => Math.round(n).toLocaleString('en') + ' ETB';
    $('#dv').textContent = ` ${d}%`;
    $('#calc').textContent = p > 0 ? `Down ${f(p * d / 100)}, then ${f(p * (100 - d) / 100 / m)} per month` : '';
  };
  ['#price', '#down', '#months'].forEach((s) => $(s).addEventListener('input', calc));
  calc();
}

if ($('#grid')) {
  let items = [];
  const picked = new Set();
  const render = () => {
    const q = $('#q').value.toLowerCase(), loc = $('#loc').value, cat = $('#cat').value;
    const list = items.filter((i) => (!loc || i.location === loc) && (!cat || i.category === cat) &&
      `${i.project_name} ${i.location} ${i.amenities}`.toLowerCase().includes(q));
    $('#status').textContent = `${list.length} properties`;
    $('#grid').innerHTML = list.map((i) => `<article class="card">
      <img src="${esc(i.photos?.[0] || 'hero.svg')}" alt="${esc(i.project_name)}" loading="lazy">
      <button class="heart" type="button" data-id="${esc(i.id)}" aria-label="Save">♡</button><h3>${esc(i.project_name)}</h3><p>${esc(i.location)} · ${esc(i.category)}</p>
      <details><summary>Details</summary><p>Bedrooms: ${esc(i.bedrooms ?? '-')}, bathrooms: ${esc(i.bathrooms ?? '-')}, size: ${esc(i.size_m2 ?? '-')} m²<br>${esc(i.amenities)}</p></details>
      <label><input type="checkbox" value="${esc(i.id)}" ${picked.has(String(i.id)) ? 'checked' : ''}> Compare</label>
      <a class="btn" target="_blank" rel="noopener" href="https://wa.me/251937103600?text=${encodeURIComponent('Price for ' + i.project_name)}">Ask price</a></article>`).join('');
    const c = items.filter((i) => picked.has(String(i.id)));
    $('#compare').innerHTML = c.length < 2 ? '' : '<h3>Comparison</h3><table>' +
      ['project_name', 'location', 'bedrooms', 'size_m2'].map((k) => `<tr>${c.map((i) => `<td>${esc(i[k] ?? '-')}</td>`).join('')}</tr>`).join('') + '</table>';
  };
  $('#grid').addEventListener('change', (e) => {
    if (e.target.type !== 'checkbox') return;
    e.target.checked ? picked.add(e.target.value) : picked.delete(e.target.value);
    render();
  });
  ['#q', '#loc', '#cat'].forEach((s) => $(s).addEventListener('input', render));
  const clean = (r) => {
    let photos = r.photos || r.image_url || [];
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
    .then((rows) => rows.filter((r) => r.active !== false && r.is_active !== false)
      .sort((x, y) => String(y.created_at || '').localeCompare(String(x.created_at || ''))).map(clean))
    .then((data) => {
      items = data;
      [...new Set(data.map((i) => i.location).filter(Boolean))].forEach((l) => $('#loc').add(new Option(l, l)));
      render();
    })
    .catch((err) => { console.error('Properties failed to load:', err); $('#status').textContent = 'Could not load properties. Please call +251 937 103 600.'; });
}

// Put your profile links here; empty ones stay hidden
const SOCIAL = { telegram: 'https://t.me/amaregetachew', whatsapp: 'https://wa.me/251937103600', instagram: '', tiktok: '', youtube: '', linkedin: '', facebook: '' };
if ($('#social')) $('#social').innerHTML = Object.entries(SOCIAL).filter(([, u]) => u).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener"><img src="assets/icons/${n}.png" alt="${n}"></a>`).join('');
if (/^\/(index\.html)?$/.test(location.pathname)) history.replaceState(null, '', '/home' + location.hash);
$('#search')?.addEventListener('submit', (e) => { e.preventDefault(); $('#listings').scrollIntoView({ behavior: 'smooth' }); });
$('#grid')?.addEventListener('click', (e) => {
  const h = e.target.closest('.heart');
  if (h) h.textContent = h.textContent === '♡' ? '♥' : '♡';
});
let slide = 0;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  const s = $$('.slides img');
  if (s.length < 2) return;
  s.forEach((i) => i.classList.remove('on'));
  s[++slide % s.length].classList.add('on');
}, 5000);
