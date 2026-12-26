# Bordduel
Små og store spil for to spillere ved samme iPad, og kabaler og mahjong til én. Virker uden internet, når siden er åbnet én gang og føjet til hjemmeskærmen.

Skrifttypen Fredoka bruges under SIL Open Font License.

## Filer
- `kerne.js`: lyd, figurer, effekter og fælles hjælpere
- `spil-*.js`: selve spillene
- `app.js`: menu, styring og stilling
- `sw.js`: gemmer appen til offline brug. **Ret `VERSION`, hver gang noget ændres**, ellers får iPad'en ikke den nye udgave.

Ordlisten i Ordduel (`spil-ord-data.js`) bygger på Stavekontrolden og er under Mozilla Public License 1.1. Se `spil-ord-licens.md`.
