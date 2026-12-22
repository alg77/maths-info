// Arène du laboratoire POO : montre ce que deviennent les objets à chaque appel de méthode.
//  - demo(zone)              : découverte sans écrire de code (aucun Python à charger) ;
//  - rejouer(zone, py, code) : rejoue le programme de l'élève, tracé par Python, avec SES méthodes.
// Une étape = { k: 'new' | 'appel' | 'retour', m, self, args, src, ligne, val, etat: { n: { attribut: valeur } }, noms: { n: [variables] } }.
(() => {
  const r = (t, a = {}, ...c) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v); } for (const x of c.flat(9)) if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(x)); return e; };
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('arene.css', document.currentScript.src).href; document.head.append(css);
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches, ecrit = (d) => d == null ? 'None' : d.ref ? `→ objet ${d.ref}` : d.liste ? `[${d.liste.map(ecrit).join(', ')}${d.n > d.liste.length ? ', …' : ''}]` : d.val, nombre = (d) => (d && d.val != null && /^-?\d+(\.\d+)?$/.test(d.val) ? +d.val : null);

  /* ---------------------------------------------------------------- lecteur */
  function lecteur({ actions } = {}) {
    let etapes = [], i = -1, jeu = null, vitesse = 1100, classes = {}, scene = [];
    const appel = r('div', { class: 'ar-appel', 'aria-live': 'polite' }), piste = r('div', { class: 'ar-piste' }), reste = r('div', { class: 'ar-reste' }), compteur = r('span', { class: 'small muted' });
    const b = (t, f, nom) => r('button', { type: 'button', class: 'btn ghost', onclick: f, 'aria-label': nom }, t), debut = b('⏮', () => { stop(); aller(0); }, 'Revenir au début'), avant = b('◀', () => { stop(); aller(i - 1); }, 'Étape précédente'), lire = r('button', { type: 'button', class: 'btn', onclick: () => (jeu ? stop() : jouer()) }), apres = b('▶|', () => { stop(); aller(i + 1); }, 'Étape suivante');
    const allure = r('select', { class: 'tool', 'aria-label': 'Vitesse', onchange: (e) => { vitesse = +e.target.value; } }, r('option', { value: 2000 }, 'Lent'), r('option', { value: 1100, selected: true }, 'Normal'), r('option', { value: 450 }, 'Rapide'));
    const barre = r('div', { class: 'row ar-barre' }, debut, avant, lire, apres, allure, compteur), noeud = r('div', { class: 'ar' }, appel, piste, reste, barre);
    function carte(n, e, vieux, role) {
      const etat = e.etat[n] || {}, prec = vieux?.etat[n], pv = nombre(etat.pv), max = nombre(etat.pv_max) ?? Math.max(...etapes.map((x) => nombre(x.etat[n]?.pv) ?? 0)), ko = pv != null && pv <= 0, delta = prec && pv != null && nombre(prec.pv) != null ? pv - nombre(prec.pv) : 0, noms = e.noms[n] || [];
      return r('article', { class: `ar-objet ${role}${ko ? ' ko' : ''}`, 'data-objet': n, style: `--c:hsl(${(n * 67) % 360} 55% 88%)` },
        r('div', { class: 'ar-noms' }, noms.length ? noms.map((x) => r('code', {}, x)) : r('span', { class: 'muted small' }, 'sans variable'), r('span', { class: 'ar-fleche', 'aria-hidden': 'true' }, '↓')),
        r('div', { class: 'ar-tete' }, `objet ${n} · ${classes[n]}`),
        r('div', { class: 'ar-dessin' }, window.creaturePOO(etat), delta && !e.sansEffet ? r('b', { class: 'ar-delta ' + (delta > 0 ? 'plus' : 'moins') }, (delta > 0 ? '+' : '−') + Math.abs(delta)) : null, /True/.test(etat.paralyse?.val) && !ko ? r('span', { class: 'ar-etat' }, '⚡ paralysé') : null, ko ? r('span', { class: 'ar-etat' }, 'K.O.') : null),
        pv != null ? r('div', { class: 'ar-pv', role: 'img', 'aria-label': `${pv} PV sur ${max}` }, r('i', { style: `width:${max ? Math.max(0, Math.min(100, (100 * pv) / max)) : 0}%` }), r('span', {}, `${pv} / ${max} PV`)) : null,
        r('table', {}, r('tbody', {}, Object.entries(etat).map(([k, v]) => { const change = prec && ecrit(prec[k]) !== ecrit(v); return r('tr', { class: change ? 'change' : null }, r('td', {}, k), r('td', {}, change && prec[k] ? r('s', {}, ecrit(prec[k])) : null, change ? ' ' : '', ecrit(v))); }))));
    }
    function dire(e) {
      if (!e) return [r('p', { class: 'muted' }, 'Aucun objet pour le moment.')];
      const nom = (n) => (e.noms[n] || [])[0] || `objet ${n}`, params = (e.args || []).map(([p, v]) => `${p} = ${v?.ref ? nom(v.ref) : ecrit(v)}`), src = e.src ? r('code', { class: 'ar-ligne' }, e.ligne ? r('small', {}, `ligne ${e.ligne}`) : null, e.src) : null;
      if (e.k === 'new') return [src, r('p', {}, 'Un nouvel objet apparaît : ', r('b', {}, `objet ${e.self}, de la classe ${classes[e.self]}`), '. __init__ range les valeurs dans ses attributs.')];
      if (e.k === 'retour') return [r('p', {}, r('code', {}, `${e.m}()`), ' est terminée', e.val && e.val.val !== 'None' ? [' et renvoie ', r('b', {}, ecrit(e.val))] : '', '.')];
      const vieux = etapes[i - 1], touches = Object.keys(e.etat).filter((n) => vieux?.etat[n] && Object.keys(e.etat[n]).some((k) => ecrit(vieux.etat[n][k]) !== ecrit(e.etat[n][k])));
      return [src, r('p', {}, e.m === 'alias' ? 'Un deuxième nom pour le même objet : ' : ['Méthode ', r('code', {}, e.m), ' · '], r('b', {}, e.m === 'alias' ? nom(e.self) + ' et copie' : `self = ${nom(e.self)}`), params.length ? ` · ${params.join(' · ')}` : '', e.val && e.val.val !== 'None' ? [' · renvoie ', r('b', {}, ecrit(e.val))] : ''), r('p', { class: 'small muted' }, e.fini ? (touches.length ? `Modifié : ${touches.map(nom).join(', ')}.` : 'Aucun attribut ne change.') : `La méthode ${e.m} de la classe ${classes[e.self]} s’exécute.`)];
    }
    function maj() {
      const e = etapes[i], vieux = etapes[i - 1]; appel.replaceChildren(...dire(e).filter(Boolean)); compteur.textContent = etapes.length ? `Étape ${i + 1} sur ${etapes.length}` : '';
      if (e) {
        const autre = (e.args || []).map((x) => x[1]?.ref).find((n) => n && n !== e.self), presents = Object.keys(e.etat).map(Number); scene = scene.filter((n) => presents.includes(n)); for (const n of [autre, e.self]) if (n && !scene.includes(n)) scene = scene.length < 2 ? [...scene, n] : [scene.find((x) => x === (n === autre ? e.self : autre)) ?? scene[1], n];
        for (const n of presents) if (scene.length < 2 && !scene.includes(n)) scene.push(n); scene.sort((a, z) => a - z);
        const bouge = (n) => vieux?.etat[n] && nombre(vieux.etat[n].pv) !== nombre(e.etat[n].pv), role = (n) => (e.k === 'new' && n === e.self ? 'nait' : n === e.self && e.k === 'appel' ? 'agit' + (autre ? ' vise' : '') : bouge(n) ? 'touche' : '');
        piste.replaceChildren(...scene.map((n) => { const c = carte(n, e, vieux, role(n)); if (actions) c.append(actions(n, e)); return c; }));
        const hors = presents.filter((n) => !scene.includes(n)); reste.replaceChildren(...(hors.length ? [r('span', { class: 'small muted' }, 'Aussi en mémoire : '), ...hors.map((n) => r('span', { class: 'badge' }, `${(e.noms[n] || [])[0] || 'objet ' + n}${nombre(e.etat[n].pv) != null ? ` · ${nombre(e.etat[n].pv)} PV` : ''}`))] : []));
      } else { piste.replaceChildren(); reste.replaceChildren(); }
      debut.disabled = avant.disabled = i <= 0; apres.disabled = i >= etapes.length - 1; lire.textContent = jeu ? '⏸ Pause' : i >= etapes.length - 1 && etapes.length > 1 ? '↻ Revoir' : '▶ Lire'; lire.disabled = etapes.length < 2; noeud.classList.toggle('calme', calme());
    }
    function aller(n) { i = Math.max(0, Math.min(etapes.length - 1, n)); if (!etapes.length) i = -1; maj(); }
    function stop() { clearTimeout(jeu); jeu = null; maj(); }
    function jouer() { if (i >= etapes.length - 1) { i = 0; scene = []; maj(); } const pas = () => { if (!noeud.isConnected) { jeu = null; return; } if (i >= etapes.length - 1) { jeu = null; maj(); return; } i++; jeu = setTimeout(pas, vitesse); maj(); }; jeu = setTimeout(pas, vitesse / 2); maj(); }
    return { noeud, barre, jouer, stop, fin: () => etapes[etapes.length - 1], charger(l, c, depart = 0) { clearTimeout(jeu); jeu = null; etapes = l; classes = c; scene = []; aller(depart); }, ajouter(l) { clearTimeout(jeu); jeu = null; const d = etapes.length; etapes.push(...l); aller(d); if (l.length > 1) jouer(); }, get enLecture() { return !!jeu; } };
  }

  /* ---------------------------------------------------------------- code de l'élève */
  const PYTHON = `
def _arene(src, suite):
    import json as _j
    MAX = 260
    ns = {"__name__": "__main__"}
    _g["ns"] = ns
    lignes = {"<ton code>": src.split("\\n"), "<suite>": suite.split("\\n")}
    ev, objs, plein = [], [], [False]
    t0 = time.time()
    def num(o):
        for i, x in enumerate(objs):
            if x is o:
                return i + 1
        objs.append(o)
        return len(objs)
    def court(v, prof=0):
        if _estobj(v):
            return {"ref": num(v), "cls": type(v).__name__}
        if isinstance(v, (list, tuple)) and prof < 1:
            return {"liste": [court(x, prof + 1) for x in list(v)[:6]], "n": len(v)}
        if isinstance(v, (list, tuple, dict, set)):
            return {"val": "…"}
        t = repr(v) if isinstance(v, (int, float, str, bool, type(None))) else type(v).__name__
        return {"val": t if len(t) <= 40 else t[:38] + "…"}
    def photo():
        d, i = {}, 0
        while i < len(objs) and i < 40:
            d[i + 1] = {k: court(v) for k, v in vars(objs[i]).items()}
            i += 1
        return d
    def noms(cadre):
        d = {}
        for espace in ([ns] if cadre is None else [ns, cadre.f_locals]):
            for k, v in list(espace.items()):
                if k.startswith("_") or k == "self" or not _estobj(v):
                    continue
                n = num(v)
                if k not in d.setdefault(n, []):
                    d[n].append(k)
        return d
    def note(e, cadre):
        if len(ev) >= MAX:
            plein[0] = True
            return
        e["noms"] = noms(cadre)
        e["etat"] = photo()
        ev.append(e)
    def trace(f, quoi, arg):
        if time.time() - t0 > LIMITE:
            sys.settrace(None)
            raise TimeoutError("programme arrêté au bout de 5 s : boucle infinie ?")
        c = f.f_code
        if quoi != "call" or c.co_filename not in lignes or c.co_argcount == 0 or c.co_varnames[0] != "self":
            return trace
        moi = f.f_locals.get("self")
        if not _estobj(moi):
            return trace
        nom, retour = c.co_name, f.f_back
        while retour is not None and retour.f_code.co_filename not in lignes:
            retour = retour.f_back
        ou = retour.f_lineno if retour else 0
        fich = retour.f_code.co_filename if retour else "<ton code>"
        texte = lignes[fich][ou - 1].strip() if 0 < ou <= len(lignes[fich]) else ""
        args = [[p, court(f.f_locals.get(p))] for p in c.co_varnames[1:c.co_argcount]]
        n = num(moi)
        base = {"m": nom, "self": n, "args": args, "src": texte, "ligne": ou if fich == "<ton code>" else 0}
        # un super().__init__ ne crée pas un second objet
        interne = nom == "__init__" and f.f_back is not None and f.f_back.f_code.co_name == "__init__" and f.f_back.f_locals.get("self") is moi
        if nom != "__init__":
            note(dict(base, k="appel"), retour)
        rang = len(ev)
        def suivre(f2, quoi2, arg2):
            if time.time() - t0 > LIMITE:
                sys.settrace(None)
                raise TimeoutError("programme arrêté au bout de 5 s : boucle infinie ?")
            if quoi2 == "return" and not interne and not plein[0]:
                if nom == "__init__":
                    note(dict(base, k="new", args=[]), retour)
                elif len(ev) == rang:
                    ev[-1]["val"] = court(arg2)
                    ev[-1]["fini"] = True
                    ev[-1]["etat"] = photo()
                else:
                    note(dict(base, k="retour", val=court(arg2)), retour)
            return suivre
        return suivre
    erreur = False
    sys.settrace(trace)
    try:
        exec(compile(src, "<ton code>", "exec"), ns)
        if suite:
            del ev[:]
            del objs[:]
            for k in [k for k, v in ns.items() if _estobj(v)]:
                del ns[k]
            plein[0] = False
            exec(compile(suite, "<suite>", "exec"), ns)
    except SyntaxError as e:
        erreur = True
        print("Erreur de syntaxe ligne " + str(e.lineno) + " : " + str(e.msg))
    except Exception as e:
        erreur = True
        sys.settrace(None)
        _err(e)
    finally:
        sys.settrace(None)
    # les noms de variables ne sont connus qu'après l'affectation : on complète la naissance
    for i, e in enumerate(ev):
        if e["k"] == "new":
            n = e["self"]
            for s in ev[i + 1:] + [{"noms": noms(None)}]:
                if s["noms"].get(n):
                    e["noms"][n] = s["noms"][n][:1]
                    break
    return _j.dumps({"etapes": ev, "classes": {i + 1: type(o).__name__ for i, o in enumerate(objs)}, "plein": plein[0], "erreur": erreur}, ensure_ascii=False)
`;
  // Petites démonstrations pour les exercices dont le code de départ ne fait pas se rencontrer deux objets.
  const SUITES = {
    p2: 'braise = Pokemon("Braise", "Feu", 30, 8)\nondine = Pokemon("Ondine", "Eau", 32, 7)\nbraise.attaquer(ondine)\nondine.attaquer(braise)\nbraise.soigner(5)\nondine.attaquer(braise)',
    p4: 'ondine = Pokemon("Ondine", "Eau", 32, 7)\nbraise = Pokemon("Braise", "Feu", 30, 8)\nondine.attaquer(braise)\nbraise.attaquer(ondine)\nondine.attaquer(braise)',
    p5b: 'eclair = Pokemon("Éclair", "Électrique", 30, 8)\nfeuille = Pokemon("Feuille", "Plante", 33, 7)\nduel(eclair, feuille)',
    p7: 'kenji = Dresseur("Kenji")\nbraise = Pokemon("Braise", "Feu", 30, 8)\nondine = Pokemon("Ondine", "Eau", 32, 7)\nkenji.ajouter(braise)\nkenji.ajouter(ondine)\nbraise.subir_degats(30)\nkenji.premier_valide()\nkenji.est_elimine()',
    h1: 'braise = PokemonFeu("Braise", 30, 8)\nondine = PokemonEau("Ondine", 32, 7)\nduel(ondine, braise)',
  };
  async function rejouer(zone, py, code, exo) {
    zone.replaceChildren(r('p', { class: 'muted small' }, 'L’arène se prépare… (la première fois, quelques secondes)'));
    const texte = [], w = (t) => { if (texte.length < 60) texte.push(t); }; py.setStdout({ batched: w }); py.setStderr({ batched: w });
    if (!py.areneprete) { await py.runPythonAsync(PYTHON); py.areneprete = true; }
    py.globals.set('_src', code); py.globals.set('_suite', SUITES[exo] || ''); const x = JSON.parse(await py.runPythonAsync('_arene(_src, _suite)')), l = lecteur(), faute = x.erreur ? texte.slice(texte.findIndex((t) => /^Erreur/.test(t))).join('\n') : '';
    const boite = r('section', { class: 'ar-boite fade-in', 'aria-label': 'Arène' }, r('h3', {}, '🏟️ L’arène rejoue ton code'),
      SUITES[exo] && x.etapes.length ? r('p', { class: 'small muted' }, 'Deux objets d’exemple utilisent TES méthodes.') : null, faute ? r('div', { class: 'msg err small', style: 'white-space:pre-wrap' }, faute) : null,
      x.etapes.length ? l.noeud : r('div', { class: 'msg info small' }, faute ? 'Corrige l’erreur, puis relance l’arène.' : 'Ton programme ne crée aucun objet pour le moment. Crée-en un, puis relance l’arène.'), x.plein ? r('p', { class: 'small muted' }, 'L’arène montre seulement le début : ton programme est long.') : null);
    const change = (e, i) => { const v = x.etapes[i - 1]?.etat; return !v || Object.keys(e.etat).some((n) => !v[n] || Object.keys(e.etat[n]).some((k) => ecrit(v[n][k]) !== ecrit(e.etat[n][k]))); }, utiles = x.etapes.filter((e, i) => e.k === 'new' || (e.k === 'appel' && !e.fini) || change(e, i));
    const court = utiles.some((e) => e.k !== 'new') && utiles.length < x.etapes.length, choix = r('input', { type: 'checkbox', onchange: () => { l.charger(choix.checked ? x.etapes : utiles, x.classes); l.jouer(); } });
    if (court) l.barre.append(r('label', { class: 'small ar-tout' }, choix, ' Montrer aussi les méthodes qui ne changent rien'));
    zone.replaceChildren(boite); if (x.etapes.length) { l.charger(court ? utiles : x.etapes, x.classes); l.jouer(); } boite.scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' });
  }

  /* ---------------------------------------------------------------- découverte sans code */
  const CLASSE = ['class Gardien:', '    def __init__(self, nom, espece, pv, force):', '        self.nom = nom', '        self.espece = espece', '        self.pv = pv', '        self.pv_max = pv', '        self.force = force', '', '    def attaquer(self, cible):', '        cible.pv = max(0, cible.pv - self.force)', '', '    def soigner(self, n):', '        self.pv = min(self.pv_max, self.pv + n)', '', '    def est_KO(self):', '        return self.pv <= 0'];
  const LIGNES = { __init__: [1, 6], attaquer: [8, 9], soigner: [11, 12], est_KO: [14, 15] }, PERSOS = [['Cristalys', 'harfang', 40, 9], ['Bourrasque', 'yéti', 45, 7], ['Givre', 'renard polaire', 32, 11], ['Pralinours', 'ours polaire', 50, 6], ['Glacon', 'pingouin', 30, 12], ['Brindille', 'sapin', 38, 8]];
  const QUESTIONS = [
    { q: 'cristalys.attaquer(bourrasque) : quel objet change ?', choix: ['cristalys', 'bourrasque', 'les deux'], ok: 1, pour: 'La méthode lit self.force et modifie cible.pv. Ici, self est cristalys et cible est bourrasque.' },
    { q: 'Les deux gardiens sont de la même classe. Partagent-ils le même attribut pv ?', choix: ['Oui, un seul pv pour la classe', 'Non, chaque objet a le sien'], ok: 1, pour: 'La classe est le modèle. Chaque objet garde ses propres valeurs.' },
    { q: 'Après copie = cristalys, combien y a-t-il d’objets dans l’arène ?', choix: ['Deux, comme avant', 'Trois, avec la copie'], ok: 0, pour: 'copie est un deuxième nom pour le même objet. Essaie : attaque avec copie, puis regarde.' },
  ];
  function demo(zone) {
    const V = (x) => ({ val: typeof x === 'string' ? `'${x}'` : x === true ? 'True' : x === false ? 'False' : String(x) }), id = (n) => n.toLowerCase(); let objets, noms, histo, classes, prochain;
    const code = r('div', { class: 'ed ar-classe', role: 'img', 'aria-label': 'Code de la classe Gardien' }, r('pre', {}, CLASSE.map((l, i) => r('span', { 'data-l': i }, (l || ' ') + '\n')))), console_ = r('pre', { class: 'outpre ar-histo', 'aria-label': 'Instructions exécutées' });
    const eclairer = (m) => code.querySelectorAll('span').forEach((s) => { const [a, z] = LIGNES[m] || [-1, -1]; s.classList.toggle('on', +s.dataset.l >= a && +s.dataset.l <= z); });
    const etat = () => Object.fromEntries(objets.map((o, i) => [i + 1, o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, V(v)]))]).filter((x) => x[1])), copieNoms = () => Object.fromEntries(Object.entries(noms).map(([k, v]) => [k, [...v]]));
    const etape = (k, m, self, args, src, val) => { histo.push(src); return { k, m, self, args, src, val: val === undefined ? undefined : V(val), fini: true, etat: etat(), noms: copieNoms() }; };
    function creer(k) { const [nom, espece, pv, force] = PERSOS[k]; objets.push({ nom, espece, pv, pv_max: pv, force }); const n = objets.length; classes[n] = 'Gardien'; noms[n] = [id(nom)]; return etape('new', '__init__', n, [], `${id(nom)} = Gardien("${nom}", "${espece}", ${pv}, ${force})`); }
    function appeler(m, n, avec, nom = noms[n][0]) {
      const o = objets[n - 1]; if (m === 'attaquer') { const c = objets[avec - 1]; c.pv = Math.max(0, c.pv - o.force); return etape('appel', m, n, [['cible', { ref: avec }]], `${nom}.attaquer(${noms[avec][0]})`); }
      if (m === 'soigner') { o.pv = Math.min(o.pv_max, o.pv + avec); return etape('appel', m, n, [['n', V(avec)]], `${nom}.soigner(${avec})`); } return etape('appel', m, n, [], `${nom}.est_KO()`, o.pv <= 0);
    }
    const suite = (e, l = [e]) => { L.ajouter(l); eclairer(l[0].m); console_.textContent = histo.map((x) => '>>> ' + x).join('\n'); console_.scrollTop = 1e5; }, autre = (n) => Object.keys(noms).map(Number).filter((x) => x !== n).at(-1);
    const L = lecteur({ actions: (n, e) => { if (e !== L.fin() || L.enLecture) return r('div'); const v = autre(n), t = (noms[n] || []).map((nom) => r('button', { type: 'button', class: 'btn small', disabled: !v || objets[n - 1].pv <= 0, onclick: () => suite(appeler('attaquer', n, v, nom)) }, `${nom}.attaquer(${v ? noms[v][0] : '…'})`)); return r('div', { class: 'ar-actions' }, t, r('button', { type: 'button', class: 'btn ghost small', onclick: () => suite(appeler('soigner', n, 10)) }, `${noms[n][0]}.soigner(10)`), r('button', { type: 'button', class: 'btn ghost small', onclick: () => suite(appeler('est_KO', n)) }, `${noms[n][0]}.est_KO()`)); } });
    const duel = () => { const [a, z] = Object.keys(noms).map(Number), l = []; let x = a, y = z; while (objets[a - 1].pv > 0 && objets[z - 1].pv > 0 && l.length < 40) { l.push(appeler('attaquer', x, y)); [x, y] = [y, x]; } if (l.length) suite(null, l); else suite(appeler('est_KO', objets[a - 1].pv > 0 ? z : a)); };
    const alias = () => { const [a] = Object.keys(noms).map(Number); if (noms[a].length > 1) return; noms[a].push('copie'); const e = etape('appel', 'alias', a, [], `copie = ${noms[a][0]}`); suite(e); };
    const rival = () => { const n = autre(0); delete noms[n]; objets[n - 1] = null; const e = creer(prochain); prochain = 2 + ((prochain - 1) % (PERSOS.length - 2)); suite(e); };
    const depart = () => { objets = []; noms = {}; histo = []; classes = {}; prochain = 2; const a = creer(0), z = creer(1); L.charger([a, z], classes, 0); L.jouer(); eclairer('__init__'); console_.textContent = histo.map((x) => '>>> ' + x).join('\n'); };
    const questions = r('div', { class: 'card' }, r('h3', { style: 'margin-top:0' }, '👀 Observe et réponds'), QUESTIONS.map((q) => { const retour = r('p', { class: 'small', role: 'status' }), opts = q.choix.map((c, i) => r('button', { type: 'button', class: 'qopt', onclick: () => { opts.forEach((o) => o.classList.remove('bad')); opts[i].classList.add(i === q.ok ? 'good' : 'bad'); if (i === q.ok) opts.forEach((o) => { o.disabled = true; }); retour.textContent = i === q.ok ? '✅ ' + q.pour : 'Pas tout à fait. Essaie dans l’arène, puis réponds de nouveau.'; } }, c)); return r('div', { class: 'ar-question' }, r('p', { style: 'margin:8px 0 2px;font-weight:800' }, q.q), r('div', { class: 'row' }, opts), retour); }));
    zone.append(r('div', { class: 'grid2 ar-demo' }, r('div', { class: 'card' }, r('h2', {}, '🏟️ L’arène des gardiens'), r('p', { class: 'small muted' }, 'Chaque carte est un objet. Appelle une méthode et regarde quels attributs changent.'), L.noeud, r('div', { class: 'row ar-plus' }, r('button', { type: 'button', class: 'btn rose', onclick: duel }, '⚔️ Duel complet'), r('button', { type: 'button', class: 'btn ghost', onclick: alias }, 'copie = cristalys'), r('button', { type: 'button', class: 'btn ghost', onclick: rival }, '+ Nouvel adversaire'), r('button', { type: 'button', class: 'btn ghost', onclick: depart }, '↺ Recommencer')), console_),
      r('div', {}, r('div', { class: 'card', style: 'margin-bottom:14px' }, r('h2', {}, 'La classe : le modèle'), code, r('div', { class: 'msg info small' }, r('b', {}, 'Liste ou objet ? '), 'Avec une liste, il faut se rappeler que les points de vie sont dans givre[2]. Avec un objet, on écrit givre.pv : les données ont un nom, et les méthodes voyagent avec elles.')), questions)));
    depart();
  }
  window.ArenePOO = { demo, rejouer, SUITES, PYTHON };
})();
