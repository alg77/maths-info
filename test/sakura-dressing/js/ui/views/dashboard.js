// Tableau de bord.

import { h, append, fmtPrice, fmtDayShort, plural, fmtDate } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { items as itemRepo, wears as wearRepo, settings, looks as lookRepo, outfits as outfitRepo, days as dayRepo } from '../../data/repo.js';
import { lookCard } from './journal.js';
import { fillPhoto, iconBtn } from '../components/ui.js';
import { newOutfitSheet } from './outfits.js';
import { buildWearIndex, summary, leastWorn, toRediscover, recentPurchases, favorites } from '../../domain/stats.js';
import { missingFields, todayIso, daysBetween } from '../../domain/item.js';
import { fetchForecast, WMO } from '../../services/weather.js';
import { itemCard, pageHead, btn, toastError, toast } from '../components/ui.js';
import { loadDemo } from '../../seed/seed-service.js';
import { navigate } from '../../core/router.js';

function greeting(name) {
  const hr = new Date().getHours();
  const base = hr < 5 ? 'Bonne nuit' : hr < 18 ? 'Bonjour' : 'Bonsoir';
  return name ? `${base} ${name}` : base;
}

function section(title, list, wearIndex, link) {
  if (!list.length) return null;
  return h('section.section',
    h('div.section-head', h('h2', title), link ? h('a', { href: link.href }, link.label) : null),
    h('div.scroller', list.map((it) => itemCard(it, { stats: wearIndex.get(it.id) }))));
}

function dayWeather(label, d) {
  const [txt, emo] = WMO[d.code] || ['—', '🌡️'];
  return h('div.day',
    h('div.small.muted', label),
    h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', margin: '4px 0' } },
      h('span.emoji', emo),
      h('span.t', `${Math.round(d.min)}° / ${Math.round(d.max)}°`)),
    h('div.small', txt),
    h('div.small.muted', `Ressenti ${Math.round(d.feelsMin)}° à ${Math.round(d.feelsMax)}°`),
    h('div.small.muted', [
      d.rainProb !== null ? `Pluie ${d.rainProb} %` : null,
      d.wind !== null ? `Vent ${Math.round(d.wind)} km/h` : null,
    ].filter(Boolean).join(' · ')));
}

async function weatherCard() {
  const loc = await settings.get('location');
  const card = h('section.card');
  if (!loc) {
    card.append(h('h3', 'Météo'),
      h('p.muted.small', 'Choisis ta ville dans les réglages pour afficher la météo du jour et du lendemain (Open-Meteo, sans compte).'),
      btn('Choisir ma ville', () => navigate('/reglages'), { small: true }));
    return card;
  }
  const render = (f, stale) => {
    card.replaceChildren(
      h('div.section-head', h('h3', `Météo · ${loc.name}`),
        f.current ? h('span.small.muted', `Actuellement ${Math.round(f.current.temp)}° (ressenti ${Math.round(f.current.feels)}°)`) : null),
      h('div.weather', dayWeather("Aujourd'hui", f.today), f.tomorrow ? dayWeather('Demain', f.tomorrow) : null),
      stale ? h('p.small.muted', { style: { marginBottom: 0 } }, `Hors ligne : prévision du ${fmtDate(f.fetchedAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.`) : null);
  };
  card.append(h('p.muted.small', 'Chargement de la météo…'));
  const cached = await settings.get('weatherCache');
  const fresh = cached && cached.locKey === `${loc.latitude},${loc.longitude}` && (Date.now() - Date.parse(cached.forecast.fetchedAt)) < 30 * 60e3 && cached.forecast.today.date === todayIso();
  if (fresh) { render(cached.forecast, false); return card; }
  fetchForecast(loc).then(async (f) => {
    render(f, false);
    await settings.set('weatherCache', { locKey: `${loc.latitude},${loc.longitude}`, forecast: f });
  }).catch((e) => {
    if (cached && cached.locKey === `${loc.latitude},${loc.longitude}`) render(cached.forecast, true);
    else card.replaceChildren(h('h3', 'Météo'), h('p.muted.small', `Météo indisponible : ${e.message}`));
  });
  return card;
}

function welcome() {
  return h('section.hero',
    h('div.brand-mark', 'Sakura Dressing'),
    h('h2', { style: { margin: '6px 0 10px' } }, 'Bienvenue dans ton dressing'),
    h('p', 'Tes données restent sur cet appareil (rien n\'est envoyé en ligne). Pense à faire des sauvegardes régulières depuis les réglages.'),
    h('div.btn-row',
      btn('Ajouter un premier vêtement', () => navigate('/ajouter'), { variant: 'primary', iconName: 'plus' }),
      btn('Charger les exemples', async () => {
        try { const n = await loadDemo(); toast(`${n.items} vêtements et ${n.wishlist} envies d'exemple ajoutés.`); }
        catch (e) { toastError(e); }
      }, { iconName: 'sparkle' }),
      btn('Restaurer une sauvegarde', () => navigate('/reglages'), { iconName: 'upload' })));
}

function plannedCard(outfit, today, wornToday) {
  if (!outfit) return null;
  const ph = h('a.mini-outfit', { href: `#/tenues/${encodeURIComponent(outfit.id)}` });
  if (outfit.previewPhotoId) fillPhoto(ph, outfit.previewPhotoId);
  return h('section.card.planned', { style: { marginBottom: '14px' } }, ph,
    h('div', h('div.small.muted', 'Prévu aujourd\'hui'), h('h3', outfit.name),
      wornToday ? h('p.small.muted', 'Look du jour enregistré ✓')
        : btn('Je la porte', () => navigate(`/looks/nouveau?outfit=${encodeURIComponent(outfit.id)}&date=${today}`), { small: true, variant: 'primary', iconName: 'check' })));
}

export async function dashboardView() {
  const [all, wears, userName, lastBackup, allLooks, allOutfits, todayDay] = await Promise.all([
    itemRepo.list(), wearRepo.list(), settings.get('userName', ''), settings.get('lastBackupAt'),
    lookRepo.list(), outfitRepo.list(), dayRepo.get(todayIso()),
  ]);
  const outfitsById = new Map(allOutfits.map((o) => [o.id, o]));
  const idx = buildWearIndex(all, wears);
  const s = summary(all, idx);
  const toComplete = all.filter((it) => missingFields(it).length >= 4).length;
  const today = todayIso();

  const view = h('div.view',
    pageHead(greeting(userName), fmtDayShort(today),
      iconBtn('calendar', 'Calendrier', () => navigate('/calendrier'), { class: 'mobile-only' }),
      iconBtn('bag', 'Mes envies', () => navigate('/envies'), { class: 'mobile-only' }),
      iconBtn('settings', 'Réglages', () => navigate('/reglages'), { class: 'mobile-only' })));

  if (!all.length) {
    view.append(welcome(), h('div', { style: { marginTop: '18px' } }, await weatherCard()));
    return view;
  }

  if (!lastBackup || daysBetween(lastBackup, today) >= 14) {
    view.append(h('div.notice', { style: { marginBottom: '16px' } },
      h('strong', 'Sauvegarde conseillée. '),
      lastBackup ? `Dernière sauvegarde le ${fmtDate(lastBackup)}. ` : 'Aucune sauvegarde pour le moment. ',
      h('a', { href: '#/reglages' }, 'Sauvegarder maintenant')));
  }

  append(view, [
    await weatherCard(),
    h('section.section',
      h('div.stat-tiles',
        h('a.tile', { href: '#/dressing', style: { textDecoration: 'none', color: 'inherit' } }, h('div.v', s.count), h('div.l', s.count > 1 ? 'pièces' : 'pièce')),
        h('div.tile', h('div.v', s.available), h('div.l', 'disponibles')),
        h('div.tile', h('div.v', s.neverWorn), h('div.l', 'sans port enregistré')),
        h('a.tile', { href: '#/dressing?incomplete=1', style: { textDecoration: 'none', color: 'inherit' } }, h('div.v', toComplete), h('div.l', 'fiches à compléter')),
        h('div.tile', h('div.v', s.pricedCount ? fmtPrice(s.totalPaid) : '—'),
          h('div.l', s.pricedCount ? `valeur payée (${plural(s.pricedCount, 'pièce renseignée', 'pièces renseignées')})` : 'valeur : prix à renseigner')))),
    plannedCard(outfitsById.get(todayDay?.plannedOutfitId), today, allLooks.some((l) => l.date === today)),
    h('div.btn-row',
      btn('Mon look du jour', () => navigate('/looks/nouveau'), { variant: 'primary', iconName: 'camera' }),
      btn('Composer une tenue', newOutfitSheet, { iconName: 'shirt' }),
      btn('Ajouter un vêtement', () => navigate('/ajouter'), { iconName: 'plus' })),
    allLooks.length ? h('section.section',
      h('div.section-head', h('h2', 'Derniers looks'), h('a', { href: '#/journal' }, 'Journal')),
      h('div.scroller', [...allLooks].sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 8).map((l) => lookCard(l, { outfitsById })))) : null,
    section('Peu portés', leastWorn(all, idx), idx, { href: '#/dressing?sort=least-worn', label: 'Tout voir' }),
    section('À redécouvrir', toRediscover(all, idx, { today }), idx, { href: '#/dressing?sort=last-worn', label: 'Tout voir' }),
    section('Achats récents', recentPurchases(all), idx),
    section('Favoris', favorites(all), idx, { href: '#/dressing?favorite=1', label: 'Tout voir' }),
  ]);
  return view;
}
