// Baut das Spiel als eine einzige HTML-Datei. Aufruf: node src/build.js -> index.html
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), src = p => fs.readFileSync(path.join(__dirname, p), "utf8");
const b64 = p => fs.readFileSync(path.join(root, p)).toString("base64");
const FILES = ["util.js", "vocab.js", "gloss.js", "content.js", "grammar.js", "core.js", "speech.js", "art.js", "sentence.js", "play.js", "train.js", "hub.js"];
// Vokabeln: Gruppe | Russisch | Angaben | Deutsch
const lines = f => fs.readFileSync(path.join(root, "data", f), "utf8").split("\n").filter(l => l && !l.startsWith("#"));
let n1a = 0;
const book = lines("vokabeln-urok1.txt").map(l => {
  const [sec, page, ru, info, de] = l.split("|");
  const g = sec === "1" ? 3 : sec === "1А" ? (++n1a <= 8 ? 3 : 4) : sec === "1Б" ? 5 : 6;
  return [g, ru, info, de].join("|");
});
const VOC = "const VOCAB_RAW = " + JSON.stringify(lines("grundwortschatz.txt").concat(book).join("\n")) + ";\n";
// Bilder aus img/*.webp werden eingebettet; fehlt ein Bild, zeigt das Spiel die gezeichnete Szene.
const imgDir = path.join(root, "img");
const imgs = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter(f => f.endsWith(".webp")).sort() : [];
const IMGJS = "const IMG_B64 = {\n" + imgs.map(f => `  ${JSON.stringify(f.replace(".webp", ""))}: "${b64("img/" + f)}"`).join(",\n") + "\n};\nconst IMG = k => IMG_B64[k] ? \"data:image/webp;base64,\" + IMG_B64[k] : null;\n";
const CYR = "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116";
const LAT = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const face = (fam, file, w, r) => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64("fonts/" + file)}) format("woff2");unicode-range:${r}}`;
const FONTS = [face("PT Serif", "pt-serif-cyrillic-400-normal.woff2", 400, CYR), face("PT Serif", "pt-serif-latin-400-normal.woff2", 400, LAT), face("PT Serif", "pt-serif-cyrillic-700-normal.woff2", 700, CYR), face("PT Serif", "pt-serif-latin-700-normal.woff2", 700, LAT),
  face("Ruslan Display", "ruslan-display-cyrillic-400-normal.woff2", 400, "U+0400-045F"), face("Ruslan Display", "ruslan-display-latin-400-normal.woff2", 400, LAT)].join("\n");
const html = src("head.html").trimEnd() + "\n<style>\n" + FONTS + "\n" + src("style.css") + "\n</style>\n</head>\n<body>\n<main id=\"app\"></main>\n<script>\n\"use strict\";\n" + IMGJS + VOC +
  FILES.map(f => `/* ===== ${f} ===== */\n` + src(f)).join("\n") + "\n</script>\n</body>\n</html>\n";
fs.writeFileSync(path.join(root, "index.html"), html);
console.log("gebaut: index.html (" + Math.round(html.length / 1024) + " KB)");
