// Réglages : profil, apparence, météo, sauvegardes, imports, démo, stockage.

import { h, clear, append, fmtDate, fmtBytes, plural } from '../../core/dom.js';
import { settings } from '../../data/repo.js';
import { storageEstimate, requestPersistence } from '../../data/db.js';
import { exportZip, exportJson, exportCsv, inspectBackup, restoreBackup, importCsv, wipeAll } from '../../data/backup-store.js';
import { loadDemo, removeDemo } from '../../seed/seed-service.js';
import { searchCity } from '../../services/weather.js';
import { pageHead, btn, toast, toastError, confirmDialog, sheet, pickFiles, saveBlob } from '../components/ui.js';
import { applyTheme } from '../theme.js';
import { APP_VERSION } from '../../version.js';
import { refresh } from '../../core/router.js';
import { exportDressingAction, importDressingAction } from '../actions.js';

function card(title, ...children) {
  return h('section.card', h('h2', { style: { marginBottom: '12px' } }, title), children);
}

async function doExport(fn, label) {
  try {
    const { blob, filename } = await fn();
    const r = await saveBlob(blob, filename);
    if (r !== 'cancelled') {
      await settings.set('lastBackupAt', new Date().toISOString());
      toast(`${label} prête : ${filename} (${fmtBytes(blob.size)}).`);
      refresh();
    }
  } catch (e) { toastError(e); }
}

async function doRestore() {
  const [file] = await pickFiles({ accept: '.zip,.json,application/zip,application/json' });
  if (!file) return;
  let parsed;
  try { parsed = await inspectBackup(file); } catch (e) { toastError(e); return; }
  const c = parsed.manifest.counts || {};
  const extra = [c.outfits ? plural(c.outfits, 'tenue') : null, c.looks ? plural(c.looks, 'look') : null].filter(Boolean).join(', ');
  const mode = await sheet((close) => [
    h('h2', 'Restaurer cette sauvegarde ?'),
    h('p', `Sauvegarde du ${fmtDate(parsed.manifest.exportedAt)} : ${plural(c.items || 0, 'vêtement')}, ${plural(c.wears || 0, 'port')}, ${plural(c.wishlist || 0, 'envie')}, ${plural(parsed.data.photos.length, 'photo')}${extra ? ', ' + extra : ''}.`),
    parsed.manifest.withPhotos === false ? h('p.notice.small', 'Ce fichier JSON ne contient pas les photos.') : null,
    h('p.small.muted', '« Fusionner » garde, pour chaque fiche, la version la plus récente. « Remplacer » efface d\'abord toutes les données de cet appareil.'),
    h('div.btn-row', { style: { justifyContent: 'flex-end' } },
      btn('Annuler', () => close(null)),
      btn('Fusionner', () => close('merge')),
      btn('Tout remplacer', () => close('replace'), { variant: 'danger' })),
  ]);
  if (!mode) return;
  if (mode === 'replace' && !(await confirmDialog('Effacer les données actuelles ?', 'Toutes les données de cet appareil seront remplacées par celles de la sauvegarde.', { ok: 'Remplacer', danger: true }))) return;
  try {
    await restoreBackup(parsed, mode);
    await applyTheme();
    toast('Restauration terminée.');
    refresh();
  } catch (e) { toastError(e); }
}

function locationPicker(current) {
  const out = h('div');
  const status = h('p.small.muted', current ? `Ville actuelle : ${current.name}${current.admin ? ', ' + current.admin : ''}` : 'Aucune ville choisie.');
  const input = h('input.input', { type: 'search', placeholder: 'ex. Lagny-sur-Marne', 'aria-label': 'Ville' });
  const results = h('div.chips', { style: { marginTop: '10px' } });
  const go = async () => {
    if (!input.value.trim()) return;
    clear(results).append(h('span.small.muted', 'Recherche…'));
    try {
      const list = await searchCity(input.value.trim());
      clear(results);
      if (!list.length) results.append(h('span.small.muted', 'Aucune ville trouvée.'));
      list.forEach((c) => results.append(h('button.chip', {
        type: 'button',
        onclick: async () => {
          await settings.set('location', c);
          await settings.set('weatherCache', null);
          toast(`Météo réglée sur ${c.name}.`);
          refresh();
        },
      }, `${c.name}${c.admin ? ' (' + c.admin + ')' : ''}${c.country && c.country !== 'France' ? ', ' + c.country : ''}`)));
    } catch (e) { clear(results).append(h('span.small', `Recherche impossible : ${e.message}`)); }
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  append(out, [status, h('div', { style: { display: 'flex', gap: '8px' } }, input, btn('Chercher', go)), results,
    current ? btn('Retirer la ville', async () => { await settings.set('location', null); refresh(); }, { variant: 'ghost', small: true }) : null]);
  return out;
}

export async function settingsView() {
  const [userName, theme, location, lastBackup, est] = await Promise.all([
    settings.get('userName', ''), settings.get('theme', 'auto'), settings.get('location'),
    settings.get('lastBackupAt'), storageEstimate(),
  ]);

  const nameInput = h('input.input', { type: 'text', value: userName, placeholder: 'Ton prénom (facultatif)' });
  nameInput.addEventListener('change', async () => { await settings.set('userName', nameInput.value.trim()); toast('Prénom enregistré.'); });

  const themeChips = h('div.chips', [['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, label]) => {
    const c = h('button.chip', { type: 'button', class: theme === k ? 'on' : '' }, label);
    c.addEventListener('click', async () => {
      await settings.set('theme', k);
      await applyTheme();
      [...themeChips.children].forEach((x) => x.classList.toggle('on', x === c));
    });
    return c;
  }));

  return h('div.view',
    pageHead('Réglages', `Sakura Dressing ${APP_VERSION}`),
    card('Profil', h('div.field', h('label', 'Prénom affiché sur l\'accueil'), nameInput)),
    card('Apparence', themeChips),
    card('Météo', h('p.small.muted', 'Données Open-Meteo, sans compte ni clé. Seule la position de la ville est envoyée au service.'), locationPicker(location)),
    card('Sauvegardes',
      h('p.small', lastBackup ? `Dernière sauvegarde : ${fmtDate(lastBackup, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}.` : 'Aucune sauvegarde pour le moment.'),
      h('p.small.muted', 'Tes données ne sont stockées que sur cet appareil. La sauvegarde ZIP complète (avec photos) est la seule façon de les retrouver si le navigateur est réinitialisé : range-la dans un dossier privé (iCloud, Drive…), jamais dans un dépôt GitHub public.'),
      h('div.btn-row',
        btn('Sauvegarde complète (ZIP)', () => doExport(exportZip, 'Sauvegarde'), { variant: 'primary', iconName: 'download' }),
        btn('Données seules (JSON)', () => doExport(exportJson, 'Export JSON'), { iconName: 'download' }),
        btn('Tableau des vêtements (CSV)', () => doExport(exportCsv, 'Export CSV'), { iconName: 'download' })),
      h('hr.sep'),
      h('div.btn-row',
        btn('Restaurer une sauvegarde…', doRestore, { iconName: 'upload' }),
        btn('Importer des vêtements (CSV)…', async () => {
          const [file] = await pickFiles({ accept: '.csv,text/csv' });
          if (!file) return;
          try {
            const r = await importCsv(file);
            toast(`${r.count} ligne(s) importée(s) dont ${r.updated} mise(s) à jour.${r.errors.length ? '\n' + r.errors.slice(0, 3).join('\n') : ''}`);
          } catch (e) { toastError(e); }
        }, { iconName: 'upload' })),
      h('p.small.muted', 'Astuce : exporte le CSV pour voir les colonnes attendues ; seule la colonne « nom » est obligatoire. Listes séparées par « | ».')),
    card('Dressing : export lisible',
      h('p.small.muted', 'ZIP avec vetements.csv et les photos nommées marque_type_modèle_couleur (ex. sézane_jupe_peter_taupe.webp), plus les versions détourées. À l\'import, un simple ZIP de photos nommées selon cette convention crée les fiches pré-remplies.'),
      h('div.btn-row',
        btn('Exporter le dressing', exportDressingAction, { iconName: 'download' }),
        btn('Importer un dressing / des photos (ZIP)', importDressingAction, { iconName: 'upload' }))),
    card('Données d\'exemple',
      h('p.small.muted', 'Vingt vêtements et neuf envies issus du cahier des charges, sans prix ni taille inventés. Ils portent le tag « démo ».'),
      h('div.btn-row',
        btn('Charger les exemples', async () => { try { const r = await loadDemo(); toast(`${r.items} vêtement(s) et ${r.wishlist} envie(s) ajoutés.`); } catch (e) { toastError(e); } }),
        btn('Supprimer les exemples', async () => {
          if (!(await confirmDialog('Supprimer les exemples ?', 'Toutes les fiches portant le tag « démo » seront supprimées, même si tu les as modifiées. Retire le tag d\'une fiche pour la conserver.', { ok: 'Supprimer', danger: true }))) return;
          try { const r = await removeDemo(); toast(`${r.items} vêtement(s) et ${r.wishlist} envie(s) supprimés.`); } catch (e) { toastError(e); }
        }, { variant: 'danger' }))),
    card('Stockage',
      est ? h('p.small', `Espace utilisé : ${fmtBytes(est.usage)} sur ${fmtBytes(est.quota)} disponibles.`) : h('p.small.muted', 'Estimation indisponible dans ce navigateur.'),
      h('p.small', est?.persisted ? 'Stockage persistant accordé : le navigateur ne doit pas effacer les données.' : 'Stockage non persistant : le navigateur peut effacer les données en cas de manque de place (ou après une longue inactivité sur iOS). Installe l\'application sur l\'écran d\'accueil et fais des sauvegardes.'),
      !est?.persisted ? btn('Demander le stockage persistant', async () => { const ok = await requestPersistence(); toast(ok ? 'Stockage persistant accordé.' : 'Le navigateur a refusé (il l\'accorde souvent après installation).'); refresh(); }, { small: true }) : null,
      h('hr.sep'),
      btn('Tout effacer sur cet appareil…', async () => {
        if (!(await confirmDialog('Tout effacer ?', 'Vêtements, photos, ports, envies et réglages seront définitivement supprimés de cet appareil. Fais d\'abord une sauvegarde ZIP.', { ok: 'Tout effacer', danger: true }))) return;
        await wipeAll(); await applyTheme(); toast('Données effacées.'); refresh();
      }, { variant: 'danger', small: true })),
    card('À propos',
      h('p.small', 'Application personnelle, locale et hors ligne. Lot 1 : tableau de bord, dressing, fiches, photos, ports, wishlist, sauvegardes. Lot 2 : atelier de tenues (mannequin, flat lay), détourage, journal OOTD, calendrier, export lisible du dressing.'),
      h('p.small.muted', 'À venir : assistant, météo dans les suggestions et emploi du temps A/B (lot 3), shopping intelligent (lot 4), statistiques avancées et entretien (lot 5).')),
  );
}
