/* Vokabeln: data/grundwortschatz.txt (Gruppe 1), Eigenschaften (Gruppe 2, aus ADJ)
   und die Lektionswörter Урок 1 (Gruppen 3-6). VOCAB_RAW wird von build.js eingesetzt. */
const VGROUPS = {
  1:{n:"Stadt und Land", s:"Grundwörter zum Text"},
  2:{n:"Eigenschaften", s:"Adjektive für Vergleiche"},
  3:{n:"Lektion 1, Teil 1", s:"Start und 1А (S. 9–10)"},
  4:{n:"Lektion 1, Teil 2", s:"1А (S. 10–12)"},
  5:{n:"Lektion 1Б", s:"Где бо́лее интере́сно? (S. 14–16)"},
  6:{n:"Lektion 1В", s:"Где лу́чше жить? (S. 18–19)"},
};
/* Adjektive: Grundform, einfacher Komparativ, Deutsch, deutscher Komparativ, Bildungstyp (r = -ее, u = Sonderform) */
const ADJ = [
  ["но́вый","нове́е","neu","neuer","r"],["краси́вый","краси́вее","schön","schöner","r"],["интере́сный","интере́снее","interessant","interessanter","r"],
  ["шу́мный","шумне́е","laut","lauter","r"],["споко́йный","споко́йнее","ruhig","ruhiger","r"],["совреме́нный","совреме́ннее","modern","moderner","r"],
  ["гря́зный","грязне́е","schmutzig","schmutziger","r"],["ску́чный","скучне́е","langweilig","langweiliger","r"],["бы́стрый","быстре́е","schnell","schneller","r"],
  ["си́льный","сильне́е","stark","stärker","r"],["у́мный","умне́е","klug","klüger","r"],["тёплый","тепле́е","warm","wärmer","r"],["холо́дный","холодне́е","kalt","kälter","r"],
  ["дли́нный","длинне́е","lang","länger","r"],["тру́дный","трудне́е","schwierig","schwieriger","r"],
  ["ста́рый","ста́рше","alt","älter","u"],["молодо́й","моло́же","jung","jünger","u"],["большо́й","бо́льше","groß","größer","u"],["ма́ленький","ме́ньше","klein","kleiner","u"],
  ["ти́хий","ти́ше","leise, still","leiser, stiller","u"],["хоро́ший","лу́чше","gut","besser","u"],["плохо́й","ху́же","schlecht","schlechter","u"],
  ["дешёвый","деше́вле","billig","billiger","u"],["дорого́й","доро́же","teuer","teurer","u"],["чи́стый","чи́ще","sauber","sauberer","u"],["высо́кий","вы́ше","hoch, groß (Mensch)","höher, größer","u"],
];
const VOCAB = [];
VOCAB_RAW.trim().split("\n").forEach(line => { const [l, la, info, de] = line.split("|"); if(/^hier/.test(de) && plain(la).length < 3) return; /* и, на, по: ohne Satz nicht abfragbar */ VOCAB.push({l:+l, la, info, de}); });
ADJ.forEach(a => VOCAB.push({l:2, la:a[0], info:"", de:a[2]}));
VOCAB.forEach((v, i) => { v.id = v.l + ":" + plain(v.la); });
