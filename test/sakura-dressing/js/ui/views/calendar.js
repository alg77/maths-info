// Calendrier vestimentaire : mois, semaine, journée.

import { h, clear, fmtDate, fmtDayShort, plural } from '../../core/dom.js';
import { looks as lookRepo, outfits as outfitRepo, days as dayRepo, items as itemRepo, wears as wearRepo, settings } from '../../data/repo.js';
import { todayIso } from '../../domain/item.js';
import { pageHead, btn, iconBtn, sheet, toast, fillPhoto, itemCard } from '../components/ui.js';
import { navigate, queryParams } from '../../core/router.js';
import { lookCard } from './journal.js';
import { weatherText } from './look.js';

const z = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const parse = (s) => new Date(`${s}T12:00:00`);
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const mondayOf = (s) => { const d = parse(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return iso(d); };
const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];

async function loadIndex() {
  const [looks, days, outfits] = await Promise.all([lookRepo.list(), dayRepo.list(), outfitRepo.list()]);
  const looksByDate = new Map();
  looks.forEach((l) => { if (!looksByDate.has(l.date)) looksByDate.set(l.date, []); looksByDate.get(l.date).push(l); });
  return { looksByDate, daysByDate: new Map(days.map((d) => [d.date, d])), outfitsById: new Map(outfits.map((o) => [o.id, o])) };
}

function dayThumb(date, idx) {
  const box = h('div.cal-thumb');
  const ls = idx.looksByDate.get(date) || [];
  const planned = idx.outfitsById.get(idx.daysByDate.get(date)?.plannedOutfitId);
  if (ls.length) {
    const l = ls[0];
    const pid = l.coverPhotoId || l.photoIds[0] || idx.outfitsById.get(l.outfitId)?.previewPhotoId;
    if (pid) fillPhoto(box, pid); else box.append(h('span.cal-dot'));
    box.classList.add('worn');
  } else if (planned) {
    if (planned.previewPhotoId) fillPhoto(box, planned.previewPhotoId);
    box.classList.add('planned');
  }
  return box;
}

export async function calendarView() {
  const q = queryParams();
  const today = todayIso();
  const view = q.get('v') === 'semaine' ? 'semaine' : 'mois';
  const ref = q.get('d') || today;
  const idx = await loadIndex();
  const go = (v, d) => navigate(`/calendrier?v=${v}&d=${d}`, { replace: true });

  let body, title, prev, next;
  if (view === 'mois') {
    const first = `${ref.slice(0, 7)}-01`;
    const start = mondayOf(first);
    const d0 = parse(first);
    title = d0.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const pm = new Date(d0); pm.setMonth(pm.getMonth() - 1);
    const nm = new Date(d0); nm.setMonth(nm.getMonth() + 1);
    prev = iso(pm); next = iso(nm);
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i);
      if (i >= 35 && d.slice(0, 7) !== ref.slice(0, 7)) break;
      cells.push(h('a.cal-cell', {
        href: `#/jour/${d}`,
        class: [d.slice(0, 7) !== ref.slice(0, 7) ? 'out' : '', d === today ? 'today' : ''].join(' '),
        'aria-label': fmtDayShort(d),
      }, h('span.cal-num', String(Number(d.slice(8)))), dayThumb(d, idx)));
    }
    body = h('div.cal-month', WEEKDAYS.map((w) => h('div.cal-wd', w)), cells);
  } else {
    const start = mondayOf(ref);
    title = `Semaine du ${fmtDate(start, { day: 'numeric', month: 'long' })}`;
    prev = addDays(start, -7); next = addDays(start, 7);
    body = h('div.cal-week', Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      const ls = idx.looksByDate.get(d) || [];
      const planned = idx.outfitsById.get(idx.daysByDate.get(d)?.plannedOutfitId);
      const day = idx.daysByDate.get(d);
      return h('a.cal-row', { href: `#/jour/${d}`, class: d === today ? 'today' : '' },
        dayThumb(d, idx),
        h('div', h('strong', fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' })),
          h('div.small.muted', ls.length ? `${plural(ls.length, 'look')} enregistré${ls.length > 1 ? 's' : ''}` : planned ? `Prévu : ${planned.name}` : 'Rien de prévu'),
          day?.events ? h('div.small', day.events) : null));
    }));
  }

  const toggle = h('div.chips',
    h('button.chip', { type: 'button', class: view === 'mois' ? 'on' : '', onclick: () => go('mois', ref) }, 'Mois'),
    h('button.chip', { type: 'button', class: view === 'semaine' ? 'on' : '', onclick: () => go('semaine', ref) }, 'Semaine'));

  return h('div.view',
    pageHead('Calendrier', 'Tenues prévues et looks portés',
      btn('Journal', () => navigate('/journal'), { small: true, iconName: 'book' }),
      btn("Aujourd'hui", () => navigate(`/jour/${today}`), { small: true, variant: 'primary' })),
    h('div.cal-head', iconBtn('back', 'Précédent', () => go(view, prev)), h('h2.cal-title', title),
      h('button.icon-btn.flip-x', { type: 'button', 'aria-label': 'Suivant', title: 'Suivant', onclick: () => go(view, next), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>' })),
    toggle,
    h('div.cal-legend.small.muted', h('span.leg.worn'), ' look porté ', h('span.leg.planned'), ' tenue prévue'),
    body);
}

export async function dayView({ date }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return h('div.view.empty', h('h2', 'Date invalide'));
  const [day, looksOn, outfits, items, wears] = await Promise.all([dayRepo.get(date), lookRepo.forDate(date), outfitRepo.list(), itemRepo.list(), wearRepo.list()]);
  const itemsById = new Map(items.map((i) => [i.id, i]));
  const outfitsById = new Map(outfits.map((o) => [o.id, o]));
  const planned = outfitsById.get(day?.plannedOutfitId);
  const reload = () => dayView({ date }).then((v) => document.querySelector('.view')?.replaceWith(v));
  const wornItems = [...new Set(wears.filter((w) => w.date === date).map((w) => w.itemId))].map((i) => itemsById.get(i)).filter(Boolean);

  let weather = null;
  if (date === todayIso()) {
    const c = await settings.get('weatherCache');
    if (c?.forecast?.today?.date === date) weather = c.forecast.today;
  }
  if (!weather && looksOn.find((l) => l.weather)) weather = looksOn.find((l) => l.weather).weather;

  const choosePlanned = async () => {
    if (!outfits.length) { toast('Compose d\'abord une tenue.'); navigate('/tenues'); return; }
    const pickedId = await sheet((close) => [
      h('h2', 'Tenue prévue'),
      h('div.palette-grid', { style: { maxHeight: '60dvh', overflowY: 'auto' } }, outfits.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).map((o) => {
        const ph = h('div.pal-ph');
        if (o.previewPhotoId) fillPhoto(ph, o.previewPhotoId);
        return h('button.pal-item', { type: 'button', onclick: () => close(o.id) }, ph, h('span.pal-name', o.name || 'Sans nom'));
      })),
      h('div.btn-row', { style: { justifyContent: 'flex-end', marginTop: '12px' } }, btn('Annuler', () => close(null)))]);
    if (pickedId) { await dayRepo.patch(date, { plannedOutfitId: pickedId }); reload(); }
  };

  const plannedBlock = planned
    ? h('div.planned',
      (() => { const ph = h('a.mini-outfit', { href: `#/tenues/${encodeURIComponent(planned.id)}` }); if (planned.previewPhotoId) fillPhoto(ph, planned.previewPhotoId); return ph; })(),
      h('div', h('strong', planned.name), h('div.btn-row', { style: { marginTop: '8px' } },
        btn('Je l\'ai portée', () => navigate(`/looks/nouveau?outfit=${encodeURIComponent(planned.id)}&date=${date}`), { small: true, variant: 'primary', iconName: 'check' }),
        btn('Changer', choosePlanned, { small: true }),
        btn('Retirer', async () => { await dayRepo.patch(date, { plannedOutfitId: null }); reload(); }, { small: true, variant: 'ghost' }))))
    : h('div', h('p.small.muted', 'Aucune tenue prévue.'), btn('Prévoir une tenue', choosePlanned, { small: true, iconName: 'calendar' }));

  const area = (key, label, ph) => {
    const t = h('textarea.input', { value: day?.[key] || '', placeholder: ph, style: { minHeight: '64px' } });
    t.addEventListener('change', async () => { await dayRepo.patch(date, { [key]: t.value }); toast('Enregistré.'); });
    return h('div.field', h('label', label), t);
  };

  return h('div.view',
    h('div', { style: { display: 'flex', gap: '8px', marginBottom: '8px' } },
      iconBtn('back', 'Jour précédent', () => navigate(`/jour/${addDays(date, -1)}`, { replace: true })),
      h('button.icon-btn', { type: 'button', 'aria-label': 'Jour suivant', onclick: () => navigate(`/jour/${addDays(date, 1)}`, { replace: true }), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>' }),
      btn('Calendrier', () => navigate(`/calendrier?v=mois&d=${date}`), { small: true, iconName: 'calendar' })),
    pageHead(fmtDayShort(date), weather ? weatherText(weather) : (date === todayIso() ? 'Météo : choisis ta ville dans les réglages' : null)),
    h('section.card', h('h3', { style: { marginBottom: '10px' } }, 'Tenue prévue'), plannedBlock),
    h('section.section',
      h('div.section-head', h('h2', 'Looks du jour'), btn('Ajouter mon look', () => navigate(`/looks/nouveau?date=${date}`), { small: true, variant: 'primary', iconName: 'camera' })),
      looksOn.length ? h('div.scroller', looksOn.map((l) => lookCard(l, { outfitsById }))) : h('p.small.muted', 'Aucun look enregistré ce jour.')),
    wornItems.length ? h('section.section', h('h3', { style: { marginBottom: '8px' } }, 'Pièces portées ce jour'), h('div.scroller', wornItems.map((it) => itemCard(it)))) : null,
    h('section.card',
      area('events', 'Activités et événements', 'ex. cours toute la journée, conseil de classe 4C, sortie scolaire'),
      area('notes', 'Notes', 'ex. salle B12 surchauffée, beaucoup marché')));
}
