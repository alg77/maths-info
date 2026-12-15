import { runLab, schema } from "./execution.js";
import { player } from "./stage.js";
function preview(code, view) {
  let tpl = document.createElement("template");
  tpl.innerHTML = code;
  let list = [...tpl.content.querySelectorAll("*")];
  for (let el of list) {
    if (!["H1", "UL", "LI", "STYLE"].includes(el.tagName)) {
      el.remove();
      continue;
    }
    for (let attr of [...el.attributes]) el.removeAttribute(attr.name);
    if (el.tagName === "STYLE" && /url\s*\(|@|\\|<|>/i.test(el.textContent))
      el.remove();
  }
  let root = document.createElement("div"),
    s = root.attachShadow({ mode: "closed" });
  s.append(tpl.content.cloneNode(true));
  document.body.append(root);
  let h = s.querySelector("h1"),
    ul = s.querySelector("ul"),
    li = [...(ul?.querySelectorAll(":scope > li") || [])];
  let ok = !!(
    h &&
    /noël/i.test(h.textContent) &&
    ul &&
    h.parentNode === s &&
    ul.parentNode === s &&
    h.compareDocumentPosition(ul) & 4 &&
    li.length === 3 &&
    li.every((v) => v.textContent.trim()) &&
    getComputedStyle(h).color === "rgb(181, 70, 111)"
  );
  root.remove();
  let frame = document.createElement("iframe");
  frame.sandbox = "";
  frame.title = "Catalogue isolé";
  frame.srcdoc =
    "<meta charset=utf-8><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';style-src 'unsafe-inline'\">" +
    tpl.innerHTML;
  view.replaceChildren(frame);
  return {
    ok,
    msg: ok
      ? "Catalogue prêt."
      : "Vérifie le titre, sa couleur calculée, puis les trois éléments de liste.",
  };
}
export function launchLab({
  e,
  d,
  stat,
  show,
  save,
  esc,
  dispose,
  advance,
  flat,
}) {
  let web = e.lab === "web",
    sql = e.lab === "sql",
    has = !!e.scene,
    stop,
    clear,
    success = false;
  d.code ??= e.starter;
  d.scene ??= e.scene;
  let stack = ["stack", "queue"].includes(e.lab),
    push = e.lab === "stack" ? "empiler" : "enfiler",
    pop = e.lab === "stack" ? "depiler" : "defiler";
  show(
    e.title,
    `<div id="lab"><div class="goal">${esc(e.q)}</div>
 ${sql ? "<details><summary>Schéma et données fictives</summary><pre>" + esc(schema) + "</pre></details>" : ""}
 <div class="labgrid"><div>
 <div class="tools"><button id="run" class="primary">▶ Exécuter</button><button id="halt" disabled>Arrêter</button><button id="restart">Réinitialiser</button>
 ${e.lab === "hanoi" ? '<label>Colis <select id="disks"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label>' : ""}</div>
 <textarea id="code" class="source" aria-label="Programme" spellcheck="false" autocorrect="off" autocapitalize="off"></textarea>
 ${has ? '<div class="tools">Appels libres ' + (stack ? '<button id="push">+ Entrée</button><button id="pop">− Sortie</button>' : "") + '</div><textarea class="source" spellcheck="false" autocapitalize="off" aria-label="Appels" id="scene"></textarea>' : ""}
 <div class="tools">Console <small>• Chaque exécution repart de zéro.</small></div>
 <pre class="console" role="status">Prêt.</pre></div>
 <div class="side"><div class="stage">${sql ? "Résultats SQLite" : web ? "Aperçu du catalogue" : "Exécute le programme pour observer les états."}</div>
 ${sql || web ? "" : '<div class="tools"><button id="pause">Pause / Lire</button><button id="again">Rejouer</button><button id="step">État suivant</button><button id="speed">× 1</button></div><b class="current"></b><div class="inspect"></div><details open><summary>Journal des actions</summary><pre class="log"></pre></details>'}
 <button id="accept" class="primary" disabled>Valider la mission</button></div></div></div>`,
    web ? "HTML et CSS" : sql ? "SQL · SQLite" : "Python 3 · Skulpt",
  );
  const box = document.querySelector("#lab"),
    $ = (k) => box.querySelector(k),
    input = $("#code"),
    scene = $("#scene"),
    out = $(".console"),
    stage = $(".stage");
  input.value = d.code;
  if (scene) scene.value = d.scene;
  function halt() {
    stop?.();
    stop = null;
    $("#halt").disabled = true;
    $("#run").disabled = false;
  }
  function invalidate() {
    halt();
    clear?.();
    success = false;
    $("#accept").disabled = true;
    out.textContent = "Prêt.";
    stage.textContent = "";
    for (let s of box.querySelectorAll(".current,.log,.inspect"))
      s.textContent = "";
  }
  function edit() {
    invalidate();
    d.code = input.value;
    d.scene = scene?.value || "";
    save();
  }
  for (const el of box.querySelectorAll("textarea")) {
    el.maxLength = 10000;
    el.oninput = edit;
    el.onkeydown = (ev) => {
      if (ev.key === "Tab" && !ev.shiftKey) {
        ev.preventDefault();
        el.setRangeText("    ", el.selectionStart, el.selectionEnd, "end");
        edit();
      }
      if (ev.ctrlKey && ev.key === "Enter") run();
    };
  }
  if ($("#disks")) $("#disks").onchange = invalidate;
  function display(r) {
    halt();
    out.textContent = r.msg.trim();
    out.classList.toggle("passed", !!r.ok);
    if (r.table)
      stage.innerHTML =
        "<table><thead><tr>" +
        r.table.columns.map((c) => "<th>" + esc(c) + "</th>").join("") +
        "</tr></thead><tbody>" +
        r.table.values
          .map(
            (row) =>
              "<tr>" +
              row.map((c) => "<td>" + esc(c) + "</td>").join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table><small>Aperçu limité à 50 lignes.</small>";
    if (r.events?.length)
      try {
        clear = player(box, e.lab, r.events, esc, flat);
      } catch {
        stage.textContent = "États disponibles dans la console.";
        out.textContent += "\n" + JSON.stringify(r.events).slice(0, 2000);
      }
    success = !!r.ok;
    $("#accept").disabled = !success;
    if (!success) stat.fail++;
    save();
  }
  function run() {
    edit();
    stat.tries++;
    out.textContent = "Exécution…";
    $("#halt").disabled = false;
    $("#run").disabled = true;
    try {
      if (web) display(preview(input.value, stage));
      else
        stop = runLab(
          e,
          input.value,
          d.scene,
          $("#disks")?.value || 3,
          display,
        );
    } catch (error) {
      display({ msg: String(error) });
    }
  }
  $("#run").onclick = run;
  $("#halt").onclick = () => {
    halt();
    out.textContent = "Exécution interrompue.";
  };
  $("#restart").onclick = () => {
    input.value = e.starter;
    if (scene) scene.value = e.scene;
    edit();
  };
  $("#accept").onclick = () => {
    if (success) {
      stat.passed = true;
      advance();
    }
  };
  if (stack) {
    $("#push").onclick = () => {
      scene.value +=
        "\ncadeaux." +
        push +
        '("' +
        String.fromCharCode(65 + ((scene.value.split(push).length - 1) % 26)) +
        '")';
      run();
    };
    $("#pop").onclick = () => {
      scene.value += "\nprint(cadeaux." + pop + "())";
      run();
    };
  }
  dispose(() => {
    halt();
    clear?.();
  });
}
