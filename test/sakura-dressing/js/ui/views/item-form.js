// Formulaire d'ajout / modification d'un vêtement (ajout rapide, enrichissement progressif).

import { h, clear } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { items as itemRepo, photos as photoRepo, ValidationError } from '../../data/repo.js';
import {
  CATEGORIES, STATUSES, SEASONS, CONDITIONS, LEVELS, COLORS, PHOTO_KINDS,
  STYLE_SUGGESTIONS, OCCASION_SUGGESTIONS, MATERIAL_SUGGESTIONS,
} from '../../domain/schema.js';
import { normalizeItem, validateItem } from '../../domain/item.js';
import { parseFileName } from '../../domain/naming.js';
import { CATEGORY_BY_KEY } from '../../domain/schema.js';
import { processImage } from '../../services/images.js';
import { pageHead, btn, iconBtn, toast, toastError, objectUrl, pickFiles, confirmDialog } from '../components/ui.js';
import { navigate } from '../../core/router.js';

/* ---------- Petits constructeurs de champs liés à l'état ---------- */
function field(label, control, hint) {
  return h('div.field', h('label', label), control, hint ? h('div.hint', hint) : null);
}

function textInput(state, key, attrs = {}) {
  const el = h('input.input', { type: 'text', value: state[key] ?? '', dataset: { key }, ...attrs });
  el.addEventListener('input', () => { state[key] = el.value; });
  return el;
}

function numberInput(state, key, attrs = {}) {
  const el = h('input.input', { type: 'text', inputmode: 'decimal', value: state[key] ?? '', ...attrs });
  el.addEventListener('input', () => { state[key] = el.value; });
  return el;
}

function selectInput(state, key, options, emptyLabel = '—') {
  const el = h('select.input', { dataset: { key } }, emptyLabel !== null ? h('option', { value: '' }, emptyLabel) : null,
    options.map((o) => h('option', { value: o.key }, o.label)));
  el.value = state[key] ?? '';
  el.addEventListener('change', () => { state[key] = el.value || null; });
  return el;
}

function textArea(state, key, attrs = {}) {
  const el = h('textarea.input', { value: state[key] ?? '', ...attrs });
  el.addEventListener('input', () => { state[key] = el.value; });
  return el;
}

function multiChips(state, key, options) {
  const set = new Set(state[key] || []);
  return h('div.chips', options.map((o) => {
    const c = h('button.chip', { type: 'button', class: set.has(o.key) ? 'on' : '' }, o.label);
    c.addEventListener('click', () => {
      set.has(o.key) ? set.delete(o.key) : set.add(o.key);
      c.classList.toggle('on');
      state[key] = [...set];
    });
    return c;
  }));
}

/** Liste libre (styles, occasions, tags) : saisie séparée par des virgules + suggestions. */
function tagInput(state, key, suggestions = []) {
  const el = h('input.input', { type: 'text', value: (state[key] || []).join(', '), placeholder: 'Séparer par des virgules' });
  const sync = () => { state[key] = el.value.split(',').map((s) => s.trim()).filter(Boolean); };
  el.addEventListener('input', sync);
  const sugg = h('div.chips', { style: { marginTop: '6px' } }, suggestions.map((s) => h('button.chip', {
    type: 'button',
    onclick: () => {
      sync();
      if (!state[key].includes(s)) { state[key] = [...state[key], s]; el.value = state[key].join(', '); }
    },
  }, '+ ' + s)));
  return h('div', el, suggestions.length ? sugg : null);
}

function levelInput(state, key) {
  const wrap = h('div.level');
  const render = () => {
    clear(wrap);
    for (let n = 1; n <= 5; n++) {
      wrap.append(h('button', { type: 'button', class: state[key] === n ? 'on' : '', 'aria-label': `${n} sur 5`, onclick: () => { state[key] = n; render(); } }, String(n)));
    }
    wrap.append(h('button.clear', { type: 'button', onclick: () => { state[key] = null; render(); } }, state[key] ? 'Effacer' : 'Non renseigné'));
  };
  render();
  return wrap;
}

/** Couleurs : 1er appui = principale, 2e = secondaire, 3e = aucune. */
function colorPicker(state) {
  let primary = new Set(state.colors.primary);
  let secondary = new Set(state.colors.secondary);
  const wrap = h('div.chips.color-picker');
  wrap.refresh = () => { primary = new Set(state.colors.primary); secondary = new Set(state.colors.secondary); render(); };
  const render = () => {
    clear(wrap);
    for (const c of COLORS) {
      const role = primary.has(c.key) ? 1 : secondary.has(c.key) ? 2 : 0;
      wrap.append(h('button.chip', {
        type: 'button', class: role ? 'on' : '', title: role === 1 ? 'Principale' : role === 2 ? 'Secondaire' : '',
        style: role === 2 ? { borderStyle: 'dashed' } : {},
        onclick: () => {
          if (role === 0) primary.add(c.key);
          else if (role === 1) { primary.delete(c.key); secondary.add(c.key); }
          else secondary.delete(c.key);
          state.colors = { primary: [...primary], secondary: [...secondary] };
          render();
        },
      }, h('span.dot', { style: { background: c.hex } }), c.label, role === 2 ? ' (2nd)' : ''));
    }
  };
  render();
  return wrap;
}

function compositionEditor(state) {
  const wrap = h('div');
  const dl = h('datalist#materials', MATERIAL_SUGGESTIONS.map((m) => h('option', { value: m })));
  const total = h('div.hint');
  const render = () => {
    clear(wrap);
    state.composition.forEach((c, i) => {
      const mat = h('input.input', { type: 'text', value: c.material, list: 'materials', placeholder: 'matière', 'aria-label': 'Matière' });
      mat.addEventListener('input', () => { c.material = mat.value; });
      const pct = h('input.input', { type: 'text', inputmode: 'decimal', value: c.percent ?? '', placeholder: '%', 'aria-label': 'Pourcentage' });
      pct.addEventListener('input', () => { c.percent = pct.value; updateTotal(); });
      wrap.append(h('div.comp-row', mat, pct, iconBtn('close', 'Retirer', () => { state.composition.splice(i, 1); render(); })));
    });
    wrap.append(btn('Ajouter une matière', () => { state.composition.push({ material: '', percent: '' }); render(); }, { small: true, iconName: 'plus' }), total, dl);
    updateTotal();
  };
  const updateTotal = () => {
    const sum = state.composition.reduce((s, c) => s + (parseFloat(String(c.percent).replace(',', '.')) || 0), 0);
    total.textContent = sum ? `Total : ${sum} %${Math.round(sum) !== 100 ? ' (incomplet ou à vérifier)' : ''}` : 'Pourcentage facultatif si inconnu.';
  };
  render();
  return wrap;
}

/* ---------- Photos ---------- */
export function photoManager(photoState, { kinds = PHOTO_KINDS, defaultKind = 'perso', onAdded = null } = {}) {
  const strip = h('div.photo-strip');
  const status = h('div.hint');
  const addFiles = async (capture) => {
    const files = await pickFiles({ accept: 'image/*', multiple: !capture, capture });
    if (files.length && onAdded) onAdded(files);
    for (const f of files) {
      status.textContent = `Traitement de ${f.name || 'la photo'}…`;
      try {
        const processed = await processImage(f);
        const tempId = 'tmp-' + Math.random().toString(36).slice(2);
        photoState.entries.push({ id: tempId, kind: defaultKind, url: objectUrl(processed.thumb), pending: processed });
        if (!photoState.cover) photoState.cover = tempId;
      } catch (e) { toastError(e); }
    }
    status.textContent = '';
    render();
  };
  const render = () => {
    clear(strip);
    photoState.entries.forEach((p, i) => {
      const kind = h('select', { 'aria-label': 'Type de photo' }, kinds.map((k) => h('option', { value: k.key }, k.label)));
      kind.value = p.kind;
      kind.addEventListener('change', () => { p.kind = kind.value; p.kindChanged = true; });
      strip.append(h('div.photo-tile', { class: photoState.cover === p.id ? 'cover' : '' },
        h('img', { src: p.url, alt: '' }),
        kind,
        h('div.tools',
          h('button', { type: 'button', title: 'Photo principale', 'aria-label': 'Définir comme photo principale', html: icon(photoState.cover === p.id ? 'coverStar' : 'star'), onclick: () => { photoState.cover = p.id; render(); } }),
          i > 0 ? h('button', { type: 'button', title: 'Déplacer avant', 'aria-label': 'Déplacer avant', html: icon('back'), onclick: () => { photoState.entries.splice(i - 1, 0, ...photoState.entries.splice(i, 1)); render(); } }) : h('span'),
          h('button', { type: 'button', title: 'Retirer', 'aria-label': 'Retirer la photo', html: icon('trash'), onclick: () => {
            const [removed] = photoState.entries.splice(i, 1);
            if (!removed.pending) photoState.removed.push(removed.id);
            if (photoState.cover === removed.id) photoState.cover = photoState.entries[0]?.id || null;
            render();
          } }))));
    });
    strip.append(
      h('button.photo-add', { type: 'button', onclick: () => addFiles(null) }, h('span', { html: icon('images') }), 'Galerie / fichiers'),
      h('button.photo-add', { type: 'button', onclick: () => addFiles('environment') }, h('span', { html: icon('camera') }), 'Appareil photo'));
  };
  render();
  return h('div', strip, status, h('div.hint', 'Photos compressées sur ton appareil (1600 px max) + miniature. Rien n\'est envoyé en ligne.'));
}

export async function loadPhotoState(item) {
  const recs = await photoRepo.forOwner(item.id);
  const entries = item.photoIds.map((id) => recs.find((r) => r.id === id)).filter(Boolean)
    .map((r) => ({ id: r.id, kind: r.kind || 'perso', url: objectUrl(r.thumb || r.blob) }));
  return { entries, removed: [], cover: item.coverPhotoId || entries[0]?.id || null };
}

export async function persistPhotos(ownerType, ownerId, photoState) {
  for (const id of photoState.removed) await photoRepo.remove(id);
  const ids = [];
  let cover = null;
  for (const p of photoState.entries) {
    let id = p.id;
    if (p.pending) {
      const saved = await photoRepo.add({ ownerType, ownerId, kind: p.kind, ...p.pending });
      id = saved.id;
    } else if (p.kindChanged) await photoRepo.setKind(id, p.kind);
    ids.push(id);
    if (photoState.cover === p.id) cover = id;
  }
  return { photoIds: ids, coverPhotoId: cover || ids[0] || null };
}

/* ---------- Vue ---------- */
export async function itemFormView({ id } = {}) {
  const existing = id ? await itemRepo.get(id) : null;
  if (id && !existing) return h('div.view.empty', h('h2', 'Vêtement introuvable'));
  const base = existing || normalizeItem({ wearHistoryComplete: true });
  // Copie de travail (les nombres restent en texte pendant la saisie).
  const state = structuredClone(base);
  const photoState = await loadPhotoState(base);
  const errorsBox = h('div');
  let dirty = false;

  const group = (title, open, ...children) => h('details.group', { open }, h('summary', title), h('div.inner', children));

  const form = h('form', { novalidate: true },
    errorsBox,
    group('Photos', true,
      h('p.hint', { style: { marginTop: 0 } }, 'Astuce : nomme tes photos marque_type_modèle_couleur (ex. sézane_jupe_peter_taupe.png) pour pré-remplir la fiche. Pour le mannequin, préfère une photo « seule » sur fond uni.'),
      photoManager(photoState, { onAdded: prefillFromFile })),
    group('Essentiel', true,
      field('Nom du modèle *', textInput(state, 'name', { placeholder: 'ex. Othello', autocomplete: 'off', required: true })),
      h('div.row2',
        field('Marque', textInput(state, 'brand', { list: 'brands', placeholder: 'ex. Sézane' })),
        field('Taille', textInput(state, 'size', { placeholder: 'ex. S, 36, 37' }))),
      h('datalist#brands', ['Sézane', 'Uniqlo', 'Monoprix', 'Maison 123', 'Balzac Paris', 'Mango', 'Sœur', 'Calzedonia'].map((b) => h('option', { value: b }))),
      h('div.row2',
        field('Catégorie', selectInput(state, 'category', CATEGORIES)),
        field('Sous-catégorie', textInput(state, 'subcategory', { placeholder: 'ex. cardigan court' }))),
      field('Couleur commerciale exacte', textInput(state, 'colorName', { placeholder: 'ex. Bois de rose foncé' })),
      h('div.field', h('div.label', 'Familles de couleur'), h('div.hint', '1 appui : principale · 2 appuis : secondaire · 3 appuis : retirer'), colorPicker(state))),
    group('Achat', false,
      h('div.row2',
        field('Prix initial (€)', numberInput(state, 'priceInitial', { placeholder: 'ex. 135' })),
        field('Prix payé (€)', numberInput(state, 'pricePaid', { placeholder: 'ex. 108' }))),
      h('div.row2',
        field("Date d'achat", h('input.input', { type: 'date', value: state.purchaseDate || '', oninput: (e) => { state.purchaseDate = e.target.value || null; } })),
        field('Pays de fabrication', textInput(state, 'madeIn'))),
      field('Lien vers la fiche produit', textInput(state, 'productUrl', { type: 'url', placeholder: 'https://…', inputmode: 'url' }))),
    group('Matière et caractéristiques', false,
      h('div.field', h('div.label', 'Composition'), compositionEditor(state)),
      h('div.row2',
        field('Motif', textInput(state, 'pattern', { placeholder: 'ex. tartan, uni, pied-de-poule' })),
        field('Coupe', textInput(state, 'fit', { placeholder: 'ex. trapèze, ajustée' }))),
      field('Détails décoratifs', textInput(state, 'details', { placeholder: 'ex. boutons bijoux, col Claudine, broderies' })),
      h('div.field', h('div.label', 'Saisons'), multiChips(state, 'seasons', SEASONS)),
      ...LEVELS.map((l) => h('div.field', h('div.label', l.label), levelInput(state, l.key))),
      field('Styles', tagInput(state, 'styles', STYLE_SUGGESTIONS)),
      field('Occasions', tagInput(state, 'occasions', OCCASION_SUGGESTIONS))),
    group('Suivi', false,
      h('div.row2',
        field('Statut', selectInput(state, 'status', STATUSES, null)),
        field('État', selectInput(state, 'condition', CONDITIONS))),
      field('Ports avant l\'application', numberInput(state, 'wearsBefore', { placeholder: '0' }), 'Estimation facultative des ports passés.'),
      h('label.check', h('input', { type: 'checkbox', checked: state.wearHistoryComplete, onchange: (e) => { state.wearHistoryComplete = e.target.checked; } }),
        h('span', 'Historique de port complet', h('div.hint', 'Coche si tous les ports sont connus (vêtement neuf ou estimation fiable). Sinon, le coût par port n\'est pas affiché pour ne pas être trompeur.'))),
      h('div.field', h('div.label', 'Ma note'), levelInput(state, 'rating')),
      h('label.check', h('input', { type: 'checkbox', checked: state.favorite, onchange: (e) => { state.favorite = e.target.checked; } }), 'Favori')),
    group('Notes et entretien', false,
      field("Consignes d'entretien (étiquette)", textArea(state, 'care', { placeholder: 'ex. lavage main 30 °C, séchage à plat' })),
      field('Notes personnelles', textArea(state, 'notes')),
      field('Tags', tagInput(state, 'tags'))),
    h('div.form-actions',
      btn('Annuler', () => cancel()),
      btn(existing ? 'Enregistrer' : 'Ajouter au dressing', null, { variant: 'primary', type: 'submit', iconName: 'check' })));

  function prefillFromFile(files) {
    const parsed = files.map((f) => parseFileName(f.name)).find(Boolean);
    if (!parsed) return;
    const filled = [];
    const set = (key, value, label) => {
      if (!value || (state[key] && String(state[key]).trim())) return;
      state[key] = value;
      const el = form.querySelector(`[data-key="${key}"]`);
      if (el) el.value = value;
      filled.push(label);
    };
    set('brand', parsed.brand, 'marque');
    set('category', parsed.category, 'catégorie');
    set('name', parsed.name || (parsed.category ? CATEGORY_BY_KEY[parsed.category].label.replace(/s$/, '') : ''), 'modèle');
    set('colorName', parsed.colorName, 'couleur');
    if (!state.colors.primary.length && !state.colors.secondary.length && parsed.colors.primary.length) {
      state.colors = parsed.colors;
      form.querySelector('.color-picker')?.refresh();
      filled.push('famille de couleur');
    }
    if (filled.length) { dirty = true; toast(`Pré-rempli depuis le nom du fichier : ${filled.join(', ')}.`); }
  }

  form.addEventListener('input', () => { dirty = true; });
  form.addEventListener('click', (e) => { if (e.target.closest('.chip, .level button, .photo-tile button')) dirty = true; });

  const cancel = async () => {
    if (dirty && !(await confirmDialog('Abandonner les modifications ?', null, { ok: 'Abandonner', danger: true }))) return;
    if (existing) navigate(`/vetement/${encodeURIComponent(existing.id)}`, { replace: true }); else history.length > 1 ? history.back() : navigate('/dressing');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type=submit]');
    clear(errorsBox);
    // Validation avant d'écrire les photos.
    const candidate = normalizeItem({ ...state, composition: state.composition.filter((c) => String(c.material).trim()) });
    const errors = validateItem(candidate);
    if (errors.length) {
      errorsBox.append(h('div.errors', errors.join('\n')));
      errorsBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    submitBtn.disabled = true;
    try {
      const ph = await persistPhotos('item', candidate.id, photoState);
      const saved = await itemRepo.save({ ...candidate, ...ph });
      toast(existing ? 'Modifications enregistrées.' : 'Vêtement ajouté.');
      navigate(`/vetement/${encodeURIComponent(saved.id)}`, { replace: true });
    } catch (err) {
      submitBtn.disabled = false;
      if (err instanceof ValidationError) errorsBox.append(h('div.errors', err.message));
      else toastError(err);
    }
  });

  return h('div.view',
    pageHead(existing ? `Modifier « ${existing.name} »` : 'Ajouter un vêtement',
      existing ? null : 'Seul le nom est obligatoire : tu pourras compléter la fiche plus tard.'),
    form);
}
