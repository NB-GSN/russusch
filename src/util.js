/* Kleine Helfer, die alle Teile brauchen */
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
function shuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function uniq(a){ return [...new Set(a)]; }
function sample(a, k){ return shuffle(a).slice(0, k); }
// Betonungszeichen entfernen (й und ё bleiben erhalten)
function ns(s){ return String(s).replace(/\u0301/g, ""); }
// Vergleichsform: ohne Betonung, klein, ё = е
function plain(s){ return ns(s).toLowerCase().replace(/ё/g, "е").replace(/[–—]/g, "-").replace(/\s+/g, " ").trim(); }
// Betonungszeichen je nach Einstellung zeigen
function showStress(t){ return typeof S !== "undefined" && S.stress === false ? ns(t) : t; }
