import { places } from "../scenarios/noel.js";
import { rooms } from "../scenarios/interiors.js";
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
export function portrait(p) {
  const { skin, hair, color, hat, eyes, braid, glasses, scarf } = p;
  return `<svg viewBox="0 0 120 126" class="portrait" aria-label="Portrait de lutin">
 <ellipse cx="60" cy="122" rx="41" ry="33" fill="${color}"/>
 <ellipse cx="60" cy="64" rx="44" ry="42" fill="${hair}"/>
 ${braid ? '<path d="M25 67Q14 88 17 111M95 67Q106 88 103 111" fill="none" stroke="' + hair + '" stroke-width="16" stroke-linecap="round"/>' : ""}
 <rect x="26" y="94" width="68" height="16" rx="8" fill="${scarf || "#fff3dc"}"/>
 <ellipse cx="60" cy="68" rx="39" ry="34" fill="${skin}"/>
 ${repeat(2, (i) => `<g transform="translate(${i ? 77 : 43} 71)"><ellipse rx="4.3" ry="6" fill="${eyes || "#272342"}"/><circle cx="1" cy="-2" r="1.7" fill="white"/><ellipse cx="${i ? 9 : -9}" cy="10" rx="6" ry="3" fill="#ed8985"/>${glasses ? '<circle r="12" stroke="#483447" stroke-width="2.5" fill="none"/>' : ""}</g>`)}
 ${glasses ? '<path stroke="#483447" stroke-width="2" d="M55 71h10"/>' : ""}
 <path d="M55 84q5 6 10 0" fill="none" stroke="#823943" stroke-width="2.3" stroke-linecap="round"/>
 <path d="M19 48Q26 6 59 12${hat ? "Q94 5 102 48" : "Q79 5 104 16L90 22L103 48"}Z" fill="${color}"/>
 <circle cx="${hat ? 60 : 102}" cy="${hat ? 11 : 16}" r="10" fill="#fff6e3"/>
 <rect x="12" y="39" width="96" height="15" rx="8" fill="#fff7eb"/>
 <path fill="#f3c55c" d="M60 18l4 7 8 1-6 6 1 7-7-4-7 4 1-7-6-6 8-1z"/></svg>`;
}
function motif(id) {
  return {
    N1:
      '<g stroke="#ffdd90" stroke-width="7" fill="none"><circle r="23"/>' +
      repeat(
        10,
        (i) => '<path transform="rotate(' + 36 * i + ')" d="M0 -21v-11"/>',
      ) +
      '<circle r="6"/></g>',
    G1: repeat(
      6,
      (i) =>
        '<path transform="rotate(' +
        60 * i +
        ')" d="M0 0V-34M-10 -25L0 -16L10 -25" fill="none" stroke="#dcfdff" stroke-width="4"/>',
    ),
    N2: '<path d="M-9 -30h18v19L28 21Q30 28 20 28H-20Q-30 28 -28 21L-9 -11Z" fill="#d2f7ff"/><path d="M-14 4h28l11 19h-50Z" fill="#dc80ed"/><circle cy="-3" r="5" fill="white"/>',
    G2: '<path d="M-28-14L0-28 28-14V16L0 30-28 16Z" fill="#ffb562"/><path d="M-28-14L0 0 28-14 M0 0V30 M-14-21L15-7V23 M14-21L-15-7V23" fill="none" stroke="#fff2c2" stroke-width="5"/>',
    N3: repeat(
      6,
      (i) =>
        '<rect x="' +
        ((i % 2) * 23 - 22) +
        '" y="' +
        (Math.floor(i / 2) * 22 - 32) +
        '" width="21" height="20" rx="4" fill="#794039" stroke="#ffc899" stroke-width="2"/>',
    ),
    D1:
      '<circle r="30" fill="#ffc581" stroke="#df8f47" stroke-width="3"/>' +
      repeat(
        8,
        (i) =>
          '<circle transform="rotate(' +
          i * 49 +
          ')" cy="' +
          (i % 2 ? 17 : 8) +
          '" r="3" fill="#875143"/>',
      ),
    G3: '<path d="M-30 23H30L0-27Z M0-27V22" stroke="#ffda91" fill="none" stroke-width="6"/>',
  }[id];
}
export function interior(i, task, p, btn) {
  let [, npc, , , color] = places[i],
    locked = task.doc && !p.docs[task.doc[0]],
    done = p.done[i];
  let art = `<svg viewBox="0 0 640 258" class="shop" aria-hidden="true">
 <defs><radialGradient id="warm"><stop stop-color="#ffe7a9"/><stop offset="1" stop-color="${color}"/></radialGradient>
 <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#ac6644"/><stop offset="1" stop-color="#eeb27c"/></linearGradient></defs>
 <rect width="640" height="258" fill="url(#warm)"/>
 ${repeat(16, (k) => '<rect x="' + k * 40 + '" width="38" height="190" fill="#572e42" opacity=".14"/>')}
 <path d="M0 172H640V258H0Z" fill="url(#floor)"/><path d="M0 169H640M0 208H640M0 239H640" stroke="#623736" stroke-width="4" opacity=".55"/>
 <ellipse cx="315" cy="218" rx="162" ry="32" fill="#853347"/><ellipse cx="315" cy="218" rx="150" ry="27" fill="none" stroke="#fdd08c" stroke-width="3" stroke-dasharray="7 4"/>
 <rect x="228" y="17" width="184" height="125" rx="43" fill="#28436a" stroke="#ffdfa1" stroke-width="9"/>
 ${repeat(22, (k) => '<circle cx="' + (245 + ((k * 41) % 149)) + '" cy="' + (33 + ((k * 37) % 88)) + '" r="1.7" fill="white"/>')}
 <path d="M232 113L269 62 294 94 339 46 407 109V139H232Z" fill="#a2c9ea"/><path d="M320 14v125M226 81h187" stroke="#ffe0a6" stroke-width="6"/>
 <path fill="none" stroke="#2b5b4b" stroke-width="9" d="M0 0Q120 76 220 0Q320 57 420 0Q540 76 640 0"/>
 ${repeat(18, (k) => '<circle cx="' + (15 + k * 36) + '" cy="' + (11 + Math.abs(Math.sin(k * 0.53 + 0.2)) * 28) + '" r="5.7" fill="' + ["#ff7676", "#ffdf77", "#baf7da"][k % 3] + '"/>')}
 <rect x="22" y="58" width="156" height="126" rx="5" fill="#6c4038" stroke="#ffc788" stroke-width="6"/>
 ${repeat(9, (k) => '<rect rx="2" x="' + (33 + k * 15) + '" y="' + (77 + (k % 3) * 7) + '" width="13" height="' + (49 - (k % 3) * 7) + '" fill="' + ["#db6852", "#f8c46c", "#87bdaf", "#8092dd"][k % 4] + '"/>')}
 <rect x="16" y="126" width="169" height="10" rx="3" fill="#e69f6d"/>
 <rect x="465" y="51" width="132" height="92" rx="13" fill="#25495a" stroke="#f7c581" stroke-width="7"/>
 <g transform="translate(531 95)">${motif(i)}</g>
 <path d="M210 155H423V229H210Z" fill="#824330"/><rect x="197" y="143" width="238" height="19" rx="6" fill="#ffcd91"/>
 <rect x="260" y="100" width="110" height="47" rx="8" fill="${color}" stroke="#764439" stroke-width="5"/>
 <circle cx="286" cy="122" r="14" fill="#ffeece"/><path d="M286 123l8 -6" stroke="#c24445" stroke-width="3"/>
 ${repeat(3, (k) => '<circle cx="' + (315 + 17 * k) + '" cy="123" r="6" fill="' + (done ? "#b8ffd6" : "#ffce87") + '"/>')}
 <path d="M465 157h149v72H465Z" fill="#ae5e39" stroke="#6c4239" stroke-width="5"/><path d="M475 160l129 67m0-67l-129 66" stroke="#ffbd79" stroke-width="9"/>
 <path d="M18 185h163v45H18Z" fill="#7f4936" stroke="#ffcf96" stroke-width="5"/>
 </svg>`;
  return `<div class="room">${art}${["Tiroir", "Caisse", "Étagère"].map((l, j) => btn(l, "search:" + i + ":" + j, "spot s" + j)).join("")}${btn("Tableau", "inspect:" + i, "spot s3")}${btn("Établi", "bench:" + i, "spot s4")}</div>
 <div class="speech">${portrait({ skin: "#f4c394", color, hair: "#65343b", hat: i === "D1", glasses: i === "N2" })}<div><b>${npc}</b> · ${rooms[i][done ? 3 : 0]}<div id="found" aria-live="polite">${done ? places[i][5] : locked ? "Fouille la pièce pour trouver le document « " + task.doc[0] + " »." : rooms[i][1]}</div></div></div>
 <footer>${btn("Journal", "journal")}${done ? btn("Au village", "close", "primary") : locked ? "" : btn("Examiner · " + task.title, "open:" + i, "primary")}</footer>`;
}
