// The panel (/bee): products, gallery, blog and visits, kept in the old site's Firebase and Cloudinary.
import { DB, PRESET, UPLOAD } from '../data/db.js';
import { $, $$ } from './dom.js';
import { initScrollbar } from './scrollbar.js';

const L = ['az', 'en', 'ru']; const LANG = { az: 'Azərbaycan', en: 'İngilis', ru: 'Rus' };
const room = $('[data-room]'); const sheet = $('[data-sheet]'); const toast = $('[data-toast]');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const icon = (n) => `<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const today = () => new Date(Date.now() + 144e5).toISOString().slice(0, 10);
// Browsers do not all know the Azerbaijani months.
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const day = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const two = (n) => String(n).padStart(2, '0');
const grams = (g) => (g >= 1000 ? `${String(g / 1000).replace('.', ',')} kq` : `${g} qram`);

const db = async (path, method = 'GET', body) => {
  const r = await fetch(`${DB}/${path}.json`, { method, ...(body !== undefined && { body: JSON.stringify(body) }) });
  if (!r.ok) throw new Error(r.status); return r.json();
};
let data = null; let visits = null;
const load = async () => { const r = await fetch('/bee/data.json', { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); data = await r.json(); };
/** The site shows a change at once: its kept pages are cleared, and once more when every server has the new data. */
const fresh = () => { const go = () => fetch('/bee/fresh', { method: 'POST' }).catch(() => {}); go(); setTimeout(go, 4000); };

let timer;
const tell = (words, undo) => {
  clearTimeout(timer); toast.innerHTML = `<span>${esc(words)}</span>${undo ? '<button type="button">Geri qaytar</button>' : ''}`; toast.classList.add('is-on');
  if (undo) $('button', toast).onclick = async () => { toast.classList.remove('is-on'); try { await undo(); await renew(); tell('Geri qaytarıldı'); } catch { tell('Geri qaytarmaq alınmadı'); } };
  timer = setTimeout(() => toast.classList.remove('is-on'), undo ? 9000 : 3500);
};
const renew = async () => { await load(); fresh(); paint(); };

/* ------------------------------------------------------------ pictures */
const shrink = async (file) => {
  try {
    const bmp = await createImageBitmap(file); const max = 2400; const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 6e6) return file;
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob((b) => ok(b ?? file), 'image/webp', 0.9));
  } catch { return file; }
};
const upload = async (file) => {
  const form = new FormData(); form.append('file', await shrink(file)); form.append('upload_preset', PRESET);
  const r = await fetch(UPLOAD, { method: 'POST', body: form }); if (!r.ok) throw new Error(r.status);
  const j = await r.json(); return { src: j.secure_url, w: j.width, h: j.height };
};

/* ------------------------------------------------------------ the sheet everything is edited in */
let dirty = false; let shut = null;
const close = () => { dirty = false; sheet.close(); };
const ask = () => {
  if (!dirty) return close();
  const box = $('.sheet__ask', sheet); box.innerHTML = '<p>Dəyişikliklər saxlanmayıb.</p><button type="button" class="btn btn--small" data-stay>Davam et</button><button type="button" class="btn btn--small btn--ink" data-leave>Saxlamadan bağla</button>';
  box.hidden = false; $('[data-stay]', box).focus(); $('[data-stay]', box).onclick = () => { box.hidden = true; }; $('[data-leave]', box).onclick = close;
};
sheet.addEventListener('cancel', (e) => { e.preventDefault(); ask(); });
sheet.addEventListener('close', () => shut?.focus?.());
sheet.addEventListener('pointerdown', (e) => { if (e.target === sheet) ask(); });
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

const field = (label, body, hint = '') => `<label class="field"><span>${label}</span>${body}${hint ? `<small>${hint}</small>` : ''}</label>`;
const langs = (inner) => `<div class="tongue"><div class="tongue__pick" role="tablist" aria-label="Dil">${L.map((l, i) => `<button type="button" role="tab" data-lang="${l}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${LANG[l]}</button>`).join('')}</div>${L.map((l, i) => `<div class="tongue__page" data-page="${l}" role="tabpanel" aria-label="${LANG[l]}" ${i ? 'hidden' : ''}>${inner(l)}</div>`).join('')}</div>`;
const photo = (src, wide = false) => `<div class="pic ${wide ? 'pic--wide' : ''}"><div class="pic__box">${src ? `<img src="${esc(src)}" alt="" />` : ''}</div><label class="btn btn--small pic__go">${icon('camera')}<span>${src ? 'Şəkli dəyiş' : 'Şəkil seç'}</span><input type="file" accept="image/*" class="sr" data-file /></label></div>`;

/** title: heading; body: fields; save(form, pic): returns an error text or nothing; drop: words and deed of deleting. */
const open = ({ title, body, wide, save, drop, ready }) => {
  shut = document.activeElement; let pic = null; let busy = false;
  sheet.className = `sheet${wide ? ' sheet--wide' : ''}`;
  sheet.innerHTML = `<form class="sheet__in" novalidate><header class="sheet__head"><h2 class="h3">${esc(title)}</h2><button type="button" class="round" data-close aria-label="Bağla">${icon('x')}</button></header><div class="sheet__body">${body}</div><footer class="sheet__foot"><p class="sheet__no" role="alert"></p>${drop ? `<button type="button" class="sheet__drop" data-drop>${icon('trash')}<span>Sil</span></button>` : ''}<button type="submit" class="btn btn--honey">Yadda saxla</button></footer><div class="sheet__ask" hidden></div></form>`;
  const form = $('form', sheet); const no = $('.sheet__no', sheet); const go = $('[type=submit]', sheet);
  const say = (s) => { no.textContent = s; };
  dirty = false; form.addEventListener('input', (e) => { if (e.target.type !== 'file') dirty = true; });
  $('[data-close]', sheet).onclick = ask;
  const turn = (b, focus) => { $$('[data-lang]', sheet).forEach((x) => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; }); $$('[data-page]', sheet).forEach((p) => { p.hidden = p.dataset.page !== b.dataset.lang; }); if (focus) b.focus(); };
  $$('[data-lang]', sheet).forEach((b, i, all) => { b.onclick = () => turn(b); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); turn(all[(i + d + all.length) % all.length], true); } }; });
  const file = $('[data-file]', sheet);
  if (file) file.onchange = async () => {
    const f = file.files[0]; if (!f) return; const box = $('.pic', sheet); const words = $('.pic__go span', sheet);
    box.classList.add('is-busy'); words.textContent = 'Yüklənir'; busy = true; go.disabled = true; say('');
    try { pic = await upload(f); $('.pic__box', sheet).innerHTML = `<img src="${esc(pic.src)}" alt="" />`; dirty = true; } catch { say('Şəkil yüklənmədi. İnternetə baxıb yenidən seçin.'); }
    box.classList.remove('is-busy'); words.textContent = 'Şəkli dəyiş'; busy = false; go.disabled = false; file.value = '';
  };
  if (drop) $('[data-drop]', sheet).onclick = () => {
    const box = $('.sheet__ask', sheet); box.innerHTML = `<p>${esc(drop.words)}</p><button type="button" class="btn btn--small" data-stay>Qalsın</button><button type="button" class="btn btn--small btn--ink" data-yes>Sil</button>`; box.hidden = false; $('[data-stay]', box).focus();
    $('[data-stay]', box).onclick = () => { box.hidden = true; };
    $('[data-yes]', box).onclick = async (e) => { e.target.disabled = true; try { const undo = await drop.deed(); close(); await renew(); tell('Silindi', undo); } catch { box.hidden = true; say('Silmək alınmadı. Yenidən yoxlayın.'); } };
  };
  form.onsubmit = async (e) => {
    e.preventDefault(); if (busy) return; say(''); go.disabled = true; go.textContent = 'Saxlanır';
    try { const wrong = await save(form, pic); if (wrong) say(wrong); else { close(); await renew(); tell('Yadda saxlandı, saytda görünür'); } } catch { say('Saxlamaq alınmadı. İnternetə baxıb yenidən basın.'); }
    go.disabled = false; go.textContent = 'Yadda saxla';
  };
  ready?.(form); sheet.showModal(); $('.sheet__body', sheet).scrollTop = 0; if (matchMedia('(pointer: coarse)').matches) $('[data-close]', sheet).focus();
};
const v = (form, name) => (form.elements[name]?.value ?? '').replace(/\r/g, '').trim();
/** Only what differs from the site's own text is written; an emptied field gives the site's own text back. */
const mine = (value, was) => (value && value !== (was ?? '') ? value : null);
const next = async (path) => { const r = await fetch(`${DB}/${path}.json?shallow=true`); if (!r.ok) throw new Error(r.status); return Math.max(-1, ...Object.keys((await r.json()) ?? {}).map(Number).filter(Number.isFinite)) + 1; };
const HINT = { own: 'Boşaltsanız, saytın əvvəlki mətni qayıdır.', new: 'Boş qalsa, saytda Azərbaycan mətni görünür.' };
const remove = (path) => async () => { const old = await db(path); await db(path, 'DELETE'); return () => db(path, 'PUT', old); };

/* ------------------------------------------------------------ products */
const editProduct = (p) => open({
  title: p ? p.words.az.name : 'Yeni məhsul',
  body: `<div class="split">${photo(p?.pic)}<div class="split__side">${field('Qiymət, ₼', `<input name="price" inputmode="decimal" value="${esc(p?.price)}" required />`)}${field('Çəki, qramla', `<input name="grams" inputmode="numeric" value="${esc(p?.grams)}" required />`, '<b data-weight></b>')}</div></div>${langs((l) => `${field('Ad', `<input name="name-${l}" maxlength="90" value="${esc(p?.words[l].name)}" />`)}${field('Qısa təsvir', `<textarea name="short-${l}" rows="2" maxlength="300">${esc(p?.words[l].short)}</textarea>`, 'Məhsulların siyahısında, adın altında.')}${field('Məhsul haqqında', `<textarea name="about-${l}" rows="7">${esc(p?.words[l].about)}</textarea>`, p?.was ? HINT.own : l === 'az' ? 'Yeni abzas üçün boş sətir buraxın.' : HINT.new)}`)}`,
  ready: (f) => { const w = () => { const g = Number(v(f, 'grams')); $('[data-weight]', f).textContent = g > 0 ? `Saytda: ${grams(g)}` : ''; }; f.elements.grams.addEventListener('input', w); w(); },
  drop: p && { words: `${p.words.az.name} saytdan silinsin?`, deed: () => { if (data.products.length < 2) throw new Error(); return remove(`products/${p.at}`)(); } },
  save: async (f, pic) => {
    const price = Number(v(f, 'price').replace(',', '.')); const g = Math.round(Number(v(f, 'grams')));
    if (!v(f, 'name-az') && !p?.was) return 'Azərbaycan dilində ad yazın.'; if (!(price > 0)) return 'Qiyməti rəqəmlə yazın.'; if (!(g > 0)) return 'Çəkini qramla yazın, məsələn 1000.'; if (!p && !pic) return 'Məhsulun şəklini seçin.';
    const site = Object.fromEntries(L.map((l) => [l, Object.fromEntries(['name', 'short', 'about'].map((k) => [k, mine(v(f, `${k}-${l}`), p?.was?.[l][k])]))]));
    const row = { price: String(price), description: g >= 1000 ? `${g / 1000}kq` : `${g}qr`, site, ...(pic && { image: pic.src, imageW: pic.w, imageH: pic.h }), ...((!p || price !== p.price) && { updated: today() }), ...((!p?.was || v(f, 'name-az') !== p.words.az.name) && v(f, 'name-az') && { name: v(f, 'name-az') }), ...(!p?.was && { details: v(f, 'about-az'), key: 'new' }) };
    await db(`products/${p ? p.at : await next('products')}`, 'PATCH', row);
  },
});
const products = () => {
  room.innerHTML = head('Məhsullar', 'Qiyməti burada dəyişin, qalan hər şey üçün məhsulu açın.', 'Yeni məhsul') + `<ul class="goods wrap">${data.products.map((p, i) => `<li><button type="button" class="goods__pic ${p.whole ? 'is-whole' : ''}" data-open="${i}" aria-label="${esc(p.words.az.name)}: düzəlt"><img src="${esc(p.pic)}" alt="" loading="lazy" /></button><div><h2 class="h3">${esc(p.words.az.name)}</h2><p>${grams(p.grams)}</p></div><form class="cost" data-cost="${i}"><label><span class="sr">${esc(p.words.az.name)}, qiymət</span><input inputmode="decimal" value="${esc(p.price)}" autocomplete="off" /><b>₼</b></label><button class="round" aria-label="Qiyməti saxla" hidden>${icon('check')}</button></form><button type="button" class="btn btn--small" data-open="${i}">Düzəlt</button></li>`).join('')}</ul>`;
  $('[data-add]').onclick = () => editProduct();
  $$('[data-open]', room).forEach((b) => { b.onclick = () => editProduct(data.products[b.dataset.open]); });
  $$('[data-cost]', room).forEach((f) => {
    const p = data.products[f.dataset.cost]; const input = $('input', f); const go = $('button', f); const read = () => Number(input.value.trim().replace(',', '.'));
    input.oninput = () => { go.hidden = !(read() > 0) || read() === p.price; };
    f.onsubmit = async (e) => { e.preventDefault(); if (go.hidden) return; go.disabled = true; const old = p.price; const price = read(); try { await db(`products/${p.at}`, 'PATCH', { price: String(price), updated: today() }); await renew(); tell(`${p.words.az.name}: ${price} ₼`, () => db(`products/${p.at}`, 'PATCH', { price: String(old) })); } catch { go.disabled = false; tell('Qiymət saxlanmadı. Yenidən yoxlayın.'); } };
  });
};

/* ------------------------------------------------------------ gallery */
const editPhoto = (g) => open({
  title: g ? 'Şəkil' : 'Yeni şəkil',
  body: `${photo(g?.pic, true)}${langs((l) => field('Şəklin altındakı yazı', `<textarea name="t-${l}" rows="2" maxlength="200">${esc(g?.words[l])}</textarea>`, l === 'az' ? '' : 'Boş qalsa, saytda Azərbaycan mətni görünür.'))}`,
  drop: g && { words: 'Şəkil qalereyadan silinsin?', deed: remove(`gallery/${g.at}`) },
  save: async (f, pic) => {
    if (!g && !pic) return 'Şəkil seçin.'; if (!v(f, 't-az')) return 'Şəklin altındakı yazını Azərbaycan dilində yazın.';
    await db(`gallery/${g ? g.at : await next('gallery')}`, 'PATCH', { title: v(f, 't-az'), site: Object.fromEntries(L.map((l) => [l, v(f, `t-${l}`) || null])), ...(pic && { src: pic.src, w: pic.w, h: pic.h }), ...(!g && { likes: 0 }) });
  },
});
const gallery = () => {
  room.innerHTML = head('Qalereya', 'Yeni şəkillər saytda qalereyanın əvvəlində çıxır.', 'Yeni şəkil') + (data.gallery.length ? `<ul class="shots wrap">${data.gallery.map((g, i) => `<li><button type="button" data-open="${i}"><img src="${esc(g.pic)}" alt="" loading="lazy" /><span>${esc(g.words.az) || 'Yazı yoxdur'}</span></button></li>`).join('')}</ul>` : '<p class="none wrap">Hələ şəkil yoxdur.</p>');
  $('[data-add]').onclick = () => editPhoto();
  $$('[data-open]', room).forEach((b) => { b.onclick = () => editPhoto(data.gallery[b.dataset.open]); });
};

/* ------------------------------------------------------------ blog */
const TOOLS = [['formatBlock', 'h2', 'text-h-two', 'Başlıq'], ['formatBlock', 'h3', 'text-h-three', 'Kiçik başlıq'], ['bold', '', 'text-b', 'Qalın'], ['italic', '', 'text-italic', 'Kursiv'], ['underline', '', 'text-underline', 'Altından xətt'], ['formatBlock', 'blockquote', 'quotes', 'Sitat'], ['insertUnorderedList', '', 'list-bullets', 'Siyahı'], ['insertOrderedList', '', 'list-numbers', 'Nömrəli siyahı'], ['link', '', 'link', 'Link'], ['image', '', 'image', 'Şəkil']];
const writer = (l, html) => `<div class="field"><span id="w-${l}">Mətn</span><div class="pen"><div class="pen__tools" role="toolbar" aria-label="Mətnin görünüşü">${TOOLS.map(([c, a, i, t]) => `<button type="button" data-do="${c}" data-arg="${a}" aria-label="${t}" title="${t}">${icon(i)}</button>`).join('')}</div><div class="pen__link" hidden><input type="url" placeholder="https://" aria-label="Linkin ünvanı" /><button type="button" class="btn btn--small">Əlavə et</button></div><div class="pen__page" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="w-${l}" data-html="${l}">${html}</div></div></div>`;
const pens = (form) => {
  document.execCommand('defaultParagraphSeparator', false, 'p');
  $$('.pen', form).forEach((pen) => {
    const page = $('.pen__page', pen); const link = $('.pen__link', pen); const url = $('input', link); let at = null;
    const keep = () => { const s = getSelection(); at = s.rangeCount && page.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : at; };
    const back = () => { const now = getSelection(); if (document.activeElement === page && now.rangeCount && page.contains(now.anchorNode)) return; page.focus(); if (at) { const s = getSelection(); s.removeAllRanges(); s.addRange(at); } };
    const run = (c, a) => { document.execCommand(c, false, a); dirty = true; keep(); };
    page.onkeyup = page.onpointerup = page.onblur = keep; page.oninput = () => { dirty = true; };
    page.onpaste = (e) => { e.preventDefault(); const t = e.clipboardData.getData('text/plain'); run('insertHTML', t.split(/\n{2,}/).map((x) => (t.includes('\n\n') ? `<p>${esc(x).replace(/\n/g, '<br>')}</p>` : esc(x).replace(/\n/g, '<br>'))).join('')); };
    $$('[data-do]', pen).forEach((b) => {
      b.onpointerdown = (e) => e.preventDefault();
      b.onclick = () => {
        back(); const c = b.dataset.do;
        if (c === 'link') { const a = getSelection().anchorNode?.parentElement?.closest('a'); if (a && page.contains(a)) return run('unlink'); link.hidden = !link.hidden; if (!link.hidden) url.focus(); return; }
        if (c === 'image') { const f = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' }); f.onchange = async () => { if (!f.files[0]) return; b.classList.add('is-busy'); try { const p = await upload(f.files[0]); back(); run('insertHTML', `<img src="${esc(p.src)}" alt=""><p><br></p>`); } catch { $('.sheet__no', form).textContent = 'Şəkil yüklənmədi.'; } b.classList.remove('is-busy'); }; return f.click(); }
        if (c === 'formatBlock') { const on = getSelection().anchorNode?.parentElement?.closest(b.dataset.arg); return run(c, on && page.contains(on) ? 'p' : b.dataset.arg); }
        run(c);
      };
    });
    const put = () => { const to = url.value.trim(); if (!/^https?:\/\/\S+\.\S+/.test(to)) { url.focus(); return; } back(); if (getSelection().isCollapsed) run('insertHTML', `<a href="${esc(to)}">${esc(to)}</a>`); else run('createLink', to); link.hidden = true; url.value = ''; };
    $('button', link).onclick = put; url.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); put(); } };
  });
};
// Browsers put a list into the paragraph it was made from; the paragraph around it goes.
const tidy = (page) => { const c = page.cloneNode(true); for (let p; (p = $('p:has(ul, ol, p, h2, h3, blockquote)', c));) p.replaceWith(...p.childNodes); return c.innerHTML.trim(); };
const htmlOf = (form, l) => { const e = $(`[data-html="${l}"]`, form); return e && (e.textContent.trim() || $('img', e)) ? tidy(e) : ''; };
const editPost = (p) => {
  let first = {};
  open({
    title: p ? p.words.az.t : 'Yeni yazı', wide: true,
    body: `${photo(p?.pic, true)}${p?.was ? '' : `<div class="pair">${field('Tarix', `<input name="date" inputmode="numeric" value="${esc((p?.date ?? today()).split('-').reverse().join('.'))}" />`)}${field('Müəllif', `<input name="author" value="${esc(p ? p.author : '')}" />`, 'Boş qalsa, BalBee yazılır.')}</div>`}${langs((l) => `${field('Başlıq', `<input name="t-${l}" maxlength="160" value="${esc(p?.words[l].t)}" />`)}${field('Qısa mətn', `<textarea name="e-${l}" rows="3" maxlength="400">${esc(p?.words[l].excerpt)}</textarea>`, 'Bloqun siyahısında və axtarışda görünür.')}${p?.fixed ? '<p class="note">Bu yazının cədvəl və mənbələri var, mətni burada açılmır. Başlığı, qısa mətni və şəkli dəyişə bilərsiniz.</p>' : writer(l, p?.words[l].html ?? '')}`)}`,
    ready: (f) => { pens(f); first = Object.fromEntries(L.map((l) => [l, htmlOf(f, l)])); },
    drop: p && { words: `«${p.words.az.t}» bloqdan silinsin?`, deed: async () => { if (data.posts.length < 2) throw new Error(); if (!p.was) return remove(`blogPosts/${p.at}`)(); await db(`blogPosts/${p.at}`, 'PATCH', { removed: true }); return () => db(`blogPosts/${p.at}`, 'PATCH', { removed: null }); } },
    save: async (f, pic) => {
      const three = (get) => Object.fromEntries(L.map((l) => [l, get(l) || null])); const image = pic && { image: pic.src, imageW: pic.w, imageH: pic.h };
      if (p?.was) {
        const site = Object.fromEntries(L.map((l) => [l, { t: mine(v(f, `t-${l}`), p.was[l].t), excerpt: mine(v(f, `e-${l}`), p.was[l].excerpt), ...(!p.fixed && { html: htmlOf(f, l) === first[l] ? (p.words[l].html === p.was[l].html ? null : p.words[l].html) : htmlOf(f, l) || null }) }]));
        await db(`blogPosts/${p.at}`, 'PATCH', { site, updated: today(), ...image }); return;
      }
      if (!v(f, 't-az')) return 'Azərbaycan dilində başlıq yazın.'; if (!htmlOf(f, 'az')) return 'Azərbaycan dilində mətn yazın.'; if (!p && !pic) return 'Yazının şəklini seçin.';
      const d = v(f, 'date').match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/); const date = d && `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}`; if (!date || Number.isNaN(Date.parse(date))) return 'Tarixi belə yazın: 25.12.2026';
      const id = p?.at ?? String(Date.now());
      await db(`blogPosts/${id}`, 'PATCH', { title: three((l) => v(f, `t-${l}`)), excerpt: three((l) => v(f, `e-${l}`)), content: three((l) => htmlOf(f, l)), author: v(f, 'author') || null, date, ...image, ...(p ? { updated: today() } : { id, hashtags: ['#balbee'], viewCount: 0 }) });
    },
  });
};
const blog = () => {
  room.innerHTML = head('Bloq', 'Üç dildə yazı dərc edin və redaktə edin.', 'Yeni yazı') + `<ul class="leaves wrap">${data.posts.map((p, i) => `<li><button type="button" data-open="${i}"><img src="${esc(p.pic)}" alt="" loading="lazy" /><span><small>${day(p.date)}</small><strong class="h3 head-font">${esc(p.words.az.t)}</strong><span>${esc(p.words.az.excerpt)}</span></span></button></li>`).join('')}</ul>`;
  $('[data-add]').onclick = () => editPost();
  $$('[data-open]', room).forEach((b) => { b.onclick = () => editPost(data.posts[b.dataset.open]); });
};

/* ------------------------------------------------------------ visits */
const look = { q: '', land: '', page: 0 };
const device = (a) => { const phone = /Mobi|Android|iPhone/i.test(a); const name = /Instagram/.test(a) ? 'Instagram' : /Edg\//.test(a) ? 'Edge' : /OPR\//.test(a) ? 'Opera' : /SamsungBrowser/.test(a) ? 'Samsung' : /Firefox/.test(a) ? 'Firefox' : /Chrome|CriOS/.test(a) ? 'Chrome' : /Safari/.test(a) ? 'Safari' : ''; return [phone, [phone ? 'Telefon' : 'Kompüter', name].filter(Boolean).join(', ')]; };
const visitors = async () => {
  if (!visits) { room.innerHTML = head('Ziyarətçilər', 'Sayta nə vaxt, haradan və hansı cihazdan girilib.') + '<div class="wait wrap"></div>'; try { const all = await fetch(`${DB}/visitorIPs.json?orderBy=%22$key%22&limitToLast=1000`).then((r) => { if (!r.ok) throw new Error(); return r.json(); }); visits = Object.entries(all ?? {}).filter(([, x]) => x).map(([id, x]) => ({ id, ...x })).sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp))); } catch { return fail(); } if (tab() !== 'visitors') return; }
  const lands = Object.entries(visits.reduce((o, x) => { const k = x.country || 'Məlum deyil'; o[k] = (o[k] ?? 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]);
  room.innerHTML = head('Ziyarətçilər', 'Sayta nə vaxt, haradan və hansı cihazdan girilib.') + `<div class="guests wrap"><div class="guests__find">${icon('magnifying-glass')}<input type="search" placeholder="Ölkə, şəhər və ya cihaz" aria-label="Axtar" value="${esc(look.q)}" /></div><div class="guests__lands" role="group" aria-label="Ölkə"><button type="button" data-land="" aria-pressed="${!look.land}">Hamısı <b>${visits.length}</b></button>${lands.slice(0, 7).map(([k, n]) => `<button type="button" data-land="${esc(k)}" aria-pressed="${look.land === k}">${esc(k)} <b>${n}</b></button>`).join('')}</div><div data-list></div></div>`;
  const list = $('[data-list]');
  const show = () => {
    const q = look.q.toLocaleLowerCase('az'); const hit = visits.filter((x) => (!look.land || (x.country || 'Məlum deyil') === look.land) && (!q || [x.country, x.city, x.region, x.ip, device(x.userAgent ?? '')[1]].join(' ').toLocaleLowerCase('az').includes(q)));
    const pages = Math.max(1, Math.ceil(hit.length / 10)); look.page = Math.min(look.page, pages - 1);
    list.innerHTML = hit.length ? `<ul class="guests__list">${hit.slice(look.page * 10, look.page * 10 + 10).map((x) => { const [phone, on] = device(x.userAgent ?? ''); const t = new Date(x.timestamp); return `<li>${icon(phone ? 'device-mobile' : 'desktop')}<p><b>${esc([x.city, x.country].filter(Boolean).join(', ')) || 'Yer məlum deyil'}</b><span>${esc(on)}${x.ip ? `, ${esc(x.ip)}` : ''}</span></p><time>${Number.isNaN(+t) ? '' : `${t.getDate()} ${MONTHS[t.getMonth()]}, ${two(t.getHours())}:${two(t.getMinutes())}`}</time><button type="button" class="round" data-gone="${esc(x.id)}" aria-label="Sil">${icon('trash')}</button></li>`; }).join('')}</ul>${pages > 1 ? `<div class="guests__turn"><button type="button" class="round" data-by="-1" aria-label="Əvvəlki" ${look.page ? '' : 'disabled'}>${icon('caret-left')}</button><span>${look.page + 1} / ${pages}</span><button type="button" class="round" data-by="1" aria-label="Növbəti" ${look.page < pages - 1 ? '' : 'disabled'}>${icon('caret-right')}</button></div>` : ''}` : `<p class="none">${visits.length ? 'Belə ziyarət tapılmadı.' : 'Hələ ziyarət yoxdur.'}</p>`;
    $$('[data-by]', list).forEach((b) => { b.onclick = () => { look.page += Number(b.dataset.by); show(); }; });
    $$('[data-gone]', list).forEach((b) => { b.onclick = async () => { b.disabled = true; const at = `visitorIPs/${b.dataset.gone}`; try { const undo = await remove(at)(); visits = visits.filter((x) => x.id !== b.dataset.gone); show(); tell('Silindi', async () => { await undo(); visits = null; }); } catch { b.disabled = false; tell('Silmək alınmadı'); } }; });
  };
  $('[type=search]').oninput = (e) => { look.q = e.target.value.trim(); look.page = 0; show(); };
  $$('[data-land]').forEach((b) => { b.onclick = () => { look.land = b.dataset.land; look.page = 0; $$('[data-land]').forEach((x) => x.setAttribute('aria-pressed', x === b)); show(); }; });
  show();
};

/* ------------------------------------------------------------ the frame */
const head = (h1, text, add) => `<div class="crown"><div class="wrap"><div><h1 class="h2">${h1}</h1><p>${text}</p></div>${add ? `<button type="button" class="btn btn--ink" data-add>${icon('plus')}${add}</button>` : ''}</div></div>`;
const ROOMS = { products, gallery, blog, visitors };
const tab = () => (ROOMS[location.hash.slice(1)] ? location.hash.slice(1) : 'products');
const fail = () => { room.innerHTML = '<div class="none wrap"><p>Baza cavab vermədi.</p><button type="button" class="btn btn--honey" data-again>Yenidən yoxla</button></div>'; $('[data-again]').onclick = start; };
const paint = () => { $$('[data-tab]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.tab === tab())); $$('[aria-current]').forEach((a) => a.setAttribute('aria-current', 'page')); if (data) ROOMS[tab()](); };
const start = async () => { room.innerHTML = '<div class="crown"></div><div class="wait wrap"></div>'; paint(); try { await load(); } catch { return fail(); } paint(); };
addEventListener('hashchange', () => { paint(); scrollTo({ top: 0, behavior: 'instant' }); });
$('[data-out]').onclick = () => { localStorage.removeItem('isAuthenticated'); location.assign('/login'); };
initScrollbar(); start();
