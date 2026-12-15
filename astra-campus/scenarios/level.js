export const extra = typeof __PACK__ === "undefined" ? null : __PACK__;
export const level = extra?.level || "5e";
export const labels = {
  "5e": "Mathématiques · 5ᵉ",
  "4e": "Mathématiques · 4ᵉ",
  "1re": "NSI · Première",
  Tle: "NSI · Terminale",
};
export const nsi = ["Tle", "1re"].includes(level);
