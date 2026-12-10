'use strict';
/* Vocabolario matematico: tutta la logica della pagina.
   I dati arrivano dai blocchi <script type="text/markdown"> che build.py inserisce nella pagina:
   uno per ogni file schede/<id>/*.md, più cartelle.md (ordine delle cartelle). */
(() => {
const $ = s => document.querySelector(s);
const pane = $('#pane'), sheet = $('#sheet'), card = $('#card'), q = $('#q'), dlg = $('#dlg'), dform = $('#dlg-form'), pendingEl = $('#pending');
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arr = x => Array.isArray(x) ? x : (x ? [x] : []);
const byIt = (a, b) => a.localeCompare(b, 'it', { sensitivity: 'base' });
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
let BUILD = {};
try { BUILD = JSON.parse($('#build-info')?.textContent || '{}'); } catch (e) {}

/* ================= lettura dei file ================= */
const FM = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/;
function parseFront(text) {
  const m = text.match(FM), meta = {};
  if (m) for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':'); if (i < 0) continue;
    let v = line.slice(i + 1).trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(x => x.trim()).filter(Boolean);
    meta[line.slice(0, i).trim()] = v;
  }
  return { meta, body: m ? m[2] : text };
}
const segs = s => String(s || '').split('/').map(x => x.trim()).filter(Boolean);
const parentKey = k => k.includes('/') ? k.slice(0, k.lastIndexOf('/')) : '';
const nameOf = k => k.slice(k.lastIndexOf('/') + 1);
const under = (k, p) => !!p && (k === p || k.startsWith(p + '/'));
const pretty = k => k ? segs(k).join(' › ') : 'primo livello';

const files = [...document.querySelectorAll('script[type="text/markdown"]')]
  .map(s => ({ file: s.dataset.file, text: s.textContent.replace(/^\n/, '').replace(/<\\\/script/gi, '</script') }));
// File salvati dal sito ma non ancora nella versione pubblicata: si mostrano già aggiornati.
const savedFiles = store.get('vm.saved-files', {}) || {};
for (const p of Object.keys(savedFiles)) if ((BUILD.time && Date.parse(BUILD.time) > savedFiles[p].at) || Date.now() - savedFiles[p].at > 36e5) delete savedFiles[p];
store.set('vm.saved-files', savedFiles);
for (const f of files) if (savedFiles[f.file]) f.text = savedFiles[f.file].text;
// Da dove viene la scheda: quaderno («quaderno: Matematica 5») e pagine («pagine: 136-137»).
// Le schede scritte prima hanno solo «fonte: Quaderno p. 129»: da lì si prendono le pagine.
function sourceOf(meta) {
  let nb = String(meta.quaderno || '').trim(), pg = String(meta.pagine || '').trim();
  const f = String(meta.fonte || '').trim();
  if (f && !pg) {
    const m = f.match(/^(.*?)[\s,]*\bp(?:ag(?:g|ina|ine)?)?\.?\s*(\d[\d\s,–-]*)$/i);
    if (m) { pg = m[2].trim(); if (!nb && m[1] && !/^quaderno$/i.test(m[1].trim())) nb = m[1].trim(); }
    else if (!nb) nb = f;
  }
  return { nb, pg: pg.replace(/\s*[–-]\s*/g, '-') };
}
const pagLabel = pg => pg ? (/[-,]/.test(pg) ? 'pagg. ' : 'pag. ') + pg.replace(/-/g, '–').replace(/\s*,\s*/g, ', ') : '';
const fonteLabel = (nb, pg) => [nb, pagLabel(pg)].filter(Boolean).join(', ');
const bookSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>';
// riga verde sotto il titolo: pagine del quaderno e nome del quaderno
const srcHtml = c => c.pg || c.nb ? `<p class="src">${c.pg ? `<span class="pg">${esc(pagLabel(c.pg))}</span>` : ''}${c.nb ? `<span class="nb">${bookSvg}${esc(c.nb)}</span>` : ''}</p>` : '';
const docs = files.filter(f => f.file.startsWith('schede/')).map(f => {
  const { meta, body } = parseFront(f.text), { nb, pg } = sourceOf(meta);
  return { id: meta.id, ver: meta.versione || 'corretta', title: meta.titolo || meta.id, nb, pg, fonte: fonteLabel(nb, pg), meta, body, file: f.file, raw: f.text };
}).filter(d => d.id);
const topics = {};
for (const d of docs) (topics[d.id] ??= {})[d.ver] = d;
// Nome nell'indice A–Z: il titolo senza l'etichetta iniziale («Memorandum - », «Caratteristiche - »...),
// oppure il campo «indice:» dell'intestazione se c'è.
function indexName(t) {
  const n = String(t).replace(/^[^-–—]{1,40}?\s+[-–—]\s+(?=\S)/, '').trim() || String(t);
  return n.charAt(0).toUpperCase() + n.slice(1);
}
// Teoria o esercizio: «tipo: esercizio» nell'intestazione di corretta.md; senza il campo la scheda è di teoria.
const isEx = m => /^eserciz/.test(norm(m.tipo || ''));
const exPill = '<span class="expill">Esercizio</span>';
// Titolo evidenziato in azzurro per gli esercizi (come un evidenziatore)
const exHl = (c, html) => c.ex ? `<span class="exhl">${html}</span>` : html;
const cards = Object.entries(topics).map(([id, v]) => {
  const main = v.corretta || v.letterale || Object.values(v)[0], m = main.meta;
  return { id, title: main.title, name: indexName(m.indice || main.title), versions: v, main, baseFolder: segs(m.cartella).join('/'), tags: arr(m.tag), voci: arr(m.voci),
    nb: main.nb, pg: main.pg, fonte: main.fonte, links: arr(m.collegate), date: m.aggiornata || '', ins: m.inserita || v.letterale?.meta.inserita || '', ex: isEx(m) };
}).sort((a, b) => byIt(a.title, b.title));
const byId = Object.fromEntries(cards.map(c => [c.id, c]));

const accept = b => b.replace(/\{--[\s\S]+?--\}/g, '').replace(/\{\+\+([\s\S]+?)\+\+\}/g, '$1').replace(/\{~~[\s\S]+?~>([\s\S]*?)~~\}/g, '$1').replace(/\{>>([\s\S]+?)<<\}/g, '$1');
const plain = b => b.replace(/^## (Dal quaderno|Note di trascrizione)[\s\S]*$/m, '').replace(/\(\?\)|\[illeggibile\]/g, ' ').replace(/<\/?ins>/g, '')
  .replace(/\\def\\arraystretch\{[^}]*\}/g, ' ').replace(/\\(begin|end)\{[a-z]+\}(\{[a-z]+\})?/g, ' ')
  .replace(/\\(left|right|text|dfrac|tfrac|frac|qquad|quad|displaystyle)(?![a-zA-Z])/g, ' ').replace(/\\cdot(?![a-zA-Z])/g, '·')
  .replace(/\\([a-zA-Z]+)/g, ' $1 ').replace(/[${}\\*#|_>`&]/g, ' ').replace(/\s+/g, ' ').trim();
for (const c of cards) {
  c.plain = (plain(accept(c.versions.corretta?.body || '')) + ' ' + plain(c.versions.letterale?.body || '')).trim();
  c.n = { t: norm(c.title + ' ' + (c.versions.letterale?.title || '') + (c.ex ? ' · esercizio' : '')), v: norm(c.voci.join(' · ')), g: norm(c.tags.join(' · ')), b: norm(c.plain) };
}
const entries = [];
for (const c of cards) entries.push({ label: c.name, id: c.id });
entries.sort((a, b) => byIt(a.label, b.label));
const letterOf = s => { const m = norm(s).match(/[a-z]/); return m ? m[0].toUpperCase() : '#'; };

/* ================= cartelle: albero, operazioni, modifiche in sospeso ================= */
const mk = name => ({ name, kids: [] });
const kid = (n, name) => n.kids.find(k => norm(k.name) === norm(name));
function nodeAt(root, key, create) {
  let n = root;
  for (const s of segs(key)) { let k = kid(n, s); if (!k) { if (!create) return null; k = mk(s); n.kids.push(k); } n = k; }
  return n;
}
function flat(root) {
  const out = [];
  (function walk(n, p) { for (const k of n.kids) { const key = p ? p + '/' + k.name : k.name; out.push(key); walk(k, key); } })(root, '');
  return out;
}
function parseCartelle(text) {
  const out = [], stack = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = line.replace(/\t/g, '  ').match(/^( *)[-*+] +(.+?)\s*$/); if (!m) continue;
    const ind = m[1].length, name = m[2].replace(/\//g, '-').trim(); if (!name) continue;
    while (stack.length && stack[stack.length - 1].ind >= ind) stack.pop();
    const key = stack.length ? stack[stack.length - 1].key + '/' + name : name;
    stack.push({ ind, key }); out.push(key);
  }
  return out;
}
const CARTELLE_HEAD = '# Cartelle\n\nOrdine delle cartelle del vocabolario: ogni rientro di due spazi è una sottocartella.\n' +
  'Ogni scheda dice in quale cartella sta con il campo `cartella:` del suo file `corretta.md`;\n' +
  'qui ci sono solo l\'ordine e le cartelle ancora vuote. Si modifica dal sito (Cartelle › Modifica) oppure a mano.\n\n';
function cartelleMd(root, old) {
  const lines = [];
  (function walk(n, d) { for (const k of n.kids) { lines.push('  '.repeat(d) + '- ' + k.name); walk(k, d + 1); } })(root, 0);
  let head = CARTELLE_HEAD;
  if (old != null) { const i = old.search(/^[ \t]*[-*+] +\S/m); head = i < 0 ? old.replace(/\s*$/, '\n\n') : old.slice(0, i); }
  return head + lines.join('\n') + '\n';
}
function ensure(s) {
  const miss = [...new Set(Object.values(s.place))].filter(k => k && !nodeAt(s.root, k)).sort(byIt);
  for (const k of miss) nodeAt(s.root, k, true);
}
const baseOrder = parseCartelle(files.find(f => f.file === 'cartelle.md')?.text);
function baseState() {
  const root = mk('');
  for (const k of baseOrder) nodeAt(root, k, true);
  const s = { root, place: Object.fromEntries(cards.map(c => [c.id, c.baseFolder])) };
  ensure(s); return s;
}
const clone = s => ({ root: JSON.parse(JSON.stringify(s.root)), place: { ...s.place } });
function locate(root, key) {
  const p = parentKey(key), par = p ? nodeAt(root, p) : root; if (!par) return null;
  const i = par.kids.findIndex(k => norm(k.name) === norm(nameOf(key)));
  return i < 0 ? null : { par, i, node: par.kids[i] };
}
const cardsUnder = (place, key) => Object.keys(place).filter(id => under(place[id], key));
function repath(place, from, to) { for (const id in place) if (under(place[id], from)) place[id] = to + place[id].slice(from.length); }
const join = (p, n) => p ? p + '/' + n : n;

/* Ogni modifica è un'operazione; lo stato attuale = file pubblicati + operazioni rigiocate in ordine. */
function apply(s, op) {
  switch (op.op) {
    case 'new': {
      const par = op.parent ? nodeAt(s.root, op.parent, true) : s.root;
      if (kid(par, op.name)) return false;
      par.kids.push(mk(op.name)); return true;
    }
    case 'rename': {
      const L = locate(s.root, op.path); if (!L || L.node.name === op.name) return false;
      const other = kid(L.par, op.name); if (other && other !== L.node) return false;
      L.node.name = op.name; repath(s.place, op.path, join(parentKey(op.path), op.name)); return true;
    }
    case 'move': {
      const L = locate(s.root, op.path); if (!L || under(op.to, op.path)) return false;
      const dest = op.to ? nodeAt(s.root, op.to, true) : s.root, same = dest === L.par;
      if (!same && kid(dest, L.node.name)) return false;
      if (same && op.before && norm(op.before) === norm(L.node.name)) return false;
      L.par.kids.splice(L.i, 1);
      let idx = op.before ? dest.kids.findIndex(k => norm(k.name) === norm(op.before)) : -1;
      if (idx < 0) idx = dest.kids.length;
      dest.kids.splice(idx, 0, L.node);
      if (!same) repath(s.place, op.path, join(op.to, L.node.name));
      return true;
    }
    case 'shift': {
      const L = locate(s.root, op.path); if (!L) return false;
      const j = L.i + op.dir; if (j < 0 || j >= L.par.kids.length) return false;
      [L.par.kids[L.i], L.par.kids[j]] = [L.par.kids[j], L.par.kids[L.i]]; return true;
    }
    case 'delete': {
      const L = locate(s.root, op.path); if (!L || cardsUnder(s.place, op.path).length) return false;
      L.par.kids.splice(L.i, 1); return true;
    }
    case 'card': {
      if (!(op.id in s.place) || s.place[op.id] === op.to) return false;
      if (op.to) nodeAt(s.root, op.to, true);
      s.place[op.id] = op.to; return true;
    }
  }
  return false;
}
function describe(op) {
  switch (op.op) {
    case 'new': return `Nuova cartella «${pretty(join(op.parent, op.name))}»`;
    case 'rename': return `«${pretty(op.path)}» rinominata in «${op.name}»`;
    case 'move': return parentKey(op.path) === op.to ? `«${pretty(op.path)}» spostata in un'altra posizione` : `«${nameOf(op.path)}» spostata in ${op.to ? '«' + pretty(op.to) + '»' : 'primo livello'}`;
    case 'shift': return `«${pretty(op.path)}» spostata più ${op.dir < 0 ? 'su' : 'giù'}`;
    case 'delete': return `Eliminata la cartella vuota «${pretty(op.path)}»`;
    case 'card': return `Scheda «${byId[op.id]?.title || op.id}» spostata in ${op.to ? '«' + pretty(op.to) + '»' : 'primo livello'}`;
  }
  return op.op;
}

// E.ops = modifiche non ancora salvate; E.saved = già salvate su GitHub ma non ancora nel sito pubblicato.
let E = store.get('vm.edits', null);
if (!E || !Array.isArray(E.ops)) E = { ops: [], saved: [], savedAt: 0, commit: '' };
if (E.saved.length && ((BUILD.time && Date.parse(BUILD.time) > E.savedAt) || Date.now() - E.savedAt > 36e5)) { E.saved = []; E.savedAt = 0; E.commit = ''; }
const persist = () => store.set('vm.edits', E);
let REF, S;
function recompute() {
  REF = baseState(); for (const op of E.saved) apply(REF, op); ensure(REF);
  S = clone(REF); for (const op of E.ops) apply(S, op); ensure(S);
}
function changes() {
  const moved = cards.filter(c => (S.place[c.id] || '') !== (REF.place[c.id] || ''));
  const tree = flat(S.root).join('\n') !== flat(REF.root).join('\n');
  return { moved, tree, any: tree || moved.length > 0 };
}
recompute();
if (E.ops.length && !changes().any) { E.ops = []; }
persist();

let toastT;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600);
}
function commit(op, why) {
  const t = clone(S);
  if (!apply(t, op)) { if (why) toast(why); return false; }
  E.ops.push(op); recompute();
  if (!changes().any) E.ops = [];
  persist(); refresh(); return true;
}
function refresh() {
  const st = pane.scrollTop; renderPane(); pane.scrollTop = st; renderPending(); renderStats();
  if (view === 'list') renderList(); else if (view === 'map') renderMap(); else updateCrumb();
}

/* ================= viste dell'indice ================= */
let cur = null, view = 'list', mode = store.get('vm.mode', 'az'), ver = store.get('vm.v', 'corretta'), editing = false, menuOpen = null, hits = [];
let filt = { folder: null, tag: null }, sort = { col: null, dir: 1 }, tipo = store.get('vm.tipo', 'tutto');
const TIPI = { tutto: 'Tutto', teoria: 'Teoria', esercizi: 'Esercizi' };
const closed = new Set(store.get('vm.closed', []));
const folderSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
const chev = '<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const grip = '<svg class="grip" width="10" height="16" viewBox="0 0 12 18" fill="currentColor" aria-hidden="true"><circle cx="3" cy="4" r="1.5"/><circle cx="9" cy="4" r="1.5"/><circle cx="3" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="3" cy="14" r="1.5"/><circle cx="9" cy="14" r="1.5"/></svg>';
const dots = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
const moveSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M10 13h6m-2.5-2.5L16 13l-2.5 2.5"/></svg>';

const entryBtn = e => { const h = qhit ? qhit.ids.has(e.id) : null, x = !e.alias && byId[e.id]?.ex; return `<button type="button" class="entry${x ? ' ex' : ''}${e.alias ? ' alias' : ''}${e.id === cur && !e.alias ? ' cur' : ''}${h === true ? ' hit' : h === false ? ' miss' : ''}" data-id="${esc(e.id)}">${x ? `<span class="exhl">${h ? hl(e.label, qhit.toks) : esc(e.label)}</span>` : h ? hl(e.label, qhit.toks) : esc(e.label)}${x ? '<span class="exs" title="Esercizio">Es.</span>' : ''}${e.alias ? `<span class="see">→ ${esc(byId[e.id].title)}</span>` : ''}</button>`; };

function renderAZ() {
  const groups = {};
  for (const e of entries) (groups[letterOf(e.label)] ??= []).push(e);
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  pane.innerHTML = `<div class="letters">${L.map(l => groups[l] ? `<button type="button" class="on" data-letter="${l}">${l}</button>` : `<button type="button" disabled>${l}</button>`).join('')}</div>`
    + Object.keys(groups).sort().map(l => `<section class="group" data-g="${l}"><h3>${l}</h3>${groups[l].map(entryBtn).join('')}</section>`).join('')
    + (cards.length ? '' : '<p class="hint">Ancora nessuna scheda.</p>');
}
const cardsIn = key => cards.filter(c => (S.place[c.id] || '') === key);
function cardRow(c) {
  const b = entryBtn({ label: c.title, id: c.id });
  if (!editing) return b;
  return `<div class="crow" draggable="true" data-card="${esc(c.id)}">${grip}${b}<button type="button" class="more" data-movecard="${esc(c.id)}" title="Sposta in un'altra cartella" aria-label="Sposta «${esc(c.title)}»">${moveSvg}</button></div>`;
}
function actions(key, L) {
  return `<div class="acts">
    <button type="button" data-act="new" data-key="${esc(key)}">+ Sottocartella</button>
    <button type="button" data-act="rename" data-key="${esc(key)}">Rinomina</button>
    <button type="button" data-act="up" data-key="${esc(key)}"${L.i === 0 ? ' disabled' : ''}>↑ Su</button>
    <button type="button" data-act="down" data-key="${esc(key)}"${L.i === L.par.kids.length - 1 ? ' disabled' : ''}>↓ Giù</button>
    <button type="button" data-act="move" data-key="${esc(key)}">Sposta in…</button>
    <button type="button" class="red" data-act="delete" data-key="${esc(key)}">Elimina</button>
  </div>`;
}
function renderFolder(node, key, par, i) {
  const open = !closed.has(key) || !!qhit?.open.has(key), sel = view === 'list' && filt.folder === key, fh = !!qhit?.folders.has(key);
  const sub = node.kids.map((k, j) => renderFolder(k, join(key, k.name), node, j)).join('');
  const cs = cardsIn(key).map(cardRow).join('');
  return `<div class="fold${open ? ' open' : ''}" data-key="${esc(key)}">
    <div class="frow${sel ? ' sel' : ''}${fh ? ' fhit' : ''}"${editing ? ' draggable="true"' : ''}>${editing ? grip : ''}<button type="button" class="chevb" data-toggle="${esc(key)}" aria-expanded="${open}" aria-label="${open ? 'Chiudi' : 'Apri'} ${esc(node.name)}">${chev}</button><button type="button" class="fname" data-filter="${esc(key)}" title="Mostra le schede di questa cartella">${folderSvg}<span>${fh ? hl(node.name, qhit.toks) : esc(node.name)}</span></button><span class="ct">${cardsUnder(S.place, key).length}</span>${editing ? `<button type="button" class="more" data-more="${esc(key)}" aria-expanded="${menuOpen === key}" aria-label="Azioni per la cartella ${esc(node.name)}">${dots}</button>` : ''}</div>
    ${editing && menuOpen === key ? actions(key, { i, par }) : ''}
    <div class="kids">${sub}${cs}${!sub && !cs ? '<p class="empty">vuota</p>' : ''}</div>
  </div>`;
}
function renderTree() {
  const nf = flat(S.root).length;
  const bar = editing
    ? `<div class="treebar"><button type="button" class="sbtn" data-act="new" data-key="">+ Nuova cartella</button><button type="button" class="sbtn" id="edit-done">Fine</button></div>
       <p class="hint" style="margin:0 4px 8px">Trascina cartelle e schede, oppure usa ⋯ accanto a una cartella. Niente cambia davvero finché non premi «Salva su GitHub».</p>`
    : `<div class="treebar"><span class="small">${nf === 1 ? '1 cartella' : nf + ' cartelle'}</span><button type="button" class="sbtn" id="edit-start">Modifica</button></div>`;
  const loose = cardsIn('');
  pane.innerHTML = bar + S.root.kids.map((k, i) => renderFolder(k, k.name, S.root, i)).join('')
    + (loose.length ? `<div class="loose"><h4>Fuori dalle cartelle</h4>${loose.map(cardRow).join('')}</div>` : '')
    + (editing ? '<div class="rootdrop" data-root="1">Trascina qui per portare al primo livello</div>' : '')
    + (!nf && !loose.length ? '<p class="hint">Ancora nessuna cartella.</p>' : '');
  pane.classList.toggle('editing', editing);
}
function renderPane() {
  $('#tab-az').setAttribute('aria-selected', mode === 'az');
  $('#tab-tree').setAttribute('aria-selected', mode === 'tree');
  $('#tab-map').setAttribute('aria-selected', mode === 'map');
  pane.classList.remove('editing');
  if (mode === 'tree') renderTree(); else if (mode === 'map') renderMapRail(); else renderAZ();
}
function renderMapRail() {
  pane.innerHTML = `<div class="maprail"><p>La <b>Mappa</b> mostra tutto il vocabolario come un albero: cartelle, sottocartelle e schede.</p>
    <ul><li>Trascina lo sfondo col mouse o usa le frecce per muoverti.</li><li>Trascina una cartella o una scheda per spostarla.</li><li>⋯ su una cartella: nuova sottocartella, rinomina, su/giù, elimina.</li><li>La freccia apre e chiude un ramo.</li><li>Clicca una scheda per aprirla.</li></ul>
    ${view === 'map' ? '' : '<button type="button" class="sbtn" id="map-show">Torna alla mappa</button>'}</div>`;
}
function renderStats() {
  const nf = flat(S.root).length;
  const when = BUILD.time ? ' · aggiornato il ' + new Date(BUILD.time).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }) : '';
  $('#stats').textContent = `${cards.length} schede · ${nf} cartelle${when}`;
}

/* ================= ricerca ================= */
const stem = t => t.length >= 5 && /[aeiou]$/.test(t) ? t.slice(0, -1) : t;
// Di solito si cerca nei titoli e nei nomi delle cartelle; con «Anche nel testo» anche in altri nomi, parole chiave e testo.
let qdeep = store.get('vm.qdeep', false), qhit = null;
const setPh = () => { q.placeholder = qdeep ? 'Cerca in titoli, cartelle e testo' : 'Cerca nei titoli e nelle cartelle'; };
function search(text) {
  // raw: le parole come le hai scritte (servono per evidenziare); st: le stesse senza l'ultima vocale, per trovare anche singolare/plurale
  const raw = [...new Set(norm(text).split(/[\s,.;:!?()]+/).filter(Boolean))], toks = [...new Set(raw.map(stem))], res = [];
  for (const c of cards) {
    const path = norm(pretty(S.place[c.id] || ''));
    let score = 0, ok = true; const where = new Set();
    for (const t of toks) {
      let s = 0;
      if (c.n.t.includes(t)) { s += 10; where.add('titolo'); }
      if (path.includes(t)) { s += 3; where.add('cartella'); }
      if (!qdeep) { if (!s) { ok = false; break; } score += s; continue; }
      if (c.n.v.includes(t)) { s += 6; where.add('altri nomi'); }
      if (c.n.g.includes(t)) { s += 5; where.add('parole chiave'); }
      const bc = c.n.b.split(t).length - 1; if (bc) { s += Math.min(bc, 5); where.add('testo'); }
      if (!s) { ok = false; break; }
      score += s;
    }
    if (ok) res.push({ c, score, where: [...where] });
  }
  return { toks: raw, res };
}
function hl(text, toks) {
  const n = norm(text), ms = [];
  // si evidenziano solo le lettere scritte: «esp» evidenzia «Esp» in «Esponenziali», non tutta la parola
  for (const t of toks) { const st = stem(t); let i = 0; while ((i = n.indexOf(st, i)) > -1) { const e = i + (n.startsWith(t, i) ? t.length : st.length); ms.push([i, e]); i = e; } }
  ms.sort((a, b) => a[0] - b[0]);
  let out = '', p = 0;
  for (const [a, b] of ms) { if (a < p) continue; out += esc(text.slice(p, a)) + '<mark>' + esc(text.slice(a, b)) + '</mark>'; p = b; }
  return out + esc(text.slice(p));
}
function snippet(c, toks) {
  let i = -1; for (const t of toks) { i = c.n.b.indexOf(stem(t)); if (i > -1) break; }
  if (i < 0) return '';
  const a = Math.max(0, i - 50), b = Math.min(c.plain.length, i + 90);
  return (a ? '…' : '') + hl(c.plain.slice(a, b), toks) + (b < c.plain.length ? '…' : '');
}

/* ================= elenco delle schede (tabella) ================= */
const fmtShort = d => { const [y, m, g] = String(d).split('-').map(Number); return y && m && g ? new Date(y, m - 1, g).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : (d || ''); };
const COLS = [
  { id: 'titolo', label: 'Titolo', key: c => c.title },
  { id: 'cartella', label: 'Cartella', key: c => pretty(S.place[c.id] || '') },
  { id: 'fonte', label: 'Fonte', key: c => [c.nb, c.pg].join(' ') },
  { id: 'chiave', label: 'Parole chiave', key: c => c.tags.join(', ') },
  { id: 'data', label: 'Aggiornata', key: c => c.date },
];
function listRows() {
  const qv = q.value.trim();
  let rows, toks = [];
  if (qv) { const r = search(qv); toks = r.toks; rows = r.res; } else rows = cards.map(c => ({ c, score: 0, where: [] }));
  if (filt.folder != null) rows = rows.filter(r => filt.folder === '' ? !(S.place[r.c.id] || '') : under(S.place[r.c.id] || '', filt.folder));
  if (filt.tag) rows = rows.filter(r => r.c.tags.some(t => norm(t) === norm(filt.tag)));
  if (tipo !== 'tutto') rows = rows.filter(r => r.c.ex === (tipo === 'esercizi'));
  const col = COLS.find(x => x.id === sort.col);
  if (col) rows.sort((a, b) => sort.dir * String(col.key(a.c)).localeCompare(String(col.key(b.c)), 'it', { numeric: true, sensitivity: 'base' }) || byIt(a.c.title, b.c.title));
  else if (qv) rows.sort((a, b) => b.score - a.score || byIt(a.c.title, b.c.title));
  else rows.sort((a, b) => byIt(a.c.title, b.c.title));
  return { rows, toks, qv };
}
function renderList() {
  view = 'list'; cur = null;
  document.body.classList.toggle('searching', !!q.value.trim());
  const { rows, toks, qv } = listRows(); hits = rows;
  const title = qv ? 'Risultati della ricerca' : filt.folder != null ? (filt.folder ? pretty(filt.folder) : 'Fuori dalle cartelle') : filt.tag ? 'Parola chiave: ' + filt.tag : tipo === 'teoria' ? 'Teoria' : tipo === 'esercizi' ? 'Esercizi' : 'Tutte le schede';
  const nEx = cards.filter(c => c.ex).length;
  const tbar = `<div class="qbar"><div class="seg" role="group" aria-label="Teoria o esercizi">${Object.entries(TIPI).map(([k, l]) => `<button type="button" data-tipo="${k}" aria-pressed="${tipo === k}">${l} <span class="n">${k === 'tutto' ? cards.length : k === 'esercizi' ? nEx : cards.length - nEx}</span></button>`).join('')}</div></div>`;
  const chips = [];
  if (qv) chips.push(`<span class="fchip">Ricerca: «${esc(qv)}»<button type="button" data-clear="q" aria-label="Togli la ricerca">×</button></span>`);
  if (filt.folder != null) chips.push(`<span class="fchip">Cartella: ${esc(filt.folder ? pretty(filt.folder) : 'fuori dalle cartelle')}<button type="button" data-clear="folder" aria-label="Togli il filtro cartella">×</button></span>`);
  if (filt.tag) chips.push(`<span class="fchip">Parola chiave: ${esc(filt.tag)}<button type="button" data-clear="tag" aria-label="Togli il filtro parola chiave">×</button></span>`);
  const th = COLS.map(c => `<th${sort.col === c.id ? ` aria-sort="${sort.dir > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-sort="${c.id}">${c.label}${sort.col === c.id ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('');
  const body = rows.map(r => {
    const c = r.c, sn = qv && qdeep ? snippet(c, toks) : '';
    return `<tr data-open="${esc(c.id)}"${c.ex ? ' class="ex"' : ''}><td class="t">${c.ex ? exPill : ''}<a href="#${esc(c.id)}">${exHl(c, qv ? hl(c.title, toks) : esc(c.title))}</a>${sn ? `<span class="snip">${sn}</span>` : ''}${qv && qdeep ? `<span class="where">trovato in: ${esc(r.where.join(', '))}</span>` : ''}</td>`
      + `<td data-l="Cartella">${qv ? hl(pretty(S.place[c.id] || ''), toks) : esc(pretty(S.place[c.id] || ''))}</td><td class="nw" data-l="Fonte">${c.nb ? esc(c.nb) : ''}${c.nb && c.pg ? '<br>' : ''}${c.pg ? `<span class="pg">${esc(pagLabel(c.pg))}</span>` : ''}</td>`
      + `<td><div class="tags">${c.tags.map(t => `<button type="button" class="tag" data-tag="${esc(t)}">${qv && qdeep ? hl(t, toks) : esc(t)}</button>`).join('')}</div></td>`
      + `<td class="nw" data-l="Aggiornata">${esc(fmtShort(c.date))}</td></tr>`;
  }).join('');
  const fh = qv ? findFolders({ ids: new Set(rows.map(r => r.c.id)), toks }) : null;
  const empty = !rows.length && fh?.folders.size ? `<p class="notice">Nessuna scheda trovata, ma ${fh.folders.size === 1 ? 'una cartella ha' : fh.folders.size + ' cartelle hanno'} questo nome: è evidenziata a sinistra, nella linguetta «Cartelle».${qdeep ? '' : ' <button type="button" class="sbtn" data-qdeep="1">Cerca anche nel testo</button>'}</p>`
    : !rows.length ? (qv && !qdeep ? `<p class="notice">Nessun titolo e nessuna cartella contiene «${esc(qv)}». <button type="button" class="sbtn" data-qdeep="1">Cerca anche nel testo</button></p>`
    : `<p class="notice">Nessuna scheda trovata${qv ? ` per «${esc(qv)}»` : ''}${tipo !== 'tutto' ? ` tra ${tipo === 'teoria' ? 'la teoria' : 'gli esercizi'}` : ''}. Prova con un'altra parola o togli un filtro.</p>`) : '';
  const qbar = qv ? `<div class="qbar"><span class="muted">Cerca in:</span><div class="seg" role="group" aria-label="Dove cercare"><button type="button" data-qdeep="0" aria-pressed="${!qdeep}">Titoli e cartelle</button><button type="button" data-qdeep="1" aria-pressed="${qdeep}" title="Anche negli altri nomi, nelle parole chiave e nel testo delle schede">Anche nel testo</button></div></div>` : '';
  const first = !store.get('vm.guide', 0) && !qv && filt.folder == null && !filt.tag ? '<p class="notice">Prima volta qui? Leggi <a href="#come-si-usa">Come si usa</a>: due minuti e sai tutto.</p>' : '';
  sheet.innerHTML = `${first}<div class="listhead"><h2>${esc(title)}</h2><span class="muted">${rows.length === 1 ? '1 scheda' : rows.length + ' schede'}${qv && rows.length ? ' · Invio apre la prima' : ''}</span></div>
    ${tbar}${qbar}${chips.length ? `<div class="filters">${chips.join('')}</div>` : ''}${empty}
    ${rows.length ? `<table class="tbl"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>` : ''}`;
  document.title = 'Vocabolario matematico';
  for (const b of pane.querySelectorAll('.entry.cur')) b.classList.remove('cur');
  markIndex(fh);
}
// Cartelle il cui nome contiene una parola cercata, e rami da tenere aperti per vedere cartelle e schede trovate.
function findFolders(h) {
  const st = h.toks.map(stem);
  h.folders = new Set(flat(S.root).filter(k => { const n = norm(nameOf(k)); return st.some(t => n.includes(t)); }));
  h.open = new Set();
  const up = k => { for (let p = parentKey(k); p; p = parentKey(p)) h.open.add(p); };
  for (const k of h.folders) up(k);
  for (const id of h.ids) { const k = S.place[id] || ''; if (k) { h.open.add(k); up(k); } }
  return h;
}
// Durante una ricerca, a sinistra i titoli e le cartelle trovati sono evidenziati e gli altri titoli restano in grigio.
function markIndex(h) {
  const key = x => x ? [...x.ids].join() + '|' + x.toks.join() : '';
  if (key(h) === key(qhit)) return;
  qhit = h;
  if (mode === 'map') return;
  const st = pane.scrollTop; renderPane(); pane.scrollTop = st;
  if (h) pane.querySelector('.entry.hit')?.scrollIntoView({ block: 'nearest' });
}
function openList(opts = {}) {
  if (opts.folder !== undefined) { filt.folder = opts.folder; if (opts.folder != null) filt.tag = null; }
  if (opts.tag !== undefined) { filt.tag = opts.tag; if (opts.tag) filt.folder = null; }
  if (location.hash) history.pushState(null, '', location.pathname + location.search);
  renderList(); card.scrollTop = 0;
  if (mode === 'tree') { const st = pane.scrollTop; renderTree(); pane.scrollTop = st; }
}

/* ================= scheda ================= */

if (window.marked) marked.use({ renderer: { html(h) { const t = typeof h === 'string' ? h : (h && h.text) || ''; return /^(<\/?ins>|<span class="cm-(add|del|com)">|<\/span>)$/i.test(t.trim()) ? t : esc(t); } } });
function md(src) {
  const math = [];
  const s = src.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => { math.push([t, true]); return `@@M${math.length - 1}@@`; })
    .replace(/(^|[^\\])\$([^$\n]+?)\$/g, (_, pre, t) => { math.push([t, false]); return `${pre}@@M${math.length - 1}@@`; })
    .replace(/\{~~([\s\S]+?)~>([\s\S]*?)~~\}/g, (_, a, b) => `<span class="cm-del">${a}</span>` + (b ? `<span class="cm-add">${b}</span>` : ''))
    .replace(/\{\+\+([\s\S]+?)\+\+\}/g, '<span class="cm-add">$1</span>')
    .replace(/\{--([\s\S]+?)--\}/g, '<span class="cm-del">$1</span>')
    .replace(/\{>>([\s\S]+?)<<\}/g, '<span class="cm-com">$1</span>');
  let h = window.marked ? marked.parse(s, { breaks: true, gfm: true }) : `<pre>${esc(s)}</pre>`;
  h = h.replace(/\(\?\)/g, '<span class="unc" title="Lettura incerta: vedi le note di trascrizione">?</span>').replace(/\[illeggibile\]/g, '<span class="unc" title="Parola che non riesco a leggere">illeggibile</span>');
  return h.replace(/@@M(\d+)@@/g, (_, i) => {
    const [t, d] = math[+i];
    if (!window.katex) return esc(d ? `$$${t}$$` : `$${t}$`);
    try { return katex.renderToString(t, { displayMode: d, throwOnError: false }); } catch (e) { return esc(t); }
  });
}
function sections(root) {
  for (const h of [...root.querySelectorAll('h2')]) {
    const t = norm(h.textContent), orig = t.startsWith('dal quaderno');
    if (!orig && !t.startsWith('note di trascrizione')) continue;
    const box = document.createElement(orig ? 'details' : 'aside');
    box.className = orig ? 'orig' : 'note';
    const lab = document.createElement(orig ? 'summary' : 'h4'); lab.textContent = h.textContent; box.append(lab);
    let n = h.nextSibling;
    while (n && !(n.nodeType === 1 && n.tagName === 'H2')) { const nx = n.nextSibling; box.append(n); n = nx; }
    h.replaceWith(box);
  }
  for (const t of root.querySelectorAll('table')) { const w = document.createElement('div'); w.className = 'scroll'; t.before(w); w.append(t); }
}
const fmtDate = d => { const [y, m, g] = String(d).split('-').map(Number); return y && m && g ? new Date(y, m - 1, g).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : d; };
function recFolderHtml(c) {
  const k = S.place[c.id] || '', p = segs(k);
  return `<span class="path">${p.length ? p.map((s, i) => `<button type="button" data-filter="${esc(p.slice(0, i + 1).join('/'))}">${esc(s)}</button>`).join('<span class="muted" aria-hidden="true">›</span>') : '<span class="muted">fuori dalle cartelle</span>'}</span><button type="button" class="mv" data-movecard="${esc(c.id)}">${moveSvg}Sposta</button>`;
}
function updateCrumb() { const el = $('#rec-folder'); if (el && byId[cur]) el.innerHTML = recFolderHtml(byId[cur]); }
const penSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>';
const VERS = { corretta: 'Corretta', letterale: 'Letterale', differenze: 'Differenze' };
function show(id) {
  const c = byId[id];
  if (!c) { renderList(); return; }
  view = 'card'; cur = c.id; document.body.classList.remove('searching');
  const has = { corretta: !!c.versions.corretta, letterale: !!c.versions.letterale, differenze: !!c.versions.corretta };
  const v = has[ver] ? ver : Object.keys(has).find(k => has[k]);
  const doc = v === 'letterale' ? c.versions.letterale : c.versions.corretta;
  const links = c.links.filter(l => byId[l]);
  const gh = ghCfg(), br = encodeURIComponent(gh.branch || 'main');
  const rows = [
    ['Tipo', c.ex ? 'Esercizio' : 'Teoria'],
    ['Cartella', `<span id="rec-folder">${recFolderHtml(c)}</span>`],
    c.nb && ['Quaderno', esc(c.nb)],
    c.pg && ['Pagine', `<span class="pg">${esc(pagLabel(c.pg))}</span>`],
    c.tags.length && ['Parole chiave', `<div class="tags">${c.tags.map(t => `<button type="button" class="tag" data-tag="${esc(t)}" title="Mostra tutte le schede con questa parola chiave">${esc(t)}</button>`).join('')}</div>`],
    c.voci.length && ['Altri nomi', esc(c.voci.join(' · '))],
    links.length && ['Schede collegate', `<ul class="list">${links.map(l => `<li><button type="button" class="lnk" data-id="${esc(l)}">${esc(byId[l].title)}</button></li>`).join('')}</ul>`],
    c.ins && ['Inserita', esc(fmtDate(c.ins))],
    c.date && ['Aggiornata', esc(fmtDate(c.date))],
    gh.repo && ['Versioni salvate', `<a href="https://github.com/${esc(gh.repo)}/commits/${br}/${esc(c.main.file.replace(/[^/]+$/, ''))}" target="_blank" rel="noopener">Cronologia delle modifiche su GitHub</a>`],
  ].filter(Boolean);
  const nVers = Object.values(has).filter(Boolean).length;
  const legend = {
    corretta: 'Il testo sistemato, pronto da studiare. Per vedere cosa è cambiato rispetto al quaderno apri «Differenze».',
    letterale: 'Parola per parola come sul quaderno. <span class="unc">?</span> = lettura incerta, <span class="unc">illeggibile</span> = parola che non si legge.'
      + (c.versions.letterale && c.versions.corretta && c.versions.letterale.title !== c.title ? ` Titolo sul quaderno: «${esc(c.versions.letterale.title)}».` : ''),
    differenze: 'Cosa è cambiato rispetto al quaderno: <span class="cm-add">aggiunto</span> &nbsp; <span class="cm-del">tolto</span> &nbsp; <span class="cm-com" style="font-style:italic">nota di chi ha trascritto</span>',
  }[v];
  sheet.innerHTML = `<div class="rec">
    <button type="button" class="back" data-back="1">← Elenco delle schede</button>
    <div class="rhead"><div class="rtitle${c.ex ? ' ex' : ''}">${c.ex ? exPill : ''}<h2>${exHl(c, esc(c.title))}</h2>${srcHtml(c)}${c.ins ? `<p class="ins">Inserita il ${esc(fmtDate(c.ins))}</p>` : ''}</div><button type="button" class="sbtn" data-edit="${esc(c.id)}">${penSvg}Modifica</button></div>
    ${['corretta', 'letterale'].some(k => store.get(draftKey(c.id, k), null)) ? `<p class="notice">Hai una modifica non salvata di questa scheda. <button type="button" class="lnk" data-edit="${esc(c.id)}">Riprendila</button></p>` : ''}
    <div class="vbar"><b>Testo</b>${nVers > 1 ? `<div class="seg" role="group" aria-label="Versione del testo">${Object.keys(VERS).filter(k => has[k]).map(k => `<button type="button" data-ver="${k}" aria-pressed="${k === v}">${VERS[k]}</button>`).join('')}</div>` : `<span class="muted">${VERS[v]}</span>`}</div>
    <p class="legend">${legend}</p>
    <div class="body${v === 'corretta' ? ' clean' : ''}">${md(doc.body)}</div>
    <details class="dati" id="dati"${store.get('vm.dati', true) ? ' open' : ''}><summary>Dati della scheda</summary>
      <table class="kv"><tbody>${rows.map(([k, val]) => `<tr><th scope="row">${k}</th><td>${val}</td></tr>`).join('')}</tbody></table>
    </details>
  </div>`;
  $('#dati').addEventListener('toggle', e => store.set('vm.dati', e.target.open));
  sections(sheet.querySelector('.body'));
  card.scrollTop = 0;
  document.title = `${c.title} · Vocabolario matematico`;
  for (const b of pane.querySelectorAll('.entry')) b.classList.toggle('cur', b.dataset.id === cur && !b.classList.contains('alias'));
  for (const r of pane.querySelectorAll('.frow.sel')) r.classList.remove('sel');
}

/* ================= guida ================= */
function showGuide() {
  view = 'guide'; cur = null; store.set('vm.guide', 1); document.body.classList.remove('searching');
  for (const b of pane.querySelectorAll('.entry.cur')) b.classList.remove('cur');
  const gh = ghCfg();
  sheet.innerHTML = `<div class="guide">
  <button type="button" class="back" data-back="1">← Elenco delle schede</button>
  <h2>Come si usa</h2>
  <p>Ogni argomento del quaderno è una <b>scheda</b>. La pagina iniziale è l'elenco di tutte le schede, come una tabella di un archivio.</p>

  <h3>1. Trovare una scheda</h3>
  <ul>
    <li><b>Barra di ricerca</b> in alto (o tasto <kbd>/</kbd>): scrivi una o più parole («equazioni basi»). Di solito cerca <b>nei titoli e nei nomi delle cartelle</b>; sopra i risultati puoi scegliere <b>Anche nel testo</b> per cercare anche nelle parole chiave, negli altri nomi e nel testo delle schede. L'elenco mostra solo le schede trovate, con le lettere cercate evidenziate; a sinistra sono evidenziati anche i titoli nell'indice A–Z e le cartelle nella linguetta Cartelle. <kbd>Invio</kbd> apre la prima, <kbd>Esc</kbd> cancella.</li>
    <li><b>Indice A–Z</b> a sinistra: un argomento per riga, in ordine alfabetico per nome (per esempio «Equazioni a basi diverse» sta sotto la E). Le lettere in alto portano alla lettera.</li>
    <li><b>Cartelle</b> a sinistra: clicca il nome di una cartella per vedere nell'elenco solo le sue schede; la freccia la apre e la chiude.</li>
    <li>Sopra l'elenco scegli <b>Tutto</b>, <b>Teoria</b> o <b>Esercizi</b>. Gli esercizi si riconoscono ovunque: titolo evidenziato in azzurro ed etichetta <span class="expill">Esercizio</span> (nell'indice, <span class="exs">Es.</span>).</li>
    <li>Nell'elenco clicca il titolo di una colonna per ordinare (per titolo, cartella, quaderno e pagine, data). I filtri attivi compaiono sopra la tabella: la × li toglie.</li>
  </ul>

  <h3>2. Leggere una scheda</h3>
  <ul>
    <li>Sotto il titolo c'è il testo, in tre versioni: <b>Corretta</b> è il testo sistemato da studiare; <b>Letterale</b> è esattamente quello che c'è sul quaderno; <b>Differenze</b> mostra cosa è cambiato tra le due (verde aggiunto, rosso tolto).</li>
    <li>In fondo c'è <b>Dati della scheda</b> (si apre e si chiude cliccando il titolo): <b>cartella</b>, <b>quaderno</b> e <b>pagine</b> (le pagine sono anche in verde sotto il titolo), <b>parole chiave</b> (cliccandone una vedi tutte le schede che ce l'hanno), <b>altri nomi</b> con cui la trovi nella ricerca, <b>schede collegate</b> (argomenti legati a questo), data dell'ultimo aggiornamento.</li>
    <li>Il segno <span class="unc">?</span> vuol dire che una parola del quaderno è stata letta con dubbio.</li>
    <li>Per leggere a <b>schermo intero</b> premi la freccetta <b>‹</b> sul bordo della barra a sinistra: la barra si chiude. La freccetta <b>›</b> sul bordo sinistro della pagina la riapre. Il sito si ricorda la tua scelta.</li>
  </ul>

  <h3>3. Organizzare le cartelle</h3>
  <ul>
    <li>In <b>Cartelle</b> premi <b>Modifica</b>. <b>+ Nuova cartella</b> ne crea una al primo livello; il pulsante <b>⋯</b> accanto a una cartella serve per creare una sottocartella, rinominarla, spostarla su o giù, metterla dentro un'altra o eliminarla (solo se è vuota).</li>
    <li>Col mouse puoi trascinare cartelle e schede: sopra una cartella per metterle dentro, sul bordo alto o basso per metterle prima o dopo.</li>
    <li>Per spostare la scheda che stai leggendo usa <b>Sposta</b>, nella riga «Cartella» dei dati della scheda.</li>
    <li>Per vedere tutto insieme apri la <b>Mappa</b> (terza linguetta a sinistra): l'intero vocabolario disegnato come un albero. Lì trascini cartelle e schede, e con ⋯ crei, rinomini, riordini ed elimini cartelle.</li>
  </ul>

  <h3>4. Salvare</h3>
  <ul>
    <li>In basso a sinistra vedi le modifiche fatte. Finché non salvi restano solo in questo browser e puoi annullarle.</li>
    <li>Premi <b>Salva su GitHub</b>. La prima volta su ogni dispositivo il sito ti chiede di collegare GitHub: una finestra ti guida, una volta sola. Dopo il salvataggio il sito si aggiorna da solo in circa un minuto.</li>
  </ul>

  <h3>5. Modificare una scheda</h3>
  <ul>
    <li>Apri la scheda e premi <b>Modifica</b>, accanto al titolo. Scegli se cambiare la versione <b>Corretta</b> o la <b>Letterale</b>.</li>
    <li>Puoi cambiare titolo, tipo (teoria o esercizio), quaderno, pagine, parole chiave, altri nomi, schede collegate e il testo. A destra vedi subito l'anteprima, con le formule.</li>
    <li>Le formule si scrivono in LaTeX: <code>$x^2$</code> dentro una frase, <code>$$\frac{a}{b}$$</code> su una riga a parte.</li>
    <li>Mentre scrivi, la bozza resta salvata in questo browser: se chiudi la pagina la ritrovi. Premi <b>Salva su GitHub</b> quando hai finito.</li>
  </ul>

  <h3>6. Aggiungere schede nuove</h3>
  <ul>
    <li>Fotografa la pagina del quaderno e mandala a Claude nel progetto: diventa una scheda e compare qui da sola.</li>
  </ul>

  <h3>7. Chiedere a Claude</h3>
  <ul>
    <li>Premi <b>Chiedi a Claude</b> in alto e scrivi il problema o l'esercizio: Claude ti dice quali schede usare e perché, con il link a ogni scheda. Con <b>Come riordino le cartelle</b> gli chiedi invece consigli sulle cartelle; i cambi li fai tu nella <b>Mappa</b>.</li>
    <li>La prima volta prepara il tuo <b>progetto in Claude</b>, seguendo i passi in fondo alla pagina Chiedi: così Claude legge tutte le schede per intero, direttamente da GitHub, senza caricare file. Quando aggiungi schede, nel progetto premi <b>Sync now</b>.</li>
    <li>Il pulsante apre il progetto e copia la domanda: in Claude la incolli con <kbd>⌘</kbd>+<kbd>V</kbd> e premi Invio.</li>
  </ul>

  <h3>8. I tuoi dati</h3>
  <p>Ogni scheda è un file di testo nel tuo archivio GitHub${gh.repo ? ` (<a href="https://github.com/${esc(gh.repo)}" target="_blank" rel="noopener">${esc(gh.repo)}</a>)` : ''}, che conserva tutte le versioni: nella scheda, «Versioni salvate» porta alla cronologia delle modifiche. Il sito non salva nulla da nessun'altra parte.</p>
  </div>`;
  card.scrollTop = 0;
  document.title = 'Come si usa · Vocabolario matematico';
}

/* ================= chiedi a Claude ================= */
// Il sito non ha un'AI sua: prepara la domanda e apre Claude. Con un progetto in Claude collegato al repository GitHub
// Claude legge tutte le schede per intero; senza progetto il sito mette nella domanda l'elenco delle schede.
let askMode = store.get('vm.askmode', 'schede');
const ASK_URL_MAX = 6000;   // oltre questa lunghezza (codificata) il link è troppo lungo: si copia e si incolla
const projUrl = () => store.get('vm.claudeproj', '');
const projOf = s => { const m = String(s).trim().match(/^https:\/\/claude\.ai\/project\/([0-9a-z-]{8,})/i); return m ? 'https://claude.ai/project/' + m[1] : ''; };
function siteUrl() {
  if (location.hostname.endsWith('.github.io')) return location.origin + location.pathname;
  if (BUILD.repo) { const [o, r] = BUILD.repo.split('/'); return `https://${o.toLowerCase()}.github.io/${r}/`; }
  return '';
}
// testo della scheda: versione corretta con le correzioni accettate, senza le note; al massimo n caratteri
function cardText(c, n) {
  const v = c.versions.corretta || c.versions.letterale || c.main;
  const b = accept(String(v.body || '').replace(/[ \t]?\{>>[\s\S]+?<<\}/g, '')).replace(/^## (Dal quaderno|Note di trascrizione)[\s\S]*$/m, '').replace(/<\/?ins>/g, '').trim();
  return b.length > n ? b.slice(0, n).replace(/\s\S*$/, '') + ' …' : b;
}
const excerpt = (c, n) => cardText(c, n).replace(/\s+/g, ' ');
const where = c => S.place[c.id] ? pretty(S.place[c.id]) : 'fuori dalle cartelle';
const folderTree = () => flat(S.root).map(k => '  '.repeat(segs(k).length - 1) + '- ' + nameOf(k) + ' (' + cardsUnder(S.place, k).length + ')').join('\n') || '(nessuna cartella)';

// istruzioni da incollare una volta nel progetto Claude
function projInstr() {
  const u = siteUrl() || 'INDIRIZZO-DEL-SITO/';
  return `Questo progetto è il mio «Vocabolario matematico»: schede ricavate dai miei appunti di matematica, una per argomento.

Come sono fatti i file:
- schede/<nome>/corretta.md è la versione da usare. In alto ci sono id, titolo, tipo («tipo: esercizio» per gli esercizi, senza il campo è teoria), quaderno e pagine da cui viene, data in cui è stata inserita («inserita: AAAA-MM-GG»), cartella e parole chiave. Le correzioni sono segnate così: {++testo++} aggiunto, {--testo--} tolto, {~~prima~>dopo~~} sostituito, {>>nota<<} nota di trascrizione. Leggi sempre il testo già corretto.
- schede/<nome>/letterale.md è la trascrizione parola per parola del quaderno: usala solo se te la chiedo.
- cartelle.md è l'albero delle cartelle; ogni scheda dice la sua cartella nel campo «cartella».

Quando ti descrivo un problema o un esercizio:
- dimmi quali schede mi servono, dalla più utile, con una o due frasi sul perché e su come usarle;
- per ogni scheda metti il link ${u}#<id>, dove <id> è il campo «id» della scheda;
- se serve un argomento che nelle mie schede non c'è, dimmelo;
- non risolvere tutto il problema, a meno che non te lo chieda: aiutami a capire da dove partire.

Quando ti chiedo come riordinare le cartelle: proponi al massimo 10 passi semplici (cartelle da creare, rinominare, unire o spostare, schede da spostare), i più utili per primi, ognuno con il motivo. I cambi li faccio io nella Mappa del sito.

Rispondi sempre in italiano, in modo semplice, con le formule in LaTeX.`;
}

/* --- la domanda --- */
function askPrompt(text) {
  const u = siteUrl(), t = text.trim();
  // con il progetto basta il problema; per le cartelle mando sempre l'elenco completo (titoli, cartelle, parole chiave), che è leggero
  if (projUrl() && askMode === 'schede') return `Quali delle mie schede mi servono per questo problema?\n\n${t}`;
  const line = (c, n) => `- ${c.ex ? '[esercizio] ' : ''}${c.title}${u ? ` (${u}#${c.id})` : ''}\n  cartella: ${where(c)}; parole chiave: ${c.tags.join(', ') || '-'}${c.voci.length ? '; altri nomi: ' + c.voci.join(', ') : ''}${n ? '\n  inizio del testo: ' + excerpt(c, n) : ''}`;
  const intro = 'Ti scrivo dal mio «Vocabolario matematico»: le schede che ho ricavato dai miei appunti di matematica, una per argomento.';
  const head = askMode === 'cartelle'
    ? `${intro} Qui sotto ci sono le mie cartelle e le schede che contengono.${t ? `\n\nCosa vorrei: ${t}` : ''}\n\nConsigliami come riordinare le cartelle perché sia facile ritrovare gli argomenti: quali cartelle creare, rinominare, unire o spostare, e in quale cartella mettere ogni scheda. Dammi un elenco di passi semplici che posso fare da solo nella Mappa del sito, ognuno con il suo motivo. Rispondi in italiano.`
    : `${intro} Qui sotto c'è il problema su cui sto lavorando e l'elenco delle mie schede.\n\nIl mio problema:\n${t}\n\nDimmi quali delle mie schede mi servono per affrontarlo, dalla più utile, con una frase sul perché e su come usarla, e il link di ogni scheda. Se serve un argomento che nelle mie schede non c'è, dimmelo. Non risolvere tutto il problema: aiutami a capire da dove partire. Rispondi in italiano.`;
  const tree = askMode === 'cartelle' ? '\n\nLe mie cartelle (tra parentesi il numero di schede):\n' + folderTree() : '';
  let p = '';
  for (const n of askMode === 'cartelle' ? [0] : [400, 150, 0]) {
    p = head + tree + `\n\nLe mie schede (${cards.length}):\n` + cards.map(c => line(c, n)).join('\n');
    if (encodeURIComponent(p).length <= ASK_URL_MAX) break;
  }
  return p;
}

/* --- pagina --- */
function showAsk() {
  view = 'ask'; cur = null; document.body.classList.remove('searching');
  for (const b of pane.querySelectorAll('.entry.cur')) b.classList.remove('cur');
  const txt = store.get('vm.ask.' + askMode, ''), p = projUrl(), repo = BUILD.repo || 'W1ail/M-Dizionario';
  sheet.innerHTML = `<div class="guide ask">
    <button type="button" class="back" data-back="1">← Elenco delle schede</button>
    <h2>Chiedi a Claude</h2>
    <p>Descrivi il problema o l'esercizio: Claude ti dice quali schede usare e perché, con il link a ogni scheda. Puoi anche chiedergli come riordinare le cartelle.</p>
    <div class="qbar"><span class="muted">Cosa chiedi:</span><div class="seg" role="group" aria-label="Cosa chiedere"><button type="button" data-askmode="schede" aria-pressed="${askMode === 'schede'}">Quali schede mi servono</button><button type="button" data-askmode="cartelle" aria-pressed="${askMode === 'cartelle'}">Come riordino le cartelle</button></div></div>
    <label class="field"><span>${askMode === 'cartelle' ? 'Cosa vorresti (puoi anche lasciarlo vuoto)' : 'Il problema o l\'esercizio'}</span>
      <textarea id="ask-text" rows="5" placeholder="${askMode === 'cartelle' ? 'Per esempio: ho troppe cartelle sotto Analisi' : 'Per esempio: risolvere 3^x + 4^x = 5^x'}">${esc(txt)}</textarea></label>
    <div class="row2"><button type="button" class="sbtn pri" id="ask-go"></button><button type="button" class="sbtn" id="ask-copy">Copia la domanda</button></div>
    <p class="msg" id="ask-msg" role="status"></p>
    <details class="askprev"><summary>Vedi la domanda che preparo</summary><pre id="ask-pre"></pre></details>
    <details class="askprev" id="ask-setup"${p ? '' : ' open'}><summary>Il tuo progetto in Claude ${p ? '(collegato)' : '(consigliato, si prepara una volta)'}</summary>
      <p>Con un progetto Claude legge tutte le tue schede per intero, direttamente da GitHub, e risponde meglio. Senza progetto il sito gli manda solo i titoli e l'inizio di ogni scheda.</p>
      <ol class="steps">
        <li>Apri <a href="https://claude.ai/projects" target="_blank" rel="noopener">i tuoi progetti in Claude</a> e creane uno nuovo, per esempio «Vocabolario matematico».</li>
        <li>Nelle istruzioni del progetto incolla questo testo:<pre id="ask-instr">${esc(projInstr())}</pre><button type="button" class="sbtn" data-copy="ask-instr">Copia le istruzioni</button></li>
        <li>Nelle conoscenze del progetto premi <b>+</b>, poi <b>GitHub</b>. Scegli <b>${esc(repo)}</b>, spunta la cartella <b>schede</b> e il file <b>cartelle.md</b>, poi premi <b>Add files</b>.</li>
        <li>Copia l'indirizzo del progetto dalla barra di Chrome (inizia con https://claude.ai/project/) e incollalo qui:
          <input type="url" id="ask-proj" class="projin" placeholder="https://claude.ai/project/…" value="${esc(p)}" spellcheck="false" autocomplete="off"><span class="help" id="ask-projmsg">${p ? 'Collegato: il pulsante qui sopra apre questo progetto.' : ''}</span></li>
      </ol>
      <p class="help">Quando aggiungi o cambi schede, o salvi le cartelle, nel progetto premi <b>Sync now</b> sul repository: così Claude legge la versione nuova.</p>
    </details>
  </div>`;
  askUpdate();
  card.scrollTop = 0;
  document.title = 'Chiedi a Claude · Vocabolario matematico';
}
function askUpdate() {
  const ta = $('#ask-text'); if (!ta) return;
  store.set('vm.ask.' + askMode, ta.value);
  $('#ask-pre').textContent = askPrompt(ta.value);
  $('#ask-go').textContent = projUrl() ? 'Apri il progetto in Claude' : 'Apri in Claude';
  $('#ask-go').disabled = $('#ask-copy').disabled = askMode === 'schede' && !ta.value.trim();
}
function askProj(v) {
  const p = projOf(v), m = $('#ask-projmsg');
  if (!v.trim()) { store.set('vm.claudeproj', ''); m.textContent = ''; }
  else if (p) { store.set('vm.claudeproj', p); m.textContent = 'Collegato: il pulsante qui sopra apre questo progetto.'; }
  else { store.set('vm.claudeproj', ''); m.textContent = 'Questo non sembra l\'indirizzo di un progetto: deve iniziare con https://claude.ai/project/'; }
  $('#ask-setup summary').textContent = 'Il tuo progetto in Claude ' + (p ? '(collegato)' : '(consigliato, si prepara una volta)');
  askUpdate();
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
}
function askMsg(text, err) { const m = $('#ask-msg'); if (m) { m.className = 'msg' + (err ? ' err' : ''); m.textContent = text; } }
async function askGo(open) {
  const p = askPrompt($('#ask-text').value), proj = projUrl(), fits = !proj && encodeURIComponent(p).length <= ASK_URL_MAX;
  const copied = await copyText(p);
  if (!open) return askMsg(copied ? 'Domanda copiata: incollala in Claude con ⌘V (Ctrl+V su Windows).' : 'Non riesco a copiarla: apri «Vedi la domanda», selezionala e copiala a mano.', !copied);
  window.open(proj || 'https://claude.ai/new' + (fits ? '?q=' + encodeURIComponent(p) : ''), '_blank', 'noopener');
  if (!copied) return askMsg(fits ? 'Ho aperto Claude con la domanda già scritta: controllala e premi Invio.' : 'Ho aperto Claude, ma non riesco a copiare la domanda: apri «Vedi la domanda», selezionala e copiala a mano.', !fits);
  askMsg(proj ? 'Ho aperto il tuo progetto e copiato la domanda: incollala con ⌘V (Ctrl+V su Windows) e premi Invio.'
    : fits ? 'Ho aperto Claude con la domanda già scritta: controllala e premi Invio. Se non la vedi, è anche copiata: incollala con ⌘V.'
    : 'La domanda è lunga, quindi l\'ho copiata: in Claude incollala con ⌘V (Ctrl+V su Windows) e premi Invio.');
}

/* ================= modifiche in sospeso e salvataggio ================= */
let saving = false, saveMsg = '', saveErr = false;
function renderPending() {
  const ch = changes();
  if (!E.ops.length && !E.saved.length && !saveMsg) { pendingEl.hidden = true; return; }
  pendingEl.hidden = false;
  if (E.ops.length && ch.any) {
    pendingEl.innerHTML = `<div><b>${E.ops.length === 1 ? '1 modifica da salvare' : E.ops.length + ' modifiche da salvare'}</b></div>
      <details><summary>Vedi l'elenco</summary><ol>${E.ops.map(o => `<li>${esc(describe(o))}</li>`).join('')}</ol></details>
      <div class="row2"><button type="button" class="sbtn pri" id="save"${saving ? ' disabled' : ''}>${saving ? 'Salvataggio…' : 'Salva su GitHub'}</button><button type="button" class="sbtn" id="undo"${saving ? ' disabled' : ''}>Annulla l'ultima</button><button type="button" class="sbtn red" id="discard"${saving ? ' disabled' : ''}>Scarta tutte</button></div>
      ${saveMsg ? `<div class="msg${saveErr ? ' err' : ''}">${saveMsg}</div>` : '<div class="msg">Restano in questo browser finché non salvi.</div>'}`;
  } else {
    pendingEl.innerHTML = `<div class="msg${saveErr ? ' err' : ''}">${saveMsg || 'Salvato su GitHub. Il sito pubblicato si aggiorna in circa un minuto.'}${E.commit && !saveErr ? ` <a href="${esc(E.commit)}" target="_blank" rel="noopener">Vedi il salvataggio</a>` : ''}</div>`;
  }
}

function ghCfg() {
  const c = store.get('vm.github', {}) || {};
  let guess = '';
  const h = location.hostname;
  if (h.endsWith('.github.io')) { const first = location.pathname.split('/').filter(Boolean)[0]; guess = h.split('.')[0] + '/' + (first || h); }
  return { repo: c.repo || BUILD.repo || guess, branch: c.branch || BUILD.branch || 'main', token: c.token || '' };
}
function renderGhBtn() {
  const on = !!ghCfg().token;
  $('#gh-btn').classList.toggle('on', on);
  $('#gh-label').textContent = on ? 'GitHub collegato' : 'Collega GitHub';
}
class GhError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
function ghApi(cfg) {
  return async (path, opt = {}) => {
    let r;
    try {
      r = await fetch('https://api.github.com/repos/' + cfg.repo + path, { ...opt, cache: 'no-store',
        headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
    } catch (e) { throw new GhError(0, 'rete'); }
    if (!r.ok) { let m = ''; try { m = (await r.json()).message || ''; } catch (e) {} throw new GhError(r.status, m); }
    return r.status === 204 ? null : r.json();
  };
}
const encPath = p => p.split('/').map(encodeURIComponent).join('/');
function b64utf8(b64) { const bin = atob(String(b64).replace(/\s/g, '')); return new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))); }
async function getFile(api, path, ref) {
  try { const f = await api(`/contents/${encPath(path)}?ref=${ref}`); return b64utf8(f.content); }
  catch (e) { if (e.status === 404) return null; throw e; }
}
// Cambia (o toglie, se il valore è vuoto) un campo dell'intestazione di un file .md, lasciando com'è tutto il resto.
function setFront(text, key, val) {
  const m = text.match(/^(---\r?\n)([\s\S]*?)(\r?\n---[ \t]*(?:\r?\n|$))/); if (!m) return text;
  const nl = m[1].includes('\r') ? '\r\n' : '\n', lines = m[2].split(/\r?\n/);
  if (Array.isArray(val)) val = val.length ? '[' + val.join(', ') + ']' : '';
  val = String(val ?? '').replace(/[\r\n]+/g, ' ').trim();
  const re = new RegExp('^' + key + '\\s*:'), i = lines.findIndex(l => re.test(l));
  if (!val) { if (i >= 0) lines.splice(i, 1); }
  else if (i >= 0) lines[i] = key + ': ' + val;
  else { const t = lines.findIndex(l => /^titolo\s*:/.test(l)); lines.splice(t >= 0 ? t + 1 : lines.length, 0, key + ': ' + val); }
  return m[1] + lines.join(nl) + m[3] + text.slice(m[0].length);
}
const setFolderField = (text, key) => setFront(text, 'cartella', segs(key).join(' / '));
function setBody(text, body) {
  const m = text.match(/^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/);
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const b = body.replace(/\r\n/g, '\n').replace(/^\n+/, '').replace(/\s+$/, '') + '\n';
  return (m ? m[0].replace(/\r?\n?$/, nl) + nl : '') + b.replace(/\n/g, nl);
}
function ghMessage(e, cfg) {
  if (e.status === 0) return 'Non riesco a raggiungere GitHub: controlla la connessione e riprova.';
  if (e.status === 401) return 'La chiave di GitHub non è valida o è scaduta. Premi «Collega GitHub» in alto e incollane una nuova.';
  if (e.status === 403 || e.status === 404) return `La chiave non può scrivere nell'archivio ${esc(cfg.repo)}. Controlla che la chiave abbia accesso a questo archivio con «Contents: Read and write» (vedi «Collega GitHub» in alto).`;
  if (e.status === 409 || e.status === 422) return 'Qualcun altro ha salvato nello stesso momento. Riprova tra qualche secondo.';
  return `GitHub ha risposto con un errore (${e.status}${e.message ? ': ' + esc(e.message) : ''}). Riprova tra poco.`;
}
// Un unico salvataggio (commit) su GitHub. make(api, head) restituisce i file da scrivere: [{ path, content }].
async function ghCommit(cfg, make, message) {
  const api = ghApi(cfg), br = encodeURIComponent(cfg.branch);
  for (let attempt = 0; ; attempt++) {
    const head = (await api(`/git/ref/heads/${br}`)).object.sha;
    const base = await api(`/git/commits/${head}`);
    const out = await make(api, head);
    if (!out.length) return { none: true };
    const tree = await api('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree: out.map(f => ({ path: f.path, mode: '100644', type: 'blob', content: f.content })) }) });
    const nc = await api('/git/commits', { method: 'POST', body: JSON.stringify({ message: message + '\n\nSalvato dal sito del vocabolario.', tree: tree.sha, parents: [head] }) });
    try { await api(`/git/refs/heads/${br}`, { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) }); }
    catch (e) { if ((e.status === 422 || e.status === 409) && attempt < 2) continue; throw e; }
    return { sha: nc.sha, n: out.length, files: out };
  }
}
async function save() {
  const cfg = ghCfg();
  if (!cfg.token || !cfg.repo) { openGitHub(save); return; }
  saving = true; saveMsg = ''; saveErr = false; renderPending();
  const target = clone(S), done = E.ops.slice(), skipped = [];
  const lines = done.map(describe);
  try {
    const result = await ghCommit(cfg, async (api, head) => {
      const out = []; skipped.length = 0;
      const oldCart = await getFile(api, 'cartelle.md', head), newCart = cartelleMd(target.root, oldCart);
      if (newCart !== oldCart) out.push({ path: 'cartelle.md', content: newCart });
      for (const c of cards) {
        if ((target.place[c.id] || '') === c.baseFolder) continue;
        const old = await getFile(api, c.main.file, head);
        if (old == null) { skipped.push(c.title); continue; }
        const nu = setFolderField(old, target.place[c.id] || '');
        if (nu !== old) out.push({ path: c.main.file, content: nu });
      }
      return out;
    }, 'Cartelle: ' + (lines.length === 1 ? lines[0] : lines.length + ' modifiche') + '\n\n' + lines.map(l => '- ' + l).join('\n'));
    E.saved.push(...done); E.ops = E.ops.slice(done.length); E.savedAt = Date.now();
    if (result.sha) E.commit = `https://github.com/${cfg.repo}/commit/${result.sha}`;
    persist(); recompute();
    saveMsg = result.none ? 'Niente da salvare: su GitHub era già tutto così.' : `Salvato su GitHub (${result.n === 1 ? '1 file' : result.n + ' file'}). Il sito pubblicato si aggiorna in circa un minuto.`;
    if (skipped.length) saveMsg += ` Non ho trovato su GitHub: ${esc(skipped.join(', '))}.`;
    saveErr = false;
  } catch (e) {
    saveMsg = ghMessage(e, cfg); saveErr = true;
  }
  saving = false; refresh(); renderGhBtn();
}

/* ================= modifica di una scheda ================= */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const listOf = s => String(s || '').split(',').map(x => x.trim().replace(/[\[\]]/g, '')).filter(Boolean);
const draftKey = (id, v) => `vm.draft.${id}.${v}`;
let ed = null; // { id, v, doc, timer }
function editorFields(c, v) {
  const doc = c.versions[v], m = doc.meta, d = store.get(draftKey(c.id, v), null);
  const f = { titolo: doc.title, tipo: isEx(m) ? 'esercizio' : 'teoria', quaderno: doc.nb, pagine: doc.pg, tag: arr(m.tag).join(', '), voci: arr(m.voci).join(', '), collegate: arr(m.collegate), ...(d?.f || {}) };
  return { f, body: d ? d.body : doc.body.replace(/^\n+/, ''), draft: d };
}
function showEditor(id, v) {
  const c = byId[id]; if (!c) return;
  if (!c.versions[v]) v = c.versions.corretta ? 'corretta' : 'letterale';
  view = 'edit'; cur = c.id; document.body.classList.remove('searching');
  const doc = c.versions[v], { f, body, draft } = editorFields(c, v), full = v === 'corretta' || !c.versions.corretta;
  ed = { id, v, doc, timer: 0 };
  const others = cards.filter(o => o.id !== c.id);
  const both = c.versions.corretta && c.versions.letterale;
  sheet.innerHTML = `<div class="rec edit">
    <button type="button" class="back" data-show="${esc(id)}">← Torna alla scheda senza salvare</button>
    <h2>Modifica: ${esc(c.title)}</h2>
    ${both ? `<div class="vbar"><b>Versione da modificare</b><div class="seg" role="group">${['corretta', 'letterale'].map(k => `<button type="button" data-edver="${k}" aria-pressed="${k === v}">${VERS[k]}</button>`).join('')}</div></div>` : ''}
    ${draft ? `<p class="notice">Ho ripreso la bozza non salvata del ${new Date(draft.at).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. <button type="button" class="lnk" id="ed-drop">Scarta la bozza</button></p>` : ''}
    <div class="form">
      <label class="field"><span>Titolo</span><input id="ed-titolo" value="${esc(f.titolo)}" autocomplete="off"></label>
      <label class="field"><span>Quaderno</span><input id="ed-quaderno" value="${esc(f.quaderno)}" autocomplete="off" placeholder="Matematica 5"></label>
      <label class="field"><span>Pagine <small>per esempio 136-137</small></span><input id="ed-pagine" value="${esc(f.pagine)}" autocomplete="off" inputmode="numeric" placeholder="136-137"></label>
      ${full ? `<label class="field"><span>Tipo</span><select id="ed-tipo"><option value="teoria"${f.tipo !== 'esercizio' ? ' selected' : ''}>Teoria</option><option value="esercizio"${f.tipo === 'esercizio' ? ' selected' : ''}>Esercizio</option></select></label>
      <label class="field"><span>Parole chiave <small>separate da virgole</small></span><input id="ed-tag" value="${esc(f.tag)}" autocomplete="off"></label>
      <label class="field"><span>Altri nomi <small>separati da virgole, servono alla ricerca</small></span><input id="ed-voci" value="${esc(f.voci)}" autocomplete="off"></label>
      ${others.length ? `<fieldset class="links"><span>Schede collegate</span>${others.map(o => `<label class="check"><input type="checkbox" value="${esc(o.id)}"${f.collegate.includes(o.id) ? ' checked' : ''}> ${esc(o.title)}</label>`).join('')}</fieldset>` : ''}` : ''}
    </div>
    <div class="edgrid">
      <div class="field"><span>Testo</span><textarea id="ed-body" spellcheck="true">${esc(body)}</textarea>
        <p class="help">Formule: <code>$x^2$</code> nel testo, <code>$$\\frac{a}{b}$$</code> su una riga a parte. Grassetto: <code>**parola**</code>. Titoletto: <code>### Titolo</code>.${v === 'corretta' ? ' Le parti tra <code>{++ ++}</code> sono aggiunte e tra <code>{-- --}</code> tolte rispetto al quaderno: servono alla vista «Differenze». <button type="button" class="lnk" id="ed-accept">Togli tutti questi segni</button>' : ''}</p></div>
      <div class="field"><span>Anteprima</span><div class="preview body" id="ed-prev"></div></div>
    </div>
    <div class="edbar"><button type="button" class="sbtn pri" id="ed-save">Salva su GitHub</button><button type="button" class="sbtn" data-show="${esc(id)}">Annulla</button><span class="msg" id="ed-msg">La bozza resta in questo browser finché non salvi.</span></div>
  </div>`;
  renderPreview();
  if (draft && draft.base !== doc.raw) $('#ed-msg').textContent = 'Attenzione: la scheda è cambiata dopo che hai iniziato questa bozza.';
  card.scrollTop = 0;
  document.title = `Modifica: ${c.title} · Vocabolario matematico`;
}
function readEditor() {
  const g = id => $(id)?.value ?? '';
  return {
    f: { titolo: g('#ed-titolo').trim(), tipo: g('#ed-tipo') || 'teoria', quaderno: g('#ed-quaderno').trim(), pagine: g('#ed-pagine').trim().replace(/\s*[–-]\s*/g, '-'), tag: g('#ed-tag'), voci: g('#ed-voci'),
      collegate: [...sheet.querySelectorAll('.links input:checked')].map(i => i.value) },
    body: g('#ed-body'),
  };
}
function renderPreview() {
  const p = $('#ed-prev'); if (!p) return;
  p.innerHTML = md(readEditor().body); sections(p);
}
function keepDraft() {
  if (!ed) return;
  const d = readEditor(), c = byId[ed.id], orig = editorFields(c, ed.v);
  const doc = ed.doc, same = d.body.replace(/\s+$/, '') === doc.body.replace(/^\n+/, '').replace(/\s+$/, '') && d.f.titolo === doc.title && d.f.quaderno === doc.nb && d.f.pagine === doc.pg
    && (!$('#ed-tag') || (d.f.tipo === (isEx(doc.meta) ? 'esercizio' : 'teoria') && listOf(d.f.tag).join() === arr(doc.meta.tag).join() && listOf(d.f.voci).join() === arr(doc.meta.voci).join() && d.f.collegate.join() === arr(doc.meta.collegate).join()));
  if (same) localStorage.removeItem(draftKey(ed.id, ed.v));
  else store.set(draftKey(ed.id, ed.v), { ...d, base: orig.draft?.base || doc.raw, at: Date.now() });
}
function buildFile(text, d, full) {
  let t = setFront(text, 'titolo', d.f.titolo);
  // «pagine» e poi «quaderno»: se mancano finiscono sotto il titolo, in quest'ordine; il vecchio campo «fonte» si toglie
  t = setFront(t, 'pagine', d.f.pagine); t = setFront(t, 'quaderno', d.f.quaderno); t = setFront(t, 'fonte', '');
  if (full) { t = setFront(t, 'tipo', d.f.tipo === 'esercizio' ? 'esercizio' : ''); t = setFront(t, 'tag', listOf(d.f.tag)); t = setFront(t, 'voci', listOf(d.f.voci)); t = setFront(t, 'collegate', d.f.collegate); }
  if (/^aggiornata\s*:/m.test(t.split(/\n---/)[0]) || full) t = setFront(t, 'aggiornata', today());
  return setBody(t, d.body);
}
async function saveCard(force) {
  if (!ed) return;
  const cfg = ghCfg();
  if (!cfg.token || !cfg.repo) { openGitHub(() => saveCard(force)); return; }
  const d = readEditor(), msg = $('#ed-msg'), btn = $('#ed-save');
  if (!d.f.titolo) { msg.textContent = 'Il titolo non può essere vuoto.'; msg.className = 'msg err'; return; }
  const c = byId[ed.id], doc = ed.doc, full = !!$('#ed-tag'), base = store.get(draftKey(ed.id, ed.v), null)?.base || doc.raw;
  btn.disabled = true; msg.className = 'msg'; msg.textContent = 'Salvataggio…';
  try {
    const r = await ghCommit(cfg, async (api, head) => {
      const remote = await getFile(api, doc.file, head);
      if (remote == null) throw new GhError(404, 'file');
      if (!force && remote.replace(/\r\n/g, '\n') !== base.replace(/\r\n/g, '\n')) throw Object.assign(new Error('conflict'), { conflict: true });
      const nu = buildFile(remote, d, full);
      return nu === remote ? [] : [{ path: doc.file, content: nu }];
    }, `Scheda «${d.f.titolo}» (${ed.v}): modificata`);
    localStorage.removeItem(draftKey(ed.id, ed.v));
    if (r.files) { const ov = store.get('vm.saved-files', {}) || {}; for (const f of r.files) ov[f.path] = { text: f.content, at: Date.now() }; store.set('vm.saved-files', ov); }
    try { sessionStorage.setItem('vm.toast', r.none ? 'Nessuna modifica da salvare.' : 'Scheda salvata su GitHub. Il sito pubblicato si aggiorna in circa un minuto.'); } catch (e) {}
    ed = null; location.hash = encodeURIComponent(c.id); location.reload();
  } catch (e) {
    btn.disabled = false;
    if (e.conflict) {
      msg.textContent = '';
      modal(`<div class="dh"><h2 id="dlg-title">La scheda è cambiata su GitHub</h2><p>Mentre la modificavi qualcuno (per esempio una nuova trascrizione) ha cambiato questa scheda. Se salvi lo stesso, la tua versione prende il posto di quella: l'altra resta comunque nella cronologia di GitHub.</p></div>${dlgFoot('Salva lo stesso')}`, () => { setTimeout(() => saveCard(true), 30); });
    } else { msg.className = 'msg err'; msg.innerHTML = e.status === 404 && e.message === 'file' ? 'Non trovo questa scheda su GitHub: forse è stata rinominata. La bozza resta salvata qui.' : ghMessage(e, cfg) + ' La bozza resta salvata qui.'; }
  }
}
sheet.addEventListener('input', e => {
  if (e.target.id === 'ask-text') { askUpdate(); return; }
  if (e.target.id === 'ask-proj') { askProj(e.target.value); return; }
  if (!ed || !e.target.closest('.edit')) return;
  clearTimeout(ed.timer); ed.timer = setTimeout(() => { if (e.target.id === 'ed-body') renderPreview(); keepDraft(); }, 200);
});
sheet.addEventListener('change', e => { if (ed && e.target.closest('.links')) keepDraft(); });

/* ================= finestre (dialog) ================= */
let dlgHandler = null;
function modal(html, handler) {
  dform.innerHTML = html; dlgHandler = handler;
  if (!dlg.open) dlg.showModal();
  (dform.querySelector('[autofocus]') || dform.querySelector('input,button.sbtn.pri'))?.focus();
}
dform.addEventListener('submit', async e => {
  e.preventDefault();
  const v = e.submitter ? e.submitter.value : 'ok';
  const r = dlgHandler ? await dlgHandler(v, e.submitter) : true;
  if (r !== false) dlg.close();
});
dform.addEventListener('click', e => { if (e.target.closest('[data-close]')) dlg.close(); });
const dlgFoot = (ok, extra = '') => `<div class="df">${extra}<button type="button" class="sbtn" data-close>Annulla</button><button class="sbtn pri" value="ok">${ok}</button></div>`;
const BAD = /[\/\[\]]/;
function askName(title, intro, initial, onOk) {
  modal(`<div class="dh"><h2 id="dlg-title">${title}</h2>${intro ? `<p>${intro}</p>` : ''}</div>
    <div class="db"><label class="field"><span>Nome</span><input id="nm" value="${esc(initial)}" autocomplete="off" autofocus></label><p class="err" id="nm-err"></p></div>${dlgFoot('Conferma')}`,
  () => {
    const v = $('#nm').value.replace(/\s+/g, ' ').trim(), err = $('#nm-err');
    if (!v) { err.textContent = 'Scrivi un nome.'; return false; }
    if (BAD.test(v)) { err.textContent = 'Il nome non può contenere / [ ]'; return false; }
    return onOk(v, msg => { err.textContent = msg; });
  });
  const i = $('#nm'); i.select();
}
function pickFolder(title, intro, currentKey, disabled, onPick) {
  const rows = [`<button value="@root"${currentKey === '' ? ' aria-current="true" disabled' : ''}>${'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16M12 4v16"/></svg>'}<span><i>Primo livello (fuori dalle cartelle)</i></span></button>`];
  for (const k of flat(S.root)) {
    const d = segs(k).length - 1, off = disabled(k);
    rows.push(`<button value="${esc(k)}" style="padding-left:${10 + d * 20}px"${k === currentKey ? ' aria-current="true" disabled' : off ? ' disabled' : ''}>${folderSvg}<span>${esc(nameOf(k))}</span></button>`);
  }
  modal(`<div class="dh"><h2 id="dlg-title">${title}</h2>${intro ? `<p>${intro}</p>` : ''}</div><div class="db"><div class="pick">${rows.join('')}</div></div><div class="df"><button type="button" class="sbtn" data-close>Annulla</button></div>`,
    v => { if (v === 'ok') return false; onPick(v === '@root' ? '' : v); });
}
function moveCardDialog(id) {
  const c = byId[id]; if (!c) return;
  pickFolder('Sposta la scheda', `Dove vuoi mettere «${esc(c.title)}»?`, S.place[id] || '', () => false,
    to => { if (commit({ op: 'card', id, to })) toast(`Scheda spostata in ${to ? '«' + pretty(to) + '»' : 'primo livello'}. Ricorda di salvare.`); });
}
function openGitHub(thenSave) {
  const cfg = ghCfg(), repoName = (cfg.repo.split('/')[1] || 'vocabolario-matematico');
  const link = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Vocabolario matematico', description: 'Salva cartelle e schede dal sito del vocabolario', expires_in: '366', contents: 'write' });
  modal(`<div class="dh"><h2 id="dlg-title">Collega GitHub a questo browser</h2><p>Serve solo per salvare dal sito (cartelle e modifiche alle schede): per leggere e cercare non c'è bisogno. Lo fai una volta per ogni dispositivo.</p></div>
    <div class="db">
      <ol>
        <li>Apri <a href="${esc(link)}" target="_blank" rel="noopener">questa pagina di GitHub</a> (entra con il tuo account se te lo chiede). Nome, durata e permesso sono già compilati.</li>
        <li>In <b>Repository access</b> scegli <b>Only select repositories</b> e seleziona <b>${esc(repoName)}</b>.</li>
        <li>Scendi in fondo e premi <b>Generate token</b>, poi copia il codice che inizia con <code>github_pat_</code>.</li>
        <li>Incollalo qui sotto e premi <b>Collega</b>.</li>
      </ol>
      <label class="field"><span>Chiave di GitHub</span><input id="tok" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…" value="${esc(cfg.token)}" autofocus></label>
      <details${cfg.repo ? '' : ' open'}><summary style="cursor:pointer;font-size:13px;color:var(--muted)">Archivio: ${esc(cfg.repo || 'da indicare')}</summary>
        <label class="field"><span>Archivio (utente/nome)</span><input id="repo" value="${esc(cfg.repo)}" placeholder="W1ail/M-Dizionario" autocomplete="off" spellcheck="false"></label>
      </details>
      <p style="font-size:13px;color:var(--muted)">La chiave resta salvata solo in questo browser e può scrivere solo in questo archivio. Dura un anno: quando scade il sito te lo dice.</p>
      <p class="err" id="tok-err"></p>
    </div>
    ${dlgFoot('Collega', cfg.token ? '<button class="sbtn red" value="off" style="margin-right:auto">Scollega</button>' : '')}`,
  async v => {
    if (v === 'off') { store.set('vm.github', { ...store.get('vm.github', {}), token: '' }); renderGhBtn(); toast('GitHub scollegato da questo browser.'); return true; }
    const token = $('#tok').value.trim(), repo = $('#repo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$|\/$/g, ''), err = $('#tok-err');
    if (!token) { err.textContent = 'Incolla la chiave.'; return false; }
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { err.textContent = 'Scrivi l\'archivio come utente/nome, per esempio W1ail/M-Dizionario.'; return false; }
    err.textContent = 'Controllo la chiave…';
    try { await ghApi({ repo, token })(''); }
    catch (e) { err.innerHTML = e.status === 401 ? 'GitHub non riconosce questa chiave: ricopiala per intero.' : e.status === 404 || e.status === 403 ? `La chiave non vede l'archivio ${esc(repo)}: in «Repository access» devi selezionarlo.` : ghMessage(e, { repo }); return false; }
    store.set('vm.github', { repo, branch: cfg.branch, token }); renderGhBtn();
    toast('GitHub collegato.');
    if (typeof thenSave === 'function') setTimeout(thenSave, 50);
    return true;
  });
}

/* ================= azioni sulle cartelle ================= */
function folderAction(act, key) {
  const L = key ? locate(S.root, key) : null;
  if (act === 'new') {
    askName(key ? 'Nuova sottocartella' : 'Nuova cartella', key ? `Dentro «${esc(pretty(key))}»` : 'Al primo livello', '', (name, bad) => {
      const par = key ? nodeAt(S.root, key) : S.root;
      if (par && kid(par, name)) { bad('Esiste già una cartella con questo nome qui.'); return false; }
      mapSel = null; commit({ op: 'new', parent: key, name });
      if (key) { closed.delete(key); store.set('vm.closed', [...closed]); refresh(); }
    });
  } else if (act === 'rename' && L) {
    askName('Rinomina la cartella', `«${esc(pretty(key))}»`, L.node.name, (name, bad) => {
      const other = kid(L.par, name);
      if (other && other !== L.node) { bad('Esiste già una cartella con questo nome qui.'); return false; }
      if (name !== L.node.name) { menuOpen = join(parentKey(key), name); mapSel = null; commit({ op: 'rename', path: key, name }); }
    });
  } else if (act === 'up' || act === 'down') {
    commit({ op: 'shift', path: key, dir: act === 'up' ? -1 : 1 });
  } else if (act === 'move' && L) {
    pickFolder('Sposta la cartella', `Dove vuoi mettere «${esc(L.node.name)}» con tutto il suo contenuto?`, parentKey(key), k => under(k, key) || !!kid(nodeAt(S.root, k) || mk(''), L.node.name),
      to => { menuOpen = join(to, L.node.name); mapSel = null; if (to) { closed.delete(to); store.set('vm.closed', [...closed]); } commit({ op: 'move', path: key, to, before: null }, 'Lì c\'è già una cartella con lo stesso nome.'); });
  } else if (act === 'delete' && L) {
    const n = cardsUnder(S.place, key).length;
    if (n) {
      modal(`<div class="dh"><h2 id="dlg-title">La cartella non è vuota</h2><p>«${esc(pretty(key))}» contiene ${n === 1 ? '1 scheda' : n + ' schede'}. Spostale in un'altra cartella prima di eliminarla: così nessuna scheda si perde.</p></div><div class="df"><button class="sbtn pri" value="ok">Ho capito</button></div>`, () => true);
    } else { menuOpen = null; mapSel = null; commit({ op: 'delete', path: key }); toast('Cartella eliminata. Puoi annullare con «Annulla l\'ultima».'); }
  }
}

/* ================= mappa (albero disegnato) ================= */
let mapSel = null, zoom = store.get('vm.zoom', null), zoomNow = 1;
const docSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>';
function renderMap() {
  view = 'map'; cur = null; document.body.classList.remove('searching');
  // Albero dall'alto verso il basso: ogni livello è una riga, le foglie si dispongono da sinistra a destra.
  // Ogni riquadro è largo quanto serve al suo nome; oltre un limite il nome va su due righe.
  const H = 40, GH = 14, GV = 54, PAD = 24, nodes = [], links = [];
  const g = (renderMap.cv ||= document.createElement('canvas')).getContext('2d'), fam = getComputedStyle(document.body).fontFamily;
  const meas = (t, b) => { g.font = `${b ? 600 : 400} 13px ${fam}`; return Math.ceil(g.measureText(t).width); };
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const wOf = n => n.t === 'root' ? 176 : n.t === 'leaf' ? lim(meas(n.c.title) + 50, 140, 240) : lim(meas(n.node.name, 1) + 118, 150, 250);
  let x = PAD, maxD = 0;
  const top = d => PAD + d * (H + GV);
  (function lay(node, key, depth) {
    maxD = Math.max(maxD, depth);
    const isRoot = key === '', open = isRoot || !closed.has(key), cs = cardsIn(key);
    const me = { t: isRoot ? 'root' : 'folder', key, node, y: top(depth), open, n: isRoot ? cards.length : cardsUnder(S.place, key).length, more: node.kids.length + cs.length > 0 };
    me.w = wOf(me);
    const start = x, i0 = nodes.length, kids = [];
    if (open) {
      for (const k of node.kids) kids.push(lay(k, join(key, k.name), depth + 1));
      for (const c of cs) {
        const l = { t: 'leaf', c, y: top(depth + 1) }; l.w = wOf(l); l.cx = x + l.w / 2; x += l.w + GH;
        maxD = Math.max(maxD, depth + 1); nodes.push(l); kids.push(l);
      }
    }
    if (!kids.length) { me.cx = x + me.w / 2; x += me.w + GH; }
    else {
      me.cx = (kids[0].cx + kids[kids.length - 1].cx) / 2;
      const d = start - (me.cx - me.w / 2);   // il genitore è più largo dei figli: sposta tutto il ramo
      if (d > 0) { for (const n of nodes.slice(i0)) n.cx += d; me.cx += d; x += d; }
      x = Math.max(x, me.cx + me.w / 2 + GH);
      for (const k of kids) links.push([me, k]);
    }
    nodes.push(me);
    return me;
  })(S.root, '', 0);
  const edges = links.map(([p, k]) => [p.cx, p.y + H, k.cx, k.y]);
  const w = Math.max(x - GH + PAD, 176 + 2 * PAD), h = top(maxD) + H + PAD + 140;
  const box = $('.mapwrap'), first = !box;
  const availW = (box ? box.clientWidth : card.clientWidth - 82), availH = box ? box.clientHeight : Math.max(320, innerHeight - 330);
  const fit = Math.min(1, Math.max(.4, Math.floor(Math.min(availW / w, availH / (h - 140)) * 20) / 20));
  zoomNow = zoom ?? Math.max(.6, fit);
  const path = ([x1, y1, x2, y2]) => { const m = (y1 + y2) / 2; return `<path d="M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}"/>`; };
  const node = n => {
    const st = `left:${n.cx - n.w / 2}px;top:${n.y}px;width:${n.w}px;height:${H}px`;
    if (n.t === 'leaf') return `<div class="mn leaf${n.c.ex ? ' ex' : ''}" draggable="true" data-card="${esc(n.c.id)}" style="${st}"><button type="button" class="mlink" data-id="${esc(n.c.id)}" title="${esc(n.c.title)}">${docSvg}<span>${exHl(n.c, esc(n.c.title))}</span></button></div>`;
    if (n.t === 'root') return `<div class="mn root" style="${st}"><span class="mname">Vocabolario</span><span class="ct">${n.n}</span><button type="button" class="more" data-act="new" data-key="" title="Nuova cartella al primo livello" aria-label="Nuova cartella al primo livello">+</button></div>`;
    const L = locate(S.root, n.key);
    return `<div class="mn folder${mapSel === n.key ? ' sel' : ''}" draggable="true" data-key="${esc(n.key)}" style="${st}">`
      + (n.more ? `<button type="button" class="chevb${n.open ? ' open' : ''}" data-mtoggle="${esc(n.key)}" aria-label="${n.open ? 'Chiudi' : 'Apri'} ${esc(n.node.name)}">${chev}</button>` : '<span class="chevb"></span>')
      + `<button type="button" class="mname" data-msel="${esc(n.key)}" title="${esc(pretty(n.key))}">${folderSvg}<span>${esc(n.node.name)}</span></button><span class="ct">${n.n}</span>`
      + `<button type="button" class="more" data-msel="${esc(n.key)}" aria-expanded="${mapSel === n.key}" aria-label="Azioni per ${esc(n.node.name)}">${dots}</button></div>`
      + (mapSel === n.key && L ? `<div class="macts" style="left:${n.cx - n.w / 2}px;top:${n.y + H + 4}px">${actions(n.key, L).replace('<div class="acts">', '<div class="acts">' + `<button type="button" data-filter="${esc(n.key)}">Vedi le schede</button>`).replace('↑ Su', '← Prima').replace('↓ Giù', 'Dopo →')}</div>` : '');
  };
  const sx = box?.scrollLeft || 0, sy = box?.scrollTop || 0;
  sheet.classList.add('wide');
  sheet.innerHTML = `<div class="maptop">
      <div class="listhead"><h2>Mappa</h2><span class="muted">${flat(S.root).length} cartelle · ${cards.length} schede</span></div>
      <div class="row2"><button type="button" class="sbtn" data-act="new" data-key="">+ Nuova cartella</button><button type="button" class="sbtn" id="map-open">Apri tutto</button><button type="button" class="sbtn" id="map-close">Chiudi tutto</button></div>
      <p class="help">Per muoverti trascina lo sfondo col mouse, oppure usa le frecce (della tastiera o qui in basso a destra). Trascina una cartella sopra un'altra per metterla dentro, sul bordo sinistro o destro per metterla prima o dopo; trascina una scheda su una cartella per spostarla. Con ⋯ le altre azioni. Poi «Salva su GitHub», in basso a sinistra.</p>
    </div>
    <div class="mapbox">
      <div class="mapwrap" tabindex="0" aria-label="Mappa del vocabolario"><div class="map" style="width:${w}px;height:${h}px;zoom:${zoomNow}">
        <svg class="medges" width="${w}" height="${h}" aria-hidden="true">${edges.map(path).join('')}</svg>
        ${nodes.map(node).join('')}
      </div></div>
      <div class="mapctl" role="group" aria-label="Spostamento e zoom">
        <div class="pad"><span></span><button type="button" data-pan="0,-1" aria-label="Su">↑</button><span></span><button type="button" data-pan="-1,0" aria-label="Sinistra">←</button><button type="button" data-pan="center" aria-label="Torna all'inizio" title="Torna all'inizio">•</button><button type="button" data-pan="1,0" aria-label="Destra">→</button><span></span><button type="button" data-pan="0,1" aria-label="Giù">↓</button><span></span></div>
        <div class="zm"><button type="button" data-zoom="-1" aria-label="Rimpicciolisci">−</button><span>${Math.round(zoomNow * 100)}%</span><button type="button" data-zoom="1" aria-label="Ingrandisci">+</button></div>
        <button type="button" class="fitb" data-zoom="fit" data-fit="${fit}">Adatta</button>
      </div>
    </div>`;
  const nw = $('.mapwrap');
  if (first) { const root = nodes.find(n => n.t === 'root'); nw.scrollLeft = Math.max(0, root.cx * zoomNow - nw.clientWidth / 2); nw.scrollTop = 0; }
  else { nw.scrollLeft = sx; nw.scrollTop = sy; }
  document.title = 'Mappa · Vocabolario matematico';
  for (const b of pane.querySelectorAll('.entry.cur')) b.classList.remove('cur');
}
// Spostarsi nella mappa: trascinando lo sfondo col mouse, con le frecce, con il trackpad (pizzico = zoom).
let pan = null;
document.addEventListener('pointerdown', e => {
  const wrap = e.target.closest('.mapwrap');
  if (!wrap || e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.mn,.macts')) return;
  const r = wrap.getBoundingClientRect(); if (e.clientX - r.left > wrap.clientWidth || e.clientY - r.top > wrap.clientHeight) return; // barre di scorrimento
  pan = { wrap, x: e.clientX, y: e.clientY, sl: wrap.scrollLeft, st: wrap.scrollTop };
  wrap.classList.add('panning'); e.preventDefault();
});
document.addEventListener('pointermove', e => { if (pan) { pan.wrap.scrollLeft = pan.sl - (e.clientX - pan.x); pan.wrap.scrollTop = pan.st - (e.clientY - pan.y); } });
document.addEventListener('pointerup', () => { if (pan) { pan.wrap.classList.remove('panning'); pan = null; } });
function panBy(dx, dy) { const w = $('.mapwrap'); if (w) w.scrollBy({ left: dx * 160, top: dy * 120, behavior: 'smooth' }); }
document.addEventListener('wheel', e => {
  if (!e.ctrlKey || !e.target.closest('.mapwrap')) return;
  e.preventDefault();
  zoom = Math.min(1.6, Math.max(.3, Math.round((zoomNow - Math.sign(e.deltaY) * .05) * 100) / 100)); store.set('vm.zoom', zoom); renderMap();
}, { passive: false });
function openMap() {
  if (location.hash !== '#mappa') location.hash = 'mappa'; else renderMap();
}

/* ================= trascinamento (cartelle a sinistra e mappa) ================= */
let drag = null;
const clearDrop = () => { for (const el of document.querySelectorAll('.drop-into,.drop-before,.drop-after')) el.classList.remove('drop-into', 'drop-before', 'drop-after'); };
function dropZone(e) {
  const rootEl = e.target.closest('.rootdrop,.mn.root'); if (rootEl) return { el: rootEl, pos: 'into', key: '' };
  let el, box;
  const row = e.target.closest('.frow');
  if (row) { el = row.parentElement; box = row; }
  else { el = box = e.target.closest('.mn.folder'); if (!el) return null; }
  const key = el.dataset.key;
  if (drag.type === 'card') return { el, pos: 'into', key };
  if (under(key, drag.key)) return null;
  const r = box.getBoundingClientRect(), f = row ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
  return { el, pos: f < .25 ? 'before' : f > .75 ? 'after' : 'into', key };
}
document.addEventListener('dragstart', e => {
  const inMap = !!e.target.closest('.map');
  if (!inMap && !(editing && e.target.closest('#pane'))) return;
  const f = e.target.closest('.frow[draggable],.mn.folder'), c = e.target.closest('.crow[draggable],.mn.leaf');
  if (f) drag = { type: 'folder', key: f.classList.contains('frow') ? f.parentElement.dataset.key : f.dataset.key, el: f.classList.contains('frow') ? f.parentElement : f };
  else if (c) drag = { type: 'card', id: c.dataset.card, el: c };
  else return;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', drag.key || drag.id);
  drag.el.classList.add('dragging');
});
document.addEventListener('dragend', () => { drag?.el?.classList.remove('dragging'); drag = null; clearDrop(); });
document.addEventListener('dragover', e => {
  if (!drag) return;
  const z = dropZone(e); clearDrop(); if (!z) return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move'; z.el.classList.add('drop-' + z.pos);
});
document.addEventListener('drop', e => {
  if (!drag) return;
  const z = dropZone(e); clearDrop(); if (!z) return;
  e.preventDefault();
  const d = drag; drag = null;
  if (z.key) { closed.delete(z.pos === 'into' ? z.key : parentKey(z.key)); store.set('vm.closed', [...closed]); }
  if (d.type === 'card') {
    if ((S.place[d.id] || '') !== z.key) commit({ op: 'card', id: d.id, to: z.key });
    return;
  }
  const same = 'Lì c\'è già una cartella con lo stesso nome.';
  mapSel = null;
  if (z.pos === 'into') commit({ op: 'move', path: d.key, to: z.key, before: null }, same);
  else {
    const to = parentKey(z.key), par = to ? nodeAt(S.root, to) : S.root;
    const sibs = par.kids.filter(k => norm(k.name) !== norm(nameOf(d.key)) || parentKey(d.key) !== to);
    const i = sibs.findIndex(k => norm(k.name) === norm(nameOf(z.key)));
    const before = z.pos === 'before' ? nameOf(z.key) : (sibs[i + 1]?.name || null);
    commit({ op: 'move', path: d.key, to, before }, same);
  }
});

/* ================= eventi ================= */
const isPhone = () => matchMedia('(max-width:760px)').matches;
function go(id) {
  if (decodeURIComponent(location.hash.slice(1)) === id) show(id); else location.hash = encodeURIComponent(id);
  if (isPhone()) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function toggleFolder(k, btn) {
  const f = btn.closest('.fold'), open = !f.classList.contains('open');
  if (open) closed.delete(k); else { closed.add(k); qhit?.open.delete(k); }
  store.set('vm.closed', [...closed]);
  f.classList.toggle('open', open); btn.setAttribute('aria-expanded', open);
}
document.addEventListener('click', e => {
  if (e.target.closest('dialog')) return;
  if (view === 'map' && mapSel != null && !e.target.closest('.macts,[data-msel]')) { mapSel = null; if (!e.target.closest('button')) { renderMap(); return; } }
  const t = e.target.closest('button');
  if (!t) {
    const tr = e.target.closest('tr[data-open]');
    if (tr && !e.target.closest('a')) go(tr.dataset.open);
    return;
  }
  if (t.dataset.toggle != null) toggleFolder(t.dataset.toggle, t);
  else if (t.dataset.mtoggle != null) { const k = t.dataset.mtoggle; if (closed.has(k)) closed.delete(k); else closed.add(k); store.set('vm.closed', [...closed]); renderMap(); }
  else if (t.dataset.msel != null) { mapSel = mapSel === t.dataset.msel ? null : t.dataset.msel; renderMap(); }
  else if (t.dataset.zoom) {
    zoom = t.dataset.zoom === 'fit' ? +t.dataset.fit : Math.min(1.6, Math.max(.3, Math.round((zoomNow + .1 * +t.dataset.zoom) * 10) / 10));
    store.set('vm.zoom', zoom); renderMap();
    if (t.dataset.zoom === 'fit') { const w = $('.mapwrap'); w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2; w.scrollTop = 0; }
  }
  else if (t.id === 'map-open') { closed.clear(); store.set('vm.closed', []); renderMap(); }
  else if (t.id === 'map-close') { for (const k of flat(S.root)) closed.add(k); store.set('vm.closed', [...closed]); renderMap(); }
  else if (t.id === 'map-show') openMap();
  else if (t.dataset.pan) { if (t.dataset.pan === 'center') { const w = $('.mapwrap'); const r = $('.mn.root'); w.scrollTo({ left: r.offsetLeft * zoomNow + r.offsetWidth * zoomNow / 2 - w.clientWidth / 2, top: 0, behavior: 'smooth' }); } else { const [dx, dy] = t.dataset.pan.split(',').map(Number); panBy(dx, dy); } }
  else if (t.dataset.edit) { const k = ['corretta', 'letterale'].find(x => store.get(draftKey(t.dataset.edit, x), null)); showEditor(t.dataset.edit, k || (ver === 'letterale' ? 'letterale' : 'corretta')); }
  else if (t.dataset.show) { ed = null; show(t.dataset.show); }
  else if (t.dataset.edver) { keepDraft(); showEditor(ed.id, t.dataset.edver); }
  else if (t.id === 'ed-save') saveCard(false);
  else if (t.id === 'ed-drop') { localStorage.removeItem(draftKey(ed.id, ed.v)); showEditor(ed.id, ed.v); }
  else if (t.id === 'ed-accept') { const b = $('#ed-body'); b.value = accept(b.value.replace(/[ \t]?\{>>[\s\S]+?<<\}/g, '')); renderPreview(); keepDraft(); }
  else if (t.dataset.filter != null) {
    q.value = ''; const k = t.dataset.filter;
    for (let p = k; p; p = parentKey(p)) closed.delete(p);
    store.set('vm.closed', [...closed]);
    if (mode !== 'tree') { mode = 'tree'; store.set('vm.mode', mode); renderPane(); }
    openList({ folder: k });
    if (isPhone()) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  else if (t.dataset.askmode) { askMode = t.dataset.askmode; store.set('vm.askmode', askMode); showAsk(); $('#ask-text').focus(); }
  else if (t.id === 'ask-go' || t.id === 'ask-copy') askGo(t.id === 'ask-go');
  else if (t.dataset.copy) copyText($('#' + t.dataset.copy).textContent).then(ok => toast(ok ? 'Copiato.' : 'Non riesco a copiare: selezionalo a mano.'));
  else if (t.dataset.tipo) { tipo = t.dataset.tipo; store.set('vm.tipo', tipo); renderList(); }
  else if (t.dataset.qdeep) { qdeep = t.dataset.qdeep === '1'; store.set('vm.qdeep', qdeep); setPh(); renderList(); }
  else if (t.dataset.movecard) moveCardDialog(t.dataset.movecard);
  else if (t.dataset.more != null) { menuOpen = menuOpen === t.dataset.more ? null : t.dataset.more; refresh(); }
  else if (t.dataset.act) folderAction(t.dataset.act, t.dataset.key || '');
  else if (t.dataset.tag) { q.value = ''; openList({ tag: t.dataset.tag }); }
  else if (t.dataset.id) go(t.dataset.id);
  else if (t.dataset.ver) { ver = t.dataset.ver; store.set('vm.v', ver); const st = card.scrollTop; show(cur); card.scrollTop = st; }
  else if (t.dataset.sort) { sort = sort.col === t.dataset.sort ? { col: sort.col, dir: -sort.dir } : { col: t.dataset.sort, dir: 1 }; renderList(); }
  else if (t.dataset.clear) {
    if (t.dataset.clear === 'q') q.value = ''; else if (t.dataset.clear === 'folder') filt.folder = null; else filt.tag = null;
    renderList(); if (mode === 'tree') renderTree();
  }
  else if (t.dataset.back) openList();
  else if (t.dataset.letter) pane.querySelector(`[data-g="${t.dataset.letter}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else if (t.id === 'tab-az' || t.id === 'tab-tree' || t.id === 'tab-map') {
    mode = t.id === 'tab-az' ? 'az' : t.id === 'tab-tree' ? 'tree' : 'map'; store.set('vm.mode', mode);
    if (mode === 'map') openMap(); renderPane();
  }
  else if (t.id === 'edit-start') { editing = true; menuOpen = null; renderPane(); }
  else if (t.id === 'edit-done') { editing = false; menuOpen = null; renderPane(); }
  else if (t.id === 'gh-btn') openGitHub(false);
  else if (t.id === 'save') save();
  else if (t.id === 'undo') { E.ops.pop(); saveMsg = ''; persist(); recompute(); refresh(); }
  else if (t.id === 'discard') {
    modal(`<div class="dh"><h2 id="dlg-title">Scartare tutte le modifiche?</h2><p>Le cartelle tornano come sono su GitHub. Le ${E.ops.length} modifiche non salvate si perdono.</p></div>${dlgFoot('Scarta')}`,
      () => { E.ops = []; saveMsg = ''; persist(); recompute(); refresh(); });
  }
});
q.addEventListener('input', () => { if (view !== 'list') openList(); else renderList(); card.scrollTop = 0; });
q.addEventListener('keydown', e => {
  if (e.key === 'Enter' && hits.length && q.value.trim()) go(hits[0].c.id);
  if (e.key === 'Escape') { q.value = ''; renderList(); }
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !dlg.open) { e.preventDefault(); q.focus(); }
  if (e.key === 'Escape' && view === 'map' && mapSel != null && !dlg.open) { mapSel = null; renderMap(); }
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (view === 'map' && arrows[e.key] && !dlg.open && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); panBy(...arrows[e.key]); }
});
function route() {
  ed = null;
  const h = decodeURIComponent(location.hash.slice(1));
  sheet.classList.toggle('wide', h === 'mappa');
  if (h === 'come-si-usa') showGuide(); else if (h === 'chiedi') showAsk(); else if (h === 'mappa') renderMap(); else if (h && byId[h]) show(h); else renderList();
  if (mode === 'map') renderMapRail();
}
/* barra a sinistra: chiusa = schermo intero; la scelta resta per le visite successive */
const app = $('.app'), railBtn = $('#rail-btn');
function setRail(off) {
  app.classList.toggle('railoff', off); store.set('vm.railoff', off);
  const t = off ? 'Apri la barra a sinistra' : 'Chiudi la barra a sinistra (schermo intero)';
  railBtn.title = t; railBtn.setAttribute('aria-label', t); railBtn.setAttribute('aria-expanded', String(!off));
}
setRail(store.get('vm.railoff', false));
setPh();
railBtn.addEventListener('click', () => setRail(!app.classList.contains('railoff')));
addEventListener('hashchange', route);
addEventListener('popstate', route);
addEventListener('storage', e => { if (e.key === 'vm.edits') { E = store.get('vm.edits', E); recompute(); refresh(); } });
$('#home').addEventListener('click', e => { e.preventDefault(); q.value = ''; filt = { folder: null, tag: null }; openList(); });

renderStats(); renderPane(); renderPending(); renderGhBtn(); route();
try { const t = sessionStorage.getItem('vm.toast'); if (t) { sessionStorage.removeItem('vm.toast'); toast(t); } } catch (e) {}
})();
