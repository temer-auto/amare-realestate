/* Load AFTER app.js. Takes over the menu and language buttons. */
(function () {
  // Text that has no data-am attribute: [selector, Amharic]
  var extra = [
    ['#loc option[value=""]', 'ሁሉም ቦታዎች'],
    ['#cat option[value=""]', 'ሁሉም ዓይነቶች'],
    ['#cat option[value="Apartments"]', 'አፓርታማዎች'],
    ['#cat option[value="Shops"]', 'ሱቆች'],
    ['#months option[value="12"]', '12 ወራት'],
    ['#months option[value="24"]', '24 ወራት'],
    ['#months option[value="36"]', '36 ወራት'],
    ['.box small', 'ግምት ብቻ፤ ወለድና ክፍያዎችን አያካትትም።']
  ];
  var placeholders = [
    ['#q', 'Search', 'ፈልግ'],
    ['#price', 'Price (ETB)', 'ዋጋ (ብር)'],
    ['[name="name"]', 'Name', 'ስም'],
    ['[name="phone"]', 'Phone', 'ስልክ'],
    ['[name="message"]', 'Project', 'ፕሮጀክት']
  ];

  // Keep filter values in English even when the visible text changes
  document.querySelectorAll('#cat option').forEach(function (o) {
    o.setAttribute('value', o.getAttribute('value') === '' ? '' : o.value);
  });

  var lang = 'en';
  try { lang = localStorage.getItem('lang') === 'am' ? 'am' : 'en'; } catch (e) {}

  function setText(el, am) {
    if (el.dataset.en === undefined) el.dataset.en = el.textContent;
    var text = lang === 'am' ? am : el.dataset.en;
    if (el.textContent !== text) el.textContent = text;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-am]').forEach(function (el) {
      setText(el, el.getAttribute('data-am'));
    });
    extra.forEach(function (x) {
      document.querySelectorAll(x[0]).forEach(function (el) { setText(el, x[1]); });
    });
    placeholders.forEach(function (p) {
      document.querySelectorAll(p[0]).forEach(function (el) {
        el.placeholder = lang === 'am' ? p[2] : p[1];
      });
    });
    var label = document.querySelector('#down');
    var first = label && label.parentNode.firstChild;
    if (first && first.nodeType === 3) {
      var t = lang === 'am' ? 'ቅድመ ክፍያ ' : 'Down payment ';
      if (first.nodeValue !== t) first.nodeValue = t;
    }
    var btn = document.getElementById('lang');
    var name = lang === 'am' ? 'EN' : 'አማ';
    if (btn && btn.textContent !== name) btn.textContent = name;
  }

  var nav = document.querySelector('header nav');
  var menu = document.getElementById('menu');
  if (menu) menu.setAttribute('aria-expanded', 'false');

  function setMenu(open) {
    if (!nav || !menu) return;
    nav.classList.toggle('mf-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? '✕' : '☰';
  }

  // Capture phase on window, so older handlers in app.js don't toggle twice
  window.addEventListener('click', function (e) {
    if (e.target.closest('#menu')) {
      e.preventDefault(); e.stopPropagation();
      setMenu(!nav.classList.contains('mf-open'));
    } else if (e.target.closest('#lang')) {
      e.preventDefault(); e.stopPropagation();
      lang = lang === 'en' ? 'am' : 'en';
      try { localStorage.setItem('lang', lang); } catch (err) {}
      apply();
    } else if (e.target.closest('header nav a')) {
      setMenu(false);
    }
  }, true);

  apply();
  // Translate content that app.js adds later (listings, compare table)
  new MutationObserver(apply).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
})();
