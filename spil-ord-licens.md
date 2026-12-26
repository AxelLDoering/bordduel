# Ordlisten i Ordduel

`spil-ord-data.js` er lavet ud fra **Stavekontrolden**, version 2.8.034 (1. november 2023).

- © 2020-2023 Foreningen for frit tilgængelige sprogværktøjer, http://www.stavekontrolden.dk
- Ordbogen bygger på data fra Det Danske Sprog- og Litteraturselskab (DSL), https://dsl.dk
- Hentet som npm-pakken `dictionary-da` 6.0.0: https://www.npmjs.com/package/dictionary-da (kildefilerne `index.dic` og `index.aff`)

Originalen kan frit bruges under enten GNU GPL 2.0, GNU LGPL 2.1 eller Mozilla Public License 1.1.
**Her er den brugt og delt videre under Mozilla Public License 1.1:** https://www.mozilla.org/en-US/MPL/1.1/

Det gælder kun filen `spil-ord-data.js`. Den må bruges, ændres og deles videre på de samme vilkår, og den leveres "som den er" uden nogen form for garanti.

## Ændringer (december 2026)

- Bøjningerne er foldet ud fra `index.aff`, og kun ord på 2 til 8 små bogstaver er taget med.
- Egennavne, ord med tegn, romertal og en række forkortelser er fjernet. Ord på to bogstaver er udvalgt i hånden.
- Listen er pakket: hvert ord står som et ciffer (antal bogstaver fælles med ordet før) og resten af ordet.
