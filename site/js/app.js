/* Dhahabu guest guide – guest app.
   Safety: all edited text is inserted with textContent (never innerHTML),
   and every link is checked before it is used. */
import { LANGS, makeT, pick } from './i18n.js';

// ---------- Page order (Back / Next follow this) ----------
const ALL_PAGES = [
  { id: 'welcome', icon: 'home' },     { id: 'hosts', icon: 'users' },
  { id: 'location', icon: 'pin' },
  { id: 'rules', icon: 'rules' },      { id: 'wifi', icon: 'wifi' },
  { id: 'checkin', icon: 'key' },      { id: 'payment', icon: 'wallet' },
  { id: 'contacts', icon: 'phone' },
  { id: 'see', icon: 'compass' },      { id: 'restaurants', icon: 'food' },
  { id: 'groceries', icon: 'basket' }, { id: 'services', icon: 'bell' },
  { id: 'checkout', icon: 'suitcase' },    { id: 'thanks', icon: 'heart' },
];
/* Pages guests can see: a page with no content yet (Extra Services) stays out of the menu. */
/* Pages that only appear once their content exists (Extra Services, Location, Payment). */
const OPTIONAL = ['services', 'location', 'payment'];
const shownPages = () => ALL_PAGES.filter(p => !OPTIONAL.includes(p.id) || (content && content[p.id]));
const hasIcon = n => typeof n === 'string' && /^[a-z]+$/.test(n) && !!document.getElementById('i-' + n);
// Draft preview: open the guide with ?draft to see unpublished content. Guests never see it.
const DRAFT = new URLSearchParams(location.search).has('draft');
const CONFIRM_RE = /(\[confirm[^\]]*\])/i;
const LANG_CODES = LANGS.map(l => l.code);

// ---------- Small helpers ----------
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: ignore */ } },
};
const $ = id => document.getElementById(id);

let lang = LANG_CODES.includes(store.get('guide.lang')) ? store.get('guide.lang') : null;
let t = makeT(lang || 'en');
let content = null;
let currentPage = 'welcome';
let rendered = false;   // first render done (used for focus handling)

/* Build DOM safely. Text children become text nodes, so HTML in content never runs. */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}
function icon(name, cls = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', ('icon ' + cls).trim());
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}
const tr = field => pick(field, lang || 'en');

/* One source for check-in/out times (property.checkInTime / checkOutTime, "HH:MM"),
   shown in the format of the language the text is written in. */
function fmtTime(hhmm, inLang) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
  if (!m) return '';
  const loc = !inLang || inLang === 'en' || inLang === 'sw' ? 'en-US' : inLang;   // sw: 12:00 PM avoids Swahili-time confusion
  try { return new Intl.DateTimeFormat(loc, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, +m[1], +m[2])); }
  catch { return hhmm; }
}
/* Translated content with {checkIn}/{checkOut} filled in. */
function fill(field) {
  const l = lang || 'en';
  const used = field && typeof field === 'object' && String(field[l] || '').trim() ? l : 'en';
  const p = content?.property || {};
  const hostPhone = (content?.hosts || []).map(x => x.whatsapp || x.phone).find(Boolean) || '';
  return tr(field).replace(/\{checkIn\}/g, fmtTime(p.checkInTime, used)).replace(/\{checkOut\}/g, fmtTime(p.checkOutTime, used))
    .replace(/\{hostPhone\}/g, hostPhone)
    .replace(/\{hostName\}/g, (content?.hosts || []).map(x => (x.name || '').trim()).find(Boolean) || p.hostedBy || '');
}
/* Text that highlights any "[confirm …]" note (these block publishing). */
function rich(s) {
  return String(s).split(CONFIRM_RE).filter(Boolean).map(part =>
    CONFIRM_RE.test(part) ? h('mark', { class: 'confirm-note' }, part) : part);
}

// ---------- Link checks ----------
function intlDigits(n) {
  let d = String(n || '').replace(/[^\d+]/g, '');
  if (/^0\d{9}$/.test(d)) d = '+254' + d.slice(1);   // Kenyan local format 07… → +2547…
  return d;
}
export function telHref(n) { const d = intlDigits(n); return /^\+?\d{6,15}$/.test(d) ? 'tel:' + d : null; }
export function waHref(n) { const d = intlDigits(n).replace(/\D/g, ''); return /^\d{8,15}$/.test(d) ? 'https://wa.me/' + d : null; }
export function httpsHref(u) { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch { return null; } }
function photoSrc(ref) {
  if (typeof ref !== 'string') return null;
  if (/^p_[a-z0-9]{6,40}$/.test(ref)) return 'api/photo/' + ref;        // uploaded photo (stage 2)
  if (/^img\/[\w\-/]+\.(jpe?g|png|webp)$/i.test(ref)) return ref;   // photo stored in the project (relative, works in any folder)
  return null;
}
const linkBtn = (href, cls, iconName, label, external) =>
  href ? h('a', { class: 'btn ' + cls, href, target: external ? '_blank' : null, rel: external ? 'noopener' : null }, icon(iconName), h('span', {}, label)) : null;

/* Photo with a matching placeholder if missing or broken. */
function photo(ref, alt, cls = '') {
  const box = h('div', { class: 'photo ' + cls });
  const placeholder = () => h('div', { class: 'placeholder' }, icon('camera'), h('span', {}, t('photoMissing')));
  const src = photoSrc(ref);
  if (!src) { box.append(placeholder()); return box; }
  const img = h('img', { src, alt, loading: 'lazy', decoding: 'async' });
  img.addEventListener('error', () => img.replaceWith(placeholder()), { once: true });
  box.append(img);
  return box;
}
const num = i => String(i).padStart(2, '0');
const ornament = (cls = '') => h('div', { class: ('ornament ' + cls).trim(), 'aria-hidden': 'true' }, h('span', {}));
const pageHead = (id, iconName) => {
  const i = shownPages().findIndex(p => p.id === id);
  return h('header', { class: 'page-head' },
    h('span', { class: 'icon-ring' }, icon(iconName)),
    h('p', { class: 'eyebrow', 'aria-hidden': 'true' }, `${num(i)} · ${num(shownPages().length - 1)}`),
    h('h1', {}, t(id)),
    ornament());
};
const empty = () => h('p', { class: 'card muted' }, t('emptyList'));
const text = (s, cls) => s ? h('p', { class: cls, style: 'white-space:pre-line' }, s) : null;

// ---------- Pages ----------
function viewWelcome() {
  const p = content.property || {};
  const name = (p.name || '').trim() || '[Property name]';
  const host = (p.hostedBy || '').trim();
  const heroSrc = photoSrc(p.heroPhoto);
  const hero = h('section', { class: 'hero' },
    h('div', { class: 'hero-media' },
      heroSrc ? h('img', { class: 'hero-img', src: heroSrc, alt: t('photoOf', { name }), fetchpriority: 'high', onerror: e => e.target.replaceWith(h('div', { class: 'ph-sunset' })) })
              : h('div', { class: 'ph-sunset', role: 'img', 'aria-label': t('photoMissing') })),
    h('div', { class: 'hero-text' },
      h('div', { class: 'karibu', lang: 'sw' }, t('karibu')),
      h('h1', {}, t('welcomeTo', { name })),
      ornament('light'),
      host ? h('p', { class: 'hosted' }, t('hostedBy', { host })) : null,
      h('span', { class: 'guide' }, t('yourGuide', { name }))),
    h('span', { class: 'scroll-cue', 'aria-hidden': 'true' }));
  const tiles = h('nav', { class: 'tiles', 'aria-label': t('menuTitle') },
    shownPages().slice(1).map((pg, i) => h('a', { class: 'tile', href: '#/' + pg.id, style: `--i:${i}` },
      h('span', { class: 'tile-top' }, h('span', { class: 'icon-ring' }, icon(pg.icon)), h('span', { class: 'tile-num', 'aria-hidden': 'true' }, num(i + 1))),
      h('span', { class: 'tile-label' }, t(pg.id)))));
  // "Did you know?": a fun fact about the region, a different one each visit
  const facts = (content.funFacts || []).filter(f => tr(f));
  let fi = facts.length ? Math.floor(Math.random() * facts.length) : 0;
  const factText = facts.length ? h('p', { class: 'fact-text', 'aria-live': 'polite' }, rich(tr(facts[fi]))) : null;
  const stay = facts.length ? h('section', { class: 'card fun-fact', 'aria-labelledby': 'ffh' },
    h('span', { class: 'icon-ring' }, icon('sparkle')),
    h('h2', { class: 'eyebrow', id: 'ffh' }, t('funFactTitle')),
    factText,
    facts.length > 1 ? h('button', { class: 'btn btn-outline btn-small', type: 'button',
      onclick: () => { fi = (fi + 1) % facts.length; factText.replaceChildren(...rich(tr(facts[fi]))); } }, icon('next', 'flip'), h('span', {}, t('anotherFact'))) : null) : null;
  return [hero, h('div', { class: 'page page-welcome' },
    stay,
    h('header', { class: 'section-head' }, h('p', { class: 'eyebrow' }, t('menuTitle')), ornament()),
    tiles,
    h('div', { class: 'love-note', 'aria-hidden': 'true' }, '♡'))];
}

/* Team numbers: the host profile uses the saved host number; others keep their own.
   Listing someone here never gives them edit access – editing is for approved hosts only. */
function teamNumber(p) {
  if (!p) return '';
  if (p.hostRef) { const x = (content.hosts || []).find(o => o.id === p.hostRef) || {}; return x.whatsapp || x.phone || ''; }
  return p.whatsapp || '';
}
const teamProfile = id => (content.team?.profiles || []).find(p => p.id === id);

function viewTeam(tm) {
  return h('div', { class: 'page' }, pageHead('hosts', 'users'),
    intro(tm.intro),
    tm.message ? (() => {                       // joint message from the host and the team
      const m = tm.message, wa = waHref(teamNumber(m));
      return h('section', { class: 'card team-message' },
        h('p', { class: 'eyebrow' }, tr(m.title)),
        h('p', { class: 'message' }, rich(fill(m.text))),
        tr(m.signoff) ? h('p', { class: 'signoff' }, '— ' + fill(m.signoff)) : null,
        null);
    })() : null,
    (tm.profiles || []).map(p => {
      const wa = waHref(teamNumber(p));
      const name = tr(p.title);
      return h('section', { class: 'card team-card' },
        photo(p.photo, t('photoOf', { name }), 'portrait'),
        h('h2', {}, name),
        tr(p.text) ? h('p', {}, rich(tr(p.text))) : null,
        wa ? linkBtn(wa, 'btn-primary btn-block', 'chat', tr(p.button) || t('whatsapp'), true)
           : (DRAFT ? h('p', { class: 'draft-placeholder' }, icon('chat'), h('span', {}, `${tr(p.button) || 'WhatsApp'}: number to be added`)) : null));
    }),
    tm.owners ? h('section', { class: 'owners' }, ornament(), h('h2', {}, tr(tm.owners.title)), tr(tm.owners.text) ? h('p', {}, rich(tr(tm.owners.text))) : null) : null,
    // Who's who: small role cards, no photos or extra buttons
    (tm.people || []).length ? h('section', { class: 'whos-who', 'aria-labelledby': 'wwh' },
      h('div', { class: 'section-title' }, h('h2', { id: 'wwh' }, tr(tm.peopleTitle))),
      h('ul', { class: 'people' }, tm.people.map(x => h('li', { class: 'person' },
        h('span', { class: 'icon-ring' }, icon(hasIcon(x.icon) ? x.icon : 'user')),
        h('div', { class: 'person-body' },
          h('p', { class: 'person-name' }, tr(x.name)),
          tr(x.role) ? h('p', { class: 'person-role' }, tr(x.role)) : null,
          tr(x.text) ? h('p', { class: 'person-text' }, rich(tr(x.text))) : null))))) : null);
}

function viewHosts() {
  if (content.team) return viewTeam(content.team);
  const hosts = content.hosts || [];
  return h('div', { class: 'page' }, hosts.length ? hosts.map(x => {
    const name = (x.name || '').trim() || t('yourHost');
    return h('section', { class: 'host' },
      photo(x.photo, t('photoOf', { name }), 'portrait'),
      h('p', { class: 'eyebrow' }, t('hosts')),
      h('h1', {}, name),
      ornament(),
      text(tr(x.bio), 'bio'),
      linkBtn(waHref(x.whatsapp), 'btn-primary btn-block', 'chat', t('chatWithHost'), true),
      telHref(x.phone) ? h('div', { class: 'btn-row one' }, linkBtn(telHref(x.phone), 'btn-outline', 'phone', t('call'))) : null);
  }) : [pageHead('hosts', 'users'), empty()]);
}

/* Small subheadings with short bullets – used by House Rules, Check-In, Check-Out, Wi-Fi, Things to See. */
const sectionList = sections => (sections || []).map(s => {
  const list = (s.items || []).length ? h(s.steps ? 'ol' : 'ul', { class: 'rule-list' + (s.steps ? ' steps' : '') }, s.items.map(it => h('li', {}, rich(fill(it))))) : null;
  const intro = tr(s.text) ? h('p', { class: 'card-text' }, rich(fill(s.text))) : null;
  // fold: a short expandable section inside a card (closed until tapped)
  if (s.fold) return h('details', { class: 'sub-fold' },
    h('summary', {}, h('span', {}, tr(s.heading)), icon('chev', 'chev')),
    h('div', { class: 'sub-body' }, intro, list));
  return [s.heading ? h('h3', { class: 'rule-sub' }, tr(s.heading)) : null, intro, list];
});
const credit = c => tr(c) ? h('p', { class: 'credit' }, rich(tr(c))) : null;

/* Expandable cards that open one at a time within their group. */
/* Map link from "lat,lng" coordinates (Google Maps). */
const mapHref = c => /^-?\d{1,2}(\.\d+)?,\s*-?\d{1,3}(\.\d+)?$/.test(c || '') ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.replace(/\s/g, ''))}` : null;

/* Buttons a card can carry; each appears only once its link or number is set. */
function cardActions(c) {
  const map = mapHref(c.map), site = httpsHref(c.website), tel = telHref(c.phone);
  const wa = waMsg(c.whatsapp, c.prefill);
  const who = c.contactName || '';
  const btns = [
    map ? linkBtn(map, 'btn-outline btn-block', 'pin', t('openMap'), true) : null,
    site ? linkBtn(site, 'btn-outline btn-block', 'globe', t('visitWebsite'), true) : null,
    tel ? linkBtn(tel, 'btn-primary btn-block', 'phone', t('call')) : null,
    wa ? linkBtn(wa, tel ? 'btn-dark btn-block' : 'btn-primary btn-block', 'chat', who ? t('messageName', { name: who }) : t('whatsapp'), true) : null,
    // extra links with their own labels, e.g. "Kitesurfing details"
    ...(c.links || []).map(l => httpsHref(l.url) ? linkBtn(httpsHref(l.url), 'btn-outline btn-block', 'globe', tr(l.label), true) : null),
    // hosts only, in draft preview: where the WhatsApp button will go
    DRAFT && 'whatsapp' in c && !wa ? h('p', { class: 'draft-placeholder' }, icon('chat'), h('span', {}, `${who ? t('messageName', { name: who }) : 'WhatsApp'}: number to be added`)) : null,
  ].filter(Boolean);
  return btns.length ? h('div', { class: 'card-actions' }, btns) : null;
}

function foldCard(c, group) {
  const { icon: ic, title, teaser, sections, credit: cr } = c;
  const d = h('details', { class: 'card rule-card', name: group, 'data-group': group },
    h('summary', {}, ic ? h('span', { class: 'icon-badge' }, icon(hasIcon(ic) ? ic : 'info')) : null,
      h('span', { class: 'label' }, tr(title), tr(teaser) ? h('small', { class: 'teaser' }, rich(tr(teaser))) : null), icon('chev', 'chev')),
    h('div', { class: 'body' },
      tr(c.text) ? h('p', { class: 'card-text' }, rich(fill(c.text))) : null,
      sectionList(sections),
      cardActions(c),
      tr(c.note) ? h('p', { class: 'card-note' }, icon('info'), h('span', {}, rich(tr(c.note)))) : null,
      credit(cr)));
  d.addEventListener('toggle', () => {
    if (d.open) document.querySelectorAll(`details.rule-card[data-group="${group}"][open]`).forEach(o => { if (o !== d) o.open = false; });
  });
  return d;
}
const ruleCard = card => foldCard(card, 'house-rules');

/* Dark panel with a short list (Key Rules, Going-out rules). */
const keyPanel = (title, items, iconName = 'star') => (items || []).length ? h('section', { class: 'key-rules' },
  h('div', { class: 'key-rules-head' }, icon(iconName), h('h2', {}, title)),
  h('ul', {}, items.map(k => h('li', {}, rich(fill(k)))))) : null;

/* "Call / WhatsApp your host" – first host with a phone number. */
function hostActions() {
  const x = (content.hosts || []).find(o => telHref(o.phone) || waHref(o.whatsapp));
  if (!x) return null;
  const tel = telHref(x.phone), wa = waHref(x.whatsapp);
  return h('section', { class: 'card host-card' },
    h('p', { class: 'role' }, t('yourHost')),
    tel ? h('p', { class: 'number' }, x.phone) : null,
    h('div', { class: 'btn-row' + (tel && wa ? '' : ' one') },
      linkBtn(tel, 'btn-primary', 'phone', t('call')),
      linkBtn(wa, 'btn-dark', 'chat', t('whatsapp'), true)));
}
const emergencyBtn = () => h('a', { class: 'btn btn-emergency btn-block', href: '#/contacts' }, icon('alert'), h('span', {}, t('emergency')));

function viewRules() {
  const r = content.rules;
  if (Array.isArray(r) || !r) {   // older content: simple title + text rules
    const rules = r || [];
    return h('div', { class: 'page' }, pageHead('rules', 'rules'),
      rules.length ? rules.map(x => h('details', { class: 'card' },
        h('summary', {}, h('span', { class: 'icon-badge' }, icon(hasIcon(x.icon) ? x.icon : 'info')),
          h('span', { class: 'label' }, tr(x.title)), icon('chev', 'chev')),
        h('div', { class: 'body' }, text(tr(x.body))))) : empty(),
      emergencyBtn());
  }
  return h('div', { class: 'page' }, pageHead('rules', 'rules'),
    tr(r.intro) ? h('p', { class: 'rules-intro' }, rich(fill(r.intro))) : null,
    keyPanel(t('keyRules'), r.keyRules),
    (r.cards || []).length ? h('div', { class: 'rule-cards' }, r.cards.map(ruleCard)) : empty(),
    r.ack ? rulesAck(r.ack) : null,
    h('div', { class: 'page-end' }, emergencyBtn()));
}

/* Guests confirm they have read the rules: opens WhatsApp to the host with the
   confirmation written out. Nothing is stored and nothing is sent automatically. */
function rulesAck(a) {
  const to = validEmail(a.email || '') ? a.email : '';      // optional: email instead of WhatsApp
  const hostWa = hostWhatsApp();
  if (!to && !hostWa) return null;
  const box = h('input', { type: 'checkbox', id: 'rules-ack' });          // never ticked by default
  const boxErr = h('p', { class: 'field-error', role: 'alert', hidden: true });
  const name = h('input', { type: 'text', maxlength: 80, autocomplete: 'name', required: true });
  const house = h('input', { type: 'text', maxlength: 60 });
  const fName = field(t('fName'), name, { required: true }), fHouse = field(tr(a.house), house);
  const status = h('div', {});
  const form = h('form', { class: 'guide-form', novalidate: true },
    h('div', { class: 'consent' }, h('label', { for: 'rules-ack' }, box, h('span', {}, tr(a.checkbox))), boxErr),
    fName, fHouse,
    h('button', { class: 'btn btn-primary btn-block', type: 'submit' }, icon('check'), h('span', {}, tr(a.button))), status);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const n = name.value.trim();
    boxErr.textContent = t('errConsent'); boxErr.hidden = box.checked;
    fName.showError(n ? '' : t('errRequired'));
    if (!box.checked) { box.focus(); return; }
    if (!n) { name.focus(); return; }
    const place = content.property?.name || 'guest guide';
    const when = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    const body = `House Rules confirmation – ${place}\n\nName: ${n}\n` +
      (house.value.trim() ? `House: ${house.value.trim()}\n` : '') +
      `Confirmed: ${when}\n"${pick(a.checkbox, 'en')}"\nGuide language: ${lang || 'en'}`;
    // Opens WhatsApp (or email, if set) with everything filled in; the guest taps send – nothing is sent automatically
    if (to) {
      const mail = `mailto:${to}?subject=${encodeURIComponent(`House Rules confirmation – ${place} – ${n}`)}&body=${encodeURIComponent(body)}`;
      const link = h('a', { href: mail, hidden: true }); document.body.append(link); link.click(); link.remove();
      status.replaceChildren(h('p', { class: 'form-status', role: 'status' }, icon('check'), h('span', {}, t('emailOpened'))));
    } else {
      window.open(`${hostWa}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
      status.replaceChildren(sentNote());
    }
  });
  return h('section', { class: 'card rules-ack' }, h('h2', {}, icon('check'), h('span', {}, tr(a.title))),
    tr(a.text) ? h('p', {}, tr(a.text)) : null, form);
}

function contactCard(c) {
  // "team": use the number saved on that team profile, so there is only one place to change it
  const teamNum = c.team ? teamNumber(teamProfile(c.team)) : null;
  const phones = (c.team ? [teamNum] : Array.isArray(c.phones) ? c.phones : [c.phone]).filter(n => telHref(n));
  const wa = waHref(c.team ? teamNum : c.whatsapp);
  if ((c.team || c.hideUntilNumber) && !phones.length && !wa) {   // no number yet: hidden from guests
    return DRAFT ? h('article', { class: 'card contact' }, h('h3', {}, tr(c.name)), tr(c.role) ? h('p', { class: 'role' }, tr(c.role)) : null,
      h('p', { class: 'draft-placeholder' }, icon('phone'), h('span', {}, 'Number to be added'))) : null;
  }
  return h('article', { class: 'card contact' },
    h('h3', {}, tr(c.name)),
    tr(c.role) ? h('p', { class: 'role' }, tr(c.role)) : null,
    phones.length ? h('ul', { class: 'phone-list' }, phones.map(n => h('li', {},
      h('span', { class: 'number' }, n),
      h('a', { class: 'btn btn-primary btn-small', href: telHref(n), 'aria-label': `${t('call')} ${n}` }, icon('phone'), h('span', {}, t('call'))))))
      : (wa ? null : h('p', { class: 'muted' }, t('emptyList'))),
    wa ? h('div', { class: 'btn-row one' }, linkBtn(wa, 'btn-dark', 'chat', t('whatsapp'), true)) : null);
}

function viewContacts() {
  const all = content.contacts || [];
  const normal = all.filter(c => !c.emergency).map(contactCard).filter(Boolean), urgent = all.filter(c => c.emergency);
  return h('div', { class: 'page' }, pageHead('contacts', 'phone'),
    h('div', { class: 'section-title' }, icon('users'), h('h2', {}, t('usefulContacts'))),
    normal.length ? normal : empty(),
    h('section', { class: 'emergency-zone', 'aria-labelledby': 'emh' },
      h('div', { class: 'section-title' }, icon('alert'), h('h2', { id: 'emh' }, t('emergency'))),
      h('p', {}, t('emergencyNote')),
      urgent.length ? urgent.map(contactCard) : empty()));
}

function viewComingSoon(pg) {
  return h('div', { class: 'page' }, pageHead(pg.id, pg.icon), h('p', { class: 'info-panel' }, t('comingSoon')));
}

const pageOf = id => ALL_PAGES.find(p => p.id === id);
const intro = f => tr(f) ? h('p', { class: 'rules-intro' }, rich(fill(f))) : null;
const sub = f => tr(f) ? h('p', { class: 'page-sub' }, rich(tr(f))) : null;

/* Check-In / Check-Out: the time comes from one property field, used everywhere. */
function viewTime(id, field, key) {
  const pg = pageOf(id), data = content[id];
  const time = fmtTime(content.property?.[field], lang);
  return h('div', { class: 'page' }, pageHead(id, pg.icon),
    time ? h('div', { class: 'card time-card' }, icon('clock'), h('p', {}, t(key, { time }))) : null,
    data ? [intro(data.intro), h('div', { class: 'card steps-card' }, sectionList(data.sections))]
         : h('p', { class: 'info-panel' }, t('comingSoon')),
    null);
}

function viewWifi() {
  const w = content.wifi;
  if (!w) return viewComingSoon(pageOf('wifi'));
  return h('div', { class: 'page' }, pageHead('wifi', 'wifi'),
    intro(w.intro),
    h('div', { class: 'card steps-card' }, sectionList(w.sections)),
    w.joke && tr(w.joke.text) ? h('aside', { class: 'card wifi-joke' }, h('span', { class: 'icon-ring' }, icon('sunset')),
      h('div', {}, h('h2', {}, tr(w.joke.title)), h('p', {}, rich(tr(w.joke.text))))) : null);
}

function viewSee() {
  const s = content.see;
  if (!s) return viewComingSoon(pageOf('see'));
  return h('div', { class: 'page' }, pageHead('see', 'compass'),
    sub(s.subtitle), intro(s.intro),
    h('div', { class: 'rule-cards' }, (s.places || []).filter(p => !p.hidden).map(p =>
      p.type === 'heading' ? h('div', { class: 'section-title' }, h('h2', {}, tr(p.title))) : foldCard(p, 'see'))),
    keyPanel(tr(s.goingOutTitle), s.goingOut, 'compass'));
}

function viewEat() {
  const e = content.restaurants;
  if (!e) return viewComingSoon(pageOf('restaurants'));
  return h('div', { class: 'page' }, pageHead('restaurants', 'food'),
    sub(e.subtitle),
    (e.groups || []).map(g => [
      h('div', { class: 'section-title' }, h('h2', {}, tr(g.heading))),
      (g.places || []).map(p => h('article', { class: 'card eat-card' },
        h('h3', {}, rich(tr(p.name))),
        tr(p.text) ? h('p', { class: 'eat-text' }, rich(tr(p.text))) : null,
        telHref(p.phone) ? h('div', { class: 'eat-phone' }, h('span', { class: 'number' }, p.phone),
          h('a', { class: 'btn btn-primary btn-small', href: telHref(p.phone), 'aria-label': `${t('call')} ${tr(p.name)} ${p.phone}` }, icon('phone'), h('span', {}, t('call')))) : null,
        credit(p.credit)))]),
    (e.notes || []).length ? h('div', { class: 'info-panel notes' }, h('ul', { class: 'rule-list' }, e.notes.map(n => h('li', {}, rich(tr(n)))))) : null);
}

/* WhatsApp link with an optional message the guest finishes and sends. */
const waMsg = (n, msg) => { const u = waHref(n); return u && msg ? `${u}?text=${encodeURIComponent(msg)}` : u; };
const hostWhatsApp = () => (content.hosts || []).map(x => waHref(x.whatsapp)).find(Boolean) || null;

/* Groceries: each button only appears once its link or number has been added. */
function groceryCard(o) {
  const shop = httpsHref(o.link);
  const list = waMsg(o.whatsapp, o.prefill);                 // the shop's own number – never the host's
  const call = telHref(o.phone);                             // optional shop phone number → Call button
  const host = o.askHost ? hostWhatsApp() : null;
  const r = o.rider || {}, rTel = telHref(r.phone), rWa = waHref(r.whatsapp);
  return h('article', { class: 'card grocery-card' },
    h('div', { class: 'grocery-head' }, h('span', { class: 'icon-badge' }, icon(hasIcon(o.icon) ? o.icon : 'basket')), h('h3', {}, tr(o.title))),
    tr(o.text) ? h('p', {}, rich(tr(o.text))) : null,
    shop ? linkBtn(shop, 'btn-primary btn-block', 'globe', t('shopOnline'), true) : null,
    list ? linkBtn(list, 'btn-primary btn-block', 'chat', t('sendList'), true) : null,
    call ? linkBtn(call, 'btn-outline btn-block', 'phone', t('call')) : null,
    // Placeholder for hosts in draft preview only; guests see nothing until the number is added
    DRAFT && 'whatsapp' in o && !list ? h('p', { class: 'draft-placeholder' }, icon('chat'), h('span', {}, `${t('sendList')}: WhatsApp number to be added`)) : null,
    DRAFT && 'link' in o && !shop ? h('p', { class: 'draft-placeholder' }, icon('globe'), h('span', {}, `${t('shopOnline')}: link to be added`)) : null,
    host ? linkBtn(host, 'btn-dark btn-block', 'chat', t('askHost'), true) : null,
    (rTel || rWa) ? h('div', { class: 'rider' },
      h('p', { class: 'role' }, t('riderContact')),
      tr(r.name) ? h('p', { class: 'rider-name' }, tr(r.name)) : null,
      rTel ? h('p', { class: 'number' }, r.phone) : null,
      h('div', { class: 'btn-row' + (rTel && rWa ? '' : ' one') },
        linkBtn(rTel, 'btn-outline', 'phone', t('call')), linkBtn(rWa, 'btn-outline', 'chat', t('whatsapp'), true))) : null);
}

function viewGroceries() {
  const g = content.groceries;
  if (!g || !Array.isArray(g.options)) return viewComingSoon(pageOf('groceries'));
  return h('div', { class: 'page' }, pageHead('groceries', 'basket'),
    intro(g.intro),
    g.options.map(groceryCard),
    tr(g.note) ? h('p', { class: 'info-panel grocery-note' }, icon('info'), h('span', {}, rich(tr(g.note)))) : null);
}

// ---------- Thank You page ----------
/* Forms never store anything and never send automatically: they open WhatsApp to the
   host with the message written out, and the guest decides whether to send it. */
let formSeq = 0;
function field(labelText, control, { required = false, hint = null } = {}) {
  const id = control.id || (control.id = 'f' + (++formSeq));
  const err = h('p', { class: 'field-error', id: id + '-err', role: 'alert', hidden: true });
  control.setAttribute('aria-describedby', [hint?.id, err.id].filter(Boolean).join(' '));
  if (required) control.setAttribute('aria-required', 'true');
  const wrap = h('div', { class: 'form-field' }, h('label', { for: id }, labelText), control, hint, err);
  wrap.showError = msg => { err.textContent = msg || ''; err.hidden = !msg; control.setAttribute('aria-invalid', msg ? 'true' : 'false'); };
  return wrap;
}
const sentNote = () => h('p', { class: 'form-status', role: 'status' }, icon('check'), h('span', {}, t('waOpened')));
const openWhatsApp = (url) => { window.open(url, '_blank', 'noopener'); };
const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

function recommendForm(th, hostWa) {
  const max = Number(th.recommendMax) > 0 ? Number(th.recommendMax) : 500;
  const text = h('textarea', { rows: 4, maxlength: max, required: true });
  const count = h('p', { class: 'char-count', id: 'rc-count', 'aria-live': 'polite' }, t('charsLeft', { n: max }));
  text.addEventListener('input', () => { count.textContent = t('charsLeft', { n: max - text.value.length }); });
  const name = h('input', { type: 'text', maxlength: 80, autocomplete: 'name' });
  const fText = field(t('fRecommendation'), text, { required: true, hint: count });
  const fName = field(t('fNameOptional'), name);
  const status = h('div', {});
  const form = h('form', { class: 'guide-form', novalidate: true }, fText, fName,
    h('button', { class: 'btn btn-primary btn-block', type: 'submit' }, icon('chat'), h('span', {}, t('sendRecommendation'))), status);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = text.value.trim();
    fText.showError(v ? '' : t('errRequired'));
    if (!v) { text.focus(); return; }
    const msg = `Guest recommendation – ${content.property?.name || 'guest guide'}\n\n${v.slice(0, max)}\n\nFrom: ${name.value.trim() || '(name not given)'}`;
    openWhatsApp(`${hostWa}?text=${encodeURIComponent(msg)}`);
    status.replaceChildren(sentNote());
  });
  return form;
}

function offersForm(th, hostWa) {
  const name = h('input', { type: 'text', maxlength: 80, autocomplete: 'name', required: true });
  const fName = field(t('fName'), name, { required: true });
  const radio = (val, label) => h('label', { class: 'radio' }, h('input', { type: 'radio', name: 'offer-method', value: val }), h('span', {}, label));
  const methods = h('fieldset', { class: 'form-field radio-row' }, h('legend', {}, t('fMethod')), radio('email', t('fEmail')), radio('whatsapp', 'WhatsApp'));
  const methodErr = h('p', { class: 'field-error', role: 'alert', hidden: true }); methods.append(methodErr);
  const email = h('input', { type: 'email', maxlength: 120, autocomplete: 'email', inputmode: 'email' });
  const phone = h('input', { type: 'tel', maxlength: 20, autocomplete: 'tel', inputmode: 'tel', placeholder: '+254…' });
  const fEmail = field(t('fEmailAddr'), email, { required: true }), fPhone = field(t('fWaNumber'), phone, { required: true });
  fEmail.hidden = fPhone.hidden = true;                       // only the matching field is shown
  const method = () => methods.querySelector('input:checked')?.value || '';
  methods.addEventListener('change', () => { fEmail.hidden = method() !== 'email'; fPhone.hidden = method() !== 'whatsapp'; methodErr.hidden = true; });
  const box = h('input', { type: 'checkbox', id: 'offer-consent' });   // never ticked by default
  const consentErr = h('p', { class: 'field-error', role: 'alert', hidden: true });
  const consent = h('div', { class: 'consent' }, h('label', { for: 'offer-consent' }, box, h('span', {}, tr(th.consent))), consentErr);
  const status = h('div', {});
  const form = h('form', { class: 'guide-form', novalidate: true }, fName, methods, fEmail, fPhone, consent,
    h('button', { class: 'btn btn-dark btn-block', type: 'submit' }, icon('check'), h('span', {}, t('keepUpdated'))),
    tr(th.withdraw) ? h('p', { class: 'withdraw' }, rich(fill(th.withdraw))) : null, status);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const m = method(), n = name.value.trim(), em = email.value.trim(), ph = phone.value.trim();
    const errs = [];
    fName.showError(n ? '' : t('errRequired')); if (!n) errs.push(name);
    methodErr.textContent = t('errRequired'); methodErr.hidden = !!m; if (!m) errs.push(methods.querySelector('input'));
    fEmail.showError(m === 'email' && !validEmail(em) ? t('errEmail') : ''); if (m === 'email' && !validEmail(em)) errs.push(email);
    fPhone.showError(m === 'whatsapp' && !waHref(ph) ? t('errPhone') : ''); if (m === 'whatsapp' && !waHref(ph)) errs.push(phone);
    consentErr.textContent = t('errConsent'); consentErr.hidden = box.checked; if (!box.checked) errs.push(box);
    if (errs.length) { errs[0].focus(); return; }
    const when = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    const msg = `Future offers sign-up – ${content.property?.name || 'guest guide'}\nName: ${n}\nContact by: ${m === 'email' ? 'Email' : 'WhatsApp'}\n` +
      `${m === 'email' ? 'Email: ' + em : 'WhatsApp: ' + ph}\nConsent given ${when}: "${pick(th.consent, 'en')}"\nGuide language: ${lang || 'en'}`;
    openWhatsApp(`${hostWa}?text=${encodeURIComponent(msg)}`);
    status.replaceChildren(sentNote());
  });
  return form;
}

function viewThanks() {
  const th = content.thanks;
  if (!th) return viewComingSoon(pageOf('thanks'));
  const host = (content.hosts || []).map(x => (x.name || '').trim()).find(Boolean) || (content.property?.hostedBy || '').trim();
  const hostWa = hostWhatsApp(), review = httpsHref(th.reviewLink), src = photoSrc(th.photo);
  const section = (title, ...kids) => h('section', { class: 'card thanks-card' }, h('h2', {}, tr(title)), ...kids);
  return [
    src ? h('div', { class: 'thanks-photo' }, h('img', { src, alt: '', decoding: 'async' })) : null,
    h('div', { class: 'page page-thanks' }, pageHead('thanks', 'heart'),
      h('section', { class: 'card thanks-card thanks-message' },
        h('p', { class: 'eyebrow' }, tr(th.messageTitle)),
        h('h2', {}, tr(th.heading)),
        h('p', { class: 'message' }, rich(fill(th.message))),
        tr(th.signoff) ? h('p', { class: 'signoff' }, '— ' + fill(th.signoff))
                       : (host ? h('p', { class: 'signoff' }, '— ' + host) : null)),
      section(th.reviewTitle, h('p', {}, tr(th.reviewText)),
        // Optional: the button appears only if a review link is ever added
        review ? linkBtn(review, 'btn-primary btn-block', 'star', t('leaveReview'), true) : null),
      hostWa ? section(th.recommendTitle, h('p', {}, tr(th.recommendText)), h('p', { class: 'muted small' }, tr(th.recommendPrivate)), recommendForm(th, hostWa)) : null,
      hostWa ? section(th.offersTitle, h('p', {}, tr(th.offersText)), h('p', { class: 'muted small' }, tr(th.offersOptional)), offersForm(th, hostWa)) : null)].filter(Boolean);
}

/* Extra Services: each service has a Request button (WhatsApp to the host, message ready to send). */
function viewServices() {
  const sv = content.services;
  if (!sv || !Array.isArray(sv.items)) return viewComingSoon(pageOf('services'));
  const hostWa = hostWhatsApp();
  return h('div', { class: 'page' }, pageHead('services', 'bell'),
    intro(sv.intro),
    sv.items.map(it => {
      const name = tr(it.title);
      const req = hostWa ? `${hostWa}?text=${encodeURIComponent(`Hello, I would like to request: ${pick(it.title, 'en')}`)}` : null;
      const tt = it.timetable;
      return h('article', { class: 'card grocery-card service-card' },
        h('div', { class: 'grocery-head' }, h('span', { class: 'icon-badge' }, icon(hasIcon(it.icon) ? it.icon : 'bell')), h('h3', {}, name)),
        tr(it.text) ? h('p', {}, rich(fill(it.text))) : null,
        tt && (tt.rows || []).length ? h('div', { class: 'timetable-wrap' },
          h('table', { class: 'timetable' },
            h('caption', {}, h('span', { class: 'cap' }, icon('clock'), h('span', {}, tr(tt.title)))),
            h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('ttRoute')), h('th', { scope: 'col' }, t('ttDays')), h('th', { scope: 'col' }, t('ttTimes')))),
            h('tbody', {}, tt.rows.map(r => h('tr', {},
              h('th', { scope: 'row' }, rich(tr(r.route))), h('td', {}, rich(tr(r.days))), h('td', {}, rich(tr(r.times)))))))) : null,
        req ? linkBtn(req, 'btn-primary btn-block', 'chat', `${t('requestService')}: ${name}`, true) : null);
    }),
    tr(sv.note) ? h('p', { class: 'info-panel grocery-note' }, icon('info'), h('span', {}, rich(tr(sv.note)))) : null);
}

// ---------- Location page ----------
/* The map is a Google Maps embed (no API key). "mapQuery" is coordinates ("-3.17,40.12")
   or a place name; property.mapUrl (a Google Maps share link) is used for the Open button. */
function viewLocation() {
  const L = content.location;
  if (!L) return viewComingSoon(pageOf('location'));
  const name = content.property?.name || '';
  const q = String(L.mapQuery || '').trim();
  const qOk = q && !CONFIRM_RE.test(q);
  const enc = encodeURIComponent(q);
  const openUrl = httpsHref(content.property?.mapUrl) || (qOk ? `https://www.google.com/maps/search/?api=1&query=${enc}` : null);
  const dirUrl = qOk ? `https://www.google.com/maps/dir/?api=1&destination=${enc}` : null;
  const map = qOk ? (navigator.onLine
    ? h('div', { class: 'card map-card' }, h('iframe', { class: 'map-frame', src: `https://www.google.com/maps?q=${enc}&z=${Number(L.zoom) || 16}&output=embed`,
        title: t('mapOf', { name }), loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', allowfullscreen: '' }))
    : h('p', { class: 'info-panel' }, icon('offline'), h('span', {}, ' ' + t('mapOffline'))))
    : (DRAFT ? h('p', { class: 'draft-placeholder' }, icon('pin'), h('span', {}, 'Map: add the Google Maps location (mapQuery)')) : null);
  return h('div', { class: 'page' }, pageHead('location', 'pin'),
    intro(L.intro),
    map,
    tr(L.address) ? h('section', { class: 'card address-card' },
      h('p', { class: 'role' }, t('address')),
      h('p', { class: 'address', style: 'white-space:pre-line' }, rich(fill(L.address))),
      h('div', { class: 'btn-row' + (openUrl && dirUrl ? '' : ' one') },
        linkBtn(openUrl, 'btn-primary', 'pin', t('openInMaps'), true),
        linkBtn(dirUrl, 'btn-dark', 'car', t('directions'), true))) : null,
    (L.sections || []).length ? h('div', { class: 'card steps-card' }, sectionList(L.sections)) : null,
    tr(L.note) ? h('p', { class: 'info-panel grocery-note' }, icon('info'), h('span', {}, rich(fill(L.note)))) : null);
}

// ---------- Payment page ----------
/* Each method (M-Pesa, bank…) lists label/value rows with a Copy button.
   Nothing is paid or stored here: the confirm button only opens WhatsApp to the host. */
function copyBtn(value, label) {
  const lbl = h('span', {}, t('copy'));
  return h('button', { class: 'btn btn-outline btn-small copy-btn', type: 'button', 'aria-label': t('copyLabel', { label }),
    onclick: async () => {
      try { await navigator.clipboard.writeText(value); }
      catch { const ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = value; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); }
      lbl.textContent = t('copied'); setTimeout(() => { lbl.textContent = t('copy'); }, 2000);
    } }, icon('check'), lbl);
}
function payMethod(m) {
  const rows = (m.details || []).filter(d => tr(d.label) && String(d.value || '').trim());
  return h('article', { class: 'card pay-card' },
    h('div', { class: 'grocery-head' }, h('span', { class: 'icon-badge' }, icon(hasIcon(m.icon) ? m.icon : 'wallet')), h('h3', {}, tr(m.title))),
    tr(m.text) ? h('p', {}, rich(fill(m.text))) : null,
    rows.length ? h('dl', { class: 'pay-details' }, rows.map(d => {
      const v = String(d.value).trim(), lab = tr(d.label), confirm = CONFIRM_RE.test(v);
      return h('div', { class: 'pay-row' },
        h('dt', {}, lab),
        h('dd', {}, h('span', { class: 'pay-value' }, confirm ? rich(v) : v), d.copy === false || confirm ? null : copyBtn(v, lab)));
    })) : null,
    (m.steps || []).length ? h('ol', { class: 'pay-steps' }, m.steps.map(s => h('li', {}, rich(fill(s))))) : null);
}
function viewPayment() {
  const P = content.payment;
  if (!P) return viewComingSoon(pageOf('payment'));
  const wa = hostWhatsApp();
  const msg = `Payment for my stay at ${content.property?.name || 'the property'}\nName: \nAmount paid: \nPayment reference (M-Pesa code / bank ref): `;
  return h('div', { class: 'page' }, pageHead('payment', 'wallet'),
    intro(P.intro),
    (P.methods || []).filter(m => !m.hidden).map(payMethod),
    wa && P.confirmByWhatsApp !== false ? h('section', { class: 'card pay-confirm' },
      linkBtn(`${wa}?text=${encodeURIComponent(msg)}`, 'btn-primary btn-block', 'chat', t('sendPayment'), true),
      h('p', { class: 'muted small' }, t('sendPaymentHint'))) : null,
    tr(P.note) ? h('p', { class: 'info-panel grocery-note' }, icon('info'), h('span', {}, rich(fill(P.note)))) : null);
}

const VIEWS = { welcome: viewWelcome, hosts: viewHosts, rules: viewRules, contacts: viewContacts,
  wifi: viewWifi, see: viewSee, restaurants: viewEat, groceries: viewGroceries, services: viewServices, thanks: viewThanks,
  location: viewLocation, payment: viewPayment,
  checkin: () => viewTime('checkin', 'checkInTime', 'checkInTime'),
  checkout: () => viewTime('checkout', 'checkOutTime', 'checkOutTime') };

/* Banner shown only in draft preview: unpublished, notes to confirm, translation status. */
function draftBanner() {
  // count each note once (in the English source text), not once per language
  const notes = (JSON.stringify(content).match(/"en":"(?:[^"\\]|\\.)*\[confirm/gi) || []).length;
  const review = content.translationStatus?.[lang || 'en'] === 'needs-review';
  return h('div', { class: 'draft-banner', role: 'status' },
    h('strong', {}, t('draftPreview')),
    notes ? h('span', {}, t('confirmNotes', { n: notes })) : null,
    review ? h('span', {}, t('needsReview')) : null);
}

// ---------- Rendering and navigation ----------
function render({ keepScroll = false } = {}) {
  const pg = shownPages().find(p => p.id === currentPage) || shownPages()[0];
  const view = (VIEWS[pg.id] || (() => viewComingSoon(pg)))();
  const app = $('app');
  app.replaceChildren(...(DRAFT ? [draftBanner()] : []), ...[view].flat());
  app.classList.remove('fade-in'); void app.offsetWidth; app.classList.add('fade-in');
  if (!keepScroll) {
    window.scrollTo(0, 0);
    // screen readers: move focus to the new page's heading (not on first load)
    if (rendered) { const h1 = app.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
  }
  rendered = true;

  const name = content.property?.name || '';
  document.title = pg.id === 'welcome' ? name || 'Guest Guide' : `${t(pg.id)} · ${name}`;
  $('topTitle').textContent = t(pg.id);
  $('topbar').classList.toggle('on-hero', pg.id === 'welcome');

  const i = shownPages().indexOf(pg);
  const labels = { navBack: t('back'), navMenu: t('menu'), navHelp: t('help'), navNext: t('next') };
  for (const [id, label] of Object.entries(labels)) $(id).querySelector('span').textContent = label;
  $('navBack').classList.toggle('invisible', i === 0);
  $('navBack').disabled = i === 0;
  $('navNext').classList.toggle('invisible', i === shownPages().length - 1);
  $('navNext').disabled = i === shownPages().length - 1;
  // say where Back / Next go (e.g. "Next: House Rules")
  if (shownPages()[i - 1]) $('navBack').setAttribute('aria-label', `${t('back')}: ${t(shownPages()[i - 1].id)}`);
  if (shownPages()[i + 1]) $('navNext').setAttribute('aria-label', `${t('next')}: ${t(shownPages()[i + 1].id)}`);
  $('langBtnLabel').textContent = (lang || 'en').toUpperCase();
  $('a11yBtn').setAttribute('aria-label', t('accessibility'));
  $('skipLink').textContent = t('skipToContent');
  $('langBtn').setAttribute('aria-label', t('language'));
}

function go(id) { location.hash = '#/' + id; }
function onRoute() {
  const id = location.hash.replace(/^#\/?/, '');
  currentPage = shownPages().some(p => p.id === id) ? id : 'welcome';
  render();
}
function step(d) {
  const i = shownPages().findIndex(p => p.id === currentPage) + d;
  if (shownPages()[i]) go(shownPages()[i].id);
}

function setLang(code) {
  lang = LANG_CODES.includes(code) ? code : 'en';
  store.set('guide.lang', lang);
  t = makeT(lang);
  const meta = LANGS.find(l => l.code === lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = meta.rtl ? 'rtl' : 'ltr';
  if (content) render({ keepScroll: true });   // same page, new language
}

// ---------- Bottom sheets (language picker and menu) ----------
function openSheet(titleText, body, { dismissable = true, cls = '' } = {}) {
  const opener = document.activeElement;
  const close = () => { sheet.remove(); document.removeEventListener('keydown', onKey); opener?.focus?.(); };
  const onKey = e => { if (e.key === 'Escape' && dismissable) close(); };
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'sheetTitle',
      onclick: e => { if (e.target === sheet && dismissable) close(); } },
    h('div', { class: 'sheet-panel ' + cls },
      h('div', { class: 'sheet-head' }, h('h2', { id: 'sheetTitle' }, titleText),
        dismissable ? h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('close'), onclick: close }, icon('close')) : null),
      body(close)));
  document.addEventListener('keydown', onKey);
  $('sheetRoot').replaceChildren(sheet);
  sheet.querySelector('button, a')?.focus();
}

/* ---------- Accessibility: text size, high contrast, reduced motion (saved on this phone only) ---------- */
let a11y = (() => { try { return { size: 'n', contrast: false, motion: false, ...JSON.parse(store.get('guide.a11y') || '{}') }; } catch { return { size: 'n', contrast: false, motion: false }; } })();
function applyA11y() {
  const root = document.documentElement;
  root.dataset.size = ['n', 'l', 'xl'].includes(a11y.size) ? a11y.size : 'n';
  root.classList.toggle('hc', !!a11y.contrast);
  root.classList.toggle('rm', !!a11y.motion);
  store.set('guide.a11y', JSON.stringify(a11y));
}
function openA11y() {
  openSheet(t('accessibility'), () => {
    const sizeBtn = (v, label, cls) => h('button', { type: 'button', class: 'seg ' + cls, 'aria-pressed': String(a11y.size === v),
      onclick: e => { a11y.size = v; applyA11y(); e.currentTarget.parentElement.querySelectorAll('.seg').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, label);
    const sw = (key, label) => h('button', { type: 'button', role: 'switch', class: 'switch', 'aria-checked': String(!!a11y[key]),
      onclick: e => { a11y[key] = !a11y[key]; applyA11y(); e.currentTarget.setAttribute('aria-checked', String(a11y[key])); } },
      h('span', { class: 'switch-label' }, label), h('span', { class: 'switch-track', 'aria-hidden': 'true' }, h('span', { class: 'switch-knob' })));
    return h('div', { class: 'a11y-panel' },
      h('p', { class: 'a11y-label', id: 'tsz' }, t('textSize')),
      h('div', { class: 'segmented', role: 'group', 'aria-labelledby': 'tsz' },
        sizeBtn('n', t('sizeNormal'), 's-n'), sizeBtn('l', t('sizeLarge'), 's-l'), sizeBtn('xl', t('sizeXL'), 's-xl')),
      sw('contrast', t('highContrast')),
      sw('motion', t('reduceMotion')));
  });
}

function openLanguages(firstRun = false) {
  openSheet(t('chooseLanguage'), close => h('div', {},
    firstRun ? h('p', { class: 'karibu', lang: 'sw' }, 'Karibu') : null,
    h('ul', { class: 'choice-list lang-grid' }, LANGS.map(l => h('li', {},
      h('button', { class: 'choice', type: 'button', lang: l.code, dir: l.rtl ? 'rtl' : 'ltr',
        'aria-current': l.code === (lang || '') ? 'true' : null,
        onclick: () => { setLang(l.code); close(); } }, l.name))))),
  { dismissable: !firstRun, cls: firstRun ? 'first-run' : '' });
}

function openMenu() {
  openSheet(t('menuTitle'), close => h('ul', { class: 'choice-list' }, shownPages().map(pg => h('li', {},
    h('a', { class: 'choice', href: '#/' + pg.id, 'aria-current': pg.id === currentPage ? 'true' : null, onclick: close },
      icon(pg.icon), h('span', {}, t(pg.id)))))));
}

// ---------- Content loading ----------
async function loadContent() {
  // Published content from the server (stage 2); the starter file is the fallback.
  // Relative paths, so the guide works at a site root or in a sub-folder (e.g. GitHub Pages)
  const urls = DRAFT ? ['content/draft.json', 'content/default.json'] : ['api/content', 'content/default.json'];
  for (const url of urls) {
    try {
      // cache: 'no-cache' – always check with the server, so a browser never shows an old saved copy
      const r = await fetch(url, { headers: { accept: 'application/json' }, cache: 'no-cache' });
      if (r.ok && (r.headers.get('content-type') || '').includes('json')) return await r.json();
    } catch { /* try next */ }
  }
  throw new Error('content');
}

async function start() {
  $('langBtn').addEventListener('click', () => openLanguages(false));
  $('a11yBtn').addEventListener('click', openA11y);
  // Skip link: jump straight to the page content (without changing the page)
  $('skipLink').addEventListener('click', e => { e.preventDefault(); const m = $('app'); const t1 = m.querySelector('h1') || m; t1.setAttribute('tabindex', '-1'); t1.focus(); });
  $('navBack').addEventListener('click', () => step(-1));
  $('navNext').addEventListener('click', () => step(1));
  $('navMenu').addEventListener('click', openMenu);
  $('navHelp').addEventListener('click', () => go('contacts'));
  window.addEventListener('hashchange', onRoute);

  if (!lang) {   // first visit: guess from the phone, then ask
    const guess = (navigator.language || 'en').slice(0, 2);
    t = makeT(LANG_CODES.includes(guess) ? guess : 'en');
  } else setLang(lang);

  try { content = await loadContent(); }
  catch {
    $('app').replaceChildren(h('div', { class: 'notice', role: 'alert' }, t('loadError'), ' ',
      h('button', { class: 'btn btn-primary btn-small', type: 'button', onclick: () => location.reload() }, t('retry'))));
    return;
  }
  onRoute();
  if (!lang) openLanguages(true);
  enableSwipe();
  window.addEventListener('offline', () => toast(t('offlineNote'), 'offline'));
  window.addEventListener('online', () => toast(t('onlineNote'), 'wifi'));
  watchSlowWifi();
}

/* Swipe left/right to go to the next/previous page (reversed for right-to-left languages).
   Ignored on form fields, open sheets and mostly-vertical scrolls. */
function enableSwipe() {
  let x0 = null, y0 = 0, t0 = 0;
  document.addEventListener('touchstart', e => {
    const tg = e.target;
    if (e.touches.length !== 1 || tg.closest('input, textarea, select, .sheet')) { x0 = null; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - t0 > 700) return;
    const rtl = document.documentElement.dir === 'rtl';
    step((dx < 0) !== rtl ? 1 : -1);
  }, { passive: true });
}

/* When the connection is very slow, show the Wi-Fi joke once per visit. */
function watchSlowWifi() {
  const c = navigator.connection;
  if (!c) return;                                    // iPhone/Safari: the joke stays on the Wi-Fi page only
  let shown = false;
  const check = () => {
    const slow = ['slow-2g', '2g'].includes(c.effectiveType) || (c.downlink > 0 && c.downlink < 0.4);
    const joke = content?.wifi?.joke;
    if (slow && !shown && joke && tr(joke.text) && navigator.onLine) { shown = true; toast(tr(joke.text), 'sunset', 9000); }
  };
  c.addEventListener?.('change', check);
  setTimeout(check, 2500);
}

/* Small notice at the bottom (offline / back online). */
function toast(msg, iconName, ms = 3800) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, icon(iconName), h('span', {}, msg));
  document.body.append(el);
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 600);
}

applyA11y();
start();

// Offline: cache the guide after the first full load (see /sw.js).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ }));
}
