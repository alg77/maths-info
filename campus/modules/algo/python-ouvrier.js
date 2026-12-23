// Python dans une tâche de fond : la page reste fluide, et une boucle sans fin s'arrête en fermant la tâche.
// Python vient de la copie déjà présente dans le campus (escape/pyodide). Aucun accès à un autre site.
const BASE = new URL('../../escape/pyodide/', self.location.href).href; let py = null, M = null, monde = null;
WebAssembly.instantiateStreaming = async (r, i) => WebAssembly.instantiate(await (await r).arrayBuffer(), i);
const PRET = `
import sys, json, ast, types
import __pont
def __fabrique():
    m = types.ModuleType('robot')
    class ErreurRobot(Exception): pass
    def relier(nom, arite):
        def f(*a):
            if len(a) != arite: raise TypeError(nom + ('() ne prend rien entre les parenthèses' if arite == 0 else '() attend une valeur entre les parenthèses'))
            g = sys._getframe(1)
            while g and g.f_code.co_filename != '<eleve>': g = g.f_back
            r = json.loads(__pont.appeler(nom, json.dumps(list(a)), g.f_lineno if g else 0))
            if 'erreur' in r: raise ErreurRobot(r['erreur'])
            return r['valeur']
        f.__name__ = nom
        return f
    for n in json.loads(__pont.noms()): setattr(m, n, relier(n, __pont.arite(n)))
    m.__all__ = json.loads(__pont.noms())
    sys.modules['robot'] = m
    return ErreurRobot
__ErreurRobot = __fabrique()
def __compter(code):
    return sum(isinstance(n, ast.stmt) and not isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.Pass)) and not (isinstance(n, ast.Expr) and isinstance(n.value, ast.Constant)) for n in ast.walk(ast.parse(code)))
def __lancer(code):
    try: c = compile(code, '<eleve>', 'exec')
    except SyntaxError as e: return json.dumps({'erreur': 'syntaxe', 'type': type(e).__name__, 'texte': e.msg or '', 'ligne': e.lineno or 0})
    try: exec(c, {'__name__': '__main__'})
    except __ErreurRobot as e: return json.dumps({'erreur': 'robot', 'texte': str(e)})
    except BaseException as e:
        t, l = e.__traceback__, 0
        while t:
            if t.tb_frame.f_code.co_filename == '<eleve>': l = t.tb_lineno
            t = t.tb_next
        return json.dumps({'erreur': 'python', 'type': type(e).__name__, 'texte': str(e), 'ligne': l})
    return json.dumps({'erreur': None, 'instructions': __compter(code)})
`;
// Un fichier manquant bloquerait le chargement sans erreur : on le signale tout de suite.
const fatal = (e) => postMessage({ fatal: String(e?.message || e).slice(0, 200) }); let charge = true;
self.addEventListener('unhandledrejection', (e) => { if (charge) fatal(e.reason); });
const demande = self.fetch.bind(self); self.fetch = async (...a) => { try { const r = await demande(...a); if (!r.ok && charge) fatal(`${r.status} ${r.url}`); return r; } catch (e) { if (charge) fatal(e); throw e; } };
async function demarrer() {
  M = await import('./monde.js'); importScripts(BASE + 'pyodide.js', BASE + 'python_stdlib.js'); const b = atob(self.__PY_STDLIB_B64), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); self.__PY_STDLIB_B64 = null;
  py = await loadPyodide({ indexURL: BASE, stdLibURL: URL.createObjectURL(new Blob([u], { type: 'application/zip' })) });
  const noms = [...M.ACTIONS, ...M.CAPTEURS, ...M.LECTURES];
  py.registerJsModule('__pont', { noms: () => JSON.stringify(noms), arite: (nom) => M.Monde.prototype[nom].length, appeler(nom, args, ligne) { monde.ligne = ligne; try { const v = monde[nom](...JSON.parse(args)); return JSON.stringify({ valeur: v ?? null }); } catch (e) { if (e instanceof M.ErreurRobot) return JSON.stringify({ erreur: e.message }); throw e; } } });
  py.runPython(PRET);
  charge = false;
  // Python est chargé : la tâche n'a plus besoin du réseau. On le lui retire.
  for (const n of ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'WebTransport', 'EventSource', 'Worker', 'importScripts', 'indexedDB', 'caches']) try { Object.defineProperty(self, n, { value: undefined, configurable: false, writable: false }); } catch { /* absent */ }
  for (const m of ['js', 'pyodide_js']) try { py.unregisterJsModule(m); } catch { /* absent */ }
}
let pret = null;
self.onmessage = async ({ data: { id, code, grille } }) => {
  try {
    await (pret ||= demarrer()); if (!grille) { postMessage({ id, pret: true }); return; } postMessage({ id, commence: true });
    let sortie = ''; const noter = { batched: (s) => { if (sortie.length < 2000) sortie += s + '\n'; } }; py.setStdout(noter); py.setStderr(noter);
    monde = new M.Monde(grille); py.globals.set('__code', code); const r = JSON.parse(py.runPython('__lancer(__code)')); monde.ligne = null;
    postMessage({ id, resultat: { ...r, sortie, trace: monde.trace, pas: monde.pas, verdict: r.erreur ? null : monde.verdict() } });
  } catch (e) { postMessage({ id, panne: String(e?.message || e).slice(0, 300) }); }
};
