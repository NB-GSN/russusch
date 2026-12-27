/* ================================================================
   Grafiken (SVG): Figuren, Symbole, Szenen, Karte
   Liegt in img/ ein passendes Bild (z. B. dorf.webp, p-kot.webp),
   wird es statt der Zeichnung gezeigt.
   ================================================================ */
const CAST = {
  kot:{name:"Der gelehrte Kater", col:"#5f8f8a"}, vasilisa:{name:"Wassilissa", col:"#6f9f5a"}, domovoi:{name:"Der Domowoi", col:"#b98a4a"},
  leshy:{name:"Der Leschi", col:"#5d8a45"}, gnom:{name:"Meister Molot", col:"#c0673a"}, strazh:{name:"Der Stadtwächter", col:"#8fa6c4"},
  yaga:{name:"Baba Jaga", col:"#8a6aa8"}, gorynych:{name:"Gorynytsch", col:"#4f9a6a"}, voron:{name:"Der Rabe", col:"#6a7396"},
  rytsar:{name:"Der Schwarze Ritter", col:"#7a4a52"}, koshchei:{name:"Koschtschei", col:"#7fae9a"}, player:{name:"Du", col:"#c9a24a"},
};
function shade(hex, p){
  const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p)));
  return "#" + ((1 << 24) + (f(n >> 16) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1);
}
const INK = "#1f1a20";
const eye = (x, y, r = 7, iris = "#3b2a1c", slit) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .86}" fill="#fffdf5" stroke="${INK}" stroke-width="2"/>` + (slit ? `<circle cx="${x}" cy="${y}" r="${r * .75}" fill="${iris}"/><ellipse cx="${x}" cy="${y}" rx="${r * .2}" ry="${r * .68}" fill="#111"/>` : `<circle cx="${x + .6}" cy="${y + .6}" r="${r * .55}" fill="${iris}"/>`) + `<circle cx="${x - r * .2}" cy="${y - r * .25}" r="${r * .2}" fill="#fff"/>`;
const P = (d, fill, sw = 3, st = INK) => `<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d, st = INK, sw = 3) => `<path d="${d}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;

/* Menschenkopf als Grundform */
function face(o){
  const sk = o.skin, dk = shade(sk, -.22);
  let s = P("M82 126 L82 160 Q100 172 118 160 L118 126Z", dk);
  s += P(`M58 84 Q56 40 100 38 Q144 40 142 84 Q142 118 122 136 Q100 150 78 136 Q58 118 58 84Z`, sk);
  s += `<path d="M128 60 Q140 92 122 132 Q138 116 141 88 Q142 70 128 60Z" fill="${dk}" opacity=".45"/>`;
  const b = o.brow || "soft", bc = o.browc || INK;
  s += b === "angry" ? L("M70 76 L91 84 M130 76 L109 84", bc, 5) : b === "stern" ? L("M70 80 L91 81 M130 80 L109 81", bc, 5) : L("M70 80 Q80 73 91 79 M130 80 Q120 73 109 79", bc, 4);
  s += eye(82, 94, 7, o.iris) + eye(118, 94, 7, o.iris);
  s += L("M100 96 Q97 110 94 114 Q100 119 106 114", dk, 3);
  s += o.mouth === "smile" ? L("M86 126 Q100 137 114 126", "#8a3b34", 3.5) : o.mouth === "grin" ? P("M84 124 Q100 140 116 124 Q100 130 84 124Z", "#fff", 2.5) : L("M89 129 Q100 126 111 129", "#8a3b34", 3.5);
  if(o.blush) s += `<circle cx="72" cy="112" r="7" fill="#e57f6a" opacity=".35"/><circle cx="128" cy="112" r="7" fill="#e57f6a" opacity=".35"/>`;
  return s;
}
const GEAR = [
  {min:0, name:"Reisekleid", cloth:"#8a5a3a", cape:null},
  {min:2, name:"Waldläufermantel", cloth:"#4a6b3a", cape:"#34502c"},
  {min:4, name:"Zwergenrüstung", cloth:"#9aa6b2", cape:"#7a2e2a", armor:1},
  {min:6, name:"Mantel der Hüterin", cloth:"#c9a24a", cape:"#24406a", armor:1, crown:1},
];
const BUST = {
  player(g){
    let s = g.cape ? P("M10 220 Q16 150 100 142 Q184 150 190 220Z", g.cape) : "";
    s += P("M56 70 Q40 130 58 190 L84 190 L84 90Z M144 70 Q160 130 142 190 L116 190 L116 90Z", "#7a3f22");
    s += P("M26 220 Q32 164 100 154 Q168 164 174 220Z", g.cloth);
    s += g.armor ? P("M66 176 Q100 164 134 176 L130 220 L70 220Z", shade(g.cloth, .25)) + L("M100 170 V220 M74 196 H126", shade(g.cloth, -.35), 3) : L("M80 160 L100 186 L120 160", shade(g.cloth, -.4), 4) + L("M88 172 L112 178 M88 180 L112 172", "#e8d6ab", 2);
    s += face({skin:"#f0c8a4", iris:"#4a7a4a", mouth:"smile", blush:1, browc:"#5a2c16"});
    s += P("M56 92 Q50 30 100 28 Q150 30 144 92 Q140 62 112 52 Q84 72 62 72 Q58 80 56 92Z", "#8f4a26");
    s += P("M136 120 q16 6 10 20 q10 8 0 20 q8 10 -4 20 q-10 0 -10 -10 q-6 -10 2 -18 q-8 -10 0 -18Z", "#8f4a26") + P("M130 176 h18 v8 h-18Z", "#c0392b", 2);
    if(g.crown) s += P("M62 54 L66 34 L80 46 L100 24 L120 46 L134 34 L138 54 Q100 40 62 54Z", "#e8bd4a") + `<circle cx="100" cy="40" r="5" fill="#4aa3c0" stroke="${INK}" stroke-width="2"/>`;
    else s += L("M60 66 Q100 44 140 66", "#c9a24a", 5);
    return s;
  },
  kot(){
    let s = P("M24 220 Q30 158 100 150 Q170 158 176 220Z", "#2f4a5a") + P("M72 160 Q100 190 128 160 L124 220 L76 220Z", "#e9e2d2");
    s += P("M46 70 L40 18 L80 42Z M154 70 L160 18 L120 42Z", "#5a5f6a") + P("M50 58 L48 32 L68 44Z M150 58 L152 32 L132 44Z", "#e0a5a0", 2);
    s += P("M40 92 Q40 40 100 38 Q160 40 160 92 Q162 126 138 142 Q100 162 62 142 Q38 126 40 92Z", "#6e7480");
    s += L("M88 42 L92 62 M100 40 V64 M112 42 L108 62 M44 100 L60 104 M46 114 L62 114 M156 100 L140 104 M154 114 L138 114", "#454a55", 5);
    s += P("M70 118 Q100 98 130 118 Q134 142 100 150 Q66 142 70 118Z", "#efe9de");
    s += eye(76, 92, 13, "#e0b43a", 1) + eye(124, 92, 13, "#e0b43a", 1);
    s += P("M92 114 H108 L100 123Z", "#d9807a", 2) + L("M100 123 V130 M100 130 Q90 140 82 132 M100 130 Q110 140 118 132", INK, 3) + L("M66 122 L28 116 M66 128 L30 134 M134 122 L172 116 M134 128 L170 134", "#fffaf0", 2);
    s += `<g fill="none" stroke="#c9a24a" stroke-width="4"><circle cx="76" cy="92" r="20"/><circle cx="124" cy="92" r="20"/><path d="M96 90 Q100 86 104 90"/></g>`;
    s += L("M34 176 Q100 200 166 176", "#c9a24a", 6) + `<circle cx="100" cy="192" r="10" fill="#e8bd4a" stroke="${INK}" stroke-width="3"/>` + `<text x="100" y="197" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}" font-family="PT Serif,serif">Я</text>`;
    return s;
  },
  vasilisa(){
    let s = P("M12 220 Q18 152 100 144 Q182 152 188 220Z", "#3f6b3a") + P("M52 66 Q38 140 52 200 L90 200 L88 90Z M148 66 Q162 140 148 200 L110 200 L112 90Z", "#d9a441");
    s += P("M40 220 Q46 166 100 158 Q154 166 160 220Z", "#5a8a4a") + P("M88 164 L100 190 L112 164Z", "#f3e6c8", 2);
    s += L("M160 60 Q196 130 160 212", "#7a4a22", 6) + L("M160 60 L160 212", "#e8dcc0", 1.6);
    s += face({skin:"#f3cfae", iris:"#3f7fa0", mouth:"smile", blush:1, browc:"#9a6a1c"});
    s += P("M54 96 Q48 28 100 26 Q152 28 146 96 Q142 66 118 54 Q90 60 74 60 Q60 72 54 96Z", "#e8b850") + L("M58 70 Q100 46 142 70", "#3f6b3a", 7) + P("M94 48 q6 -12 12 0 q-6 10 -12 0Z", "#c0392b", 2);
    return s;
  },
  domovoi(){
    let s = P("M20 220 Q26 160 100 156 Q174 160 180 220Z", "#a5522f") + L("M50 176 L56 220 M150 176 L144 220", "#e8c468", 5);
    s += P("M42 96 Q14 90 22 66 Q34 72 46 78Z M158 96 Q186 90 178 66 Q166 72 154 78Z", "#d9a07a");
    s += P("M48 88 Q46 44 100 42 Q154 44 152 88 Q154 132 100 138 Q46 132 48 88Z", "#e3ae86");
    s += P("M40 96 Q30 170 66 200 Q100 216 134 200 Q170 170 160 96 Q146 118 122 116 Q100 104 78 116 Q54 118 40 96Z", "#c9bfae") + L("M70 130 Q72 164 84 192 M100 130 V200 M130 130 Q128 164 116 192", "#968b78", 3);
    s += P("M36 74 Q22 20 74 22 Q100 4 130 22 Q178 20 164 74 Q150 54 132 60 Q118 44 100 58 Q82 44 68 60 Q50 54 36 74Z", "#b0a48e");
    s += eye(80, 88, 9, "#6a4a22") + eye(120, 88, 9, "#6a4a22") + L("M64 74 Q80 66 94 78 M136 74 Q120 66 106 78", "#8a7f6a", 8);
    s += `<ellipse cx="100" cy="104" rx="13" ry="11" fill="#d98a68" stroke="${INK}" stroke-width="3"/>` + L("M88 126 Q100 132 112 126", "#7a3b2e", 4);
    return s;
  },
  leshy(){
    let s = P("M10 220 Q20 150 100 150 Q180 150 190 220Z", "#3f5a2c") + L("M40 60 Q24 40 28 12 M34 36 L14 26 M30 26 L42 8 M160 60 Q176 40 172 12 M166 36 L186 26 M170 26 L158 8", "#5a3f24", 9);
    s += P("M46 80 Q44 34 100 32 Q156 34 154 80 Q158 130 134 160 Q100 190 66 160 Q42 130 46 80Z", "#8a6a42") + L("M62 60 Q58 100 70 140 M138 60 Q142 100 130 140 M84 44 Q80 60 84 72 M116 44 Q120 60 116 72 M100 150 V170", "#5a4226", 3);
    for(let i = 0; i < 13; i++){ const a = Math.PI * (1 + i / 12), x = 100 + Math.cos(a) * 58, y = 62 + Math.sin(a) * 40; s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="8" transform="rotate(${i * 30} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i % 3 ? "#6f9a3c" : "#c98a2e"}" stroke="${INK}" stroke-width="2"/>`; }
    s += `<circle cx="78" cy="96" r="13" fill="#20180e"/><circle cx="122" cy="96" r="13" fill="#20180e"/><circle cx="78" cy="96" r="7" fill="#ffd95a"/><circle cx="122" cy="96" r="7" fill="#ffd95a"/>` + P("M92 104 Q100 134 108 104Z", "#6f5232");
    s += P("M60 130 Q54 190 78 214 Q100 224 122 214 Q146 190 140 130 Q120 142 100 138 Q80 142 60 130Z", "#7d9a4a") + L("M78 146 Q78 180 88 208 M100 146 V214 M122 146 Q122 180 112 208", "#56702e", 4) + L("M84 134 Q100 142 116 134", "#20180e", 4);
    return s;
  },
  gnom(){
    let s = P("M14 220 Q20 154 100 150 Q180 154 186 220Z", "#7a4a2a") + P("M34 220 Q30 178 56 168 L70 220Z M166 220 Q170 178 144 168 L130 220Z", "#9aa6b2");
    s += face({skin:"#e0a07a", iris:"#3f6a8a", brow:"stern", browc:"#b5481e"});
    s += P("M50 98 Q34 180 74 214 Q100 226 126 214 Q166 180 150 98 Q142 122 118 118 Q100 110 82 118 Q58 122 50 98Z", "#c9581f") + L("M76 136 Q72 176 88 212 M100 134 V218 M124 136 Q128 176 112 212", "#8f3a10", 4) + P("M86 178 h28 v10 h-28Z", "#e8bd4a", 2.5) + L("M88 128 Q100 134 112 128", "#6a2a10", 4);
    s += P("M46 78 Q46 20 100 18 Q154 20 154 78 Q100 58 46 78Z", "#8f9aa6") + P("M44 72 Q100 50 156 72 L156 86 Q100 64 44 86Z", "#c9a24a") + P("M92 20 h16 v44 h-16Z", "#c9a24a", 2.5);
    s += `<g transform="translate(168 150) rotate(16)">` + P("M-5 0 H5 V70 H-5Z", "#6a4322") + P("M-26 -24 H26 V4 H-26Z", "#aeb8c2") + `</g>`;
    return s;
  },
  strazh(){
    let s = P("M12 220 Q18 154 100 148 Q182 154 188 220Z", "#c2cbd6") + P("M62 172 Q100 160 138 172 L134 220 L66 220Z", "#a33129") + L("M100 170 V220 M74 190 H126", "#e8bd4a", 5);
    s += face({skin:"#e6b48c", iris:"#4a5a6a", brow:"stern", browc:"#4a3420"}) + P("M72 120 Q100 108 128 120 Q134 134 126 140 Q100 124 74 140 Q66 134 72 120Z", "#5a3f26");
    s += P("M48 92 Q46 40 100 8 Q154 40 152 92 L138 92 Q138 70 100 68 Q62 70 62 92Z", "#d5dde6") + L("M100 10 V68", "#98a6b4", 4) + P("M48 84 Q100 58 152 84 L152 94 Q100 70 48 94Z", "#e8bd4a", 2.5) + `<circle cx="100" cy="8" r="6" fill="#e8bd4a" stroke="${INK}" stroke-width="2.5"/>`;
    s += L("M180 220 V40", "#6a4322", 7) + P("M180 10 L192 42 L180 54 L168 42Z", "#d5dde6");
    return s;
  },
  yaga(){
    let s = P("M18 220 Q24 158 100 150 Q176 158 182 220Z", "#4a3560") + P("M40 60 Q20 150 40 190 L66 180 L62 80Z M160 60 Q180 150 160 190 L134 180 L138 80Z", "#cfcabf");
    s += P("M60 86 Q56 42 100 40 Q144 42 140 86 Q140 116 118 144 Q100 158 82 144 Q60 116 60 86Z", "#c9b892") + L("M72 62 Q100 54 128 62 M76 70 Q100 63 124 70 M70 116 Q78 122 76 132 M130 116 Q122 122 124 132", "#96855c", 2.5);
    s += eye(82, 90, 8, "#5a9a3a") + eye(120, 88, 10, "#5a9a3a") + L("M68 80 L92 82 M134 72 L108 80", "#8a8478", 6);
    s += P("M94 92 Q84 118 74 124 Q88 134 106 120 Q110 104 104 92Z", "#b9a378") + `<circle cx="82" cy="122" r="3.5" fill="#7a6a42"/>` + P("M84 136 Q102 146 122 132 Q104 138 84 136Z", "#5a2a2a", 2.5) + P("M100 138 h7 v8 h-7Z", "#fffbe8", 1.5);
    s += P("M42 82 Q36 16 100 14 Q164 16 158 82 Q140 48 100 48 Q60 48 42 82Z", "#b3352c") + P("M150 70 Q184 84 176 118 Q160 108 148 88Z", "#8f2820") + [[70,38],[96,28],[124,36],[142,56],[56,60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f3e6c8"/><circle cx="${x}" cy="${y}" r="2" fill="#e0a722"/>`).join("");
    return s;
  },
  gorynych(){
    const head = (x, y, k, c, m) => `<g transform="translate(${x} ${y}) scale(${k})">` + P("M-26 -30 L-40 -62 L-12 -42Z M26 -30 L40 -62 L12 -42Z", "#e8d6ab") + P("M-34 0 Q-38 -46 0 -46 Q38 -46 34 0 Q34 26 20 40 Q0 52 -20 40 Q-34 26 -34 0Z", c) + eye(-15, -10, 9, "#f0b030", 1) + eye(15, -10, 9, "#f0b030", 1) + L("M-30 -24 L-8 -18 M30 -24 L8 -18", shade(c, -.45), 5) + `<circle cx="-7" cy="16" r="3" fill="${INK}"/><circle cx="7" cy="16" r="3" fill="${INK}"/>` + (m ? P("M-20 26 Q0 42 20 26 Q0 32 -20 26Z", "#fff", 2.5) : L("M-18 30 Q0 24 18 30", INK, 3.5)) + `</g>`;
    let s = P("M20 220 Q24 176 46 120 L74 120 Q84 176 100 176 Q116 176 126 120 L154 120 Q176 176 180 220Z", "#3c8258") + P("M80 220 Q76 170 88 96 L112 96 Q124 170 120 220Z", "#4c9a6a") + L("M88 130 H112 M86 150 H114 M84 172 H116 M82 194 H118", "#e8d6ab", 5);
    return s + head(46, 104, .82, "#3c8258") + head(154, 104, .82, "#3c8258", 1) + head(100, 70, 1, "#55a874", 1);
  },
  voron(){
    let s = P("M20 220 Q14 140 62 118 L138 118 Q186 140 180 220Z", "#252a3a") + L("M50 160 Q60 190 56 218 M80 160 Q86 190 84 218 M120 160 Q114 190 116 218 M150 160 Q140 190 144 218", "#465070", 4);
    s += P("M48 92 Q44 36 96 32 Q150 34 150 86 Q150 134 100 142 Q54 138 48 92Z", "#2e3448") + P("M70 40 L58 12 L84 32 L88 6 L104 32 L118 12 L118 42Z", "#2e3448");
    s += eye(76, 82, 11, "#e0452e") + eye(118, 80, 11, "#e0452e") + L("M60 66 L88 74 M136 62 L108 72", "#151824", 6);
    s += P("M78 98 Q98 86 120 98 Q112 146 92 168 Q86 130 78 98Z", "#8a8f9c") + L("M82 112 Q96 124 116 108", INK, 3);
    return s;
  },
  rytsar(){
    let s = P("M8 220 Q14 150 100 144 Q186 150 192 220Z", "#2a2630") + P("M18 188 Q22 150 58 150 L70 196Z M182 188 Q178 150 142 150 L130 196Z", "#46404e") + P("M64 174 Q100 162 136 174 L132 220 L68 220Z", "#3a3440") + L("M100 168 V220", "#a33129", 5);
    s += P("M50 100 Q46 34 100 28 Q154 34 150 100 Q148 142 118 154 L82 154 Q52 142 50 100Z", "#4a4452") + P("M94 26 h12 v68 h-12Z", "#6a6274", 2.5) + P("M58 84 H142 V100 H58Z", "#0d0b10") + `<circle cx="80" cy="92" r="5" fill="#ff5a3a"/><circle cx="120" cy="92" r="5" fill="#ff5a3a"/>`;
    s += L("M84 116 V142 M100 116 V146 M116 116 V142", "#17141b", 5) + P("M52 60 Q18 50 20 8 Q40 38 62 42Z M148 60 Q182 50 180 8 Q160 38 138 42Z", "#8a8290") + P("M100 28 Q90 -4 130 2 Q176 14 168 60 Q150 22 100 28Z", "#a33129");
    return s;
  },
  koshchei(){
    let s = P("M10 220 Q14 150 100 146 Q186 150 190 220Z", "#1f2f2c") + P("M44 172 L16 126 L66 154Z M156 172 L184 126 L134 154Z", "#2f4a44") + P("M84 130 L82 164 Q100 174 118 164 L116 130Z", "#8fa898");
    s += P("M48 70 Q28 140 48 196 L68 180 L62 80Z M152 70 Q172 140 152 196 L132 180 L138 80Z", "#dfe6de");
    s += P("M58 84 Q54 38 100 36 Q146 38 142 84 Q140 106 128 116 Q124 146 100 152 Q76 146 72 116 Q60 106 58 84Z", "#c2d2bf") + `<path d="M66 108 Q74 118 78 136 M134 108 Q126 118 122 136" stroke="#7f978a" stroke-width="4" fill="none"/>`;
    s += `<ellipse cx="82" cy="90" rx="14" ry="12" fill="#33443c"/><ellipse cx="118" cy="90" rx="14" ry="12" fill="#33443c"/><circle cx="82" cy="91" r="6" fill="#8df0c4"/><circle cx="118" cy="91" r="6" fill="#8df0c4"/>` + L("M66 76 L94 80 M134 76 L106 80", "#4d6257", 5) + P("M95 104 L100 92 L105 104Z", "#5d7568", 2) + L("M86 128 Q100 122 114 128", "#33443c", 4) + P("M92 144 Q100 200 108 144 Q100 152 92 144Z", "#dfe6de");
    s += P("M54 60 L46 14 L68 36 L80 4 L100 32 L120 4 L132 36 L154 14 L146 60 Q100 44 54 60Z", "#7d8a86") + `<circle cx="100" cy="42" r="6" fill="#58d6a4" stroke="${INK}" stroke-width="2.5"/><circle cx="74" cy="46" r="4" fill="#58d6a4" stroke="${INK}" stroke-width="2"/><circle cx="126" cy="46" r="4" fill="#58d6a4" stroke="${INK}" stroke-width="2"/>`;
    return s;
  },
};
function bustSVG(id, gear){ return `<svg viewBox="0 0 200 220" class="bust" aria-hidden="true">${(BUST[id] || BUST.player)(gear || gearOf())}</svg>`; }
function seals(){ return typeof S !== "undefined" && S.st ? STATIONS.filter(st => (S.st[st.id] || {}).done).length : 0; }
function gearOf(n = seals()){ let g = GEAR[0]; GEAR.forEach(x => { if(n >= x.min) g = x; }); return g; }
function gearPortrait(i, cls){ const src = IMG("p-player" + i); return `<div class="portrait ${src ? "img " : ""}${cls}" style="--pc:#c9a24a">${src ? `<img src="${src}" alt="${GEAR[i].name}">` : bustSVG("player", GEAR[i])}</div>`; }
function portrait(id, cls = ""){
  if(id === "player") return gearPortrait(GEAR.indexOf(gearOf()), cls);
  const src = IMG("p-" + id), c = CAST[id] || {};
  return `<div class="portrait ${src ? "img " : ""}${cls}" style="--pc:${c.col || "#999"}">${src ? `<img src="${src}" alt="${c.name || ""}">` : bustSVG(id)}</div>`;
}

/* ---------- Symbole ---------- */
const F1 = "#f3e6c8", F2 = "#d4a63a", CC = "currentColor";
const ICONS = {
  methode:`<path d="M14 6h22l8 8v28H14Z" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M36 6v8h8" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M20 22h18M20 29h18M20 36h12" stroke="currentColor" stroke-width="2.5"/><circle cx="16" cy="40" r="6" fill="#4a90a8" stroke="currentColor" stroke-width="2"/>`,
  kw:`<path d="M24 6v38" stroke="currentColor" stroke-width="3"/><path d="M24 10h16l5 5-5 5H24Z" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M24 24H9l-5 5 5 5h15Z" fill="#4a90a8" stroke="currentColor" stroke-width="2.5"/>`,
  verb:`<circle cx="30" cy="9" r="5" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M28 16l-8 12 9 6-3 11M20 28l-6 12M27 18l11 7M22 20l-10 3" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  haus:`<path d="M6 21L24 6l18 15Z" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M10 21h28v21H10Z" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M19 21v21M29 21v21M10 31h28" stroke="currentColor" stroke-width="2"/>`,
  hammer:`<path d="M10 10h22l6 6v6H10Z" fill="#aeb8c2" stroke="currentColor" stroke-width="2.5"/><path d="M19 22h7v22h-7Z" fill="#8a5a2b" stroke="currentColor" stroke-width="2.5"/>`,
  waage:`<path d="M24 6v36M14 42h20M8 14h32" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M2 28l6-14 6 14a6 6 0 0 1-12 0ZM34 28l6-14 6 14a6 6 0 0 1-12 0Z" fill="${F2}" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>`,
  turm:`<path d="M10 42V18h4v-6h5v6h10v-6h5v6h4v24Z" fill="${F1}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 42V32a4 4 0 0 1 8 0v10Z" fill="#4a90a8" stroke="currentColor" stroke-width="2.3"/>`,
  beruf:`<path d="M6 16h36v24H6Z" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M17 16v-6h14v6M6 27h14M28 27h14" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M20 24h8v7h-8Z" fill="${F1}" stroke="currentColor" stroke-width="2.3"/>`,
  ruf:`<path d="M6 20h9L36 8v32L15 28H6Z" fill="${F2}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 28l4 13h6l-4-11" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M41 18l5-3M42 24h5M41 30l5 3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
  plusminus:`<path d="M8 40L40 8" stroke="currentColor" stroke-width="3"/><path d="M15 7v16M7 15h16" stroke="#2f8a5a" stroke-width="5"/><path d="M27 34h15" stroke="#b5432f" stroke-width="5"/>`,
  lupe:`<circle cx="20" cy="20" r="13" fill="#dcecef" stroke="currentColor" stroke-width="3.5"/><path d="M30 30l13 13" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M13 17h14M13 23h10" stroke="currentColor" stroke-width="2.3"/>`,
  buch:`<path d="M24 12Q14 5 4 9v30q10-4 20 3 10-7 20-3V9q-10-4-20 3Z" fill="${F1}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 12v30" stroke="currentColor" stroke-width="2.5"/><text x="14" y="31" text-anchor="middle" font-size="16" font-weight="700" fill="#2f5f7a" font-family="PT Serif,serif">Ж</text><text x="34" y="31" text-anchor="middle" font-size="16" font-weight="700" fill="#b5432f" font-family="PT Serif,serif">я</text>`,
  vok:`<rect x="6" y="12" width="26" height="30" rx="3" fill="${F1}" stroke="currentColor" stroke-width="2.5" transform="rotate(-8 19 27)"/><rect x="16" y="8" width="26" height="30" rx="3" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M22 18h14M22 25h10" stroke="currentColor" stroke-width="2.5"/>`,
  rolle:`<path d="M12 8h26v28H12Z" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M8 8a4 4 0 0 1 8 0v28a4 4 0 0 0 8 4H12a4 4 0 0 1-4-4Z" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M21 16h12M21 23h12M21 30h8" stroke="currentColor" stroke-width="2.3"/>`,
  feder:`<path d="M42 5C22 8 12 22 12 36l-4 8M42 5c0 18-10 28-26 28" fill="${F1}" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 13L15 33" stroke="currentColor" stroke-width="2.3"/>`,
  karte:`<path d="M4 10l13-4 14 4 13-4v32l-13 4-14-4-13 4Z" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M17 6v32M31 10v32" stroke="currentColor" stroke-width="2"/><path d="M8 28q8 -8 14 -2t16 -8" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="3 3"/>`,
  plan:`<rect x="6" y="10" width="36" height="32" rx="4" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M6 18h36M15 6v8M33 6v8" stroke="currentColor" stroke-width="2.5"/><path d="M14 30l5 5 10 -10" fill="none" stroke="#2e8b57" stroke-width="3.5" stroke-linecap="round"/>`,
  helfer:`<path d="M8 8h26a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H8Z" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><text x="21" y="33" text-anchor="middle" font-size="24" font-weight="700" fill="#24566a" font-family="Georgia,serif">?</text>`,
  eltern:`<circle cx="16" cy="15" r="6" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><circle cx="33" cy="19" r="5" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M5 40q0 -14 11 -14q11 0 11 14M25 40q0 -12 8 -12q9 0 9 12" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
  set:`<circle cx="24" cy="24" r="8" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>`,
  ton:`<path d="M8 18h8l10-8v28l-10-8H8Z" fill="${F2}" stroke="currentColor" stroke-width="2.5"/><path d="M32 16q6 8 0 16M37 11q10 13 0 26" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
  tonaus:`<path d="M8 18h8l10-8v28l-10-8H8Z" fill="#888" stroke="currentColor" stroke-width="2.5"/><path d="M32 18l10 12M42 18L32 30" stroke="#c0392b" stroke-width="3"/>`,
  start:`<path d="M6 22L24 8l18 14" fill="none" stroke="currentColor" stroke-width="3"/><rect x="12" y="22" width="24" height="18" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><rect x="21" y="29" width="7" height="11" fill="${F2}"/>`,
  labor:`<path d="M18 6h12M20 6v12L9 38a3 3 0 0 0 3 4h24a3 3 0 0 0 3-4L28 18V6" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M13 32h22l3 6H10Z" fill="#4a90a8"/>`,
  papier:`<path d="M10 6h20l8 8v28H10Z" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M40 4L20 30l-2 6 6-3L44 8Z" fill="${F2}" stroke="currentColor" stroke-width="2"/>`,
  probe:`<rect x="8" y="6" width="32" height="36" rx="3" fill="${F1}" stroke="currentColor" stroke-width="2.5"/><path d="M14 16h20M14 23h20M14 30h12" stroke="currentColor" stroke-width="2.5"/><circle cx="35" cy="35" r="8" fill="#c0392b"/><path d="M31 35l3 3 5-6" stroke="#fff" stroke-width="2.5" fill="none"/>`,
  schwert:`<path d="M38 6L16 28l4 4L42 10l1-5Z" fill="#dfe4ea" stroke="currentColor" stroke-width="2.5"/><path d="M12 26l10 10M14 34l-6 6" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>`,
  schloss:`<rect x="11" y="21" width="26" height="20" rx="3" fill="#888" stroke="currentColor" stroke-width="2.5"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="3"/>`,
  done:`<circle cx="24" cy="24" r="18" fill="#2e8b57" stroke="currentColor" stroke-width="2.5"/><path d="M15 24l6 6 12 -13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  stern:`<path d="M24 4l6 13 14 1-11 9 4 14-13-8-13 8 4-14L4 18l14-1Z" fill="#f1c24b" stroke="currentColor" stroke-width="2"/>`,
  zelt:`<path d="M22 34L10 42M26 34l12 8M12 38h24" stroke="#6a4322" stroke-width="5" stroke-linecap="round"/><path d="M24 4q14 14 10 24a10.500 10.500 0 0 1-20 0q-1-8 5-12 0 6 4 7 5-8 1-19Z" fill="#e8772e" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 22q6 6 3 11h-6q-4-5 3-11Z" fill="#f6d365"/>`,
  krone:`<path d="M6 38L4 14l11 9 9-16 9 16 11-9-2 24Z" fill="#7d8a86" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="24" cy="30" r="4" fill="#58d6a4" stroke="currentColor" stroke-width="2"/>`,
};
const BADGE = {methode:"#a9d4e6", kw:"#f6d39a", verb:"#f6b98a", haus:"#b9dca0", hammer:"#f0b08f", waage:"#a9d4e6", turm:"#d6d0f0", beruf:"#f2d58a", ruf:"#f6c7a0", plusminus:"#e8e0cc", lupe:"#a8dcd0", buch:"#cfe3a8", vok:"#f2d58a", rolle:"#cfe3a8", feder:"#c9b6ea", karte:"#a9d4e6", plan:"#a8dcc0", helfer:"#a9d4e6", eltern:"#f6c7c0", set:"#d6d0c4", start:"#f6b98a", labor:"#a8dcc0", papier:"#f2e4c4", probe:"#f0a98f", schwert:"#d6d0c4", stern:"#f2d58a", zelt:"#bcd6e8", krone:"#a8dcc8", ton:"#a9d4e6", tonaus:"#d6d0c4"};
function icon(name, cls = ""){
  const g = ICONS[name] || ICONS.methode;
  if(/plain|lock/.test(cls) || name === "done" || name === "schloss") return `<svg viewBox="0 0 48 48" class="ic ${cls}" aria-hidden="true">${g}</svg>`;
  const id = "bd" + (icon.n = (icon.n || 0) + 1), c = BADGE[name] || "#f2d58a";
  return `<svg viewBox="0 0 48 48" class="ic badge ${cls}" aria-hidden="true"><defs><radialGradient id="${id}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.32)}"/></radialGradient></defs>
    <circle cx="24" cy="25" r="22.500" fill="#10201f" opacity=".35"/><circle cx="24" cy="24" r="22.500" fill="#1d4a4f"/><circle cx="24" cy="24" r="20.500" fill="#d0a43c"/><circle cx="24" cy="24" r="18.600" fill="url(#${id})"/>
    <path d="M10 17A16 16 0 0 1 30 8" fill="none" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/><g transform="translate(24 24.500) scale(.62) translate(-24 -24)" style="color:#1c1a20">${g}</g></svg>`;
}
/* Runensiegel: eines je Station, mit eigenem Buchstaben (zusammen СЛОВА́ und ein Stern) */
const SEAL = [["С","#d98a3a"],["Л","#5f9f4a"],["О","#c0543a"],["В","#6f95c9"],["А","#9a72bb"],["★","#3fa08a"]];
function sealSVG(i){ const [ch, c] = SEAL[i]; return `<svg viewBox="0 0 48 48"><path d="M24 2l16 7 6 15-6 15-16 7-16-7-6-15L8 9Z" fill="${shade(c, -.45)}"/><path d="M24 6l13 6 5 12-5 12-13 6-13-6-5-12 5-12Z" fill="${c}" stroke="#f2d27a" stroke-width="2"/><path d="M24 6l13 6 5 12-18-8-18 8 5-12Z" fill="#fff" opacity=".25"/><text x="24" y="32" text-anchor="middle" font-size="22" font-weight="700" fill="#fff8e0" font-family="PT Serif,Georgia,serif">${ch}</text></svg>`; }

/* ---------- Szenen ---------- */
let scn = 0;
const pr = (() => { let s = 7; return { seed(n){ s = n; }, r(){ s = (s * 16807) % 2147483647; return s / 2147483647; } }; })();
const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
function ridge(y, amp, col, seed, step = 40){ pr.seed(seed); let d = `M0 500 L0 ${y}`; for(let x = step; x <= 800 + step; x += step) d += ` L${x} ${(y - amp * pr.r()).toFixed(0)}`; return `<path d="${d} L840 500Z" fill="${col}"/>`; }
function hill(y, amp, col, k = 1, ph = 0){ let d = `M0 500 L0 ${y}`; for(let x = 0; x <= 800; x += 20) d += ` L${x} ${(y - amp * (Math.sin(x * .009 * k + ph) + .5 * Math.sin(x * .021 * k + ph * 2))).toFixed(1)}`; return `<path d="${d} L800 500Z" fill="${col}"/>`; }
const fir = (x, y, h, c) => `<path d="M${x} ${y - h}l${h * .16} ${h * .3}h${-h * .06}l${h * .13} ${h * .26}h${-h * .07}l${h * .16} ${h * .34}h${-h * .64}l${h * .16} ${-h * .34}h${-h * .07}l${h * .13} ${-h * .26}h${-h * .06}Z" fill="${c}"/><path d="M${x - h * .03} ${y - h * .11}h${h * .06}v${h * .13}h${-h * .06}Z" fill="#2a1c14"/>`;
function firs(n, y, h0, c, seed, jy = 14){ pr.seed(seed); let s = ""; for(let i = 0; i < n; i++) s += fir((i + .5) * 800 / n + (pr.r() - .5) * 30, y + pr.r() * jy, h0 * (.7 + pr.r() * .6), c); return s; }
const izba = (x, y, k, wall = "#7a4f2c", roof = "#8f3a2a", light = "#ffd98a") => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-50 0V-46H50V0Z" fill="${wall}"/><path d="M-50-36H50M-50-24H50M-50-12H50" stroke="${shade(wall, -.35)}" stroke-width="3"/><path d="M-64-42L0-96 64-42Z" fill="${roof}"/><path d="M-64-42L0-96 64-42" fill="none" stroke="#e8d6ab" stroke-width="5"/><path d="M-13-34h26v22h-26Z" fill="${light}" stroke="#f3e6c8" stroke-width="4"/><path d="M0-34v22M-13-23h26" stroke="#f3e6c8" stroke-width="2.500"/><circle cy="-64" r="6" fill="${light}"/><path d="M28-92h12v30h-12Z" fill="${shade(wall, -.3)}"/></g>`;
const kuppel = (x, y, w, c, wall = "#f4efe4") => `<path d="M${x - w * .55} ${y}h${w * 1.1}v${w * 2.400}h${-w * 1.1}Z" fill="${wall}"/><path d="M${x + w * .25} ${y}h${w * .3}v${w * 2.400}h${-w * .3}Z" fill="#9fb0c4" opacity=".35"/><path d="M${x - w * .12} ${y + w * .5}h${w * .24}v${w * .7}h${-w * .24}Z" fill="#4a5a72"/><path d="M${x} ${y - w * 1.5}Q${x + w * .1} ${y - w * 1.150} ${x + w * .6} ${y - w * .75}Q${x + w * .95} ${y - w * .3} ${x + w * .5} ${y}H${x - w * .5}Q${x - w * .95} ${y - w * .3} ${x - w * .6} ${y - w * .75}Q${x - w * .1} ${y - w * 1.150} ${x} ${y - w * 1.5}Z" fill="${c}"/><path d="M${x - w * .45} ${y - w * .55}q${w * .1} ${-w * .3} ${w * .3} ${-w * .4}" stroke="#fff" stroke-width="${w * .09}" fill="none" opacity=".6" stroke-linecap="round"/><circle cx="${x}" cy="${y - w * 1.6}" r="${w * .1}" fill="#f2d27a"/>`;
const stars = (n, seed, y = 220) => { pr.seed(seed); let s = ""; for(let i = 0; i < n; i++) s += `<circle cx="${(pr.r() * 800).toFixed(0)}" cy="${(pr.r() * y).toFixed(0)}" r="${(.6 + pr.r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(.3 + pr.r() * .6).toFixed(2)}"/>`; return s; };
const fog = (y, c, o) => `<ellipse cx="220" cy="${y}" rx="420" ry="26" fill="${c}" opacity="${o}"/><ellipse cx="620" cy="${y + 22}" rx="380" ry="22" fill="${c}" opacity="${o * .8}"/>`;
const SCENES = {
  dorf:g => `<defs>${grad(g, [[0,"#f7c98a"],[.45,"#f3ddb0"],[1,"#dfe6c4"]])}</defs><rect width="800" height="500" fill="url(#${g})"/><circle cx="600" cy="120" r="58" fill="#fff2c4" opacity=".9"/><circle cx="600" cy="120" r="100" fill="#fff2c4" opacity=".25"/>` + ridge(250, 70, "#c2b79a", 11, 70) + hill(270, 24, "#a3b06a", 1, .4) + firs(18, 288, 46, "#5f7a42", 5) + hill(318, 18, "#86a04e", 1.3, 2) + izba(170, 352, 1) + izba(360, 330, .75, "#86592f", "#54705a") + izba(560, 356, 1.1, "#6f4526", "#a34a2c") + `<path d="M390 500Q420 420 460 390Q490 366 470 344" fill="none" stroke="#e2cf9a" stroke-width="30" stroke-linecap="round"/>` + hill(412, 12, "#5f8238", 1.7, 1) + `<g stroke="#8a5f34" stroke-width="6" stroke-linecap="round">${Array.from({length:14}, (_, i) => `<path d="M${20 + i * 24} ${424 - (i % 2) * 3}v-34"/>`).join("")}<path d="M10 404H342" /></g>`,
  wald:g => `<defs>${grad(g, [[0,"#0f2a2c"],[.5,"#28564a"],[1,"#7fa070"]])}</defs><rect width="800" height="500" fill="url(#${g})"/><path d="M360 0L250 420H520L470 0Z" fill="#d9f0b8" opacity=".16"/><path d="M520 0L560 420H690L600 0Z" fill="#d9f0b8" opacity=".1"/>` + firs(16, 330, 210, "#2f5f4c", 3) + fog(320, "#cfe8c8", .2) + firs(10, 400, 330, "#1c4237", 8, 30) + `<g fill="#ffe07a">${[[120,250],[136,250],[430,290],[444,290],[660,220],[672,220]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500"/>`).join("")}</g>` + hill(424, 16, "#12302a", 1.4, 1) + firs(5, 520, 420, "#0b211e", 21, 10) + `<g><path d="M330 440q0-26 20-26t20 26Z" fill="#c0432f"/><path d="M344 440h12v18h-12Z" fill="#f3e6c8"/><circle cx="343" cy="428" r="3" fill="#fff"/><circle cx="356" cy="424" r="3.500" fill="#fff"/></g>`,
  berg:g => `<defs>${grad(g, [[0,"#2f3f63"],[.5,"#8a7a94"],[1,"#f0b27a"]])}</defs><rect width="800" height="500" fill="url(#${g})"/>` + ridge(300, 190, "#6c6a8a", 17, 110) + `<path d="M120 420L330 90L400 190L450 130L690 420Z" fill="#3f4260"/><path d="M330 90L276 176L316 162L334 190L356 158L388 174Z M450 130L418 172L446 168L466 190L486 172Z" fill="#eef2f8"/><path d="M330 90L400 190L450 130L690 420H400Z" fill="#262a42" opacity=".45"/>` + firs(20, 420, 50, "#22283c", 9) + `<path d="M330 420Q330 320 400 320T470 420Z" fill="#1a1520" stroke="#a8896a" stroke-width="12"/><path d="M352 420Q352 344 400 344T448 420Z" fill="#ff9a3c"/><path d="M372 420Q372 370 400 370T428 420Z" fill="#ffe08a"/><circle cx="400" cy="400" r="120" fill="#ff9a3c" opacity=".16"/>` + hill(428, 10, "#1c1a28", 1.6, .6) + `<g fill="#ffb95a">${[[300,300],[350,270],[430,260],[490,300],[380,230],[450,210]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>`,
  stadt:g => `<defs>${grad(g, [[0,"#5f9fd0"],[.6,"#cfe6f2"],[1,"#f6ecd2"]])}</defs><rect width="800" height="500" fill="url(#${g})"/><g fill="#fff" opacity=".75"><ellipse cx="150" cy="90" rx="80" ry="18"/><ellipse cx="200" cy="76" rx="50" ry="18"/><ellipse cx="660" cy="70" rx="90" ry="16"/></g>` + hill(330, 20, "#a9c49a", 1, 2) + kuppel(300, 210, 46, "#e0ad3a") + kuppel(500, 210, 46, "#e0ad3a") + kuppel(400, 170, 66, "#f0c04a") + kuppel(210, 270, 30, "#4a86b8") + kuppel(590, 270, 30, "#4a86b8") + `<path d="M40 330h720v90H40Z" fill="#f3eee2"/><path d="M40 330${"v-16h20v16h20".repeat(18)}" fill="#f3eee2" stroke="#c4bba6" stroke-width="2"/><path d="M40 352H760" stroke="#c4bba6" stroke-width="4"/>` + [90, 710].map(x => `<path d="M${x - 34} 420V280h68v140Z" fill="#faf6ec" stroke="#c4bba6" stroke-width="3"/><path d="M${x - 44} 284L${x} 214L${x + 44} 284Z" fill="#3f7f5a"/>`).join("") + `<path d="M356 420V350Q400 300 444 350V420Z" fill="#6a4322" stroke="#d4a63a" stroke-width="8"/><path d="M400 326V420" stroke="#d4a63a" stroke-width="4"/>` + hill(424, 8, "#7f9f56", 1.5, 1) + `<path d="M360 420H440L520 500H280Z" fill="#e6d6ac"/>`,
  sumpf:g => `<defs>${grad(g, [[0,"#2a2148"],[.55,"#5a5a7e"],[1,"#7f9a7a"]])}</defs><rect width="800" height="500" fill="url(#${g})"/>` + stars(40, 13) + `<circle cx="180" cy="110" r="46" fill="#f2efcf"/><circle cx="198" cy="100" r="40" fill="#3a3360" opacity=".5"/>` + firs(17, 320, 130, "#2e3a50", 4) + fog(330, "#b9d2b4", .3) + `<rect y="352" width="800" height="150" fill="#2c4a44"/><g stroke="#8fc0a4" stroke-width="3" opacity=".5" stroke-linecap="round">${[[60,380],[240,400],[560,390],[690,420],[360,440],[120,440]].map(([x, y]) => `<path d="M${x} ${y}h70"/>`).join("")}</g><g stroke="#d9a441" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M374 270l-14 54 14 50M426 270l16 54-14 50"/><path d="M350 382l24-10 26 12M372 372v16M404 382l24-10 28 12M428 372v16" stroke-width="8"/></g>` + izba(400, 282, 1.6, "#5a3a24", "#4a5a3a", "#ffb95a") + `<g fill="#1c2e2c">${Array.from({length:26}, (_, i) => `<path d="M${i * 32} 500q-6-60 ${(i % 3) * 6 - 6}-${60 + (i * 37) % 40}q8 50 8 100Z"/>`).join("")}</g><g fill="#c8f58a">${[[250,300],[520,250],[610,330],[300,220],[90,300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/><circle cx="${x}" cy="${y}" r="10" opacity=".25"/>`).join("")}</g>`,
  bibliothek:g => { pr.seed(33); const cols = ["#8f3a2a","#3f6b5a","#c9983a","#3a4f7a","#6a3f6a","#a8632e"]; let b = ""; [90, 190, 290].forEach(y => { [[20, 300], [500, 780]].forEach(([a, z]) => { for(let x = a; x < z;){ const w = 9 + pr.r() * 13, h = 52 + pr.r() * 26; b += `<path d="M${x.toFixed(0)} ${(y + 80 - h).toFixed(0)}h${w.toFixed(0)}V${y + 80}h${-w.toFixed(0)}Z" fill="${cols[Math.floor(pr.r() * 6)]}"/>`; x += w + 1; } b += `<path d="M${a - 10} ${y + 80}h${z - a + 20}v10h${a - z - 20}Z" fill="#7a5230"/>`; }); });
    return `<defs>${grad(g, [[0,"#1c1826"],[1,"#4a3226"]])}</defs><rect width="800" height="500" fill="url(#${g})"/>${b}<path d="M320 390V170Q400 60 480 170V390Z" fill="#2f5a78"/><path d="M320 390V170Q400 60 480 170V390" fill="none" stroke="#a87a44" stroke-width="12"/><path d="M400 100V390M320 230H480M320 310H480" stroke="#a87a44" stroke-width="5"/><circle cx="440" cy="180" r="22" fill="#f6efcf"/><path d="M320 170L200 480H620L480 170Z" fill="#cfe6f2" opacity=".08"/><rect y="390" width="800" height="110" fill="#33221a"/><path d="M290 420h220l24 40H266Z" fill="#6a4426"/><path d="M400 404Q360 384 316 398v22q44-12 84 6 40-18 84-6v-22q-44-14-84 6Z" fill="#f8efd6" stroke="#7a5230" stroke-width="4"/><circle cx="400" cy="400" r="90" fill="#ffd98a" opacity=".18"/><g fill="#ffd98a">${[[250,404],[556,404]].map(([x, y]) => `<path d="M${x - 6} ${y}h12v34h-12Z" fill="#f3e6c8"/><path d="M${x} ${y - 20}q9 12 0 20q-9-8 0-20Z"/><circle cx="${x}" cy="${y - 8}" r="24" opacity=".2"/>`).join("")}</g><g fill="#ffe9b0" font-family="PT Serif,serif" font-weight="700" opacity=".85"><text x="350" y="360" font-size="22">Ж</text><text x="430" y="330" font-size="28">я</text><text x="384" y="290" font-size="20">б</text><text x="456" y="372" font-size="18">ю</text></g>`; },
  turm:g => `<defs>${grad(g, [[0,"#0c1016"],[.55,"#1f3a3a"],[1,"#3f7a66"]])}</defs><rect width="800" height="500" fill="url(#${g})"/>` + stars(50, 23, 160) + `<ellipse cx="400" cy="170" rx="230" ry="130" fill="#58d6a4" opacity=".12"/>` + ridge(330, 130, "#16262a", 6, 80) + `<path d="M340 440L356 150H444L460 440Z" fill="#0c0e14"/><path d="M340 150l-16-40 26 18 8-46 22 40 20-70 20 70 22-40 8 46 26-18-16 40Z" fill="#0c0e14"/><path d="M400 440L404 150H444L460 440Z" fill="#1a2028"/><g fill="#58f0b4"><path d="M390 180q10-20 20 0v26h-20Z"/><path d="M372 260q6-12 12 0v18h-12ZM418 300q6-12 12 0v18h-12ZM380 350q6-12 12 0v18h-12Z"/></g><circle cx="400" cy="190" r="50" fill="#58f0b4" opacity=".18"/>` + ridge(430, 40, "#080a0f", 44, 34) + `<g fill="none" stroke="#0a0d12" stroke-width="5" stroke-linecap="round"><path d="M200 130q16-14 26 0q10-14 26 0M560 90q14-12 22 0q8-12 22 0M620 180q12-10 18 0q8-10 18 0"/></g>`,
  camp:g => `<defs>${grad(g, [[0,"#141c3a"],[.6,"#3a4a70"],[1,"#8a6a6a"]])}</defs><rect width="800" height="500" fill="url(#${g})"/>` + stars(70, 5, 260) + ridge(320, 80, "#2a3556", 12, 70) + firs(16, 380, 130, "#1a2744", 7) + hill(390, 10, "#1c2a2c", 1.2, 1) + `<circle cx="400" cy="400" r="150" fill="#ff9a3c" opacity=".14"/><circle cx="400" cy="400" r="80" fill="#ffb95a" opacity=".2"/><path d="M350 430l100-22M350 408l100 22" stroke="#5a3a20" stroke-width="13" stroke-linecap="round"/><path d="M400 320q44 46 28 80a30 30 0 0 1-56 0q-2-24 14-36 2 16 10 18 14-24 4-62Z" fill="#ff8a2e"/><path d="M402 370q18 20 8 40h-20q-10-18 12-40Z" fill="#ffe08a"/>` + [[200, 440, 1.2], [610, 436, 1.1]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-70 0L0-86 70 0Z" fill="#4f7f6a"/><path d="M0-86L70 0H18Z" fill="#355c4c"/><path d="M0-86L-14 0H18Z" fill="#1a2420"/></g>`).join(""),
  titel:g => `<defs>${grad(g, [[0,"#152544"],[.38,"#6a5a86"],[.62,"#f0a468"],[1,"#ffe0a4"]])}</defs><rect width="800" height="500" fill="url(#${g})"/>` + stars(60, 41, 150) + `<circle cx="400" cy="286" r="54" fill="#fff0c0"/><circle cx="400" cy="286" r="120" fill="#ffe0a0" opacity=".25"/>` + ridge(300, 120, "#8a6a86", 31, 90) + ridge(330, 80, "#5a4a70", 14, 70) + `<g transform="translate(610 306) scale(.34)" opacity=".95"><path d="M-46 60L-34-190H34L46 60Z" fill="#241c34"/><path d="M-50-190l-10-40 24 18 10-46 26 40 26-40 10 46 24-18-10 40Z" fill="#241c34"/><circle cy="-150" r="12" fill="#58f0b4"/></g>` + `<g transform="translate(20 122) scale(.52)">${kuppel(300, 330, 40, "#d9a43a", "#cdbfd0")}${kuppel(220, 370, 28, "#5a86b0", "#cdbfd0")}${kuppel(380, 370, 28, "#5a86b0", "#cdbfd0")}</g>` + hill(366, 18, "#33405a", 1.1, 1.4) + firs(22, 390, 70, "#22304a", 19) + `<path d="M380 500Q340 440 410 410T400 366" fill="none" stroke="#e6c48a" stroke-width="16" opacity=".55" stroke-linecap="round"/>` + hill(430, 14, "#16203a", 1.5, .4) + firs(7, 520, 200, "#0e1529", 27, 20),
  sieg:g => { pr.seed(77); return SCENES.dorf(g) + `<g>${[..."АБВГДЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯабвежик"].map((ch, i) => { const x = (i % 9) * 88 + 20 + pr.r() * 50, y = Math.floor(i / 9) * 56 + 36 + pr.r() * 30, a = pr.r() * 50 - 25; return `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" font-size="${(16 + pr.r() * 18).toFixed(0)}" font-weight="700" font-family="PT Serif,serif" fill="${["#c0543a","#2f6f8a","#c98a1e","#5f8f3a"][i % 4]}" opacity=".75" transform="rotate(${a.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})">${ch}</text>`; }).join("")}</g>`; },
};
// Bildausschnitt im Hochformat: waagerechte Lage des Hauptmotivs in Prozent
const FOCUS = {dorf:20, stadt:52, bibliothek:88, turm:66};
const fullBg = id => IMG(id) ? " full" : "";
function sceneSVG(id){
  const src = IMG(id); if(src) return `<img class="scenesvg sceneimg" src="${src}" alt="" style="object-position:${FOCUS[id] || 50}% 50%">`;
  return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" class="scenesvg" aria-hidden="true">${(SCENES[id] || SCENES.camp)("sk" + (++scn))}</svg>`;
}

/* ---------- Titelemblem: das Buch der Wörter ---------- */
function emblemSVG(){
  const g = "em" + (++scn);
  const rays = Array.from({length:13}, (_, i) => { const a = Math.PI * (1.08 + i * .07), r1 = 62, r2 = i % 2 ? 92 : 108; return `<path d="M${(150 + Math.cos(a) * r1).toFixed(1)} ${(130 + Math.sin(a) * r1).toFixed(1)}L${(150 + Math.cos(a) * r2).toFixed(1)} ${(130 + Math.sin(a) * r2).toFixed(1)}" stroke="#f2d27a" stroke-width="4" stroke-linecap="round"/>`; }).join("");
  return `<svg viewBox="0 0 300 230" class="emblem" aria-hidden="true"><defs>${grad(g, [[0,"#fff8e0"],[1,"#e0c78a"]])}</defs>${rays}
    <path d="M150 196Q94 160 34 176V92Q94 74 150 108Q206 74 266 92V176Q206 160 150 196Z" fill="#1d4a4f" stroke="#d0a43c" stroke-width="5" stroke-linejoin="round"/>
    <path d="M150 180Q98 148 48 160V84Q100 68 150 100Q200 68 252 84V160Q202 148 150 180Z" fill="url(#${g})" stroke="#8a6a2a" stroke-width="2.500"/><path d="M150 100V180" stroke="#8a6a2a" stroke-width="3"/>
    <g font-family="PT Serif,Georgia,serif" font-weight="700" text-anchor="middle"><text x="98" y="140" font-size="50" fill="#a33129">Х</text><text x="202" y="140" font-size="50" fill="#24566a">С</text></g>
    <path d="M150 54l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="#f2d27a" stroke="#8a6a2a" stroke-width="2"/></svg>`;
}

/* ---------- Karte ---------- */
function mapSVG(all){
  const W = 1000, H = 640, m = (x, y, k, c = "#8d8a86") => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 0L-4-52 8-34 16-42 40 0Z" fill="${c}" stroke="#4a4038" stroke-width="2.500" stroke-linejoin="round"/><path d="M-4-52L-15-33-6-37 0-29 8-34Z" fill="#f6f2e6"/><path d="M-4-52L8-34 16-42 40 0H12Z" fill="#3a302a" opacity=".22"/></g>`;
  const t = (x, y, k, c = "#4f7a3f") => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-34L14-6H7L18 10H-18L-7-6H-14Z" fill="${c}" stroke="#2c4424" stroke-width="2" stroke-linejoin="round"/><path d="M-3 10h6v8h-6Z" fill="#5a3f24"/></g>`;
  const many = (f, list) => list.map(a => f(...a)).join("");
  let s = `<svg viewBox="0 0 ${W} ${H}" class="mapsvg" role="img" aria-label="Karte der Reise"><defs><radialGradient id="msea" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#5f9aa6"/><stop offset="1" stop-color="#2a5562"/></radialGradient><radialGradient id="mland" cx=".4" cy=".5" r=".8"><stop offset="0" stop-color="#f1e3bd"/><stop offset=".75" stop-color="#e2cd98"/><stop offset="1" stop-color="#b9a98a"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#msea)"/><g fill="none" stroke="#dff0ee" stroke-width="2.500" opacity=".35" stroke-linecap="round">${[[30,60],[80,600],[940,600],[500,622],[24,300],[960,470],[330,40],[700,30]].map(([x, y]) => `<path d="M${x} ${y}q8-8 16 0q8 8 16 0"/>`).join("")}</g>
    <path d="M60 430Q40 330 120 290Q110 200 210 170Q250 80 370 90Q450 40 560 60Q660 30 760 80Q860 60 940 120Q990 190 960 290Q990 380 930 450Q940 560 830 580Q740 620 640 590Q540 620 440 580Q340 610 250 570Q130 590 60 430Z" fill="none" stroke="#dff0ee" stroke-width="16" opacity=".25"/>
    <path d="M60 430Q40 330 120 290Q110 200 210 170Q250 80 370 90Q450 40 560 60Q660 30 760 80Q860 60 940 120Q990 190 960 290Q990 380 930 450Q940 560 830 580Q740 620 640 590Q540 620 440 580Q340 610 250 570Q130 590 60 430Z" fill="url(#mland)" stroke="#6a5436" stroke-width="4"/>
    <path d="M790 90Q900 80 940 130Q980 200 950 280Q900 320 840 280Q780 200 790 90Z" fill="#3a3a44" opacity=".4"/><ellipse cx="560" cy="506" rx="120" ry="52" fill="#6f8a5a" opacity=".45"/>
    <path d="M556 150Q610 230 640 300Q660 370 610 410Q560 440 470 420Q380 400 320 460Q290 520 300 582" fill="none" stroke="#5f9ab0" stroke-width="10" stroke-linecap="round"/><path d="M556 150Q610 230 640 300Q660 370 610 410Q560 440 470 420Q380 400 320 460Q290 520 300 582" fill="none" stroke="#a9d4de" stroke-width="3" stroke-linecap="round"/>`;
  s += many(m, [[430,150,1],[490,128,1.3],[590,130,1.2],[645,160,1],[560,104,1],[400,190,.7],[690,140,.8],[860,470,.8],[900,430,.7],[840,150,.9,"#5a5660"],[885,130,1,"#4d4954"],[955,250,.8,"#5a5660"],[860,270,.8,"#4d4954"]]);
  s += many(t, [[240,240,1],[270,216,1],[300,236,1.1],[340,220,1],[380,250,1],[260,280,1.1],[230,320,1],[280,340,1],[400,300,1],[430,330,.9],[390,350,1],[350,372,.9],[300,376,1],[210,280,.9],[470,480,.8,"#5f6f4a"],[640,470,.8,"#5f6f4a"],[660,530,.8,"#5f6f4a"],[480,540,.8,"#5f6f4a"],[90,400,.8],[110,520,.8],[200,540,.8]]);
  s += izba(105, 455, .5) + izba(200, 450, .42, "#86592f", "#54705a") + izba(150, 440, .5, "#6f4526", "#a34a2c");
  s += `<g transform="translate(640 226) scale(.3)">${kuppel(120, 150, 40, "#e0ad3a")}${kuppel(280, 150, 40, "#e0ad3a")}${kuppel(200, 110, 56, "#f0c04a")}<path d="M60 220h280v60H60Z" fill="#f3eee2" stroke="#8a7a5a" stroke-width="6"/></g>`;
  s += `<g transform="translate(560 482)"><path d="M-8-18v14M8-18v14" stroke="#c98a2a" stroke-width="4"/>${izba(0, -14, .42, "#5a3a24", "#4a5a3a")}</g><g transform="translate(790 494)"><path d="M-26 0V-24H26V0Z" fill="#c9b48a" stroke="#4a4038" stroke-width="2.500"/><path d="M-32-24L0-44 32-24Z" fill="#8a5a3a" stroke="#4a4038" stroke-width="2.500"/><path d="M-16-20V0M-5-20V0M5-20V0M16-20V0" stroke="#4a4038" stroke-width="3"/></g><g transform="translate(920 190)"><path d="M-14 0L-10-66-18-82-8-76 0-96 8-76 18-82 10-66 14 0Z" fill="#15131c" stroke="#58f0b4" stroke-width="1.500"/><circle cy="-58" r="4" fill="#58f0b4"/></g>`;
  const lab = (x, y, tx, sz = 17, r = 0) => `<text x="${x}" y="${y}" class="maplab" font-size="${sz}" transform="rotate(${r} ${x} ${y})" opacity=".75">${tx}</text>`;
  s += lab(385, 470, "Dolgaja Reka", 14, -14) + `<g transform="translate(70 90)" fill="none" stroke="#e8d6ab" stroke-width="2"><circle r="30"/><path d="M0-40L7 0 0 40-7 0Z" fill="#e8d6ab"/><path d="M-40 0L0-7 40 0 0 7Z" fill="#c9a24a"/><text y="-44" text-anchor="middle" font-size="16" fill="#f3e6c8" stroke="none" font-family="PT Serif,serif" font-weight="700">С</text></g>`;
  const pts = all.map(st => st.map); let d = `M${pts[0].join(" ")}`;
  for(let i = 1; i < pts.length; i++){ const [a, b] = pts[i - 1], [x, y] = pts[i], k = i % 2 ? 30 : -30; d += ` Q${(a + x) / 2 + k} ${(b + y) / 2 + k} ${x} ${y}`; }
  s += `<path d="${d}" fill="none" stroke="#a33129" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round" opacity=".85"/>`;
  return {svg:s, pts};
}
