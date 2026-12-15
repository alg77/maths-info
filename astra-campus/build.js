import { build } from "esbuild";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
mkdirSync("dist", { recursive: true });
import { getPack } from "./scenarios/catalog.js";
import { createRequire } from "node:module";
globalThis.Sk = {};
createRequire(import.meta.url)("./node_modules/skulpt/dist/skulpt-stdlib.js");
const sys = Sk.builtinFiles.files["src/builtin/sys.js"];
for (const level of ["5e", "4e", "1re", "Tle"]) {
  const target = "dist/" + (level === "5e" ? "index" : level) + ".html";
  const nsi = ["1re", "Tle"].includes(level);
  const pack = getPack(level);
  const data = (id, path, extra = "") =>
    '<script type="text/plain" id="' +
    id +
    '">' +
    Buffer.from(read("node_modules/" + path, "utf8") + extra).toString(
      "base64",
    ) +
    "</script>";
  const deps =
    (nsi
      ? data(
          "python",
          "skulpt/dist/skulpt.min.js",
          "\n;self._sys=" + JSON.stringify(sys),
        )
      : "") + (level === "Tle" ? data("sqlite", "sql.js/dist/sql-asm.js") : "");
  const js = (
    await build({
      entryPoints: ["src/main.js"],
      bundle: true,
      define: { __PACK__: JSON.stringify(pack), __NSI__: String(nsi) },
      minify: true,
      write: false,
      target: "es2020",
    })
  ).outputFiles[0].text;
  const font = (name, path) =>
    "@font-face{font-family:" +
    name +
    ";src:url(data:font/woff2;base64," +
    read("node_modules/" + path + ".woff2", "base64") +
    ")}";
  write(
    target,
    `<!DOCTYPE html><html lang="fr"><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; worker-src blob:; frame-src 'self' about:; connect-src 'none'; base-uri 'none'; form-action 'none'"><meta name=viewport content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${level} · Mission Noël • Sakura Escape</title><style>${font("Concert", "@fontsource/concert-one/files/concert-one-latin-400-normal") + font("Open", "@fontsource-variable/open-sans/files/open-sans-latin-wght-normal") + read("src/style.css")}</style><body><canvas id="world"></canvas><div id="tags"></div><main></main><dialog></dialog><div id="notice" role="status"></div><article></article>${deps}<script>${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
  );
  const notices = [
    "three",
    ...(nsi ? ["skulpt"] : []),
    ...(level === "Tle" ? ["sql.js"] : []),
    "@fontsource/concert-one",
    "@fontsource-variable/open-sans",
  ]
    .map(
      (name) => name + "\n" + read("node_modules/" + name + "/LICENSE", "utf8"),
    )
    .join("\n\n");
  write(
    target,
    read(target, "utf8") + "\n<!--\n" + notices.replaceAll("--", "—") + "\n-->",
  );
}
import { campaign } from "./scenarios/campaign.js";
import { defaults, chapters } from "./scenarios/noel.js";
import { profiles } from "./src/config.js";
import { demos } from "./scenarios/extensions.js";
mkdirSync("configs", { recursive: true });
const dump = (name, obj) =>
  write("configs/" + name + ".json", JSON.stringify(obj, null, 2) + "\n");
for (const profile in profiles) dump(profile, { ...defaults, profile });
dump("manifeste-5e", campaign(defaults).pack);
dump(
  "banque-5e",
  campaign({
    ...defaults,
    profile: "Complet",
    active: chapters,
    tri: [0, 1, 2, 3, 4, 5, 6],
  }).pack,
);
for (const level of ["4e", "1re", "Tle"]) {
  const pack = getPack(level);
  dump("banque-" + level, pack);
  dump("seance-" + level, {
    ...defaults,
    level,
    active: chapters.filter((k) => pack.active.includes(k)),
    profile: "Libre",
    bonus: false,
  });
}
dump("Tle-court", {
  ...defaults,
  level: "Tle",
  profile: "Standard",
  active: ["N1", "G1", "N2"],
  bonus: false,
});
for (let pack of demos) dump(pack.id, pack);
const levels = [
  ["index", "Maths 5ᵉ", "Le mystère de l’étoile brisée", "#29705a", "◆"],
  ["4e", "Maths 4ᵉ", "Le mystère de la machine à cadeaux", "#386296", "△"],
  ["1re", "NSI Première", "Un bug au pôle Nord", "#a63a5a", "{ }"],
  [
    "Tle",
    "NSI Terminale",
    "Cyber Noël • Le traîneau piraté",
    "#61479a",
    "&lt;/&gt;",
  ],
];
let cards = levels
  .map(
    ([file, grade, desc, color, symbol]) =>
      `<a href="${file}.html" style="--tone:${color}"><svg viewBox="0 0 226 153" aria-hidden="true"><rect width="226" height="153" fill="#bcdceb"/><circle cx="158" cy="40" r="26" fill="#fff3cd"/><path d="M0 105L36 24 72 105 M139 108L191 42 226 108" fill="#86b2cd"/><ellipse cx="92" cy="156" rx="215" ry="56" fill="#fffaf0"/><path d="M31 32l-21 52h10L4 108h55L43 84h9ZM196 53l-19 38h9l-16 25h52l-16-25h9Z" fill="#34695f"/><path d="M70 128V68L113 26l43 42v60" fill="currentColor"/><path d="M57 77L113 24l56 53" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none"/><g fill="#ffd675"><rect x="79" y="88" width="17" height="19"/><rect x="130" y="88" width="17" height="19"/></g><rect x="103" y="91" width="20" height="37" rx="6" fill="#502d3d"/><circle cx="117" cy="111" r="2" fill="#fff5c3"/><text x="113" y="75" fill="white" font-family="Concert" font-size="24" text-anchor="middle">${symbol}</text></svg><strong>${grade}</strong><span>${desc}</span><b>Entrer &nbsp; →</b></a>`,
  )
  .join("");
const css = read("dist/index.html", "utf8").match(
  /<style>(@font-face[^}]+}@font-face[^}]+})/,
)[1];
write(
  "dist/Jouer.html",
  read("src/start.html", "utf8")
    .replace("@fonts", css)
    .replace("@levels", cards) +
    "\n<!--" +
    ["concert-one", "open-sans"]
      .map((k) => read("licences/" + k + ".txt", "utf8").replaceAll("--", "—"))
      .join("\n") +
    "-->",
);
