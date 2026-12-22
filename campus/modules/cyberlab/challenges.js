// Challenges et outils extérieurs, choisis pour le parcours. Relevés le 22/12/2026 : pages de la Forge ouvertes une à une, défis de Challenges Kids vus sur le site.
// duree : estimation en minutes. compte : ce qu'il faut pour jouer. modules : numéros du parcours express. Aucun énoncé n'est recopié.
const CK = 'https://www.challenges-kids.fr/categories/', F = 'https://cybersecurite.forge.apps.education.fr/cyber-2-', c = '/3.Challenges/ressources_challenges_';
export const SITES = { ck: 'Challenges Kids', forge: 'Forge Éducation nationale (AEIF)', autre: '' };
export const CHALLENGES = [
  { id: 'ck-cesar', site: 'ck', titre: 'Avé César !', url: CK + 'crypto/chall1/', modules: [1], niveau: 'junior', duree: 10, competence: 'César et ROT13', prerequis: 'Le carnet codé, et « Code source » sur le même site' },
  { id: 'ck-grille', site: 'ck', titre: 'Grille tournante', url: CK + 'crypto/chall7/', modules: [1], niveau: 'confirme', duree: 20, competence: 'Lire à travers une grille', prerequis: 'aucun' },
  { id: 'forge-danger', site: 'forge', titre: 'Danger immédiat', url: F + 'cryptographie' + c + 'crypto/DangerImmediat/danger_immediat/', modules: [1], niveau: 'confirme', duree: 25, competence: 'Substitution par des symboles', prerequis: 'Le carnet codé, Agent confirmé' },
  { id: 'ck-hexa', site: 'ck', titre: 'Hexadécimal', url: CK + 'crypto/chall4/', modules: [2], niveau: 'junior', duree: 10, competence: 'Lire de l’hexadécimal (deux paires sont mal écrites sur le site : devine-les)', prerequis: 'Le langage des machines' },
  { id: 'ck-ascii', site: 'ck', titre: 'Code ASCII', url: CK + 'crypto/chall5/', modules: [2], niveau: 'junior', duree: 10, competence: 'Table ASCII', prerequis: 'Le langage des machines' },
  { id: 'ck-base64', site: 'ck', titre: 'Bases d’encodage', url: CK + 'crypto/chall2/', modules: [2], niveau: 'confirme', duree: 10, competence: 'Base64', prerequis: 'Le langage des machines, Agent confirmé' },
  { id: 'ck-empreinte', site: 'ck', titre: 'Une drôle d’empreinte', url: CK + 'crypto/chall3/', modules: [2], niveau: 'confirme', duree: 15, competence: 'Hachage', prerequis: 'Le langage des machines, Agent confirmé' },
  { id: 'ck-source', site: 'ck', titre: 'Code source', url: CK + 'web/chall2/', modules: [3], niveau: 'junior', duree: 10, competence: 'Lire un code source', prerequis: 'un ordinateur' },
  { id: 'forge-cache', site: 'forge', titre: 'Cache-cache', url: F + 'steganographie' + c + 'stegano/Cache-cache/cache-cache/', modules: [3], niveau: 'junior', duree: 15, competence: 'Chercher un message dans un document', prerequis: 'aucun' },
  { id: 'ck-html', site: 'ck', titre: 'HTML', url: CK + 'web/chall5/', modules: [3], niveau: 'confirme', duree: 15, competence: 'Modifier une page dans son navigateur', prerequis: 'un ordinateur' },
  { id: 'forge-fraise1', site: 'forge', titre: 'Capture The Fraise I', url: F + 'web-client' + c + 'web_client/CaptureTheFraise_N1/capture_the_fraise_N1/', modules: [3, 4], niveau: 'confirme', duree: 20, competence: 'HTML, CSS et JavaScript', prerequis: 'un ordinateur' },
  { id: 'ck-js', site: 'ck', titre: 'Initiation à Javascript !', url: CK + 'web/chall7/', modules: [3], niveau: 'expert', duree: 20, competence: 'Lire du JavaScript', prerequis: 'un ordinateur' },
  { id: 'forge-image', site: 'forge', titre: 'Image, ma belle image', url: F + 'steganographie' + c + 'stegano/ImageMaBelleImage/image_ma_belle_image/', modules: [3, 4], niveau: 'expert', duree: 35, competence: 'Stéganographie et Vigenère', prerequis: 'Le carnet codé, Agent expert' },
  { id: 'ck-poupees', site: 'ck', titre: 'Poupées russes', url: CK + 'crypto/chall6/', modules: [4], niveau: 'confirme', duree: 20, competence: 'Base64, puis base32', prerequis: '« Avé César ! » et « Bases d’encodage »' },
  { id: 'forge-tomates', site: 'forge', titre: 'O tomates (light)', url: F + 'cryptographie' + c + 'crypto/OTomatesLight/o_tomates_light/', modules: [1, 4], niveau: 'confirme', duree: 40, competence: 'Énigmes à la suite', prerequis: 'module 1' },
];
/** Plateformes et outils plus larges. */
export const PLATEFORMES = [
  { id: 'cyberchef', titre: 'CyberChef', url: 'https://gchq.github.io/CyberChef/', langue: 'anglais', compte: 'aucun', texte: 'Un couteau suisse pour encoder et décoder. Essaie d’abord de reconnaître l’écriture toi-même.' },
  { id: 'primer', titre: 'CTF Primer', url: 'https://primer.picoctf.org/', langue: 'anglais', compte: 'aucun', texte: 'Un livre en ligne pour débuter les CTF.' },
  { id: 'hackropole', titre: 'Hackropole', url: 'https://hackropole.fr/fr/', langue: 'français', compte: 'pour valider un flag', texte: 'D’anciennes épreuves du concours national de l’ANSSI. Niveau Agent expert.' },
  { id: 'pico', titre: 'picoCTF', url: 'https://picoctf.org/', langue: 'anglais', compte: 'oui', texte: 'Des challenges progressifs, faits pour les lycéens. Niveau Agent expert.' },
  { id: 'rootme', titre: 'Root-Me', url: 'https://www.root-me.org/', langue: 'français', compte: 'oui', texte: 'Beaucoup de challenges, de tous niveaux. Niveau Agent expert.' },
  { id: 'france-ioi', titre: 'France-IOI', url: 'https://www.france-ioi.org/', langue: 'français', compte: 'pour garder sa progression', texte: 'Pour progresser en Python et en algorithmique.' },
];
export const trouver = (id) => CHALLENGES.find((x) => x.id === id) || PLATEFORMES.find((x) => x.id === id) || null;
