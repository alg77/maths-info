// Calendrier : règles de dates pures (aucun accès à la page), donc testables avec Node.
// Une période annuelle s'écrit { du: 'MM-JJ', au: 'MM-JJ' }, bornes incluses, et peut passer le Nouvel An.
// Une période unique s'écrit { du: 'AAAA-MM-JJ', au: 'AAAA-MM-JJ' }.

const FORMAT = /^(?:\d{4}-)?(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Date du jour à Paris, au format AAAA-MM-JJ (l'horloge d'un iPad mal réglé sur un autre fuseau ne change rien). */
export function jourParis(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

export const estPeriodeValide = (p) => !!p && FORMAT.test(p.du) && FORMAT.test(p.au) && p.du.length === p.au.length
  && (p.du.length === 5 || p.du <= p.au);

/** jour : 'AAAA-MM-JJ' */
export function estDansPeriode(jour, periode) {
  if (!estPeriodeValide(periode)) return false;
  const { du, au } = periode;
  if (du.length === 10) return jour >= du && jour <= au;
  const j = jour.slice(5);
  return du <= au ? j >= du && j <= au : j >= du || j <= au;
}

/** Mêmes bornes que le campus d'origine : mars-mai, juin-août, septembre-novembre, décembre-février. */
export function saisonDuJour(jour) {
  const m = Number(jour.slice(5, 7));
  return m >= 3 && m <= 5 ? 'printemps' : m >= 6 && m <= 8 ? 'ete' : m >= 9 && m <= 11 ? 'automne' : 'hiver';
}

/**
 * Choisit les événements à afficher.
 * @param evenements  registre (voir evenements/registre.js)
 * @param options.jour      'AAAA-MM-JJ'
 * @param options.edition   'eleves' | 'famille'
 * @param options.forces    identifiants forcés par l'adresse (aperçu)
 * @param options.reglages  { id: 'auto' | 'ouvert' | 'ferme' } venant de l'interface professeur
 * @param options.dates     { id: { du, au } } : dates modifiées par le professeur, prioritaires sur le registre
 * Priorité : aperçu > réglage professeur > dates. Un brouillon ne s'affiche qu'en aperçu.
 */
export function evenementsActifs(evenements, { jour, edition, forces = [], reglages = {}, dates = {} }) {
  return evenements.filter((e) => {
    if (!e.charger) return false;
    if (e.editions && !e.editions.includes(edition)) return false;
    if (forces.includes(e.id)) return true;
    if (e.statut === 'brouillon') return false;
    if (reglages[e.id] === 'ferme') return false;
    if (reglages[e.id] === 'ouvert') return true;
    return estDansPeriode(jour, estPeriodeValide(dates[e.id]) ? dates[e.id] : e.periode);
  }).sort((a, b) => (b.priorite || 0) - (a.priorite || 0));
}
