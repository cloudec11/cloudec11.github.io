/* Languages. English lives in index.html; French and Chinese live in assets/lang/*.js as
   lists of "English text": "translation", fetched only when someone picks that language.
   Anything without a translation simply stays in English.
   - The choice is kept in localStorage; ?lang=fr or ?lang=zh links straight to a language.
     The inline script in <head> starts loading a saved language before first paint.
   - Text that other scripts add later: write it in English, then call i18n.scan(element),
     or use i18n.t('text') for a plain string. */
(() => {
  const root = document.documentElement;
  const LANGS = [['en', 'English', 'EN', 'en-CA'], ['fr', 'Français', 'FR', 'fr-CA'], ['zh', '中文', '中文', 'zh-Hans']];
  const SKIP = 'script, style, svg.sprite, .code-bg, .hero-name, .foot-name, .hero-field, [translate="no"]';
  const ATTRS = ['alt', 'aria-label'];
  const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2011/g, '-').replace(/\s+/g, ' ').trim();

  let lang = root.dataset.lang || 'en', dict = null;
  const dicts = {};
  const t = (s) => (dict && dict[norm(s)]) || s;

  // Sentences with bold figures are swapped whole, so word order can change. In the language
  // files {50} marks a figure that counts up. Captured now, before the counters start.
  const rich = [...document.querySelectorAll('.points li')].map((el) => ({ el, html: el.innerHTML, key: el.textContent }));
  const richSet = new Set(rich.map((r) => r.el));
  const figures = (s) => s.replace(/\{(\d+)\}/g, '<span class="num" data-n="$1">$1</span>');

  // Everything else goes text by text. `was` remembers the English behind what we wrote.
  const was = new WeakMap();
  const swap = (owner, slot, now, write) => {
    const memo = was.get(owner) || {};
    const en = memo[slot] && memo[slot].out === now ? memo[slot].en : now;
    const hit = dict && dict[norm(en)];
    const out = hit ? en.match(/^\s*/)[0] + hit + en.match(/\s*$/)[0] : en;
    memo[slot] = { en, out };
    was.set(owner, memo);
    if (out !== now) write(out);
  };
  const scan = (from) => {
    const walk = document.createTreeWalker(from, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === 1 && (n.matches(SKIP) || richSet.has(n)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = walk.currentNode; n; n = walk.nextNode()) {
      if (n.nodeType === 3) { if (n.data.trim()) swap(n, 'text', n.data, (v) => { n.data = v; }); }
      else for (const a of ATTRS) if (n.hasAttribute(a)) swap(n, a, n.getAttribute(a), (v) => n.setAttribute(a, v));
    }
  };

  const desc = document.querySelector('meta[name="description"]');
  const page = { title: document.title, desc: desc?.content || '' };
  const render = () => {
    root.lang = LANGS.find((l) => l[0] === lang)[3];
    document.title = t(page.title);
    if (desc) desc.content = t(page.desc);
    rich.forEach(({ el, html, key }) => {
      const hit = dict && dict[norm(key)];
      const next = hit ? figures(hit) : html;
      if (el.dataset.l === lang || (!el.dataset.l && next === html)) return;
      el.dataset.l = lang;
      el.innerHTML = next;
      if (el.closest('.in')) el.querySelectorAll('.num').forEach((n) => n.parentElement.classList.add('lit'));
    });
    scan(document.body);
    paint();
  };

  const load = (id) => new Promise((ok, no) => {
    const done = () => {
      const raw = (window.LANG || {})[id];
      if (!raw) return no();
      dicts[id] ||= Object.fromEntries(Object.entries(raw).map(([k, v]) => [norm(k), v]));
      ok(dicts[id]);
    };
    if (id === 'en') return ok(null);
    if ((window.LANG || {})[id]) return done();
    const s = document.querySelector(`script[data-lang-file="${id}"]:not([data-failed])`) || document.createElement('script');
    s.addEventListener('load', done);
    s.addEventListener('error', () => { s.dataset.failed = ''; no(); });
    if (!s.src) { s.dataset.langFile = id; s.src = `assets/lang/${id}.js`; document.head.append(s); }
  });
  let turn = 0;
  const use = async (id) => {
    const mine = ++turn;
    let next;
    try { next = await load(id); } catch { if (mine === turn && !dict) { lang = 'en'; render(); } return false; }
    if (mine !== turn) return false;
    lang = id;
    dict = next;
    render();
    dispatchEvent(new Event('resize'));   // text changed length: let layouts re-measure
    return true;
  };

  // The picker, next to the colour schemes
  const holder = document.querySelector('.lang');
  let now, menu;
  const paint = () => {
    if (!holder) return;
    now.textContent = LANGS.find((l) => l[0] === lang)[2];
    menu.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === lang)));
  };
  if (holder) {
    holder.innerHTML =
      `<button class="theme-btn" type="button" aria-expanded="false" aria-controls="lang-menu">` +
      `<span class="sr-only">Language: </span><span class="lang-now" translate="no"></span></button>` +
      `<ul class="theme-menu" id="lang-menu" translate="no" hidden>` +
      LANGS.map(([id, label, , tag]) => `<li><button type="button" data-pick="${id}" lang="${tag}" aria-pressed="false"><span>${label}</span></button></li>`).join('') +
      `</ul>`;
    holder.hidden = false;
    now = holder.querySelector('.lang-now');
    menu = holder.querySelector('.theme-menu');
    window.navMenu(holder, async (id) => {
      if (!(await use(id))) return;
      try { localStorage.setItem('lang', id); } catch {}
      const url = new URL(location.href);
      if (url.searchParams.has('lang')) { url.searchParams.set('lang', id); history.replaceState(history.state, '', url); }
    });
    paint();
  }

  window.i18n = { t, scan };
  const shown = () => root.classList.remove('lang-wait');
  if (lang === 'en') shown();
  else use(lang).finally(shown);
  // Once the other scripts have added their buttons and labels, translate those too
  document.addEventListener('DOMContentLoaded', () => { if (dict) scan(document.body); });
})();
