// Cabinet de cryptographie — le chiffre de César. Les messages chiffrés sont calculés à partir du texte clair et de la clé.
import { decaler } from '../../../modules/cyberlab/moteur/cesar.js';
const LONG = 'LE MANCHOT PYGMEE EST LE PLUS PETIT DES MANCHOTS IL VIT EN AUSTRALIE ET EN NOUVELLE ZELANDE';
export default {
  id: 'crypto-cesar', version: '1.0.0', statut: 'pret', niveau: 1, titre: 'Les secrets de César', sousTitre: 'Mission', guide: 'kori',
  niveaux: ['5e', '4e', '3e', '2de', '1re', 'Tle'], prerequis: [], duree: [15, 20], difficulte: 2,
  objectifs: [
    { id: 'chiffrer', libelle: 'Chiffrer un mot avec une clé' }, { id: 'dechiffrer', libelle: 'Déchiffrer un message dont on connaît la clé' },
    { id: 'essayer-les-cles', libelle: 'Retrouver une clé en essayant toutes les possibilités' }, { id: 'analyser-frequences', libelle: 'Utiliser la fréquence des lettres' },
  ],
  competences: ['Raisonner avec un décalage qui revient à zéro après 26', 'Comprendre le rôle d’une clé', 'Expliquer pourquoi un chiffre est fragile'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'auto',
  recompense: { palier: 2, tampon: { titre: 'Cryptographie', jp: '暗号', icone: '🗝️' } },
  intro: { dit: 'Salut, moi c’est Frissou ! Jules César protégeait ses messages en décalant toutes les lettres. Le nombre de rangs du décalage, c’est la clé. À toi de coder… puis de casser le code !' },
  roles: [{ id: 'roue', icone: '⚙️', nom: 'Roue' }, { id: 'lecture', icone: '🔎', nom: 'Lecture du message' }, { id: 'decision', icone: '⚖️', nom: 'Décision et justification' }],
  aide: { type: 'memo', titre: '🗝️ Mémo du chiffreur', lignes: [['Chiffrer', 'On avance dans l’alphabet du nombre de rangs donné par la clé.'], ['Déchiffrer', 'On recule du même nombre de rangs.'], ['Après Z', 'On repart à A. Il y a 26 lettres, donc 25 clés utiles.'], ['Lettres fréquentes en français', 'Le E arrive loin devant, puis A, S, I, N, T.']] },
  etapes: [
    {
      id: 'coder', type: 'cesar', objectif: 'chiffrer', fragment: '4', titre: 'Coder un mot', consigne: 'Règle la roue sur la clé 3, puis écris le mot SAKURA en message secret.',
      roles: { roue: 'règle la clé et montre les lettres', lecture: 'dicte le mot, lettre par lettre', decision: 'écrit et relit le résultat' },
      donnees: { sens: 'chiffrer', message: 'SAKURA' }, solution: { texte: decaler('SAKURA', 3).toLowerCase() }, retours: { juste: 'S devient V, A devient D, K devient N… Le mot secret est VDNXUD.', faux: 'Chaque lettre avance de 3 rangs.' },
      indices: ['La clé 3 veut dire : chaque lettre avance de trois rangs.', 'Sur la roue, cherche la lettre claire à l’extérieur et lis la lettre secrète à l’intérieur.', 'S avance de trois rangs : T, U, V. Donc S devient V.', 'SAKURA devient VDNXUD.'],
      suite: 'Avec la même clé, ton équipe peut lire ce message. Sans la clé, on ne voit que des lettres mélangées.',
    },
    {
      id: 'lire', type: 'cesar', objectif: 'dechiffrer', fragment: '2', titre: 'Lire un message', consigne: 'Frissou t’envoie ce message, chiffré avec la clé 5. Que dit-il ?',
      roles: { roue: 'règle la clé et montre les lettres', lecture: 'dicte le message secret', decision: 'écrit le message clair' },
      donnees: { sens: 'dechiffrer', message: decaler('VIENS VITE', 5) }, solution: { texte: 'viensvite' }, retours: { juste: 'Le message dit : VIENS VITE.', faux: 'Pour lire, on recule de 5 rangs.' },
      indices: ['Cette fois, on part de la lettre secrète pour retrouver la lettre claire.', 'Règle la roue sur 5. Cherche la lettre secrète à l’intérieur, puis lis à l’extérieur.', 'A recule de cinq rangs : Z, Y, X, W, V. La première lettre est V.', 'ANJSX ANYJ veut dire VIENS VITE.'],
      suite: 'Chiffrer avance, déchiffrer recule. La clé doit donc rester secrète.',
    },
    {
      id: 'casser', type: 'cesar', objectif: 'essayer-les-cles', fragment: '8', titre: 'Casser le code', consigne: 'Personne n’a noté la clé de ce message ! Tourne la roue jusqu’à ce que le texte ait un sens.',
      roles: { roue: 'essaie les clés dans l’ordre', lecture: 'surveille le texte décodé', decision: 'dit quand le message a un sens' },
      donnees: { sens: 'casser', message: decaler('LA FETE AURA LIEU SOUS LES LANTERNES', 11) }, solution: { cle: '11' }, retours: { juste: 'Clé 11 : LA FETE AURA LIEU SOUS LES LANTERNES.', faux: 'Avec cette clé, le texte ne veut rien dire.' },
      indices: ['Il n’y a que 25 clés possibles : on peut toutes les essayer.', 'Regarde le premier mot. Il n’a que deux lettres : ce peut être LE, LA, UN…', 'La clé est entre 9 et 13.', 'La clé est 11. Le message dit : LA FETE AURA LIEU SOUS LES LANTERNES.'],
      suite: 'Essayer toutes les clés s’appelle une attaque par force brute. Avec 25 clés, elle prend une minute ; un vrai chiffrement en a beaucoup trop pour cela.',
    },
    {
      id: 'frequences', type: 'frequences', objectif: 'analyser-frequences', fragment: '1', titre: 'Écouter les lettres', consigne: 'Voici un texte plus long. En français, le E est la lettre la plus utilisée. Quelle barre cache le E ?',
      roles: { roue: 'compare la hauteur des barres', lecture: 'lit le texte décodé', decision: 'explique le choix' },
      donnees: { message: decaler(LONG, 7) }, solution: { lettre: 'l' }, retours: { juste: 'Le E est caché par le L : c’est un décalage de 7.', faux: 'Avec cette lettre à la place du E, le texte ne veut rien dire.' },
      indices: ['Une lettre fréquente donne une barre haute.', 'Touche une barre : le texte se décode comme si elle cachait le E.', 'Cherche la barre la plus haute de toutes.', 'C’est le L : il apparaît le plus souvent, donc il remplace le E. De E à L, il y a 7 rangs.'],
      suite: 'Et voilà la carte d’identité de Frissou ! Un savant de Bagdad, Al-Kindi, a décrit cette méthode au IXe siècle. Compter les lettres suffit pour casser César, sans essayer toutes les clés.',
    },
  ],
  poste: { ouvrir: 'Ouvrir le coffre', titre: 'Coffre ouvert', texte: 'Tu sais coder, décoder et casser un message de César. Frissou range ta roue dans la vitrine.' },
  bilan: {
    sait: ['La clé est le nombre de rangs du décalage.', 'Il n’existe que 25 décalages utiles.', 'La lettre la plus fréquente trahit le E.'],
    ignore: ['Un code qui change de clé à chaque lettre serait-il plus solide ?', 'Comment se transmettre une clé sans se la faire voler ?'],
    ensuite: ['Écris un message secret à un camarade et donne-lui la clé à l’oral.', 'N’utilise jamais César pour un vrai secret : il est trop fragile.'],
    titres: ['Ce que tu sais', 'Les questions ouvertes', 'À toi de jouer'], question: 'Pour finir, à l’oral : pourquoi un texte long est-il plus facile à casser qu’un texte très court ?',
  },
};
