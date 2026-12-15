// Exécution jetable. Les données sont les seules valeurs renvoyées au lecteur.
export const schema = `
PRAGMA foreign_keys=ON;
CREATE TABLE Lutin(id INTEGER PRIMARY KEY, nom TEXT NOT NULL);
CREATE TABLE Cadeau(id INTEGER PRIMARY KEY, nom TEXT, quantite INTEGER);
CREATE TABLE Commande(id INTEGER PRIMARY KEY, lutin INTEGER REFERENCES Lutin(id), cadeau INTEGER REFERENCES Cadeau(id), nombre INTEGER, etat TEXT);
CREATE TABLE Recette(id INTEGER PRIMARY KEY, nom TEXT);
CREATE TABLE Ingredient(id INTEGER PRIMARY KEY, recette INTEGER REFERENCES Recette(id), nom TEXT);
INSERT INTO Lutin VALUES(1,'Noé'),(2,'Mie'),(3,'Lune');
INSERT INTO Cadeau VALUES(1,'Ballon',10),(2,'Robot',8),(3,'Peluche',2),(4,'Livre',24),(5,'Train',5);
INSERT INTO Commande VALUES(1,2,4,3,'attente'),(2,1,1,5,'attente'),(3,2,3,2,'attente'),(4,3,1,4,'prête'),(5,1,4,9,'prête');
INSERT INTO Recette VALUES(1,'Lune'),(2,'Sapin');
INSERT INTO Ingredient VALUES(1,1,'sucre'),(2,1,'beurre'),(3,2,'épices'),(4,1,'farine'),(5,1,'sucre');
PRAGMA query_only=ON;`;
function database() {
  self.onmessage = async ({ data: { code, solution, order, schema } }) => {
    try {
      const SQL = await initSqlJs(),
        db = new SQL.Database();
      db.run(schema);
      if (
        !/^\s*(select|with)\b/i.test(
          code.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, ""),
        )
      )
        throw Error("Utilise une requête de lecture SELECT ou WITH.");
      const expected = db.exec(solution)[0],
        r = db.exec(code);
      if (r.length > 1) throw Error("Affiche un seul résultat.");
      const result = r[0] || { columns: [], values: [] },
        key = (a) =>
          JSON.stringify(order ? a : a.map((v) => JSON.stringify(v)).sort());
      const ok = key(expected.values) === key(result.values);
      let table = {
        columns: result.columns.slice(0, 12),
        values: result.values
          .slice(0, 50)
          .map((r) => r.slice(0, 12).map((v) => String(v).slice(0, 120))),
      };
      self.postMessage({
        table,
        ok,
        msg:
          result.values.length +
          " ligne(s)" +
          (ok
            ? ""
            : " · Vérifie les colonnes, les lignes" +
              (order ? " et leur ordre." : ".")),
      });
      db.close();
    } catch (err) {
      self.postMessage({ msg: err.message });
    }
  };
}
function python() {
  self.onmessage = async ({ data: { code, scene, pre, wrap, test } }) => {
    let events = [],
      log = "",
      phase = "programme";
    const out = (s) => {
      log += s;
      if (log.length > 12000) throw Error("Sortie trop longue.");
    };
    try {
      Sk.configure({
        output: out,
        read(path) {
          if (path === "src/builtin/sys.js") return self._sys;
          throw Error("Modules externes désactivés.");
        },
        __future__: Sk.python3,
        execLimit: 1700,
        yieldLimit: 80,
      });
      const deny = new Sk.builtin.func(() => {
        throw new Sk.builtin.RuntimeError(
          "Fonction indisponible dans cet atelier.",
        );
      });
      for (let k of [
        "__import__",
        "open",
        "exec",
        "eval",
        "compile",
        "input",
        "raw_input",
        "js",
        "jseval",
        "quit",
        "exit",
      ])
        Sk.builtins[k] = deny;
      Sk.builtins._emit = new Sk.builtin.func((a, b) => {
        const v = [
          String(Sk.ffi.remapToJs(a)).slice(0, 80),
          Sk.ffi.remapToJs(b),
        ];
        if (events.length >= 120 || JSON.stringify(v).length > 4096)
          throw Error(
            "Limite de la scène atteinte (120 actions ou état trop grand).",
          );
        events.push(v);
        return Sk.builtin.none.none$;
      });
      Sk.builtins._tests = new Sk.builtin.func(() => {
        phase = "tests";
        return Sk.builtin.none.none$;
      });
      const src = [pre, code, wrap, scene, "_tests()", test].join("\n");
      await Sk.misceval.asyncToPromise(() =>
        Sk.importMainWithBody("<stdin>", false, src, true),
      );
      self.postMessage({ events, ok: true, msg: log + "\nTests réussis." });
    } catch (err) {
      let s = String(err).replace(
        "TimeLimitError: Program exceeded run time limit.",
        "Délai dépassé. La boucle a-t-elle une condition d’arrêt ?",
      );
      const off = pre.split("\n").length;
      s = s.replace(/on line (\d+)/, (a, n) =>
        +n > off && +n <= off + code.split("\n").length
          ? "· ligne " + (+n - off)
          : "",
      );
      self.postMessage({
        events,
        ok: false,
        msg:
          log + "\n" + (phase === "tests" ? "Test · " : "") + s.slice(0, 500),
      });
    }
  };
}
const pre = `def verifier(condition, message):
    if not condition:
        raise ValueError(message)
_visible = True
def montrer(action, etat):
    if _visible:
        _emit(action, etat)`;
const tasks = {
  robot: [
    `_p = [0,0,0,0,0]
def preparer_pate():
    verifier(_p[0] == 0, "Une seule pâte suffit.")
    _p[0], _p[1] = 1, 12
    montrer("Pâte", _p[1:])
def decouper_biscuit():
    verifier(_p[1] > 0, "Il manque de la pâte.")
    _p[1] -= 1
    _p[2] += 1
    montrer("Découpe", _p[1:])
def enfourner():
    verifier(_p[2] > 0, "La plaque est vide.")
    _p[3] += _p[2]
    _p[2] = 0
    montrer("Cuisson", _p[1:])
def emballer():
    verifier(_p[3] > 0, "Pas de biscuit cuit disponible.")
    _p[3] -= 1
    _p[4] += 1
    montrer("Emballage", _p[1:])`,
    `verifier(_p[4] == 12, "La commande attend douze biscuits emballés.")`,
  ],
  sort: [
    `_bacs = []
def ranger(masse, bac):
    verifier(bac in [0,1], "Bac 0 ou 1 attendu.")
    _bacs.append([masse,bac])
    montrer("Ranger " + str(masse), _bacs[:])`,
    `for _lot in [[2,5,9,3],[],[5,4,5,3,10],[1,1]]:
    _bacs = []
    _res = trier(_lot[:])
    montrer("Retour " + str(_res), _bacs[:])
    verifier(_bacs == [[m,int(m>=5)] for m in _lot], "Vérifie les bacs et le seuil pour " + str(_lot))
    verifier(_res == sum([int(m >= 5) for m in _lot]), "Compteur incorrect.")
    _visible = False`,
  ],
  fuel: [
    "",
    `for _d in [[3,5,2],[],[1,2],[5],[2,2,2,2]]:
    _c=cout(_d[:])
    montrer("Coût " + str(_c), _d)
    verifier(_c==sum(_d)+2*len(_d), "Vérifie le coût de " + str(_d))`,
  ],
  hanoi: [
    `def deplacer(a,b):
    verifier(a in _t and b in _t and a!=b, "Supports distincts A, B ou C attendus.")
    verifier(len(_t[a])>0, "Départ vide sur "+a)
    verifier(not _t[b] or _t[b][-1]>_t[a][-1], "Un grand colis écraserait le petit sur "+b)
    _t[b].append(_t[a].pop())
    _nb[0]+=1
    verifier(_nb[0]<65,"Trop de coups.")
    montrer(a+" → "+b, [_t[x][:] for x in "ABC"])`,
    `for _n in [TAILLE,1,2,3,4,5]:
    _t={"A":list(range(_n,0,-1)), "B":[], "C":[]}
    _nb=[0]
    montrer("Départ", [_t[x][:] for x in "ABC"])
    hanoi(_n,"A","B","C")
    verifier(len(_t["C"]) == _n, "Pile incomplète pour n = "+str(_n))
    verifier(_nb[0] == 2**_n-1, "Cherche un chemin plus court.")
    _visible=False`,
  ],
  arena: [
    "",
    `_visible = False
for _v,_f in [(80,25),(8,12),(30,0),(100,19)]:
    _a=Gardien("A",100,_f)
    _b=Gardien("B",_v,3)
    verifier(_a.nom=="A" and _b.nom=="B" and _a.force==_f and _b.force==3 and _a.pv_max==100 and _b.pv_max==_v and _b.pv==_v and _a.pv==100,"Vérifie le constructeur.")
    _attendu=_v
    for _i in range(3):
        _a.attaque(_b)
        _attendu=max(0,_attendu-_f)
        verifier(_a.pv==100,"L’attaquant a perdu des PV.")
        verifier(_b.pv==_attendu,"Vérifie les dégâts sur la cible et la borne zéro.")
    for _q in [2,0,15,140]:
        _b.soin(_q)
        _attendu=min(_v,_attendu+_q)
        verifier(_b.pv==_attendu and _b.pv_max==_v and _a.pv==100,"Vérifie le soin, la cible et le plafond.")
    _b.attaque(_a)
    verifier(_a.pv==97 and _b.pv==_v,"Vérifie l’indépendance des objets.")`,
  ],
  cookie: [
    "",
    `_visible=False
_a=Biscuit("A")
_b=Biscuit("B")
verifier(_a.nom=="A" and _a.etat=="cru","Le biscuit naît cru.")
_a.decorer()
verifier(_a.etat=="cru","Le glaçage ne tient pas sur la pâte crue !")
_a.cuire()
verifier(_a.etat=="cuit" and _b.etat=="cru","Vérifie la cuisson et l’indépendance.")
_a.decorer()
_a.cuire()
verifier(_a.etat=="décoré" and _b.etat=="cru","Le décor doit rester en place.")`,
  ],
};
function objectHarness(kind) {
  const [klass, methods, props] = {
    arena: ["Gardien", ["attaque", "soin"], ["nom", "pv", "pv_max", "force"]],
    cookie: ["Biscuit", ["cuire", "decorer"], ["nom", "etat"]],
    stack: ["Pile", ["empiler", "depiler", "sommet", "est_vide"], ["data"]],
    queue: ["File", ["enfiler", "defiler", "premier", "est_vide"], ["data"]],
  }[kind];
  return `_objs=[]
def _suivre(fn, action):
    def appel(self, *args, **kwargs):
        r=fn(self,*args,**kwargs)
        if _visible:
            if action=="création":
                _objs.append(self)
            numero=0
            etats=[]
            for j,obj in enumerate(_objs):
                if obj is self:
                    numero=j+1
                etats.append([${props.map((k) => 'getattr(obj,"' + k + '",None)').join(",")}])
            montrer("#"+str(numero)+" "+action+(" → "+str(r) if r is not None else ""),etats)
        return r
    return appel
${["__init__", ...methods].map((m) => `${klass}.${m}=_suivre(${klass}.${m},"${m === "__init__" ? "création" : m}")`).join("\n")}`;
}
function stackTest(stack) {
  const [c, add, out, read, idx] = stack
    ? ["Pile", "empiler", "depiler", "sommet", -1]
    : ["File", "enfiler", "defiler", "premier", 0];
  return `_visible=False
_s=${c}()
_t=${c}()
verifier(_s.est_vide() is True and _s.${out}() is None and _s.${read}() is None, "Vérifie la structure vide.")
_l=[]
for _x in ["A","B","C","D"]:
    _s.${add}(_x)
    _l.append(_x)
    verifier(_s.data==_l and _s.est_vide() is False and _t.est_vide() is True, "Vérifie l’ajout et l’indépendance.")
while _l:
    verifier(_s.${read}()==_l[${idx}] and _s.data==_l, "Vérifie la consultation sans retrait.")
    verifier(_s.${out}()==_l.pop(${idx}) and _s.data==_l, "Le retrait ne respecte pas l’ordre demandé.")
verifier(_s.est_vide() is True and _s.${out}() is None, "Vérifie le dernier retrait.")`;
}
export function runLab(e, code, scene, size, finish) {
  let sql = e.lab === "sql",
    obj = ["arena", "cookie", "queue", "stack"].includes(e.lab),
    kind = e.lab;
  let src = atob(
    document.getElementById(sql ? "sqlite" : "python").textContent,
  );
  let url = URL.createObjectURL(
    new Blob(
      [
        Uint8Array.from(src, (c) => c.charCodeAt(0)),
        "\n;(",
        (sql ? database : python).toString(),
        ")()",
      ],
      { type: "text/javascript" },
    ),
  );
  let worker = new Worker(url);
  URL.revokeObjectURL(url);
  const stop = () => {
      clearTimeout(timer);
      worker.terminate();
    },
    done = (result) => {
      stop();
      finish(result);
    };
  let timer = setTimeout(
    () => done({ msg: "Délai dépassé. Vérifie la condition d’arrêt." }),
    4500,
  );
  worker.onmessage = (ev) => done(ev.data);
  worker.onerror = (ev) => {
    ev.preventDefault();
    done({ msg: ev.message || "Moteur indisponible." });
  };
  if (sql)
    worker.postMessage({ schema, code, solution: e.solution, order: e.order });
  else
    worker.postMessage({
      code,
      scene,
      wrap: obj ? objectHarness(kind) : "",
      pre: pre + "\n" + (tasks[kind]?.[0] || ""),
      test:
        tasks[kind]?.[1].replace("TAILLE", size) ?? stackTest(kind === "stack"),
    });
  return stop;
}
