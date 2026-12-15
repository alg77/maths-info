import {
  games,
  prizes,
  printNames,
  reward,
  venues,
} from "../scenarios/campus.js";
import { arcade } from "./arcade.js";
export const riddles = [
  [
    "Les wagons",
    "Le colis bleu passe avant le vert. Le rouge suit le vert. Quel colis est au milieu ?",
    ["Vert", "Rouge", "Bleu"],
    0,
    "Le seul ordre possible est bleu, vert, rouge.",
  ],
  [
    "Le sentier",
    "Deux chemins relient la gare à la grotte. Le premier coûte 3 + 5. Le second coûte 2 + 2 + 3. Quel coût minimal ?",
    ["8", "7", "5"],
    1,
    "Le sentier avec trois tronçons coûte 7.",
  ],
  [
    "Robot pâtissier",
    "Un motif vaut avancer, avancer, tourner à droite. Après quatre répétitions, à combien de cases du départ se trouve le robot ?",
    ["8", "4", "0"],
    2,
    "Il a dessiné un carré de côté 2.",
  ],
  [
    "Les rubans",
    "Un ruban contient 2 étoiles. À chaque passage la machine double le nombre puis ajoute une étoile. Combien après trois passages ?",
    ["17", "23", "15"],
    1,
    "Les valeurs successives sont 2, 5, 11, 23.",
  ],
  [
    "Le réseau",
    "Le dépôt A est relié à B et C. B est relié à D. C est relié à D et E. Quel dépôt protège l’unique liaison vers E ?",
    ["C", "A", "B"],
    0,
    "Tout trajet vers E passe par C.",
  ],
  [
    "Les étiquettes",
    "Avec deux symboles possibles à chaque position, combien de codes différents de longueur 4 peut-on imprimer ?",
    ["8", "12", "16"],
    2,
    "Deux choix indépendants à chaque étape donnent 16 codes.",
  ],
];
export function moveHanoi(towers, i, j) {
  const v = towers[i]?.at(-1);
  if (!v || i === j || !towers[j] || towers[j].at(-1) < v) return false;
  towers[j].push(towers[i].pop());
  return true;
}
export function activityActions({
  state,
  show,
  btn,
  save,
  close,
  canvas,
  dress,
  hud,
  dispose,
  toast,
}) {
  let towers,
    n,
    pick,
    count,
    result = "",
    hp,
    turn,
    round = 0,
    cart = [0, 0, 0];
  const actions = {
    venue(id) {
      const p = state();
      if (id === "A")
        return show(
          "Arcade des neiges",
          "<nav>" + games.map((v, i) => btn(v, "arc:" + i)).join("") + "</nav>",
        );
      if (id === "L") {
        let ready = Object.keys(p.done).length;
        return show(
          "Imprimantes de Filament",
          (!ready
            ? "Restaure d’abord un atelier."
            : p.flat
              ? "L’impression animée nécessite l’accès 3D."
              : p.print?.finished
                ? btn(
                    "Récupérer " + printNames[p.print.index],
                    "collect",
                    "primary",
                  )
                : p.print
                  ? "Impression en cours. Observe l’établi gauche."
                  : "<p>Choisis un modèle puis regarde la buse parcourir les couches sur l’établi de gauche.</p><nav>" +
                    printNames
                      .map((x, j) => btn(x, "fabricate:" + j))
                      .join("") +
                    "</nav>") + btn("Retour", "close"),
        );
      }
      if (id === "M") {
        cart = [0, 0, 0];
        return actions.market();
      }
      if (id === "P") return actions.hanoi("3");
      if (id === "V") return actions.wardrobe();
      if (id === "B") return actions.duel();
      return show(
        venues[id][0],
        "<p>Chaque énigme résolue débloque un accessoire ou un compagnon.</p><nav>" +
          riddles
            .map(([name], j) =>
              btn((p.extra["logic" + j] ? "✓ " : "") + name, "logic:" + j),
            )
            .join("") +
          "</nav>",
      );
    },
    market(i) {
      if (i === "reset") cart = [0, 0, 0];
      else if (i != null && cart.reduce((a, b) => a + b) < 7) cart[+i]++;
      const total = cart[0] * 2 + cart[1] * 3 + cart[2] * 5,
        n = cart.reduce((a, b) => a + b),
        ok = n === 7 && total === 22 && cart.every((v) => v > 0);
      if (ok) {
        reward(state(), 5);
        save();
      }
      show(
        "Le marché des lutins",
        "<p>Compose un panier de sept articles pour exactement 22 flocons. Prends au moins un article de chaque sorte.</p><nav>" +
          ["Brioche · 2", "Étoile · 3", "Train · 5"]
            .map((x, j) => btn(x + " ❄ × " + cart[j], "market:" + j))
            .join("") +
          "</nav><p>" +
          n +
          " / 7 articles &nbsp; • &nbsp; " +
          total +
          " / 22 ❄</p>" +
          (ok
            ? "Panier prêt ! Tu as gagné la tenue prune. " +
              btn("Vestiaire", "wardrobe")
            : n === 7
              ? "Vérifie le prix total et les trois quantités. "
              : "") +
          btn("Vider le panier", "market:reset"),
      );
    },
    arc(k) {
      const i = +k;
      show(
        games[i],
        '<div id="playbox"><div>' +
          [
            "Déplace le traîneau et envoie des étoiles avec Espace ou ✦.",
            "Dirige le train avec les flèches. Attrape six cadeaux sans toucher les wagons.",
            "Rattrape la balle avec la raquette et ouvre les cadeaux.",
            "Retrouve les six paires.",
          ][i] +
          '</div><canvas width="420" height="300"></canvas><div class="pad">' +
          (i === 1
            ? ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"]
            : i === 2
              ? ["ArrowLeft", "ArrowRight"]
              : ["ArrowLeft", " ", "ArrowRight"]
          )
            .map(
              (d) =>
                '<button data-dir="' +
                d +
                '">' +
                {
                  ArrowLeft: "◀",
                  ArrowUp: "▲",
                  ArrowDown: "▼",
                  ArrowRight: "▶",
                  " ": "✦",
                }[d] +
                "</button>",
            )
            .join("") +
          "</div><output></output></div>" +
          btn("Rejouer", "arc:" + i) +
          btn("Bornes", "venue:A"),
      );
      dispose(
        arcade(i, document.querySelector("#playbox"), () => {
          state().extra["arc" + i] = true;
          save();
        }),
      );
    },
    logic(k) {
      let [title, q, choices] = riddles[k];
      show(
        title,
        "<p>" +
          q +
          "</p><nav>" +
          choices.map((t, j) => btn(t, "reply:" + k + ":" + j)).join("") +
          "</nav>",
      );
    },
    reply(k, j) {
      let p = state(),
        [title, q, choices, r, why] = riddles[k];
      if (+j !== r)
        return show(
          title,
          "Essaie de reproduire la situation sur ton brouillon." +
            btn("Réessayer", "logic:" + k),
        );
      p.extra["logic" + k] = true;
      let v = reward(p, +k);
      save();
      show(
        title,
        why +
          "<p>Vestiaire · " +
          v +
          "</p>" +
          btn("Autre défi", "venue:Q") +
          btn("Équiper", "wardrobe"),
      );
    },
    fabricate(k) {
      state().print = { index: +k, t: 0 };
      close();
      hud();
      save();
    },
    collect() {
      let p = state();
      if (!p.print?.finished) return;
      p.printed ??= [];
      let name = printNames[p.print.index];
      if (!p.printed.includes(name)) p.printed.push(name);
      p.print = null;
      p.souvenir = true;
      dress();
      close();
      hud();
      save();
      toast(name + " · broche étoilée débloquée");
    },
    wardrobe() {
      let p = state();
      show(
        "Le vestiaire de Velours",
        "<p>Les lutins et la maison des énigmes débloquent des objets. Tous les compagnons donnent les mêmes indices.</p><nav>" +
          (p.collection || [])
            .map((name) =>
              btn(
                name,
                "equip:" + prizes.indexOf(name),
                p.equipped?.includes(name) ? "sel" : "",
              ),
            )
            .join("") +
          (p.printed?.length
            ? btn("Broche étoilée", "pin", p.souvenir ? "sel" : "")
            : "") +
          "</nav><p>Objets fabriqués · " +
          (p.printed?.join(", ") || "aucun") +
          "</p>" +
          btn("Retour", "close"),
      );
    },
    pin() {
      let p = state();
      p.souvenir = !p.souvenir;
      dress();
      save();
      actions.wardrobe();
    },
    equip(k) {
      let p = state(),
        j = +k;
      if (!p.collection.includes(prizes[j])) return;
      p.original ??= {
        pet: p.pet,
        color: p.color,
        glasses: p.glasses,
        scarf: p.scarf,
      };
      let field =
        j < 4 ? "pet" : j < 6 ? "color" : j === 6 ? "glasses" : "scarf";
      p.look ??= {};
      let remove = p.look[field] === j;
      if (remove) {
        delete p.look[field];
        p[field] = p.original[field];
      } else {
        p.look[field] = j;
        p[field] = [0, 1, 1, 1, "#238765", "#764085", true, "#89f5fe"][j];
      }
      if (j < 4) p.special = remove ? 0 : j + 1;
      p.equipped = Object.values(p.look).map((i) => prizes[i]);
      dress();
      save();
      actions.wardrobe();
    },
    hanoi(k) {
      n = +k;
      pick = null;
      count = 0;
      towers = [Array.from({ length: n }, (_, i) => n - i), [], []];
      result = "";
      actions.poles();
    },
    poles() {
      let done = towers[2].length === n;
      if (done) {
        reward(state(), 6);
        save();
      }
      show(
        "Le quai des trois piles",
        "<p>Transfère les cadeaux de A vers C. Choisis la pile de départ puis la pile d’arrivée. Un petit colis ne peut en porter un plus grand.</p><nav>" +
          [2, 3, 4, 5]
            .map((j) => btn(j + " colis", "hanoi:" + j, n === j ? "sel" : ""))
            .join("") +
          '</nav><div class="poles">' +
          towers
            .map((v, j) =>
              btn(
                v
                  .map(
                    (x) =>
                      '<b style="width:' +
                      (23 + 13 * x) +
                      "%;background:hsl(" +
                      (170 + x * 37) +
                      ' 48% 42%)">' +
                      x +
                      "</b>",
                  )
                  .join("") + "ABC"[j],
                "pole:" + j,
                j === pick ? "sel" : "",
              ),
            )
            .join("") +
          "</div>" +
          (done ? "Réussi ! Les lunettes t’attendent au vestiaire." : result) +
          "<p>" +
          count +
          " déplacements · minimum " +
          (2 ** n - 1) +
          "</p>",
      );
    },
    pole(j) {
      if (pick == null) {
        pick = +j;
        result = "Choisis l’arrivée.";
      } else {
        if (moveHanoi(towers, pick, +j)) {
          count++;
          result = "";
        } else result = "Déplacement impossible.";
        pick = null;
      }
      actions.poles();
    },
    duel(k = 0) {
      round = Number(k);
      hp = [70, [50, 60, 70][round]];
      turn = 0;
      actions.fight();
    },
    fight(k) {
      const champ = ["Halo", "Braise", "Névé"][round],
        cycle = [
          [1, 0, 2],
          [0, 2, 2, 1],
          [2, 1, 2, 0, 1],
        ][round],
        signs = ["Glace", "Feuille", "Lumière"];
      if (k) {
        let other = cycle[turn % cycle.length];
        let delta = (+k - 1 - other + 3) % 3;
        if (delta === 2) hp[1] -= 18;
        else if (delta === 1) hp[0] -= 20;
        turn++;
      }
      let p = state(),
        over = hp.some((h) => h <= 0),
        win = hp[1] <= 0;
      if (win && round === 2) {
        reward(p, 7);
        save();
      }
      show(
        "Tournoi des gardiens · " + (round + 1) + " / 3",
        '<p>La glace bat la feuille, la feuille bat la lumière, la lumière bat la glace.</p><div class="duel">❄ Frimas · ' +
          Math.max(0, hp[0]) +
          " PV &nbsp; / &nbsp; ✦ " +
          champ +
          " · " +
          Math.max(0, hp[1]) +
          " PV</div><p>Tour " +
          (turn + 1) +
          " · Cycle de " +
          champ +
          " &nbsp; " +
          cycle.map((v) => signs[v]).join(" → ") +
          ".</p>" +
          (over
            ? win
              ? round === 2
                ? "Tournoi gagné ! Écharpe débloquée. " +
                  btn("Vestiaire", "wardrobe")
                : "Victoire ! " + btn("Manche suivante", "duel:" + (round + 1))
              : "Manche perdue. " + btn("Réessayer", "duel:" + round)
            : "<nav>" +
              signs.map((t, j) => btn(t, "fight:" + (j + 1))).join("") +
              "</nav>"),
      );
    },
  };
  return actions;
}
