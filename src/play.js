/* ================================================================
   Spielablauf: Fragen, Dialoge, Duelle, Stationen, Camp, Endkampf
   ================================================================ */

/* ---------- Eine Frage stellen (mit gestufter Hilfe) ---------- */
function askQuestion(box, q, opt = {}){
  const profi = opt.profi, typed = profi && q.type2 === "type";
  askQuestion.cur = q;
  let hintLvl = 0, answered = false;
  box.innerHTML = "";
  const card = el("div", "qcard");
  const qh = el("div", "qhead"); qh.append(el("div", "qq", showStress(q.q))); if(q.say) qh.append(speakBtn(q.say)); card.append(qh);
  const opts = el("div", "opts" + (q.laOpts ? " la" : "") + (q.wide ? " trans" : "")); card.append(opts);
  const fbBox = el("div", ""); card.append(fbBox);
  const tools = el("div", "row qtools"); card.append(tools);
  box.append(card);

  function done(ok, given){
    if(answered) return; answered = true;
    rec(q.sk, ok && hintLvl < 2);
    if(q.wid != null) vocabResult(q.wid, ok);
    revengeHit(q, ok);
    if(!ok){ logError(q.sk, `${q.q.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()} → ${q.o[q.a]}`); if(!q._rev && !q.noRev) addRevenge(q); }
    save();
    sfx(ok ? "ok" : "bad");
    tools.innerHTML = "";
    const fb = el("div", "fb " + (ok ? "good" : "bad"), ok ? `✓ ${pick(["Richtig!","Sehr gut!","Пра́вильно!","Молоде́ц!","Genau!","Отли́чно!"])}${q.ex && (hintLvl || q.showEx) ? "<br>" + q.ex : ""}` : `✗ Richtig ist: <b>${q.o[q.a]}</b>${given ? ` (du: ${esc(given)})` : ""}<br>${q.ex || ""}`);
    fbBox.append(fb);
    let went = false;
    const go = () => { if(went) return; went = true; opt.onResult && opt.onResult(ok, hintLvl); };
    if(ok && !opt.waitOnRight){ later(go, 750); }
    else { const r = el("div", "row center"); r.append(btn("Weiter ▸", "gold", go)); fbBox.append(r); fb.scrollIntoView({block:"nearest", behavior:"smooth"}); }
  }
  if(typed){
    const inp = el("input", "typein la"); inp.setAttribute("autocapitalize", "off"); inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocorrect", "off"); inp.setAttribute("spellcheck", "false"); inp.placeholder = "Form auf Russisch eintippen"; inp.lang = "ru";
    const kb = cyrKeys(inp); opts.append(inp, kb);
    const r = el("div", "row"); r.append(btn("Prüfen", "gold", () => { if(!inp.value.trim()) return; const ok = (q.ans || [q.o[q.a]]).map(plain).includes(plain(inp.value)); inp.disabled = true; kb.remove(); r.remove(); inp.classList.add(ok ? "right" : "wrong"); done(ok, ok ? null : inp.value); }),
      btn("Auswahl zeigen", "ghost", () => { hintLvl = Math.max(hintLvl, 1); inp.remove(); kb.remove(); r.remove(); showOpts(); }));
    opts.append(r);
    inp.addEventListener("keydown", e => { if(e.key === "Enter") r.firstChild.click(); });
    later(() => inp.focus(), 150);
  } else showOpts();
  function showOpts(){
    q.o.forEach((o, k) => {
      const b = btn(showStress(o), "opt", () => {
        if(answered) return;
        opts.querySelectorAll("button").forEach(x => x.disabled = true);
        b.classList.add(k === q.a ? "right" : "wrong");
        if(k !== q.a) opts.children[q.a] && opts.children[q.a].classList.add("right");
        done(k === q.a, null);
      });
      opts.append(b);
    });
  }
  // gestufte Hilfe: 1. Tipp, 2. zwei falsche Antworten weg
  if(!opt.noHelp){
    const hb = btn("💡 Tipp", "ghost sm", () => {
      if(answered) return;
      hintLvl++;
      if(hintLvl === 1){ fbBox.innerHTML = `<div class="hint">💡 ${q.hint || tenseOrGeneralHint(q)}</div>`; hb.innerHTML = "💡 Noch ein Tipp (50:50)"; }
      else { const wrong = [...opts.querySelectorAll("button.opt")].filter((x, k) => k !== q.a && !x.disabled); shuffle(wrong).slice(0, Math.max(0, wrong.length - 1)).forEach(x => { x.disabled = true; x.classList.add("gone"); }); hb.remove(); }
    });
    tools.append(hb);
    if(q.sk && q.sk !== "vok") tools.append(btn(icon("helfer") + " Russischhelfer", "ghost sm", () => openHelper(skillTopic(q.sk))));
  }
}
function tenseOrGeneralHint(q){
  return {vok:"Lies das Wort laut. Klingt es wie ein Wort, das du kennst? Achte auch auf die Endung: Verb, Nomen oder Adjektiv?", kw:"Kleine Wörter muss man einfach können: Du findest sie im Russischhelfer unter „Kleine Wörter“.", lesen:"Such im Text zuerst den Namen, die Zahl oder das Wort aus der Frage. Die Antwort steht meist gleich daneben."}[q.sk] || "Lies die Frage noch einmal genau. Der Russischhelfer hilft dir.";
}
function skillTopic(sk){ return {kw:"kw", praes:"verb", gen:"faelle", komp:"komp", vergl:"vergl", bm:"bm", dekl3:"dekl3", instr:"dekl3", imp:"imp", lesen:"text", cyr:"cyr", satz:"methode", vok:"tipps"}[sk] || "methode"; }

/* Fragen-Mischer: Schwächen, Rache-Gegner, Vokabeln */
function mixGen(skills, lessons, vocShare = .25){
  return () => {
    const r = Math.random();
    if(r < .15){ const rq = revengeQ(skills); if(rq) return rq; }
    if(lessons && lessons.length && r < .15 + vocShare) return genQ("vok", {lessons});
    // schwächere Bereiche öfter
    const w = skills.map(k => { const m = mastery(k); return m == null ? 1 : 1.6 - m; });
    let x = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    while(k < skills.length - 1 && (x -= w[k]) > 0) k++;
    return genQ(skills[k]);
  };
}

/* ---------- Fortschrittsleiste oben ---------- */
function topbar(s, title, back, extra = ""){
  const t = el("div", "topbar", `<button class="tb-back" aria-label="Zurück">◀</button><div class="tb-t">${title}</div><div class="tb-x">${extra}</div>`);
  t.querySelector(".tb-back").onclick = () => { sfx("click"); back(); };
  s.append(t); return t;
}

/* ---------- Fragen-Serie (Training, Vokabel-Runde, Mini-Check) ---------- */
function quizScreen({title, n, gen, list, back, onDone, help, sub, profi, glory = 2}){
  const s = screen("quiz", {help});
  topbar(s, title, back);
  const prog = el("div", "prog"); s.append(prog);
  if(sub) s.append(el("p", "sub center", sub));
  const box = el("div", "qbox"); s.append(box);
  let i = 0, ok = 0; const total = list ? list.length : n;
  const step = () => {
    if(i >= total){ addGloria(ok * glory); return onDone({ok, n:total}); }
    prog.innerHTML = `<i style="width:${Math.round(i / total * 100)}%"></i><span>${i + 1} / ${total}</span>`;
    const q = list ? Object.assign({}, list[i]) : gen(i);
    if(list && q.o && q.type !== "mc"){ const o = shuffle(q.o); q.a = o.indexOf(q.o[q.a]); q.o = o; q.sk = q.sk || "lesen"; }
    askQuestion(box, q, {profi, onResult:r => { if(r) ok++; i++; step(); }});
  };
  step();
}
function resultCard(s, {title, text, stars, buttons, glory}){
  const c = el("div", "card result pop");
  c.append(el("h2", "", title));
  if(stars != null) c.append(el("div", "stars", [0,1,2].map(k => `<span class="${k < stars ? "on" : ""}">★</span>`).join("")));
  if(text) c.append(el("div", "", text));
  if(glory) c.append(el("p", "glory", `+${glory} Funken`));
  const r = el("div", "row center"); buttons.forEach(([l, cls, fn]) => r.append(btn(l, cls, fn))); c.append(r);
  s.append(c); sfx("win");
}

/* ---------- Dialog mit Figuren ---------- */
function dialog(lines, onDone, sceneId){
  const s = screen("talk", {keepAmb:true});
  if(sceneId) s.append(el("div", "scenebg" + fullBg(sceneId), sceneSVG(sceneId)));
  const stage = el("div", "talkstage"); s.append(stage);
  let i = 0;
  const show = () => {
    if(i >= lines.length) return onDone();
    const [who, txt] = lines[i];
    const c = CAST[who] || CAST.kot;
    stage.innerHTML = "";
    const left = who === "kot" || who === "vasilisa" || who === "player";
    const row = el("div", "talkrow " + (left ? "l" : "r"));
    row.append(el("div", "talkfig", portrait(who, "lg")));
    const b = el("div", "talkbub", `<b style="color:${c.col}">${c.name}</b><p>${showStress(txt).replace(/\{name\}/g, esc(pname()))}</p><span class="tapcont">Weiter ▸</span>`);
    row.append(b); stage.append(row);
    row.onclick = () => { sfx("page"); i++; show(); };
  };
  show();
  const skip = btn("Überspringen ⏭", "ghost sm skip", () => onDone()); s.append(skip);
}

/* ---------- Duell ---------- */
let D = null;
function duel(cfg){
  const s = screen("duel", {help:cfg.help});
  if(S.amb !== false && cfg.amb) AMB.start(cfg.amb);
  D = {php:100, fhp:cfg.hp || 100, combo:0, err:0, n:0, ended:false};
  topbar(s, cfg.title, () => { D.ended = true; cfg.back(); }, cfg.profi ? `<span class="goldtag">Meisterin</span>` : "");
  const arena = el("div", "arena");
  arena.innerHTML = `<div class="scenebg">${sceneSVG(cfg.scene)}</div>
    <div class="duo"><div class="who me">${portrait("player")}<span class="fname">${esc(pname())}</span></div>
      <div class="mid">Wortgefecht<div class="combo"></div></div>
      <div class="who foe">${portrait(cfg.foe)}<span class="fname">${cfg.foeName || CAST[cfg.foe].name}</span></div></div>
    <div class="waage"><span class="zeiger"></span></div><div class="waage-lab"><span>deine Argumente</span><span>${cfg.foeName || CAST[cfg.foe].name}</span></div>
    <div class="ruf me"></div><div class="ruf foe"></div>`;
  s.append(arena);
  if(cfg.sub) s.append(el("p", "sub center", cfg.sub));
  const box = el("div", "qbox"); s.append(box);
  const waage = arena.querySelector(".waage"), comboEl = arena.querySelector(".combo");
  const draw = () => { const v = Math.max(4, Math.min(96, 50 + (1 - Math.max(0, D.fhp) / (cfg.hp || 100)) * 46 - (100 - D.php) * .46)); waage.style.setProperty("--v", v + "%"); comboEl.innerHTML = D.combo >= 2 ? `Serie ×${D.combo}` : ""; };
  const RUF_ME = ["Пра́вильно!","То́чно!","Коне́чно!","Отли́чно!","Да, так!","Здо́рово!"], RUF_FOE = ["Нет!","Неве́рно!","Оши́бка!","Не так!","Ха!"];
  const pop = (txt, side) => { const r = arena.querySelector(".ruf." + side); r.textContent = showStress(txt); r.classList.add("on"); later(() => r.classList.remove("on"), 900); };
  draw();
  const next = () => {
    if(D.ended) return;
    D.n++;
    askQuestion(box, cfg.gen(), {profi:cfg.profi, onResult:(ok, hint) => {
      if(D.ended) return;
      if(ok){
        D.combo++; const dmg = Math.min(26, 12 + D.combo * 3 - (hint ? 4 : 0));
        D.fhp -= dmg; sfx(D.combo >= 3 ? "combo" : "hit");
        arena.querySelector(".who.foe").classList.add("hit"); later(() => arena.querySelector(".who.foe").classList.remove("hit"), 400);
        pop(pick(RUF_ME), "me"); addGloria(cfg.profi ? 4 : 2);
      } else {
        D.combo = 0; D.err++; const dmg = cfg.profi ? 20 : 15; D.php = Math.max(0, D.php - dmg); sfx("hurt");
        arena.querySelector(".who.me").classList.add("hit"); later(() => arena.querySelector(".who.me").classList.remove("hit"), 400);
        pop(pick(RUF_FOE), "foe");
      }
      draw();
      if(D.fhp <= 0){ D.ended = true; sfx("ko"); arena.querySelector(".who.foe").classList.add("ko"); later(() => cfg.onWin({err:D.err, hp:D.php, n:D.n}), 1100); return; }
      if(D.php <= 0){ D.ended = true; arena.querySelector(".who.me").classList.add("ko");
        later(() => modal(`<h2>Rückzug!</h2>${portrait("kot", "md")}<p>Der Kater legt dir eine Pfote auf die Schulter: Diesmal hatte dein Gegenüber die besseren Worte. Kein Problem, jetzt weißt du, was du noch üben kannst. Die Fehler kommen als <b>Rache-Aufgaben</b> zurück.</p>`,
          [["Nochmal antreten", "gold", () => duel(cfg)], ["Zurück", "ghost", cfg.back]], {sticky:true}), 900); return; }
      next();
    }});
  };
  next();
}

/* ---------- Stationen ---------- */
function stRec(id){ return S.st[id] || (S.st[id] = {steps:{}, ws:0, wsErr:0, done:false, stars:0}); }
function stationIndex(id){ return STATIONS.findIndex(x => x.id === id); }
function stationUnlocked(st){ const i = stationIndex(st.id); return i === 0 || (S.st[STATIONS[i - 1].id] || {}).done || (S.unlocked || []).includes(st.id); }
function bossUnlocked(){ return STATIONS.every(st => (S.st[st.id] || {}).done) || (S.unlocked || []).includes("turm"); }
function stationSteps(st){
  const steps = [];
  st.camp.forEach(c => { const m = CAMP.find(x => x.id === c); steps.push({k:"camp:" + c, ic:"zelt", t:`Camp: ${m.title}`, sub:m.short, camp:true}); });
  steps.push({k:"brief", ic:"karte", t:"Was hier geschieht", sub:st.title});
  steps.push({k:"vok", ic:"vok", t:"Vokabel-Runde", sub:`${VGROUPS[st.voc].n} · 10 Wörter`});
  steps.push({k:"train", ic:SKILLS[st.skills[0]].icon, t:"Training", sub:st.focus});
  steps.push({k:"werk", ic:"methode", t:"Satz-Knacker", sub:`${st.text.length} Sätze, Schritt für Schritt`});
  steps.push({k:"lesen", ic:"lupe", t:`Lesen: ${showStress(st.read.title)}`, sub:`${st.read.sub} · ${st.read.q.length} Fragen`});
  if(st.write) steps.push({k:"write", ic:"feder", t:"Schreiben: Meine Meinung", sub:"Где лу́чше жить? Mit Satzbausteinen"});
  steps.push({k:"duell", ic:"schwert", t:`Wortgefecht: ${CAST[st.foe].name}`, sub:"Alles aus dieser Station"});
  return steps;
}
function stepDone(st, k){ if(k.startsWith("camp:")) return !!S.camp[k.slice(5)]; return !!stRec(st.id).steps[k]; }
function nextStep(st){ return stationSteps(st).find(x => !stepDone(st, x.k)); }

function stationMenu(st){
  const r = stRec(st.id), profi = (r.mode || S.mode) === "profi";
  const s = screen("station", {help:skillTopic(st.skills[0])});
  topbar(s, `Station ${st.n}: ${st.place}`, mapScreen);
  const hero = el("div", "hero", `<div class="scenebg">${sceneSVG(st.id)}</div><div class="hero-in"><div class="yr la">${showStress(st.ru)}</div><h2>${st.title}</h2><p>Schwerpunkt: <b>${st.focus}</b></p></div><div class="hero-foe">${portrait(st.foe, "md")}</div>`);
  s.append(hero);
  const mode = el("div", "modesel");
  mode.append(el("span", "", "Modus:"));
  [["lehrling","Wanderin","Antworten auswählen, viele Hilfen"],["profi","Meisterin","selbst schreiben und eintippen, doppelte Funken, goldenes Siegel"]].forEach(([m, n, d]) => {
    const rec = m === "profi" && st.n >= 3 && !profi;
    const b = btn(`<b>${n}${rec ? ` <span class="rectag">empfohlen</span>` : ""}</b><small>${d}</small>`, "mode " + ((r.mode || S.mode) === m ? "on" : ""), () => { r.mode = m; if(m === "profi") S.mode = "profi"; save(); stationMenu(st); }); mode.append(b);
  });
  s.append(mode);
  const list = el("div", "steps"); s.append(list);
  const ns = nextStep(st);
  stationSteps(st).forEach((x, i) => {
    const d = stepDone(st, x.k), isNext = ns && ns.k === x.k, locked = !d && !isNext;
    const b = el("button", "step" + (d ? " done" : "") + (isNext ? " next" : "") + (locked ? " locked" : ""), `<span class="num">${d ? icon("done") : i + 1}</span>${icon(x.ic)}<span class="st-t"><b>${x.t}</b><small>${x.sub}</small></span>${isNext ? `<span class="go">Los ▸</span>` : d ? `<span class="again">nochmal</span>` : icon("schloss", "lock")}`);
    if(!locked) b.onclick = () => { sfx("click"); runStep(st, x.k); };
    list.append(b);
  });
  if(st.n >= 3 && !profi && !r.done && !r.profiAsked){
    later(() => { r.profiAsked = true; save(); modal(`${portrait("kot", "md")}<h2>Zeit für den Meisterin-Modus!</h2><p>Zwei Siegel hast du schon. Im Test musst du die Formen <b>selbst schreiben</b>, ohne Auswahl. Genau das übst du als Meisterin: Du tippst russische Formen mit der eingebauten Tastatur ein, schreibst Übersetzungen selbst und vergleichst sie mit der Musterlösung.</p><p class="small">Dafür gibt es doppelte Funken und goldene Siegel. Zurückschalten kannst du jederzeit oben bei „Modus“.</p>`,
      [["Als Meisterin weiter ▸", "gold", () => { r.mode = "profi"; S.mode = "profi"; save(); stationMenu(st); }], ["Noch Wanderin", "ghost", null]], {sticky:true}); }, 350);
  }
  if(r.done){
    s.append(el("div", "card donebox", `<p>Station geschafft ${"★".repeat(r.stars)}${"☆".repeat(3 - r.stars)} ${r.gold ? `<span class="goldtag">goldenes Siegel</span>` : ""}</p><p class="small">Code für diese Station: <b class="code">${st.code}</b></p>`));
  }
}
function runStep(st, k){
  const r = stRec(st.id), profi = (r.mode || S.mode) === "profi", back = () => stationMenu(st);
  const finish = (glory) => { r.steps[k] = true; save(); if(glory) addGloria(glory); stationMenu(st); };
  if(k.startsWith("camp:")) return campLesson(CAMP.find(x => x.id === k.slice(5)), () => stationMenu(st), st);
  if(k === "brief") return briefing(st, () => finish(10));
  if(k === "vok") return quizScreen({title:`Vokabeln: ${VGROUPS[st.voc].n}`, n:10, gen:() => genQ("vok", {lessons:[st.voc]}), back, profi, help:"tipps",
    onDone:res => { const s = screen("quiz"); resultCard(s, {title:"Vokabel-Runde geschafft!", stars:res.ok >= 9 ? 3 : res.ok >= 7 ? 2 : 1, text:`<p>${res.ok} von ${res.n} richtig. Falsche Wörter kommen bald im Vokabeltrainer wieder.</p>`, buttons:[["Weiter ▸", "gold", () => finish(0)]]}); }});
  if(k === "train") return quizScreen({title:`Training: ${st.focus}`, n:8, gen:mixGen(st.skills, null, 0), back, profi, help:skillTopic(st.skills[0]), glory:3,
    onDone:res => { const s = screen("quiz"); resultCard(s, {title:"Training beendet!", stars:res.ok >= 7 ? 3 : res.ok >= 5 ? 2 : 1, text:`<p>${res.ok} von ${res.n} richtig.${res.ok < 6 ? " Schau dir das Thema noch einmal im Russischhelfer an, bevor du die Sätze knackst." : ""}</p>`, buttons:[["Weiter ▸", "gold", () => finish(0)]]}); }});
  if(k === "werk"){ if(r.wsDone || !r.ws){ r.ws = 0; r.wsErr = 0; r.wsDone = false; } }
  if(k === "werk") return werkstattRun(st.text, {title:`Satz-Knacker: ${st.title}`, back, profi, start:r.ws, save:(i, e) => { r.ws = i; r.wsErr = (r.wsErr || 0) + e; save(); },
    onDone:() => { r.wsDone = true; r.wsBest = r.wsErr; r.ws = 0; finish(0); }});
  if(k === "lesen") return readRun(st.read, {title:"Lesen", scene:st.id, back, profi, onDone:res => { r.read = res.ok; const s = screen("result"); resultCard(s, {title:"Text verstanden!", stars:res.ok === res.n ? 3 : res.ok >= res.n - 2 ? 2 : 1, glory:res.ok * 4, text:`<p>${res.ok} von ${res.n} Fragen richtig, ${res.looked} ${res.looked === 1 ? "Wort" : "Wörter"} nachgeschlagen.</p>`, buttons:[["Weiter ▸", "gold", () => finish(res.ok * 4)]]}); }});
  if(k === "write") return writeRun({back, onDone:() => finish(0)});
  if(k === "duell") return duel({title:`Wortgefecht: ${CAST[st.foe].name}`, foe:st.foe, scene:st.id, amb:st.id, profi, help:skillTopic(st.skills[0]), back, sub:`Jede richtige Antwort zählt für dich. Bring die Waage ganz auf deine Seite!`,
    gen:mixGen(uniq(st.skills.concat(["kw"])), [st.voc], .3),
    onWin:res => stationWon(st, res)});
}
function stationWon(st, res){
  const r = stRec(st.id), profi = (r.mode || S.mode) === "profi", first = !r.done;
  const stars = 1 + ((r.wsBest || 0) <= st.text.length ? 1 : 0) + (res.hp >= 60 ? 1 : 0);
  r.steps.duell = true; r.done = true; r.stars = Math.max(r.stars || 0, stars); r.date = today(); r.duelErr = res.err;
  if(profi) r.gold = true;
  const glory = (first ? 60 : 20) * (profi ? 2 : 1); addGloria(glory); save();
  const s = screen("result");
  s.append(el("div", "scenebg dim" + fullBg(st.id), sceneSVG(st.id)));
  const nx = STATIONS[stationIndex(st.id) + 1];
  resultCard(s, {title:`${CAST[st.foe].name} gibt das Siegel her!`, stars, glory,
    text:`<p>Station ${st.n} geschafft: <b>${st.title}</b>.</p>${first ? `<div class="eaglewin">${sealSVG(stationIndex(st.id))}<span><b>Siegel erobert!</b> (${seals()} / 6)${gearOf(seals()) !== gearOf(seals() - 1) ? `<br>Neue Ausrüstung: <b>${gearOf().name}</b>` : ""}</span>${gearOf(seals()) !== gearOf(seals() - 1) ? portrait("player", "sm") : ""}</div>` : ""}${profi ? `<p><span class="goldtag">goldenes Siegel</span> als Meisterin!</p>` : ""}<p class="small">Dein Code: <b class="code">${st.code}</b> (damit kannst du die nächste Station auch auf einem anderen Gerät freischalten)</p>
      <p class="small">★ fürs Schaffen · ★ wenn du beim Satz-Knacker höchstens ${st.text.length} Fehler hattest · ★ wenn du das Wortgefecht mit wenigen Fehlern gewonnen hast</p>`,
    buttons:[["Zur Karte ▸", "gold", () => mapScreen(nx ? nx.id : "turm")]]});
}

/* ---------- Was hier geschieht ---------- */
function briefing(st, onDone){
  const s = screen("brief", {help:"methode"});
  topbar(s, st.place, () => stationMenu(st));
  s.append(el("div", "hero small", `<div class="scenebg">${sceneSVG(st.id)}</div><div class="hero-in"><div class="yr la">${showStress(st.ru)}</div><h2>${st.title}</h2></div>`));
  s.append(el("div", "card fact", showStress(st.fact)));
  const r = el("div", "row center"); r.append(btn("Weiter zur Geschichte ▸", "gold", () => dialog(st.intro, onDone, st.id))); s.append(r);
}

/* ---------- Lesebildschirm: ganzer Text, antippbare Wörter, Fragen mit Belegstelle ---------- */
function readText(paras, opt = {}){
  const box = el("div", "readtext la"); let looked = 0;
  const seen = new Set(), tip = el("div", "wordtip"); tip.hidden = true;
  paras.forEach(p => {
    const d = el("p", ""); d.append(speakBtn(p));
    const sp = el("span", "");
    p.split(/([А-Яа-яЁё\u0301]+(?:-[А-Яа-яЁё\u0301]+)*)/).forEach((x, i) => {
      if(i % 2 === 0){ sp.append(document.createTextNode(x)); return; }
      const w = el("button", "rw", showStress(x)); w.type = "button";
      w.onclick = () => {
        const m = glossFor(null, x); box.querySelectorAll(".rw.on").forEach(y => y.classList.remove("on")); w.classList.add("on");
        const k = plain(x); if(!seen.has(k)){ if(opt.max && seen.size >= opt.max){ tip.innerHTML = `Dein Nachschlage-Vorrat ist leer. Versuch, <b class="la">${showStress(x)}</b> aus dem Satz zu erschließen.`; tip.hidden = false; return; } seen.add(k); looked++; opt.onLook && opt.onLook(looked); }
        w.classList.add("seen"); tip.innerHTML = `<b class="la">${showStress(x)}</b> ${m ? "= " + m : ""}${opt.max ? ` <small>(${seen.size} von ${opt.max})</small>` : ""}`; tip.prepend(speakBtn(x)); tip.hidden = false; speak(x);
      };
      sp.append(w);
    });
    d.append(sp); box.append(d);
  });
  return {box, tip, count:() => looked};
}
function readRun(rd, cfg){
  const s = screen("read", {help:"text"});
  topbar(s, cfg.title, cfg.back, cfg.profi ? `<span class="goldtag">Meisterin</span>` : "");
  const c = el("div", "card readcard"); s.append(c);
  c.append(el("h2", "la", showStress(rd.title)));
  if(rd.sub) c.append(el("p", "small", rd.sub));
  const rt = readText(rd.t, {max:cfg.noGloss ? 0 : cfg.profi ? 8 : 0});
  c.append(rt.box, rt.tip);
  const all = speakBtn(() => rd.t.join(" "), "Ganzen Text vorlesen"); c.append(all);
  const box = el("div", "qbox"); s.append(box);
  let i = 0, ok = 0;
  const step = () => {
    if(i >= rd.q.length) return cfg.onDone({ok, n:rd.q.length, looked:rt.count()});
    const x = rd.q[i], o = shuffle(x.o);
    askQuestion(box, {sk:"lesen", type:"mc", q:`<small class="qnum">Frage ${i + 1} von ${rd.q.length}</small>${x.q}`, o, a:o.indexOf(x.o[x.a]), wide:true, noRev:true, showEx:true, ex:x.z ? `<span class="proof">Beleg: ${showStress(x.z)}</span>` : "", hint:"Such im Text den Satz, in dem es um dieses Thema geht. Tippe unbekannte Wörter an."}, {waitOnRight:true, onResult:good => { if(good) ok++; i++; step(); }});
  };
  const intro = el("div", "card", `<div class="row tiro-line">${portrait("kot", "sm")}<p>${cfg.profi ? "Lies den Text zweimal. Du darfst höchstens <b>8 Wörter</b> nachschlagen, also erschließe so viel wie möglich." : "Lies den Text einmal ganz durch, ohne anzuhalten. Beim zweiten Lesen darfst du jedes Wort <b>antippen</b>, dann zeige ich dir, was es heißt."}</p></div>`);
  const r = el("div", "row center"); r.append(btn("Zu den Fragen ▸", "gold", () => { step(); box.scrollIntoView({block:"start", behavior:"smooth"}); })); intro.append(r); box.append(intro);
}

/* ---------- Schreiben: eigene Meinung mit Bausteinen ---------- */
function writeRun(cfg){
  const s = screen("write", {help:"text"});
  topbar(s, "Schreiben: Meine Meinung", cfg.back);
  const c = el("div", "card"); s.append(c);
  c.append(el("h2", "la", showStress("Где лу́чше жить?")), el("p", "", "Schreib fünf bis sieben Sätze: Wo lebt man besser, in der Stadt oder auf dem Dorf? Tippe Bausteine an, sie landen in deinem Text. Danach änderst du sie, bis der Text zu <b>dir</b> passt. Du kannst auch auf Papier schreiben."));
  const ta = el("textarea", "tr-in la"); ta.rows = 7; ta.lang = "ru"; ta.setAttribute("spellcheck", "false"); ta.placeholder = "Я ду́маю, что …"; ta.value = S.writeDraft || "";
  const keep = () => { S.writeDraft = ta.value; save(); }; ta.addEventListener("input", keep);
  WRITE.bricks.forEach(([n, list]) => { const g = el("div", "bricks"); g.append(el("b", "", n)); list.forEach(x => g.append(btn(showStress(x), "sm ghost la", () => { let t = ns(x), v = ta.value.trimEnd(); if(t.startsWith("… ")){ t = t.slice(2); v = v.replace(/[.,]$/, "") + (v ? "," : ""); } ta.value = (v ? v + " " : "") + t; keep(); ta.scrollTop = ta.scrollHeight; }))); c.append(g); });
  c.append(ta); const kb = cyrKeys(ta); c.append(kb); kb.addEventListener("click", keep);
  const r = el("div", "row center"); r.append(btn("Text löschen", "ghost sm", () => { ta.value = ""; keep(); }), btn("Fertig: vergleichen ▸", "gold", () => {
    const mine = ta.value.trim(), s2 = screen("write", {help:"text"});
    topbar(s2, "Schreiben: Selbstcheck", () => writeRun(cfg));
    const d = el("div", "card"); s2.append(d);
    if(mine) d.append(el("h3", "", "Dein Text"), el("div", "mine la", esc(mine).replace(/\n/g, "<br>")), speakBtn(mine, "Meinen Text vorlesen"));
    d.append(el("h3", "", "Ein Beispiel zum Vergleichen"), el("div", "model", `<span class="la">${showStress(WRITE.model)}</span>`), speakBtn(WRITE.model, "Beispiel vorlesen"), el("p", "small", WRITE.modelDe), el("h3", "", "Hake ab, was auf deinen Text zutrifft"));
    EXAM.c.forEach(x => d.append(el("label", "cb", `<input type="checkbox"> ${x}`)));
    d.append(el("p", "small", "Zeig den Text am besten auch jemandem, der Russisch kann, zum Beispiel deiner Lehrerin oder deinem Lehrer. Rechtschreibung und Endungen kann das Spiel hier nicht prüfen."));
    const r2 = el("div", "row center"); r2.append(btn("Fertig ▸", "gold", () => { const pts = d.querySelectorAll("input:checked").length; S.writeHist = (S.writeHist || []).concat([{date:today(), txt:mine, pts, max:EXAM.c.length}]).slice(-10); save(); addGloria(10 + pts * 3); cfg.onDone(); })); s2.append(r2);
  })); c.append(r);
}

/* ---------- Werkstatt-Serie ---------- */
function werkstattRun(sents, cfg){
  let i = cfg.start || 0, err = 0;
  const step = () => {
    if(i >= sents.length) return showText();
    const s = screen("werk", {help:"methode"});
    topbar(s, cfg.title, cfg.back, cfg.profi ? `<span class="goldtag">Meisterin</span>` : "");
    s.append(el("div", "prog", `<i style="width:${Math.round(i / sents.length * 100)}%"></i><span>Satz ${i + 1} / ${sents.length}</span>`));
    const box = el("div", "wsbox"); s.append(box);
    workshop(box, sents[i], {mode:cfg.profi ? "profi" : "lehrling", onDone:res => {
      err += res.err; addGloria(res.err === 0 ? 6 : 2);
      const r = el("div", "row center wsnext");
      r.append(btn(i + 1 < sents.length ? "Nächster Satz ▸" : "Fertig ▸", "gold", () => { r.remove(); i++; cfg.save && cfg.save(i < sents.length ? i : 0, res.err); step(); }));
      box.append(r); r.scrollIntoView({block:"nearest", behavior:"smooth"});
    }});
  };
  const showText = () => {
    if(cfg.noText) return cfg.onDone(err);
    const s = screen("werk");
    topbar(s, cfg.title, cfg.back);
    const c = el("div", "card textdone");
    c.append(el("h2", "", "Dein geknackter Text"));
    c.append(el("p", "small", "So sieht der ganze Text aus, den du gerade Satz für Satz geknackt hast. Lies ihn einmal laut auf Russisch, dann auf Deutsch."));
    sents.forEach(x => { const d = el("div", "pair", `<p class="la">${showStress(plainSent(x.t))}</p><p>${x.de}</p>`); d.prepend(speakBtn(plainSent(x.t))); c.append(d); });
    s.append(c);
    const r = el("div", "row center"); r.append(btn("Weiter ▸", "gold", () => cfg.onDone(err))); s.append(r);
    sfx("win");
  };
  step();
}

/* ---------- Grundlagen-Camp ---------- */
function renderPage(p){
  return showStress(p === "@KWTABLE" ? `<h3>Alle kleinen Wörter</h3>${kwTable()}` : p === "@CASES" ? caseTable() : p.replace("@KOMPTAB", kompTable()));
}
function kwTable(){
  const groups = {}; KW.forEach(k => (groups[k.g] = groups[k.g] || []).push(k));
  return `<div class="kwgrid">${Object.keys(groups).map(g => `<div class="kwg"><h4>${g}</h4>${groups[g].map(k => `<div><span class="la">${k.la}</span> <span>${k.de}</span></div>`).join("")}</div>`).join("")}</div>`;
}
function kompTable(){
  const L1 = ADJ.filter(a => a[4] === "u");
  return `<table class="tbl"><tr><th>Adjektiv</th><th>Komparativ</th><th>Deutsch</th></tr>${L1.map(a => `<tr><td class="la">${a[0]}</td><td class="la"><b>${a[1]}</b></td><td>${a[2]} → ${a[3]}</td></tr>`).join("")}</table>`;
}
const CASE_ROWS = [["Nominativ","го́род","ме́сто","шко́ла","пло́щадь"],["Genitiv","го́род<b>а</b>","ме́ст<b>а</b>","шко́л<b>ы</b>","пло́щад<b>и</b>"],["Dativ","го́род<b>у</b>","ме́ст<b>у</b>","шко́л<b>е</b>","пло́щад<b>и</b>"],["Akkusativ","го́род","ме́сто","шко́л<b>у</b>","пло́щадь"],["Instrumental","го́род<b>ом</b>","ме́ст<b>ом</b>","шко́л<b>ой</b>","пло́щад<b>ью</b>"],["Präpositiv","го́род<b>е</b>","ме́ст<b>е</b>","шко́л<b>е</b>","пло́щад<b>и</b>"]];
const CASE_PL = [["Nominativ","город<b>а́</b>","мест<b>а́</b>","шко́л<b>ы</b>","пло́щад<b>и</b>"],["Genitiv","город<b>о́в</b>","мест","школ","площад<b>е́й</b>"],["Dativ","город<b>а́м</b>","мест<b>а́м</b>","шко́л<b>ам</b>","площад<b>я́м</b>"],["Akkusativ","город<b>а́</b>","мест<b>а́</b>","шко́л<b>ы</b>","пло́щад<b>и</b>"],["Instrumental","город<b>а́ми</b>","мест<b>а́ми</b>","шко́л<b>ами</b>","площад<b>я́ми</b>"],["Präpositiv","город<b>а́х</b>","мест<b>а́х</b>","шко́л<b>ах</b>","площад<b>я́х</b>"]];
function caseTable(){
  const rows = a => a.map(x => `<tr><th>${x[0]}</th>${x.slice(1).map(y => `<td class="la">${y}</td>`).join("")}</tr>`).join("");
  return `<h3>Alle Endungen auf einen Blick</h3><div class="tblwrap"><table class="tbl small"><tr><th></th><th>m.<br>Stadt</th><th>n.<br>Ort</th><th>f. auf -а<br>Schule</th><th>f. auf -ь<br>Platz</th></tr><tr class="fl"><td colspan="5">Singular</td></tr>${rows(CASE_ROWS)}<tr class="fl"><td colspan="5">Plural</td></tr>${rows(CASE_PL)}</table></div><p class="tip">💡 Im Dativ, Instrumental und Präpositiv Plural sind die Endungen für <b>alle</b> gleich: <b class="la">-ам, -ами, -ах</b> (weich: <b class="la">-ям, -ями, -ях</b>).</p>`;
}
function campLesson(m, onDone, st){
  let p = 0;
  const pages = () => {
    const s = screen("camp", {help:m.id});
    topbar(s, `Camp: ${m.title}`, onDone);
    s.append(el("div", "pagedots", m.pages.map((x, k) => `<i class="${k === p ? "on" : k < p ? "done" : ""}"></i>`).join("") + `<i class="q"></i>`));
    const c = el("div", "card lesson", renderPage(m.pages[p]));
    c.prepend(el("div", "lesson-tiro", portrait("kot", "sm")));
    s.append(c);
    const r = el("div", "row center");
    if(p > 0) r.append(btn("◀ Zurück", "ghost", () => { p--; pages(); }));
    r.append(btn(p < m.pages.length - 1 ? "Weiter ▸" : m.quizGen ? "Zum Mini-Check ▸" : "Jetzt du! ▸", "gold", () => { if(p < m.pages.length - 1){ p++; sfx("page"); pages(); } else check(); }));
    s.append(r);
  };
  const check = () => {
    const done = res => {
      const finish = () => { S.camp[m.id] = {date:today(), ok:res.ok, n:res.n}; save(); addGloria(15);
        const s = screen("camp"); resultCard(s, {title:`Camp-Modul geschafft!`, stars:!res.n || res.ok >= res.n - 1 ? 3 : res.ok >= res.n * .6 ? 2 : 1, glory:15, text:`<p><b>${m.title}</b>${res.n ? `: ${res.ok} von ${res.n} richtig` : " ist geschafft"}.</p><p class="small">Alles aus diesem Modul findest du jederzeit im <b>Russischhelfer</b> (Knopf unten rechts).</p>`, buttons:[["Weiter ▸", "gold", onDone]]}); };
      if(m.sent && m.sent.length) werkstattRun(m.sent, {title:`Camp: Jetzt du!`, back:onDone, noText:true, onDone:finish});
      else finish();
    };
    if(!m.quizGen) done({ok:0, n:0});
    else quizScreen({title:`Mini-Check: ${m.title}`, n:m.quizN || 6, gen:() => genQ(m.quizGen), back:onDone, help:m.id, onDone:done});
  };
  pages();
}
function campScreen(){
  const s = screen("campmenu", {help:"methode"});
  topbar(s, "Grundlagen-Camp", mapScreen);
  s.append(el("div", "hero small", `<div class="scenebg">${sceneSVG("camp")}</div><div class="hero-in"><h2>Grundlagen-Camp</h2><p>Am Lagerfeuer erklärt dir der Kater alles, was du von früher brauchst. Jedes Modul: kurz erklärt, ein Mini-Check, fertig.</p></div>`));
  const list = el("div", "steps"); s.append(list);
  CAMP.forEach((m, i) => {
    const d = S.camp[m.id];
    const b = el("button", "step" + (d ? " done" : ""), `<span class="num">${d ? icon("done") : i + 1}</span>${icon(m.icon)}<span class="st-t"><b>${m.title}</b><small>${m.short}</small></span><span class="${d ? "again" : "go"}">${d ? "nochmal" : "Los ▸"}</span>`);
    b.onclick = () => { sfx("click"); campLesson(m, campScreen); };
    list.append(b);
  });
}

/* ---------- Endkampf: Der Schwarze Turm ---------- */
function bossMenu(){
  const s = screen("station", {help:"methode"});
  topbar(s, "Endkampf: Der Schwarze Turm", mapScreen);
  s.append(el("div", "hero", `<div class="scenebg">${sceneSVG("turm")}</div><div class="hero-in"><div class="yr la">${showStress(BOSS.ru)}</div><h2>${BOSS.title}</h2><p>${BOSS.place}</p></div><div class="hero-foe">${portrait("koshchei", "md")}</div>`));
  s.append(el("div", "card fact", showStress(BOSS.fact)));
  const list = el("div", "steps"); s.append(list);
  const ph = S.boss.phase || 0;
  BOSS.phases.forEach((p, i) => {
    const d = i < ph || S.boss.won, isNext = i === ph && !S.boss.won;
    const b = el("button", "step" + (d ? " done" : "") + (isNext ? " next" : "") + (!d && !isNext ? " locked" : ""), `<span class="num">${d ? icon("done") : i + 1}</span>${portrait(p.foe, "xs")}<span class="st-t"><b>Runde ${i + 1}: ${p.name}</b><small>${p.sub}</small></span>${isNext ? `<span class="go">Kampf ▸</span>` : d ? `<span class="again">nochmal</span>` : icon("schloss", "lock")}`);
    if(d || isNext) b.onclick = () => { sfx("click"); (i === 0 && ph === 0 && !S.boss.won) ? dialog(BOSS.intro, () => bossPhase(i), "turm") : bossPhase(i); };
    list.append(b);
  });
  if(S.boss.won){ const r = el("div", "row center"); r.append(btn("Urkunde ansehen", "gold", certificate)); s.append(r); }
}
function bossPhase(i){
  const p = BOSS.phases[i], profi = S.mode === "profi";
  const won = () => { if((S.boss.phase || 0) <= i) S.boss.phase = i + 1; save(); addGloria(40);
    if(i < 2){ const s = screen("result"); s.append(el("div", "scenebg dim" + fullBg("turm"), sceneSVG("turm"))); resultCard(s, {title:`${p.name} weicht zurück!`, stars:3, glory:40, text:`<p>Runde ${i + 1} von 3 gewonnen.</p>`, buttons:[[`Runde ${i + 2}: ${BOSS.phases[i + 1].name} ▸`, "gold", () => bossPhase(i + 1)], ["Pause", "ghost", bossMenu]]}); }
    else { S.boss.won = true; S.boss.date = today(); save(); addGloria(150); dialog(BOSS.outro, certificate, "turm"); } };
  if(p.kind === "forms") return duel({title:`Runde 1: ${p.name}`, foe:p.foe, scene:"turm", amb:"turm", hp:120, profi, back:bossMenu, sub:p.sub, gen:mixGen(["gen","komp","imp","kw"], LESSONS, .15), onWin:won});
  if(p.kind === "analysis") return duel({title:`Runde 2: ${p.name}`, foe:p.foe, scene:"turm", amb:"turm", hp:120, profi, back:bossMenu, sub:p.sub, gen:mixGen(["vergl","dekl3","bm","lesen"], null, 0), onWin:won});
  // Runde 3: Brief übersetzen
  let k = 0, bhp = 100;
  const step = () => {
    if(k >= BOSS.letter.length) return won();
    const s = screen("werk duel3", {help:"methode", keepAmb:true});
    if(S.amb !== false) AMB.start("turm");
    topbar(s, `Runde 3: ${p.name}`, bossMenu);
    s.append(el("div", "bossbar", `${portrait("koshchei", "xs")}<div><b>Koschtschei</b><div class="hp"><i style="width:${bhp}%"></i></div></div><span class="small">Versteh ihn: Satz ${k + 1} von ${BOSS.letter.length}</span>`));
    const box = el("div", "wsbox"); s.append(box);
    workshop(box, BOSS.letter[k], {mode:profi ? "profi" : "lehrling", onDone:res => {
      bhp = Math.max(0, bhp - 20); s.querySelector(".bossbar .hp i").style.width = bhp + "%"; sfx(bhp ? "hit" : "ko"); addGloria(10);
      const r = el("div", "row center wsnext"); r.append(btn(k + 1 < BOSS.letter.length ? "Nächster Satz ▸" : "Koschtschei antworten ▸", "gold", () => { k++; step(); })); box.append(r); r.scrollIntoView({block:"nearest", behavior:"smooth"});
    }});
  };
  step();
}
function certificate(){
  const s = screen("certscreen");
  if(sceneSVG("sieg")) s.append(el("div", "scenebg" + fullBg("sieg"), sceneSVG("sieg")));
  const stars = STATIONS.reduce((a, st) => a + ((S.st[st.id] || {}).stars || 0), 0), golds = STATIONS.filter(st => (S.st[st.id] || {}).gold).length;
  s.append(el("div", "card cert pop", `${emblemSVG()}<div class="cert-h">ХРАНИТЕЛИ СЛОВ</div><h1>Urkunde</h1>
    <p>Hiermit wird bezeugt, dass</p><p class="cert-name">${esc(pname())}</p><p>den Weg vom stillen Dorf bis zum Schwarzen Turm gegangen ist,<br>sechs Siegel gesammelt und Koschtschei wirklich verstanden hat.</p>
    <p class="cert-t">Rang: <b>${rankOf().name}</b> · ${stars} von 18 Sternen · ${golds} goldene Siegel · ${S.gloria} Funken</p>
    <p class="cert-q la">«Сло́во не воробе́й: вы́летит – не пойма́ешь.»</p><p class="small">Ein Wort ist kein Spatz: Fliegt es davon, fängst du es nicht mehr (russisches Sprichwort). · ${fmtDay(S.boss.date || today(), true)}</p>`));
  const r = el("div", "row center noprint"); r.append(btn("Zur Karte ▸", "gold", () => mapScreen()), btn("Drucken", "ghost", () => window.print())); s.append(r);
  sfx("win");
}

