// Spielt das Spiel automatisch durch. Aufruf: node tools/autotest.js lehrling|profi [Ordner für Bilder]
const { chromium } = require("playwright"), path = require("path");
const mode = process.argv[2] || "lehrling", dir = process.argv[3];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport:{width:820, height:1180}, hasTouch:true});
  const p = await c.newPage(), errs = [];
  p.on("console", m => { if(m.type() === "error" && !/404|ERR_FILE/.test(m.text())) errs.push(m.text()); }); p.on("pageerror", e => errs.push("PAGE " + e.stack));
  await p.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 12, ...a); });
  await p.goto("file://" + path.join(__dirname, "../index.html"));
  let n = 0; const shot = async name => { if(dir) await p.screenshot({path:`${dir}/${String(++n).padStart(2, "0")}-${name}.png`}); };
  const vis = async t => { const l = p.locator("button:visible", {hasText:t}); return (await l.count()) ? l.first() : null; };
  await p.waitForTimeout(200); await shot("start"); await (await vis("Neues Spiel")).click(); await p.fill(".nameinp", "Mila"); await shot("onboarding"); await (await vis("Los geht")).click();
  const seen = new Set(); let idle = 0, last = "", stuck = 0;
  // ein Schritt des Autopiloten im Browser, gibt eine Beschreibung zurück
  const act = () => p.evaluate(mode => {
    const q = s => [...document.querySelectorAll(s)].filter(e => e.offsetParent !== null && !e.disabled), click = e => { e.click(); return 1; };
    const byT = (re, root = "button") => q(root).find(x => re.test(x.textContent));
    const overflow = document.documentElement.scrollWidth > innerWidth + 1 ? " ÜBERLAUF" : "", tag = screen.cur + overflow;
    const mod = document.querySelector(".modal"); if(mod){ const g = mod.querySelector(".btn.gold") || mod.querySelector(".btn"); if(/Nochmal antreten/.test(mod.textContent)) window.LOST = (window.LOST || 0) + 1; g.click(); return "modal"; }
    if(screen.cur === "talk"){ const t = document.querySelector(".talkrow"); t && t.click(); return tag; }
    if(screen.cur === "map") return "MAP";
    if(screen.cur === "station"){ const x = document.querySelector(".step.next"); if(x){ x.click(); return tag + ":" + x.querySelector("b").textContent; } return "STATION-ENDE"; }
    if(screen.cur === "certscreen") return "URKUNDE";
    if(document.querySelector(".bricks")){ q(".bricks .btn").filter((x, i) => [0, 2, 6, 8, 11].includes(i)).forEach(click); byT(/Fertig: vergleichen/).click(); return tag + ":schreiben"; }
    const cbs = q("input[type=checkbox]").filter(x => !x.checked); if(cbs.length && screen.cur === "write"){ cbs.slice(0, 5).forEach(x => x.click()); byT(/^Fertig ▸/).click(); return tag + ":check"; }
    // Satz-Knacker
    const ws = document.querySelector(".ws");
    if(ws){ const ta = ws.querySelector(".ws-task textarea"); const nx = byT(/Nächster Satz|^Fertig ▸|Koschtschei antworten/); if(nx) return click(nx), tag + ":naechster";
      if(ta){ ta.value = "Test"; byT(/Vergleichen/).click(); return tag + ":schreibt"; } const ja = byT(/Ja, im Kern/); if(ja) return click(ja), tag;
      const w = byT(/^Weiter ▸/, ".ws-task button"); if(w) return click(w), tag;
      const kein = byT(/^Kein eigenes Subjekt|^Hier fehlt ein Verb/, ".ws-task button"), d = workshop.dbg || {};
      const ops = q(".ws-task .opt"); if(ops.length){ const right = d.mc ? [...document.querySelectorAll(".ws-task .opt")][d.mc[0]] : null; if(right) return click(right), tag; return tag + ":warte"; }
      if(d.tap){ const t = [...ws.querySelectorAll(".tok")].find((x, i) => d.tap(i)); if(t) return click(t), tag; if(kein) return click(kein), tag; }
      return tag + ":warte"; }
    const cur = askQuestion.cur, inp = q(".qcard .typein")[0];
    if(inp){ const a = plain((cur.ans || [cur.o[cur.a]])[0]); [...a].forEach(ch => { const k = [...document.querySelectorAll(".cyrkeys button")].find(b => b.textContent === (ch === " " ? "Leerzeichen" : ch)); if(k) k.click(); else inp.value += ch; }); byT(/^Prüfen/).click(); return tag + ":tippt"; }
    const right = document.querySelector(".qcard .fb"); if(right){ if(right.classList.contains("bad")) return "FALSCH " + cur.q.replace(/<[^>]+>/g, "") + " | " + JSON.stringify(cur.ans || cur.o[cur.a]) + ((byT(/^Weiter ▸/) || {click(){}}).click(), ""); const w = byT(/^Weiter ▸/, ".qcard button"); if(w) click(w); return tag; }
    const os = [...document.querySelectorAll(".qcard .opt")]; if(os.length && !os[0].disabled){ if(new Set(cur.o).size !== cur.o.length || cur.o.length < 2 || cur.a < 0) return "KAPUTT " + JSON.stringify(cur); os[cur.a].click(); return tag; }
    const g = byT(/Zu den Fragen/) || q(".btn.gold").pop(); if(g){ const l = g.textContent; g.click(); return tag + ":" + l; }
    return tag + ":nichts";
  }, mode);
  const steps = []; const t0 = Date.now();
  for(let i = 0; i < 9000 && Date.now() - t0 < 540000; i++){
    const key = await p.evaluate(() => screen.cur + "|" + (document.querySelector(".topbar .tb-t") || {textContent:""}).textContent.replace(/\d+/g, "") + "|" + (document.querySelector(".typein") ? "tippen" : "") + (document.querySelector(".ws-dots .on") || {textContent:""}).textContent);
    const r = await act();
    if(dir && !seen.has(key)){ seen.add(key); }
    if(/ÜBERLAUF|KAPUTT|FALSCH/.test(r) && !errs.includes(r)) errs.push(r);
    if(r === "MAP"){ await p.waitForTimeout(60); const s = await p.evaluate(mode => { S.mode = mode; const n = nextTarget(); if(!n) return "fertig"; if(n.st){ const r = stRec(n.st.id); r.mode = mode; r.profiAsked = true; stationMenu(n.st); return n.st.id; } bossMenu(); return "boss"; }, mode); steps.push(s); if(s === "fertig") break; continue; }
    if(r === "URKUNDE"){ await p.waitForTimeout(100); await shot("urkunde"); steps.push("urkunde"); break; }
    if(r === last) stuck++; else stuck = 0; last = r; if(stuck > 400){ errs.push("HÄNGT bei " + r); await shot("haengt"); break; }
    await p.waitForTimeout(/warte|nichts/.test(r) ? 40 : 12);
  }
  // Probetest und übrige Bildschirme
  const ex = await p.evaluate(() => { examStart(); [...document.querySelectorAll(".btn.gold")].pop().click(); examA.dbg.forEach((x, i) => { x.inp.value = i === 3 ? "falsch" : x.ans[x.ans.length - 1]; }); return examA.dbg.length; });
  await shot("probetest"); await p.evaluate(() => { [...document.querySelectorAll(".btn.gold")].pop().click(); document.querySelectorAll(".exq").forEach(d => d.querySelector('[data-k="0"]').click()); }); await shot("probetest-lesen");
  await p.evaluate(() => { [...document.querySelectorAll(".btn.gold")].pop().click(); }); await shot("schreiben"); for(let i = 0; i < 2; i++){ await act(); await p.waitForTimeout(50); } await shot("probetest-ergebnis");
  const exam = await p.evaluate(() => S.exam);
  for(const f of ["trainingMenu", "vocabMenu", "labMenu", "paperMenu", "readMenu", "planScreen", "campScreen", "kwSprint", "gearModal", "openMenu", "startScreen"]){ await p.evaluate(f => { document.querySelectorAll(".modal").forEach(m => m.remove()); eval(f)(); }, f); await p.waitForTimeout(60); await shot(f); if(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push("ÜBERLAUF " + f); }
  for(const t of ["over", "skills", "hist", "err", "set"]){ await p.evaluate(t => { document.querySelectorAll(".modal").forEach(m => m.remove()); parentScreen(t); }, t); await shot("eltern-" + t); if(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push("ÜBERLAUF eltern " + t); }
  console.log(JSON.stringify({mode, steps, lost:await p.evaluate(() => window.LOST || 0), funken:await p.evaluate(() => S.gloria), ex, exam, sek:Math.round((Date.now() - t0) / 1000)})); console.log(errs.length ? "FEHLER:\n" + errs.slice(0, 15).join("\n") : "keine Fehler");
  await b.close();
})();
