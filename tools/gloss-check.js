// Listet alle Wörter aus den Texten, die noch keine Übersetzung in src/gloss.js haben. Aufruf: node tools/gloss-check.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const s = f => fs.readFileSync(path.join(__dirname, "../src", f), "utf8");
const gl = fs.existsSync(path.join(__dirname, "../src/gloss.js")) ? s("gloss.js") : "const GLOSS = {};";
const out = vm.runInNewContext(s("util.js") + `;const la=(t,c)=>t;` + gl + s("content.js") + `;(() => {
  const m = new Map(), add = t => ns(t).replace(/\\|[A-Za-z.,]+/g, " ").split(/[^А-Яа-яЁё-]+/).forEach(w => { w = plain(w).replace(/^-+|-+$/g, ""); if(w && !m.has(w)) m.set(w, t); });
  STATIONS.forEach(x => { x.text.forEach(y => add(y.t)); add(x.read.title); x.read.t.forEach(add); });
  BOSS.letter.forEach(y => add(y.t)); BANK.forEach(y => add(y.t)); CAMP.forEach(c => (c.sent || []).forEach(y => add(y.t)));
  EXAM.read.t.forEach(add); add(EXAM.read.title); EXAM.a.forEach(x => add(x.t.replace(/_/g, " "))); READ_ITEMS.forEach(x => add(x.t));
  return [m.size, [...m.keys()].filter(w => !GLOSS[w] && !kwMeaning(w))];
})()`);
console.log(out[0], "Wörter, ohne Übersetzung:", out[1].length); console.log(out[1].join(" "));
