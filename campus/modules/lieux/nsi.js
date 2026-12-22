// Poste « POO » du labo NSI, à côté du poste SQL. Le laboratoire s'ouvre par-dessus le campus, comme SQL.
import { el } from '../noyau/ui.js';
import { EDITION } from '../noyau/stockage.js';
import { poserVitrine } from '../cyberlab/champions.js';
export function installerLaboNsi(monde, C) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'), T = monde.T, ctx = C.ctx, sobre = EDITION === 'eleves';
  x.fillStyle = '#2f2b28'; x.beginPath(); x.roundRect ? x.roundRect(4, 4, 504, 152, 28) : x.rect(4, 4, 504, 152); x.fill(); x.textAlign = 'center'; x.fillStyle = '#ffd9e4'; x.font = '900 54px sans-serif'; x.fillText('🧩 POO', 256, 76); x.fillStyle = '#dff0da'; x.font = '700 30px sans-serif'; x.fillText('Classes et objets', 256, 126);
  if (T.PlaneGeometry && T.CanvasTexture) { const t = new T.CanvasTexture(c); t.colorSpace = 'srgb'; const m = new T.Mesh(new T.PlaneGeometry(1.1, 0.34), new T.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.5, transparent: true })); m.position.set(7.75, 2.05, -28.55); m.userData.aLiberer = true; monde.ajouter(m); }
  let boite = null, rendre = null;
  function fermer() { if (!boite) return; boite.remove(); boite = null; removeEventListener('keydown', touche, true); rendre?.(); rendre = null; document.querySelector('#app canvas')?.focus?.(); }
  const touche = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(); } };
  function ouvrir() {
    if (boite) return; const page = `poo.html?tab=arene${sobre ? '&theme=sobre' : ''}`, cadre = el('iframe', { src: page, title: 'Laboratoire POO', allow: 'fullscreen; clipboard-write', style: { flex: '1', border: 0, width: '100%' } }), pause = ctx.pauseWorld, rendu = ctx.renderer?.render;
    ctx.pauseWorld = true; if (ctx.renderer) ctx.renderer.render = () => {}; rendre = () => { ctx.pauseWorld = pause; if (ctx.renderer) ctx.renderer.render = rendu; };
    boite = el('div', { id: 'pooLab', class: 'imc-plein', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Laboratoire POO', style: { position: 'fixed', inset: 0, zIndex: 200, background: '#fffaf2', display: 'flex', flexDirection: 'column' } },
      el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', padding: '6px 12px', paddingTop: 'max(6px, env(safe-area-inset-top))', background: sobre ? '#1f2d3d' : '#3d3934', color: '#fff', font: '700 14px Nunito, system-ui, sans-serif' } }, el('span', { style: { marginRight: 'auto' } }, 'Imagine Campus · Laboratoire NSI'), el('a', { href: page, target: '_blank', rel: 'noopener', style: { color: sobre ? '#c6d4ff' : '#ffd9e4' } }, 'Ouvrir dans un onglet ↗'),
        el('button', { type: 'button', onclick: fermer, 'aria-label': 'Fermer le laboratoire POO et revenir au campus', style: { border: 0, borderRadius: '10px', padding: '8px 12px', font: 'inherit', fontWeight: 800, cursor: 'pointer', background: sobre ? '#e8ebf7' : '#ffd9e4', color: '#1f2d3d' } }, '✕ Revenir au campus')), cadre);
    document.body.append(boite); addEventListener('keydown', touche, true); setTimeout(() => cadre.focus(), 300);
  }
  monde.interaction({ id: 'pc-poo', x: 7.75, z: -26.6, rayon: 1.7, texte: 'Ordinateur : Programmation objet (POO)', icone: '🧩', salle: 'nsi', action: ouvrir }); monde.quandRanger(fermer);
  poserVitrine(monde, { x: -11.48, z: -24.7, angle: Math.PI / 2, salle: 'nsi' });
  return { ouvrir, fermer };
}
