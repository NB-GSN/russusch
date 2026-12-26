/* ================================================================
   Satz-Knacker: Sätze Schritt für Schritt verstehen
   (Überblick → Verb → Subjekt → Ergänzungen → Übersetzung)
   ================================================================ */
const TAGRX = /^((?:P\.(?:praes|past|fut|imp|est|no)|S|K|D)(?:,(?:P\.(?:praes|past|fut|imp|est|no)|S|K|D))*)(.*)$/;

function parseSent(t){
  return t.split(/\s+/).filter(Boolean).map((raw, i) => {
    let body = raw, tags = [], post = "";
    const bar = raw.indexOf("|");
    if(bar >= 0){ body = raw.slice(0, bar); const m = raw.slice(bar + 1).match(TAGRX); if(m){ tags = m[1].split(","); post = m[2]; } }
    const m2 = body.match(/^([„“"(«]*)(.*?)([.,;:!?“”")»]*)$/);
    const pre = m2[1], w = m2[2]; post = m2[3] + post;
    const tok = {i, pre, w, post, tags, tense:null};
    tags.forEach(tg => { if(tg.startsWith("P.")) tok.tense = tg.slice(2); });
    tok.has = x => tok.tags.some(tg => tg === x || tg.startsWith(x + "."));
    return tok;
  });
}
function plainSent(t){ return parseSent(t).map(k => k.pre + k.w + k.post).join(" "); }

function predGroups(toks){
  const g = [];
  toks.forEach((k, i) => {
    if(k.has("P")) g.push({idx:[i], tense:k.tense});
  });
  return g;
}
// Vokabelhilfe zu einem Wort
function glossFor(sent, w){
  const p = plain(w);
  if(sent && sent.gl && sent.gl[p]) return sent.gl[p];
  if(GLOSS[p]) return GLOSS[p];
  const v = VOCAB.find(x => plain(x.la) === p);
  return kwMeaning(w) || (v ? v.de : null);
}
const TENSE = {praes:"Präsens (jetzt)", past:"Vergangenheit", fut:"Zukunft", imp:"Imperativ (Aufforderung)"};
const STEP_NAMES = ["Überblick","Verb","Subjekt","Ergänzungen","Übersetzen"];

/* Baut die Schrittfolge für einen Satz */
function buildSteps(sent, toks){
  const st = [], ks = toks.filter(k => k.has("K")), ps = predGroups(toks).slice(0, 2);
  if(ks.length){ // erstes kleines Wort, mehrteilige Wendungen (потому́ что) zusammen
    const idx = [ks[0].i]; ks.slice(1).forEach(k => { if(k.i === idx[idx.length - 1] + 1) idx.push(k.i); });
    st.push({ph:0, kind:"kw", idx});
  }
  if(ps.length) ps.forEach(g => st.push({ph:1, kind:"pred", g})); else st.push({ph:1, kind:"zero"});
  st.push({ph:2, kind:"subj"});
  if(sent.d) st.push({ph:3, kind:"d", idx:toks.filter(k => k.has("D")).map(k => k.i)});
  st.push({ph:4, kind:"trans"});
  return st;
}

/* ------------------------------------------------------------
   workshop(container, sent, {mode, onDone(res)})
   res = {err, steps, ok}
   ------------------------------------------------------------ */
function workshop(box, sent, opt = {}){
  const toks = parseSent(sent.t), steps = buildSteps(sent, toks), profi = opt.mode === "profi";
  let si = 0, err = 0, glossOn = false;
  box.innerHTML = "";
  const wrap = el("div", "ws");
  if(sent.ctx) wrap.append(el("div", "ws-ctx", `Davor im Text: <span class="la">${sent.ctx}</span>`));
  const sentEl = el("div", "ws-sent la");
  toks.forEach((k, i) => {
    const s = el("span", "tw");
    s.append(document.createTextNode(k.pre));
    const w = el("span", "tok", showStress(k.w)); w.dataset.i = i; s.append(w);
    if(k.post) s.append(el("span", "pp", k.post));
    const g = el("span", "gloss", ""); s.append(g);
    sentEl.append(s, document.createTextNode(" "));
  });
  const tokEl = i => sentEl.querySelector(`.tok[data-i="${i}"]`);
  const tools = el("div", "ws-tools");
  tools.append(speakBtn(plainSent(sent.t)));
  const bGloss = btn(icon("vok") + " Vokabelhilfe", "sm ghost", () => {
    glossOn = !glossOn; bGloss.classList.toggle("on", glossOn);
    toks.forEach((k, i) => { const g = tokEl(i).parentNode.querySelector(".gloss"); const m = glossOn ? glossFor(sent, k.w) : null; g.textContent = m || ""; g.style.display = m ? "" : "none"; });
  });
  tools.append(bGloss, btn(icon("helfer") + " Russischhelfer", "sm ghost", () => openHelper(helperTopicFor(steps[si]))));
  const dots = el("div", "ws-dots");
  STEP_NAMES.forEach((n, i) => dots.append(el("span", "d", `<b>${i + 1}</b> ${n}`)));
  const task = el("div", "ws-task");
  wrap.append(sentEl, tools, dots, task); box.append(wrap);

  const setDots = ph => dots.querySelectorAll(".d").forEach((d, i) => { d.classList.toggle("on", i === ph); d.classList.toggle("done", i < ph); });
  const mark = (idx, cls) => idx.forEach(i => { tokEl(i).classList.remove("pulse"); tokEl(i).classList.add(cls); });
  let tapFn = null;
  sentEl.addEventListener("click", e => { const t = e.target.closest(".tok"); if(t && tapFn) tapFn(+t.dataset.i, t); });

  function say(html, cls = ""){ task.innerHTML = `<div class="tiro-says ${cls}">${portrait("kot", "xs")}<div class="bub">${html}</div></div>`; }
  function addRow(){ const r = el("div", "row wrap"); task.append(r); return r; }

  // Tippen auf das richtige Wort, mit gestufter Hilfe
  function askTap(prompt, isT, hint, after, extraBtn){
    let tries = 0;
    const anyT = toks.some((k, j) => isT(j));
    const render = extra => {
      say(prompt + (extra || `<div class="tap-note">👆 Tippe im Satz auf das Wort.</div>`));
      if(extraBtn){ const r = addRow(); r.append(btn(extraBtn.label, "ghost", () => { tapFn = null; extraBtn.fn(tries); })); }
    };
    render(); workshop.dbg = {tap:isT};
    tapFn = (i, t) => {
      if(isT(i)){ tapFn = null; sfx("ok"); after(i, tries === 0); return; }
      tries++; sfx("bad"); t.classList.add("shake"); setTimeout(() => t.classList.remove("shake"), 450);
      if(tries === 1 || !anyT) render(`<div class="hint">💡 ${hint}</div>`);
      else { toks.forEach((k, j) => { if(isT(j)) tokEl(j).classList.add("pulse"); }); render(`<div class="hint">💡 ${hint}<br>Ich habe es dir markiert. Tippe es an.</div>`); }
    };
  }
  // Auswahl mit Erklärung
  function askMC(prompt, options, okIdx, explain, after, cls = ""){
    say(prompt);
    const r = el("div", "opts " + cls); task.append(r);
    const okSet = Array.isArray(okIdx) ? okIdx : [okIdx];
    workshop.dbg = {mc:okSet};
    options.forEach((o, k) => {
      const b = btn(o, "opt", () => {
        r.querySelectorAll("button").forEach(x => x.disabled = true);
        const ok = okSet.includes(k);
        b.classList.add(ok ? "right" : "wrong");
        if(!ok) r.querySelectorAll("button").forEach((x, j) => { if(okSet[0] === j) x.classList.add("right"); });
        sfx(ok ? "ok" : "bad");
        const ex = typeof explain === "function" ? explain(k, ok) : explain;
        if(ok && !ex){ later(() => after(true), 650); return; }
        const fb = el("div", "fb " + (ok ? "good" : "bad"), (ok ? "✓ Richtig! " : "✗ Nicht ganz. ") + (ex || ""));
        task.append(fb);
        const row = addRow(); row.append(btn("Weiter ▸", "gold", () => { row.remove(); after(ok); }));
        fb.scrollIntoView({block:"nearest", behavior:"smooth"});
      });
      r.append(b);
    });
  }
  const fail = (sk, txt) => { err++; rec(sk, false); logError(sk, txt); };
  const pass = sk => rec(sk, true);

  function next(){ si++; run(); }
  function run(){
    const s = steps[si]; if(!s) return;
    setDots(s.ph);
    if(s.kind === "kw"){
      const txt = s.idx.map(i => toks[i].w).join(" "), low = txt.toLowerCase();
      askTap(`<b>Schritt 1: Überblick.</b> In diesem Satz steckt ein <b>kleines Wort</b>, das dir den Weg zeigt. Finde es!`, i => s.idx.includes(i),
        "Kleine Wörter verändern sich nie: но, здесь, ча́сто, о́чень, потому́ что, зато́ …", (i, first) => {
          mark(s.idx, "mk-k");
          const right = kwMeaning(txt) || glossFor(sent, txt) || "?";
          const o = shuffle([right, ...sample(KW.map(x => x.de).filter(d => d !== right), 3)]);
          askMC(`Was bedeutet <span class="la">${low}</span>?`, o, o.indexOf(right), (j, ok) => ok ? "" : `<b>${low}</b> = ${right}.`, ok => { ok && first ? pass("kw") : fail("kw", `${low} = ${right}`); next(); });
        });
    }
    else if(s.kind === "zero"){
      askTap(`<b>Schritt 2: Verb.</b> Suche das Verb.<br>Findest du keins, tippe auf „Hier fehlt ein Verb“.`, () => false, "Hier gibt es kein russisches Verb mit Personalendung. Im Präsens fällt „ist“ oder „sind“ einfach weg.", () => {},
        {label:"Hier fehlt ein Verb", fn:tries => { sfx("ok"); say(`Richtig! Im Deutschen ergänzt du: <b>${sent.z || "ist (oder: sind)"}</b>.`);
          const r = addRow(); r.append(btn("Weiter ▸", "gold", () => { r.remove(); tries ? fail("satz", `${plainSent(sent.t)} (kein Verb: „${sent.z || "ist"}“ ergänzen)`) : pass("satz"); next(); })); }});
    }
    else if(s.kind === "pred"){
      const g = s.g, ps = steps.filter(x => x.kind === "pred"), multi = ps.length > 1, first = ps[0] === s, i0 = g.idx[0], f = toks[i0].w.toLowerCase();
      // beim ersten Verb zählt jedes der beiden, das andere kommt danach
      const cand = first && multi ? ps.map(x => x.g.idx[0]) : [i0];
      askTap(`<b>Schritt 2: Verb.</b> ${first ? "Suche das Verb" : "Es gibt noch ein Verb. Suche es"}${multi && first ? " (es sind zwei, fang mit einem an)" : ""}.`, i => cand.includes(i),
        g.tense === "no" || g.tense === "est" ? "есть (es gibt) und нет (es gibt nicht) übernehmen hier die Rolle des Verbs." : "Achte auf die Endung: -ет, -ит, -ут, -ят (Präsens), -л (Vergangenheit), -й, -и, -те (Aufforderung).", (i, firstTry) => {
          if(i !== i0){ const other = ps[1].g; ps[1].g = g; s.g = other; }
          const gg = s.g, w = toks[gg.idx[0]].w.toLowerCase(); mark(gg.idx, "mk-p");
          const end = (sk, txt) => ok => { ok && firstTry ? pass(sk) : fail(sk, txt); next(); };
          if(gg.tense === "est"){ const o = shuffle(["es gibt / hat","er isst","er geht"]); return askMC(`Was heißt <span class="la">есть</span> hier?`, o, o.indexOf("es gibt / hat"), "есть + Nominativ = es gibt. Mit у + Genitiv: jemand hat.", end("gen", "есть = es gibt / hat")); }
          if(gg.tense === "no"){ const o = shuffle(["es gibt kein(e) / hat kein(e)","nein","nichts"]); return askMC(`Was heißt <span class="la">нет</span> hier?`, o, o.indexOf("es gibt kein(e) / hat kein(e)"), "Nach нет steht hier ein Wort im Genitiv, deshalb heißt es „es gibt kein“ oder „hat kein“.", end("gen", "нет + Genitiv = es gibt kein")); }
          const o = Object.values(TENSE);
          askMC(`Welche Form ist <span class="la">${w}</span>?`, o, o.indexOf(TENSE[gg.tense]), (j, ok) => ok ? "" : {praes:"Personalendung -у/-ю, -ет, -ит, -ут, -ят: Präsens.", past:"-л, -ла, -ли: Vergangenheit.", fut:"бу́ду … oder vollendetes Verb: Zukunft.", imp:"Endung -й, -и oder -ь, bei mehreren + те: Imperativ."}[gg.tense], end(gg.tense === "imp" ? "imp" : "praes", `${w}: ${TENSE[gg.tense]}`));
        });
    }
    else if(s.kind === "subj"){
      const sIdx = toks.filter(k => k.has("S")).map(k => k.i);
      const pr = `<b>Schritt 3: Subjekt.</b> Um wen oder was geht es? Suche den Nominativ.`;
      const done = ok => { ok ? pass("satz") : (err++, 0); next(); };
      if(sIdx.length){
        askTap(pr, i => sIdx.includes(i), "Das Subjekt steht im Nominativ und kann auch hinten im Satz stehen. Frage: Wer oder was?",
          (i, firstTry) => { mark(sIdx, "mk-s"); say(`Genau: <span class="la">${sIdx.map(j => toks[j].w).join(" ")}</span> ist das Subjekt.`); later(() => done(firstTry), 900); },
          {label:"Kein eigenes Subjekt", fn:() => { sfx("bad"); toks.forEach((k, j) => { if(sIdx.includes(j)) tokEl(j).classList.add("pulse"); }); say(`Diesmal nicht: Es gibt einen Nominativ als Subjekt. Ich habe ihn markiert, tippe ihn an.`); tapFn = (i, t) => { if(sIdx.includes(i)){ tapFn = null; mark(sIdx, "mk-s"); err++; later(() => next(), 500); } }; }});
      } else {
        askTap(pr + `<br>Findest du keinen, tippe auf „Kein eigenes Subjekt“.`, () => false, "Hier steht kein Nominativ. Im Deutschen ergänzt du das Subjekt selbst.", () => {},
          {label:"Kein eigenes Subjekt", fn:tries => { sfx("ok"); say(`Richtig! Im Deutschen ergänzt du: <b>${sent.subj || "„es“"}</b>.`); later(() => done(tries === 0), 1600); }});
      }
    }
    else if(s.kind === "d"){
      askTap(`<b>Schritt 4: Ergänzungen.</b> ${sent.d.tap}`, i => s.idx.includes(i), sent.d.h || (/Komparativ/.test(sent.d.tap) ? "Ein Komparativ endet auf -ее oder -е, oder davor steht бо́лее / ме́нее." : "Achte auf die Endung und auf das Wort davor."), (i, first) => {
        mark(s.idx, "mk-d");
        const o = shuffle(sent.d.o), right = sent.d.o[sent.d.a];
        askMC(sent.d.q, o, o.indexOf(right), (j, ok) => ok ? "" : `Richtig ist: <b>${right}</b>.`, ok => { ok && first ? pass(sent.d.sk) : fail(sent.d.sk, `${s.idx.map(j => toks[j].w).join(" ")}: ${right}`.replace(/<[^>]+>/g, "")); next(); });
      });
    }
    else if(s.kind === "trans"){
      setDots(4);
      if(profi){
        say(`<b>Schritt 5: Übersetzen.</b> Schreib deine Übersetzung (erst wörtlich denken, dann gutes Deutsch).`);
        const ta = el("textarea", "tr-in"); ta.rows = 3; ta.placeholder = "Deine Übersetzung …"; task.append(ta);
        const r = addRow();
        r.append(btn("Vergleichen", "gold", () => {
          r.remove(); const mine = ta.value.trim();
          say(`Musterübersetzung:<div class="model">${sent.de}</div>${mine ? `Deine: <div class="mine">${esc(mine)}</div>` : ""}Hast du den Sinn getroffen (Verb, Subjekt, Zeit, Vergleich)?`);
          const r2 = addRow();
          r2.append(btn("✓ Ja, im Kern richtig", "good", () => { r2.remove(); finish(true); }), btn("✗ Nein, noch nicht", "ghost", () => { r2.remove(); fail("satz", plainSent(sent.t)); finish(false); }));
        }));
        later(() => ta.focus(), 100);
        return;
      }
      workshop.dbg = {};
      const opts = shuffle([sent.de, ...(sent.alt || [])]);
      askMC(`<b>Schritt 5: Übersetzen.</b> Welche Übersetzung ist richtig?`, opts, opts.indexOf(sent.de), (j, ok) => {
        if(ok) return `<div class="model">${sent.de}</div>`;
        const ai = (sent.alt || []).indexOf(opts[j]);
        return `${(sent.why && sent.why[ai]) || ""}<div class="model">${sent.de}</div>`;
      }, ok => { if(!ok) fail("satz", plainSent(sent.t)); finish(ok); }, "trans");
    }
  }
  let finished = false;
  function finish(ok){
    if(finished) return; finished = true; tapFn = null;
    setDots(5);
    if(ok && err === 0) rec("satz", true);
    opt.onDone && opt.onDone({err, ok, steps:steps.length});
  }
  run();
  return {toks};
}
function helperTopicFor(s){
  if(!s) return "methode";
  return s.kind === "d" ? "faelle" : {kw:"kw", pred:"verb", zero:"methode"}[s.kind] || "methode";
}

