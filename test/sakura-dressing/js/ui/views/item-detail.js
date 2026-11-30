// Fiche détaillée d'un vêtement.

import { h, clear, fmtPrice, fmtDate, plural } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { items as itemRepo, wears as wearRepo, photos as photoRepo, looks as lookRepo, outfits as outfitRepo } from '../../data/repo.js';
import { openCutoutEditor } from '../components/cutout-editor.js';
import { lookCard } from './journal.js';
import { outfitCard } from './outfits.js';
import { itemIdsOf } from '../../domain/outfit.js';
import {
  CATEGORY_BY_KEY, STATUSES, SEASON_BY_KEY, CONDITION_BY_KEY, LEVELS, PHOTO_KINDS, COLORS, labelOf,
} from '../../domain/schema.js';
import { wearStats, compositionToString, missingFields, duplicateForColor, todayIso } from '../../domain/item.js';
import {
  pageHead, btn, iconBtn, toast, toastError, confirmDialog, sheet, colorDots, swatchPlaceholder, objectUrl, lightbox,
} from '../components/ui.js';
import { navigate } from '../../core/router.js';

const KIND_LABEL = Object.fromEntries(PHOTO_KINDS.map((k) => [k.key, k.label]));

async function gallery(item, reload) {
  const all = await photoRepo.forOwner(item.id);
  const ordered = item.photoIds.map((id) => all.find((p) => p.id === id)).filter(Boolean);
  const main = h('div.gallery-main');
  if (!ordered.length) { main.append(swatchPlaceholder(item)); main.style.cursor = 'default'; return h('div', main); }
  let current = ordered.find((p) => p.id === item.coverPhotoId) || ordered[0];
  const caption = h('div.small.muted', { style: { marginTop: '6px' } });
  const thumbs = h('div.gallery-thumbs');
  const show = (p) => {
    current = p;
    clear(main).append(h('img', { src: objectUrl(p.blob || p.thumb), alt: item.name }));
    caption.textContent = [KIND_LABEL[p.kind], p.cutout ? 'détourée ✓' : ''].filter(Boolean).join(' · ');
    refreshCut();
    [...thumbs.children].forEach((b) => b.classList.toggle('on', b.dataset.id === p.id));
  };
  main.addEventListener('click', () => lightbox(objectUrl(current.cutout || current.blob || current.thumb)));
  const cutBtn = btn('', async () => { if (await openCutoutEditor(current.id)) reload(); }, { small: true, iconName: 'scissors' });
  const refreshCut = () => { cutBtn.lastChild.textContent = current.cutout ? 'Modifier le détourage' : 'Détourer pour le mannequin'; };
  if (ordered.length > 1) {
    thumbs.append(...ordered.map((p) => h('button', { type: 'button', dataset: { id: p.id }, 'aria-label': KIND_LABEL[p.kind] || 'Photo', onclick: () => show(p) },
      h('img', { src: objectUrl(p.thumb || p.blob), alt: '' }))));
  }
  show(current);
  return h('div', main, h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, caption, cutBtn), thumbs);
}

function levelStars(n) {
  if (!n) return null;
  return '●'.repeat(n) + '○'.repeat(5 - n);
}

function kvRows(item) {
  const rows = [
    ['Marque', item.brand],
    ['Catégorie', [labelOf(CATEGORY_BY_KEY, item.category), item.subcategory].filter(Boolean).join(' · ')],
    ['Taille', item.size],
    ['Couleur', item.colorName || item.colors.primary.length ? h('span', item.colorName, ' ', colorDots([...item.colors.primary, ...item.colors.secondary])) : null],
    ['Motif', item.pattern],
    ['Coupe', item.fit],
    ['Détails', item.details],
    ['Composition', compositionToString(item.composition)],
    ['Fabriqué en', item.madeIn],
    ['Saisons', item.seasons.map((s) => SEASON_BY_KEY[s]?.label).join(', ')],
    ...LEVELS.map((l) => [l.label, levelStars(item[l.key])]),
    ['Styles', item.styles.join(', ')],
    ['Occasions', item.occasions.join(', ')],
    ['État', labelOf(CONDITION_BY_KEY, item.condition)],
    ['Prix initial', item.priceInitial !== null ? fmtPrice(item.priceInitial) : null],
    ['Prix payé', item.pricePaid !== null ? fmtPrice(item.pricePaid) : null],
    ["Date d'achat", item.purchaseDate ? fmtDate(item.purchaseDate) : null],
    ['Fiche produit', item.productUrl ? h('a', { href: item.productUrl, target: '_blank', rel: 'noopener noreferrer' }, 'Ouvrir le lien') : null],
    ['Ma note', levelStars(item.rating)],
    ['Entretien', item.care],
    ['Notes', item.notes],
    ['Tags', item.tags.join(', ')],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '');
  return h('dl.kv', rows.flatMap(([k, v]) => [h('dt', k), h('dd', { style: { whiteSpace: 'pre-line' } }, v)]));
}

async function askOtherDate() {
  return sheet((close) => {
    const input = h('input.input', { type: 'date', value: todayIso(), max: todayIso() });
    return [h('h2', 'Porté le…'), h('div.field', input),
      h('div.btn-row', { style: { justifyContent: 'flex-end' } },
        btn('Annuler', () => close(null)), btn('Enregistrer', () => close(input.value), { variant: 'primary' }))];
  });
}

async function askDuplicate(item) {
  return sheet((close) => {
    const name = h('input.input', { placeholder: 'ex. Camel', 'aria-label': 'Couleur commerciale' });
    const picked = new Set();
    const chips = h('div.chips', COLORS.map((c) => {
      const chip = h('button.chip', { type: 'button' }, h('span.dot', { style: { background: c.hex } }), c.label);
      chip.addEventListener('click', () => { picked.has(c.key) ? picked.delete(c.key) : picked.add(c.key); chip.classList.toggle('on'); });
      return chip;
    }));
    return [h('h2', `Dupliquer « ${item.name} »`),
      h('p.muted.small', 'La copie garde le modèle, la marque, la catégorie, la taille et la composition. Photos, prix payé et historique repartent de zéro.'),
      h('div.field', h('label', 'Couleur commerciale'), name),
      h('div.field', h('div.label', 'Famille de couleur'), chips),
      h('div.btn-row', { style: { justifyContent: 'flex-end' } },
        btn('Annuler', () => close(null)),
        btn('Créer la copie', () => close({ colorName: name.value.trim(), primary: [...picked] }), { variant: 'primary' }))];
  });
}

export async function itemDetailView({ id }) {
  const item = await itemRepo.get(id);
  if (!item) return h('div.view.empty', h('h2', 'Vêtement introuvable'), h('a', { href: '#/dressing' }, 'Retour au dressing'));
  const wears = (await wearRepo.forItem(id)).sort((a, b) => b.date.localeCompare(a.date));
  const [itemLooks, allOutfits] = await Promise.all([lookRepo.list(), outfitRepo.list()]);
  const looksWith = itemLooks.filter((l) => l.itemIds.includes(id)).sort((a, b) => b.date.localeCompare(a.date));
  const outfitsWith = allOutfits.filter((o) => itemIdsOf(o).includes(id));
  const outfitsById = new Map(allOutfits.map((o) => [o.id, o]));
  const st = wearStats(item, wears);
  const missing = missingFields(item);
  const reload = () => itemDetailView({ id }).then((v) => document.querySelector('.view')?.replaceWith(v));

  const favBtn = iconBtn(item.favorite ? 'heartFill' : 'heart', item.favorite ? 'Retirer des favoris' : 'Ajouter aux favoris', async () => {
    try { await itemRepo.patch(id, { favorite: !item.favorite }); reload(); } catch (e) { toastError(e); }
  }, { class: item.favorite ? 'on' : '' });

  const statusSel = h('select.select', { 'aria-label': 'Statut' }, STATUSES.map((s) => h('option', { value: s.key }, s.label)));
  statusSel.value = item.status;
  statusSel.addEventListener('change', async () => {
    try { await itemRepo.patch(id, { status: statusSel.value }); toast('Statut mis à jour.'); reload(); } catch (e) { toastError(e); }
  });

  const addWear = async (date) => {
    if (!date) return;
    try {
      const added = await wearRepo.add(id, date);
      toast(added ? `Port enregistré (${fmtDate(date)}).` : 'Déjà enregistré pour ce jour : un seul port par jour.');
      reload();
    } catch (e) { toastError(e); }
  };

  const cpw = st.costPerWear !== null ? fmtPrice(st.costPerWear) : '—';

  const wearList = h('ul.list', wears.slice(0, 30).map((w) => h('li',
    h('span', fmtDate(w.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })),
    w.source === 'look' && w.lookId
      ? h('a.small', { href: `#/looks/${encodeURIComponent(w.lookId)}` }, 'via un look')
      : iconBtn('trash', 'Supprimer ce port', async () => {
        if (await confirmDialog('Supprimer ce port ?', fmtDate(w.date), { ok: 'Supprimer', danger: true })) { await wearRepo.remove(w.id); reload(); }
      }))));

  return h('div.view',
    h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' } },
      iconBtn('back', 'Retour', () => history.length > 1 ? history.back() : navigate('/dressing'))),
    pageHead(item.name, [item.brand, labelOf(CATEGORY_BY_KEY, item.category)].filter(Boolean).join(' · '),
      favBtn,
      iconBtn('edit', 'Modifier', () => navigate(`/vetement/${encodeURIComponent(id)}/modifier`))),
    h('div.detail',
      await gallery(item, reload),
      h('div',
        h('div.btn-row', { style: { marginBottom: '14px' } },
          btn("Porté aujourd'hui", () => addWear(todayIso()), { variant: 'primary', iconName: 'check' }),
          btn('Autre date', async () => addWear(await askOtherDate()), { iconName: 'calendar' }),
          statusSel),
        h('div.stat-tiles', { style: { marginBottom: '16px' } },
          h('div.tile', h('div.v', st.count), h('div.l', plural(st.count, 'port') + (item.wearsBefore ? ` (dont ${item.wearsBefore} avant l'appli)` : ''))),
          h('div.tile', h('div.v', { style: { fontSize: '1.15rem' } }, st.lastWorn ? fmtDate(st.lastWorn, { day: 'numeric', month: 'short' }) : '—'), h('div.l', 'dernier port')),
          h('div.tile', h('div.v', { style: { fontSize: '1.15rem' } }, cpw), h('div.l', st.costPerWear !== null ? 'coût par port' : `coût par port : ${st.cpwReason}`))),
        missing.length ? h('p.small.muted', `À compléter : ${missing.join(', ')}. `, h('a', { href: `#/vetement/${encodeURIComponent(id)}/modifier` }, 'Compléter')) : null,
        h('div.btn-row', { style: { marginBottom: '14px' } },
          btn('Créer une tenue avec cette pièce', () => navigate(`/tenues/nouvelle?item=${encodeURIComponent(id)}`), { iconName: 'shirt', small: true })),
        h('section.card', kvRows(item)),
        looksWith.length ? h('section.section',
          h('div.section-head', h('h3', `Vue dans ${plural(looksWith.length, 'look')}`), h('a', { href: `#/journal?item=${encodeURIComponent(id)}` }, 'Tout voir')),
          h('div.scroller', looksWith.slice(0, 12).map((l) => lookCard(l, { outfitsById })))) : null,
        outfitsWith.length ? h('section.section',
          h('div.section-head', h('h3', `Dans ${plural(outfitsWith.length, 'tenue')}`)),
          h('div.scroller', outfitsWith.slice(0, 12).map((o) => outfitCard(o, new Map([[item.id, item]]))))) : null,
        h('section.section',
          h('div.section-head', h('h3', 'Historique de port'), h('span.small.muted', st.logged ? plural(st.logged, 'jour enregistré', 'jours enregistrés') : '')),
          wears.length ? wearList : h('p.muted.small', 'Aucun port enregistré dans l\'application.')),
        h('div.btn-row',
          btn('Dupliquer dans une autre couleur', async () => {
            const r = await askDuplicate(item);
            if (!r) return;
            try { const copy = await itemRepo.save(duplicateForColor(item, r)); toast('Copie créée.'); navigate(`/vetement/${encodeURIComponent(copy.id)}/modifier`); }
            catch (e) { toastError(e); }
          }, { iconName: 'copy' }),
          btn('Supprimer', async () => {
            if (await confirmDialog('Supprimer définitivement ?', `« ${item.name} », ses photos et son historique de port seront effacés de cet appareil. Pour le garder dans l'historique, choisis plutôt le statut « Archivé », « Vendu » ou « Retourné ».`, { ok: 'Supprimer', danger: true })) {
              try { await itemRepo.remove(id); toast('Vêtement supprimé.'); navigate('/dressing', { replace: true }); } catch (e) { toastError(e); }
            }
          }, { variant: 'danger', iconName: 'trash' })))));
}
