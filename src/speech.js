/* Vorlesen mit der russischen Stimme des Geräts (falls vorhanden) */
const VOICE = {ru:null};
function findVoice(){
  if(!("speechSynthesis" in window)) return;
  const v = speechSynthesis.getVoices().filter(x => /^ru([-_]|$)/i.test(x.lang));
  VOICE.ru = v.find(x => /enhanced|premium|siri/i.test(x.name)) || v.find(x => x.localService) || v[0] || null;
  document.documentElement.classList.toggle("hasvoice", !!VOICE.ru);
}
function initSpeech(){ findVoice(); if("speechSynthesis" in window) try{ speechSynthesis.addEventListener("voiceschanged", findVoice); }catch(e){ speechSynthesis.onvoiceschanged = findVoice; } }
function speak(txt, rate = .8){
  if(!VOICE.ru) return;
  const u = new SpeechSynthesisUtterance(ns(String(txt).replace(/<[^>]+>/g, " ").replace(/[_«»]/g, " ")));
  u.voice = VOICE.ru; u.lang = VOICE.ru.lang; u.rate = rate; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function stopSpeak(){ if("speechSynthesis" in window) speechSynthesis.cancel(); }
// Knopf erscheint nur, wenn es eine russische Stimme gibt (CSS-Klasse hasvoice)
function speakBtn(txt, label = ""){
  const b = document.createElement("button"); b.className = "spk" + (label ? " wide" : ""); b.type = "button"; b.setAttribute("aria-label", "Vorlesen");
  b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h8l10-8v28l-10-8H8Z" fill="currentColor"/><path d="M32 16q6 8 0 16M37 11q10 13 0 26" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>${label ? `<span>${label}</span>` : ""}`;
  b.onclick = e => { e.stopPropagation(); speak(typeof txt === "function" ? txt() : txt); };
  return b;
}

/* Kyrillische Bildschirmtastatur, falls das Gerät keine russische Tastatur hat */
const KEYS = ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбюё"];
function cyrKeys(inp, noSwitch){
  inp.setAttribute("inputmode", "none"); // eigene Tastatur zeigen, nicht die des Geräts
  const k = document.createElement("div"); k.className = "cyrkeys";
  const put = ch => { const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a; inp.value = inp.value.slice(0, a) + ch + inp.value.slice(b); try{ inp.setSelectionRange(a + ch.length, a + ch.length); }catch(e){} };
  let caps = false;
  const key = (lab, fn, cls = "") => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = lab; b.addEventListener("pointerdown", e => e.preventDefault()); b.onclick = () => fn(b); return b; };
  KEYS.forEach((row, i) => { const r = document.createElement("div");
    if(i === 2 && inp.tagName === "TEXTAREA") r.append(key("⇧", b => { caps = !caps; b.classList.toggle("on", caps); }, "wide shift"));
    [...row].forEach(ch => r.append(key(ch, () => { put(caps ? ch.toUpperCase() : ch); if(caps){ caps = false; k.querySelector(".shift").classList.remove("on"); } })));
    if(i === 2) r.append(key("⌫", () => { const a = inp.selectionStart, b = inp.selectionEnd; if(a !== b) put(""); else if(a > 0){ inp.value = inp.value.slice(0, a - 1) + inp.value.slice(a); inp.setSelectionRange(a - 1, a - 1); } }, "wide"));
    k.append(r); });
  const r = document.createElement("div");
  if(inp.tagName === "TEXTAREA") ["-", ",", "."].forEach(c => r.append(key(c, () => put(c))));
  r.append(key("Leerzeichen", () => put(" "), "space"));
  if(inp.tagName === "TEXTAREA") ["!", "?"].forEach(c => r.append(key(c, () => put(c))));
  if(!noSwitch) r.append(key("Geräte-Tastatur", b => { inp.removeAttribute("inputmode"); inp.blur(); inp.focus(); b.remove(); }, "sys"));
  k.append(r); return k;
}
