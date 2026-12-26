/* ================================================================
   Formen und Aufgaben-Generatoren für alle Trainingsbereiche
   Antwortmöglichkeiten bei Formen stehen ohne Betonungszeichen,
   damit das Zeichen die Lösung nicht verrät.
   ================================================================ */
const SKILLS = {
  vok:{name:"Vokabeln (Lektion 1 und Grundwörter)", short:"Vokabeln", icon:"vok"},
  kw:{name:"Kleine Wörter", short:"Kleine Wörter", icon:"kw"},
  praes:{name:"Verben im Präsens", short:"Verben", icon:"verb"},
  gen:{name:"Genitiv nach нет, много, мало", short:"Genitiv", icon:"haus"},
  komp:{name:"Einfacher Komparativ (Formen)", short:"Komparativ", icon:"hammer"},
  vergl:{name:"Vergleichen mit чем oder Genitiv", short:"чем / Genitiv", icon:"waage"},
  bm:{name:"Komparativ mit более / менее", short:"более / менее", icon:"plusminus"},
  dekl3:{name:"Wörter auf -ь (III. Deklination)", short:"Wörter auf -ь", icon:"turm"},
  instr:{name:"Berufe: работать + Instrumental", short:"Berufe", icon:"beruf"},
  imp:{name:"Imperativ", short:"Imperativ", icon:"ruf"},
  lesen:{name:"Texte verstehen", short:"Lesen", icon:"lupe"},
  cyr:{name:"Kyrillisch lesen", short:"Kyrillisch", icon:"buch"},
  satz:{name:"Sätze knacken und übersetzen", short:"Sätze", icon:"methode"},
};
const DRILL_SKILLS = ["lesen","komp","vergl","gen","bm","imp","dekl3","instr","praes","kw","cyr"];

// Auswahlfrage aus richtiger Antwort und Ablenkern
function mc(sk, q, correct, distract, extra = {}){
  const strip = extra.form ? ns : x => x, right = strip(correct);
  const ds = uniq(distract.map(d => d && strip(d)).filter(d => d && d !== right)).slice(0, extra.n || 3), o = shuffle([right, ...ds]);
  return Object.assign({sk, type:"mc", q, o, a:o.indexOf(right)}, extra);
}
const la = (t, cls = "") => `<span class="la ${cls}">${t}</span>`;
const gap = `<span class="gap">&nbsp;</span>`;

/* ---------- Verben im Präsens ---------- */
const PERS = ["я","ты","он / она́","мы","вы","они́"];
const VERBS = [
  ["жить","leben, wohnen",["живу́","живёшь","живёт","живём","живёте","живу́т"]],["рабо́тать","arbeiten",["рабо́таю","рабо́таешь","рабо́тает","рабо́таем","рабо́таете","рабо́тают"]],
  ["знать","wissen, kennen",["зна́ю","зна́ешь","зна́ет","зна́ем","зна́ете","зна́ют"]],["помога́ть","helfen",["помога́ю","помога́ешь","помога́ет","помога́ем","помога́ете","помога́ют"]],
  ["спеши́ть","sich beeilen",["спешу́","спеши́шь","спеши́т","спеши́м","спеши́те","спеша́т"]],["говори́ть","sprechen, sagen",["говорю́","говори́шь","говори́т","говори́м","говори́те","говоря́т"]],
  ["люби́ть","lieben, mögen",["люблю́","лю́бишь","лю́бит","лю́бим","лю́бите","лю́бят"]],["хоте́ть","wollen",["хочу́","хо́чешь","хо́чет","хоти́м","хоти́те","хотя́т"]],
  ["идти́","gehen",["иду́","идёшь","идёт","идём","идёте","иду́т"]],["е́хать","fahren",["е́ду","е́дешь","е́дет","е́дем","е́дете","е́дут"]],
  ["приезжа́ть","ankommen",["приезжа́ю","приезжа́ешь","приезжа́ет","приезжа́ем","приезжа́ете","приезжа́ют"]],["находи́ть","finden",["нахожу́","нахо́дишь","нахо́дит","нахо́дим","нахо́дите","нахо́дят"]],
  ["дава́ть","geben",["даю́","даёшь","даёт","даём","даёте","даю́т"]],["смотре́ть","schauen",["смотрю́","смо́тришь","смо́трит","смо́трим","смо́трите","смо́трят"]],
  ["гуля́ть","spazieren gehen",["гуля́ю","гуля́ешь","гуля́ет","гуля́ем","гуля́ете","гуля́ют"]],["чита́ть","lesen",["чита́ю","чита́ешь","чита́ет","чита́ем","чита́ете","чита́ют"]],
];

/* ---------- Genitiv: Nominativ, Gen. Sg., Gen. Pl., Deutsch, falsche Plural-Form ---------- */
const GENS = [
  ["магази́н","магази́на","магази́нов","Geschäft","магазиней"],["го́род","го́рода","городо́в","Stadt","городей"],["дом","до́ма","домо́в","Haus","домей"],["парк","па́рка","па́рков","Park","паркей"],
  ["теа́тр","теа́тра","теа́тров","Theater","театрей"],["заво́д","заво́да","заво́дов","Werk","заводев"],["тури́ст","тури́ста","тури́стов","Tourist","туристей"],["сосе́д","сосе́да","сосе́дей","Nachbar","соседов"],
  ["друг","дру́га","друзе́й","Freund","другов"],["фа́брика","фа́брики","фа́брик","Fabrik","фабриков"],["маши́на","маши́ны","маши́н","Auto","машинов"],["у́лица","у́лицы","у́лиц","Straße","улицев"],
  ["кни́га","кни́ги","книг","Buch","книгов"],["шко́ла","шко́лы","школ","Schule","школов"],["река́","реки́","рек","Fluss","реков"],["де́рево","де́рева","дере́вьев","Baum","деревов"],
  ["ме́сто","ме́ста","мест","Ort","местов"],["зда́ние","зда́ния","зда́ний","Gebäude","зданиев"],["предприя́тие","предприя́тия","предприя́тий","Betrieb","предприятиев"],["собы́тие","собы́тия","собы́тий","Ereignis","событиев"],
  ["пло́щадь","пло́щади","площаде́й","Platz","площадов"],["кре́пость","кре́пости","крепосте́й","Festung","крепостов"],["но́вость","но́вости","новосте́й","Neuigkeit","новостов"],["больни́ца","больни́цы","больни́ц","Krankenhaus","больницев"],
  ["дере́вня","дере́вни","дереве́нь","Dorf","деревней"],["кварти́ра","кварти́ры","кварти́р","Wohnung","квартиров"],["я́рмарка","я́рмарки","я́рмарок","Jahrmarkt","ярмарков"],["поку́пка","поку́пки","поку́пок","Einkauf","покупков"],
  ["музе́й","музе́я","музе́ев","Museum","музеов"],["гость","го́стя","госте́й","Gast","гостев"],
];

/* ---------- Vergleiche: A, B im Nominativ, B im Genitiv, falsche Formen, Adjektive, Deutsch A / als B ---------- */
const PAIRS = [
  ["Э́тот дом","ра́туша","ра́туши",["ратушу","ратуше"],["большо́й","ста́рый","краси́вый"],"Dieses Haus ist","das Rathaus"],
  ["Э́та кни́га","фильм","фи́льма",["фильмом","фильме"],["интере́сный","хоро́ший","ску́чный"],"Dieses Buch ist","der Film"],
  ["Ру́сский язы́к","англи́йский язы́к","англи́йского языка́",["английскому языку","английским языком"],["тру́дный","интере́сный","краси́вый"],"Russisch ist","Englisch"],
  ["Наш го́род","ва́ша дере́вня","ва́шей дере́вни",["вашу деревню","ваша деревни"],["большо́й","шу́мный","совреме́нный"],"Unsere Stadt ist","euer Dorf"],
  ["Э́тот телефо́н","компью́тер","компью́тера",["компьютером","компьютеру"],["дешёвый","но́вый","ма́ленький"],"Dieses Telefon ist","der Computer"],
  ["Но́вая кварти́ра","ста́рая кварти́ра","ста́рой кварти́ры",["старую квартиру","старая квартиры"],["большо́й","краси́вый","дорого́й"],"Die neue Wohnung ist","die alte Wohnung"],
  ["Мой брат","я","меня́",["мне","мной"],["ста́рый","молодо́й","высо́кий","си́льный"],"Mein Bruder ist","ich"],
  ["Москва́","Берли́н","Берли́на",["Берлином","Берлину"],["большо́й","ста́рый"],"Moskau ist","Berlin"],
  ["По́езд","авто́бус","авто́буса",["автобусом","автобусе"],["бы́стрый","дорого́й"],"Der Zug ist","der Bus"],
  ["Моя́ сестра́","твой брат","твоего́ бра́та",["твоему брату","твой брата"],["молодо́й","у́мный","ста́рый"],"Meine Schwester ist","dein Bruder"],
  ["Э́та у́лица","гла́вная пло́щадь","гла́вной пло́щади",["главную площадь","главная площади"],["ти́хий","гря́зный","чи́стый"],"Diese Straße ist","der Hauptplatz"],
  ["Дере́вня","го́род","го́рода",["городу","городом"],["ма́ленький","споко́йный","ти́хий"],"Das Dorf ist","die Stadt"],
];
const adjOf = k => ADJ.find(a => a[0] === k);

/* ---------- III. Deklination ---------- */
const D3 = {
  kr:["кре́пость","кре́пости","кре́постью","кре́пости","крепосте́й","крепостя́м","крепостя́ми","крепостя́х"],
  pl:["пло́щадь","пло́щади","пло́щадью","пло́щади","площаде́й","площадя́м","площадя́ми","площадя́х"],
  no:["но́вость","но́вости","но́востью","но́вости","новосте́й","новостя́м","новостя́ми","новостя́х"],
  te:["тетра́дь","тетра́ди","тетра́дью","тетра́ди","тетра́дей","тетра́дям","тетра́дями","тетра́дях"],
  ce:["це́рковь","це́ркви","це́рковью","це́ркви","церкве́й","церквя́м","церквя́ми","церквя́х"],
  dp:["достопримеча́тельность","достопримеча́тельности","достопримеча́тельностью","достопримеча́тельности","достопримеча́тельностей","достопримеча́тельностям","достопримеча́тельностями","достопримеча́тельностях"],
};
const D3_DE = {kr:"Festung", pl:"Platz", no:"Neuigkeit", te:"Heft", ce:"Kirche", dp:"Sehenswürdigkeit"};
const D3_T = [
  ["Покажи́те, пожа́луйста, э́ту _.",0,"kr,pl,ce,dp,te","Akkusativ Singular = wie der Nominativ: -ь"],["Мы говори́м об э́той _.",1,"kr,pl,no,ce,dp","о + Präpositiv: -и"],
  ["Музе́й нахо́дится недалеко́ от ста́рой _.",1,"kr,pl,ce","недалеко́ от + Genitiv: -и"],["Кафе́ нахо́дится ря́дом со ста́рой _.",2,"kr,pl,ce","ря́дом с + Instrumental: -ью"],
  ["В це́нтре есть краси́вые _.",3,"pl,ce,dp","Nominativ Plural: -и"],["В Росси́и мно́го ста́рых _.",4,"kr,ce,dp","мно́го + Genitiv Plural: -ей"],
  ["Мы гуля́ли по стари́нным _.",5,"kr,pl","по + Dativ Plural: -ям"],["В э́тих _ мно́го интере́сного.",7,"kr,no,te,ce","в + Präpositiv Plural: -ях"],["У меня́ есть хоро́шие _.",3,"no,te","Nominativ Plural: -и"],["Сего́дня мно́го _.",4,"no","мно́го + Genitiv Plural: -ей"],
];

/* ---------- Berufe ---------- */
const JOBS = [
  ["инжене́р","инжене́ром","Ingenieur","инженерой"],["конди́тер","конди́тером","Konditor","кондитерой"],["журнали́ст","журнали́стом","Journalist","журналистем"],["врач","врачо́м","Arzt","врачей"],
  ["учи́тель","учи́телем","Lehrer","учителом"],["музыка́нт","музыка́нтом","Musiker","музыкантем"],["по́вар","по́варом","Koch","поварой"],["перево́дчик","перево́дчиком","Übersetzer","переводчикем"],["актёр","актёром","Schauspieler","актёрой"],
  ["актри́са","актри́сой","Schauspielerin","актрисом"],["учи́тельница","учи́тельницей","Lehrerin","учительницом"],["певи́ца","певи́цей","Sängerin","певицом"],["продавщи́ца","продавщи́цей","Verkäuferin","продавщицом"],["медсестра́","медсестро́й","Krankenschwester","медсестром"],
];

/* ---------- Imperativ: Infinitiv, они-Form, Imperativ Sg., Deutsch (du-Befehl), falsche Form ---------- */
const IMPS = [
  ["чита́ть","чита́ют","чита́й","lies","чити"],["слу́шать","слу́шают","слу́шай","hör zu","слуши"],["гуля́ть","гуля́ют","гуля́й","geh spazieren","гули"],["приезжа́ть","приезжа́ют","приезжа́й","komm (mit einem Verkehrsmittel)","приезжи"],
  ["смотре́ть","смо́трят","смотри́","schau","смотрай"],["рассказа́ть","расска́жут","расскажи́","erzähl","рассказай"],["показа́ть","пока́жут","покажи́","zeig","показай"],["сказа́ть","ска́жут","скажи́","sag","сказай"],
  ["найти́","найду́т","найди́","finde","найдь"],["купи́ть","ку́пят","купи́","kauf","купь"],["идти́","иду́т","иди́","geh","идь"],["написа́ть","напи́шут","напиши́","schreib","написай"],["помо́чь","помо́гут","помоги́","hilf","помочи"],["взять","возьму́т","возьми́","nimm","взяй"],
  ["отве́тить","отве́тят","отве́ть","antworte","ответай"],["пригото́вить","пригото́вят","пригото́вь","koch, bereite zu","приготовай"],["познако́мить","познако́мят","познако́мь","mach bekannt","познакомай"],["соста́вить","соста́вят","соста́вь","stell zusammen, bilde","составай"],
];
const pl2 = f => f + "те";

/* ---------- более / менее: Adjektivformen m. f. n. Pl. ---------- */
const BM_ADJ = [["интере́сный","интере́сная","интере́сное","интере́сные"],["краси́вый","краси́вая","краси́вое","краси́вые"],["совреме́нный","совреме́нная","совреме́нное","совреме́нные"],["популя́рный","популя́рная","популя́рное","популя́рные"],["споко́йный","споко́йная","споко́йное","споко́йные"],["шу́мный","шу́мная","шу́мное","шу́мные"],["ти́хий","ти́хая","ти́хое","ти́хие"]];
const BM_N = [["го́род",0],["райо́н",0],["парк",0],["пло́щадь",1],["у́лица",1],["дере́вня",1],["ме́сто",2],["зда́ние",2],["кафе́",2],["места́",3],["у́лицы",3],["города́",3]];
const GENUS = ["maskulin","feminin","neutral","Plural"];

/* ---------- Kyrillisch ---------- */
const CYR = [["ВОСТОК","Wostok",["Boctok","Bostok"]],["РЕКА","Reka",["Peka","Pjeka"]],["НОС","Nos",["Hoc","Hos"]],["УТРО","Utro",["Ytpo","Jutro"]],["ХОР","Chor",["Xop","Kor"]],["СУП","Sup",["Cyn","Kup"]],["ВИНО","Wino",["Buho","Bino"]],["РУСЬ","Rus",["Pyc","Pus"]],
  ["ЖУРНАЛ","Schurnal",["Kurnal","Jurnap"]],["ЦЕНТР","Zentr",["Uentr","Tschentr"]],["ЧАЙ","Tschai",["Yai","Zai"]],["ШКОЛА","Schkola",["Skopa","Tschkola"]],["ЗАВОД","Sawod",["Zabod","Earod"]],["НАРОД","Narod",["Hapod","Napod"]],["САРАТОВ","Saratow",["Capatob","Sapatow"]],["ВЛАДИВОСТОК","Wladiwostok",["Bladibostok","Wladibostok"]]];
const CYR_W = [["рестора́н","Restaurant"],["вокза́л","Bahnhof"],["аэропо́рт","Flughafen"],["биле́т","Fahrkarte, Ticket"],["музе́й","Museum"],["апте́ка","Apotheke"],["по́чта","Post"],["ры́нок","Markt"],["остано́вка","Haltestelle"],["вы́ход","Ausgang"],["вход","Eingang"],["ка́сса","Kasse"]];

/* ================================================================ */
const GEN_Q = {
  kw(){
    const k = pick(KW), rest = KW.filter(x => x !== k), near = rest.filter(x => x.g === k.g), pool = near.length >= 3 ? near : rest;
    if(Math.random() < .65) return mc("kw", `Was bedeutet ${la(k.la, "big")}?`, k.de, sample(pool.map(x => x.de), 3), {say:k.la, hint:`Gruppe: ${k.g}`, ex:`<b>${k.la}</b> = ${k.de}`});
    return mc("kw", `Welches kleine Wort bedeutet „${k.de}“?`, k.la, sample(pool.map(x => x.la), 3), {hint:`Gruppe: ${k.g}`, ex:`<b>${k.la}</b> = ${k.de}`, laOpts:true});
  },
  praes(){
    const [inf, de, f] = pick(VERBS), p = rnd(6), ex = `${inf} (${de}): ${f.map((x, i) => i === p ? `<b>${PERS[i]} ${x}</b>` : `${PERS[i]} ${x}`).join(", ")}`;
    if(Math.random() < .5) return mc("praes", `${la(PERS[p] + " …", "big")}<br>Welche Form von ${la(inf)} (${de}) passt?`, f[p], shuffle(f), {form:1, laOpts:true, hint:"я -ю/-у · ты -шь · он -т · мы -м · вы -те · они́ -ют/-ут/-ят/-ат", ex, type2:"type", ans:[f[p]]});
    return mc("praes", `Wer? ${la("… " + f[p], "big")}`, PERS[p], shuffle(PERS), {laOpts:true, hint:"я -ю/-у · ты -шь · он -т · мы -м · вы -те · они́ -ют/-ут/-ят/-ат", ex});
  },
  gen(){
    const [n, gs, gp, de, bad] = pick(GENS), r = Math.random();
    if(r < .42) return mc("gen", `${la(`В дере́вне нет ${gap}.`)}<br>Kein(e) ${de} im Dorf: Setze ${la(n)} in den Genitiv Singular.`, gs, [n, gp, bad], {form:1, laOpts:true, hint:"Genitiv Singular: maskulin und neutral -а/-я, feminin -ы/-и, Wörter auf -ь feminin -и.", ex:`нет + Genitiv Singular: <b>${gs}</b>`, type2:"type", ans:[gs]});
    if(r < .84){ const w = pick(["мно́го","ма́ло"]); return mc("gen", `${la(`В го́роде ${w} ${gap}.`)}<br>Setze ${la(n)} (${de}) in den Genitiv Plural.`, gp, [n, gs, bad], {form:1, laOpts:true, hint:"Genitiv Plural: maskulin -ов/-ев, feminin auf -а ohne Endung, Wörter auf -ь mit -ей, auf -ие mit -ий.", ex:`${w} + Genitiv Plural: <b>${gp}</b>`, type2:"type", ans:[gp]}); }
    const it = pick([["У меня́ нет вре́мени.","Ich habe keine Zeit.",["Ich habe viel Zeit.","Die Zeit ist vorbei.","Bei mir ist es spät."]],["У нас мно́го друзе́й.","Wir haben viele Freunde.",["Wir haben wenige Freunde.","Unsere Freunde sind da.","Wir sind gute Freunde."]],["Здесь нет больни́цы.","Hier gibt es kein Krankenhaus.",["Hier ist das Krankenhaus.","Das Krankenhaus ist weit weg.","Er ist nicht krank."]],["В го́роде ма́ло па́рков.","In der Stadt gibt es wenige Parks.",["In der Stadt gibt es keine Parks.","In der Stadt gibt es viele Parks.","Der Park ist klein."]],["У Ле́ны есть брат, но нет сестры́.","Lena hat einen Bruder, aber keine Schwester.",["Lena hat eine Schwester, aber keinen Bruder.","Lena hat Bruder und Schwester.","Lena ist nicht meine Schwester."]]]);
    return mc("gen", `Was heißt das?<br>${la(it[0], "big")}`, it[1], it[2], {say:it[0], ex:`<b>${it[0]}</b> = ${it[1]}`, hint:"нет + Genitiv = kein. У + Genitiv = jemand hat."});
  },
  komp(){
    const a = pick(Math.random() < .6 ? ADJ.filter(x => x[4] === "u") : ADJ.filter(x => x[4] === "r")), r = Math.random(), stem = ns(a[0]).replace(/(ый|ий|ой)$/, "");
    const ex = `${a[0]} (${a[2]}) → <b>${a[1]}</b> (${a[3]})${a[4] === "u" ? ". Das ist eine Sonderform." : ". Regel: Endung weg, -ее dran."}`;
    if(r < .5){ const ans = [a[1]]; if(a[4] === "r") ans.push(ns(a[1]).replace(/ее$/, "ей")); if(ns(a[0]) === "старый") ans.push("старее");
      const wrong = a[4] === "u" ? [stem + "ее", stem + "ше", "более " + stem, stem + "же"] : [stem + "ше", stem + "же", stem + "ое"];
      return mc("komp", `Bilde den Komparativ von ${la(a[0], "big")} (${a[2]})`, a[1], wrong.filter(w => !ans.map(ns).includes(w)), {form:1, laOpts:true, hint:a[4] === "u" ? "Sonderform! Schau im Russischhelfer unter „Komparativ“." : "Regel: Endung weg, -ее dran.", ex, type2:"type", ans}); }
    if(r < .8) return mc("komp", `Was bedeutet ${la(a[1], "big")}?`, a[3], [a[2]].concat(sample(ADJ.filter(x => x !== a).map(x => x[3]), 3)), {say:a[1], ex, hint:"Der Komparativ heißt im Deutschen: -er."});
    return mc("komp", `Welche Form heißt „${a[3]}“?`, a[1], sample(ADJ.filter(x => x !== a), 3).map(x => x[1]), {laOpts:true, ex, hint:`Das Adjektiv heißt ${a[0]}.`});
  },
  vergl(){
    const p = pick(PAIRS), k = adjOf(pick(p[4])), [A, bn, bg, bad, , deA, deB] = p, r = Math.random(), c = k[1];
    const ex = `Mit чем: <b>${A} ${c}, чем ${bn}.</b><br>Mit Genitiv: <b>${A} ${c} ${bg}.</b>`;
    if(r < .45) return mc("vergl", `${la(`${A} ${c} ${gap}.`)}<br>Vergleiche mit ${la(bn)}. Es steht <b>kein чем</b> da.`, bg, [bn].concat(bad), {form:1, laOpts:true, hint:"Ohne чем steht der Genitiv.", ex, type2:"type", ans:[bg]});
    if(r < .65) return mc("vergl", `${la(`${A} ${c}, чем ${gap}.`)}<br>Vergleiche mit ${la(bn)}. Diesmal steht <b>чем</b> da.`, bn, [bg].concat(bad), {form:1, laOpts:true, hint:"Nach чем bleibt der Nominativ.", ex, type2:"type", ans:[bn]});
    if(r < .85) return mc("vergl", "Welcher Satz ist richtig?", `${A} ${c} ${bg}.`, [`${A} ${c}, чем ${bg}.`, `${A} ${c} ${bn}.`], {n:2, form:1, laOpts:true, wide:true, hint:"Entweder чем + Nominativ oder nur der Genitiv.", ex});
    const first = t => (deB === "ich" ? t.split(", ").pop() : t.split(",")[0]).replace(/ \(.*\)/, "");
    const de = `${deA} ${first(k[3])} als ${deB}.`, sw = ADJ.filter(x => x !== k && !p[4].includes(x[0]));
    return mc("vergl", `Was heißt das?<br>${la(`${A} ${c} ${bg}.`, "big")}`, de, [`${deA} so ${first(k[2])} wie ${deB}.`, `${deA} nicht ${first(k[3])} als ${deB}.`, `${deA} ${first(pick(sw)[3])} als ${deB}.`], {wide:true, say:`${A} ${c} ${bg}.`, hint:"Der Genitiv nach dem Komparativ heißt „als …“.", ex:`<b>${c}</b> = ${k[3]}`});
  },
  dekl3(){
    const [s, f, keys, rule] = pick(D3_T), k = pick(keys.split(",")), w = D3[k];
    return mc("dekl3", `${la(s.replace("_", gap))}<br>Setze ${la(w[0])} (${D3_DE[k]}) ein.`, w[f], shuffle(w), {form:1, laOpts:true, hint:rule.split(":")[0] + ": Welche Endung?", ex:`${rule}. → <b>${s.replace("_", w[f])}</b>`, type2:"type", ans:[w[f]]});
  },
  instr(){
    const [n, i, de, bad] = pick(JOBS), who = /[аы]$/.test(ns(n)) ? pick(["Моя́ тётя","Моя́ сестра́","А́нна"]) : pick(["Мой дя́дя","Мой брат","Ива́н"]);
    if(Math.random() < .7) return mc("instr", `${la(`${who} рабо́тает ${gap}.`)}<br>${de}: ${la(n)}`, i, [n, bad, ns(i).replace(/(ом|ем|ой|ей)$/, "у")], {form:1, laOpts:true, hint:"рабо́тать кем? + Instrumental: maskulin -ом/-ем, feminin -ой/-ей.", ex:`<b>${who} рабо́тает ${i}.</b>`, type2:"type", ans:[i]});
    return mc("instr", `Was heißt das?<br>${la(`Я хочу́ стать ${i}.`, "big")}`, `Ich möchte ${de} werden.`, sample(JOBS.filter(x => x[2] !== de), 2).map(x => `Ich möchte ${x[2]} werden.`).concat([`Ich arbeite als ${de}.`]), {say:`Я хочу́ стать ${i}.`, hint:"стать = werden, + Instrumental", ex:`<b>${n}</b> = ${de}`});
  },
  imp(){
    const [inf, oni, im, de, bad] = pick(IMPS), r = Math.random(), p = pl2(im), ex = `они́ ${oni} → <b>${im}! ${p}!</b>`;
    if(r < .4){ const many = Math.random() < .5, ans = many ? p : im; return mc("imp", `${many ? "Zu mehreren Personen (oder „Sie“)" : "Zu einer Freundin"}: Bilde den Imperativ von ${la(inf)}.<br>${la(`они́ ${oni} → ${gap}!`)}`, ans, many ? [im, bad + "те", oni] : [p, bad, inf], {form:1, laOpts:true, hint:"Endung der они́-Form weg. Vokal → -й, Konsonant → -и oder -ь. Mehrere: + те.", ex, type2:"type", ans:[ans]}); }
    if(r < .7) return mc("imp", `Was bedeutet ${la(im + "!", "big")}`, de + "!", sample(IMPS.filter(x => x[0] !== inf), 3).map(x => x[3] + "!"), {say:im, hint:`Infinitiv: ${inf}`, ex});
    return mc("imp", `Du sprichst mit deiner Lehrerin. Was sagst du? („${de}!“)`, p + ", пожа́луйста!", [im + ", пожа́луйста!", inf + ", пожа́луйста!", oni + ", пожа́луйста!"], {form:1, laOpts:true, hint:"Höflich mit „Sie“: Imperativ + те.", ex});
  },
  bm(){
    const r = Math.random(), a = pick(BM_ADJ), [n, g] = pick(BM_N), w = pick(["бо́лее","ме́нее"]);
    if(r < .6) return mc("bm", `${la(`Э́то ${w} ${gap} ${n}.`)}<br>Setze ${la(a[0])} in der richtigen Form ein.`, a[g], a, {form:1, laOpts:true, hint:`${ns(n)} ist ${GENUS[g]}.`, ex:`${n} (${GENUS[g]}) → <b>${w} ${a[g]} ${n}</b>`, type2:"type", ans:[a[g]]});
    if(r < .8){ const k = pick(ADJ.filter(x => x[4] === "r")); return mc("bm", "Welche Form ist <b>falsch</b>, weil sie doppelt steigert?", `бо́лее ${k[1]}`, [k[1], `бо́лее ${k[0]}`, `ме́нее ${k[0]}`], {form:1, laOpts:true, hint:"Entweder -ее oder бо́лее, nie beides.", ex:`Richtig sind <b>${k[1]}</b> oder <b>бо́лее ${k[0]}</b>.`}); }
    const it = pick([["бо́лее интере́сный го́род","eine interessantere Stadt",["eine weniger interessante Stadt","die interessanteste Stadt","eine interessante Stadt"]],["ме́нее шу́мная у́лица","eine weniger laute Straße",["eine lautere Straße","eine sehr laute Straße","eine kleine laute Straße"]],["бо́лее ва́жное собы́тие","ein wichtigeres Ereignis",["ein wichtiges Ereignis","ein weniger wichtiges Ereignis","das wichtigste Ereignis"]],["ме́нее популя́рный фильм","ein weniger beliebter Film",["ein beliebterer Film","ein unbekannter Film","ein kurzer beliebter Film"]]]);
    return mc("bm", `Was heißt ${la(it[0], "big")}?`, it[1], it[2], {say:it[0], hint:"бо́лее = mehr, ме́нее = weniger", ex:`<b>${it[0]}</b> = ${it[1]}`});
  },
  lesen(){ const it = pick(READ_ITEMS); return mc("lesen", `<span class="la readbit">${it.t}</span>${it.q}`, it.o[0], it.o, {wide:true, say:it.t, hint:"Such zuerst das Verb und die kleinen Wörter.", ex:`<span class="la">${it.t}</span>`}); },
  cyr(){
    if(Math.random() < .6){ const [w, r, d] = pick(CYR); return mc("cyr", `Wie liest man das?<br>${la(w, "big")}`, r, d, {say:w.toLowerCase(), hint:"В = w, Н = n, Р = r, С = s, У = u, Х = ch", ex:`<b>${w}</b> = ${r}`}); }
    const [w, de] = pick(CYR_W); return mc("cyr", `Schild am Weg: ${la(ns(w).toUpperCase(), "big")}`, de, sample(CYR_W.filter(x => x[0] !== w).map(x => x[1]), 3), {say:w, hint:`Lies es laut: ${w}`, ex:`<b>${w}</b> = ${de}`});
  },
};

/* ---------- Vokabel-Fragen ---------- */
function vocabPool(groups){ return groups && groups.length ? VOCAB.filter(v => groups.includes(v.l)) : VOCAB; }
function vocabQ(w, dir = "la"){
  const pool = VOCAB.filter(v => v.id !== w.id && v.de !== w.de && plain(v.la) !== plain(w.la)), near = pool.filter(v => v.l === w.l), ds = sample(near.length >= 6 ? near : pool, 3), info = w.info ? ` <small class="info">${w.info}</small>` : "";
  if(dir === "de") return Object.assign(mc("vok", `Was heißt „${w.de}“ auf Russisch?`, w.la, ds.map(v => v.la), {laOpts:true, ex:`<b>${w.la}</b>${info}: ${w.de}`}), {wid:w.id});
  return Object.assign(mc("vok", `${la(w.la, "big")}${info}`, w.de, ds.map(v => v.de), {say:w.la.split("/")[0], ex:`<b>${w.la}</b>: ${w.de}`}), {wid:w.id});
}
function genQ(sk, opt = {}){
  if(sk === "vok"){ const w = opt.word || pickWord(opt.lessons); return vocabQ(w, opt.dir || (Math.random() < .25 ? "de" : "la")); }
  if(sk === "satz") sk = "lesen";
  return GEN_Q[sk]();
}
