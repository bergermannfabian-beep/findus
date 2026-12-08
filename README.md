# Findus

Animierte Cartoon-Shorts (9:16, 30 Sekunden, ohne Worte) über den schwarzen Kater Findus und seinen Menschen Mimo.
Jedes Bild wird in Code gezeichnet, jeder Soundeffekt in Code erzeugt.

| Ordner | Inhalt |
| --- | --- |
| `videos/` | Fertige Folgen als MP4 (1080 × 1920, 30 FPS) |
| `thumbnails/` | Vorschaubilder |
| `rig/` | `murphy.js` zeichnet Findus (der Dateiname stammt vom Arbeitstitel), `sfx.js` ist das Sound-Kit |
| `referenz/` | Referenzbögen: Turnaround, Gesichtsausdrücke, Posen, Aktionen |
| `episoden/` | Zeitleiste, Bild und Ton jeder Folge (`score.js`, `film.js`, `song.js`) |

## Eine Folge neu rendern

Die Folgen laufen auf der Render-Engine des Animation-Studio-Skills, die nicht Teil dieses Repos ist.
Ein Projekt mit dessen `new-project.js --format 9:16` anlegen, die Dateien der Folge sowie `rig/murphy.js`
und `rig/sfx.js` hineinkopieren, dann:

```
node song.js
node engine/render.js video
node engine/render.js mux
```

## Folgen

1. Findus gegen die Tastatur
2. Findus und das teure Katzenbett
