# Хранители слов – Die Hüter der Wörter

Ein Russisch-Lernspiel für das 3. Lernjahr (Klasse 9), für Tablet und Computer.
Schwerpunkt: **Lesen und Verstehen**, dazu die Themen aus Lektion 1.

**Spielen:** https://nb-gsn.github.io/russusch/

## Die Geschichte

Koschtschei der Unsterbliche hat alle Wörter gestohlen. Mit dem gelehrten Kater und der Bogenschützin Wassilissa geht es vom stillen Dorf bis zum Schwarzen Turm. An jeder Station wartet ein Siegel.

| Station | Ort | Thema | Code |
|---|---|---|---|
| 1 | Das stille Dorf | Sätze knacken, Verben | DOMOWOI |
| 2 | Dunkler Wald | Genitiv, kleine Wörter | LESCHI |
| 3 | Berg der Meister | Komparativ bilden | MOLOT |
| 4 | Weiße Stadt | чем oder Genitiv, Wörter auf -ь, Berufe | GOROD |
| 5 | Hütte der Baba Jaga | Imperativ, более und менее | JAGA |
| 6 | Alte Bibliothek | ganze Texte verstehen, eigene Meinung schreiben | DRAKON |
| Endkampf | Der Schwarze Turm | alles zusammen | |

Mit dem Code einer Station lässt sich die nächste auf einem anderen Gerät freischalten (Menü, „Code eingeben“).

## Was drinsteckt

- **Satz-Knacker:** jeder Satz in fünf Schritten (kleines Wort, Verb, Subjekt, Ergänzung, Übersetzung)
- **Lesetexte:** jedes Wort antippen und die Bedeutung sehen, Fragen mit Belegstelle
- **Russischhelfer und Grundlagen-Camp:** Kyrillisch, kleine Wörter, Verben, Fälle, Komparativ, Imperativ
- **Übungsplatz:** Schwächentraining, Vokabel-Karteikasten, Satz-Labor, Probetest mit 30 Punkten
- **Zwei Modi:** Wanderin (Auswahl) und Meisterin (selbst schreiben, mit eingebauter kyrillischer Tastatur)
- **Fahrplan** bis zum Test und ein **Überblick** über den Lernstand
- **Vorlesen**, wenn auf dem Gerät eine russische Stimme installiert ist

Der Spielstand liegt nur im Browser des Geräts. Es werden keine Daten übertragen.
Alle Übungstexte sind für dieses Spiel geschrieben.

## Technik

Das fertige Spiel ist eine einzige Datei: `index.html`. Der Quelltext liegt in `src/`, die Vokabeln in `data/`.

```
node src/build.js                 # baut index.html
node tools/gloss-check.js         # fehlt eine Übersetzung im Wörterbuch?
node tools/autotest.js lehrling   # spielt automatisch durch (braucht Playwright), auch: profi
```

Bilder kommen als `img/<name>.webp` dazu und werden beim Bauen eingebettet. Fehlt ein Bild, zeigt das Spiel eine gezeichnete Szene.

Schriften: PT Serif und Ruslan Display (SIL Open Font License).

## Veröffentlichung

GitHub Pages liefert den Branch `claude/project-thread-16p8sw`, Ordner `/ (root)`, aus. Jeder Push auf diesen Branch aktualisiert das Spiel nach kurzer Zeit. Das Poster `qr-poster.png` enthält den QR-Code zur Spieladresse.
