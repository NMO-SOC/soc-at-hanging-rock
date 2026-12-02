# Appleyard College

A free, top-down browser RPG for VCE English: walk Appleyard College, challenge the students, and face Mrs Appleyard by recognising who said each *Picnic at Hanging Rock* quote.

- No dependencies, no accounts. Progress saves in the browser (`localStorage`).
- Pixel art is drawn in code; no copyrighted assets.
- `questions.js` (~500 multiple-choice and short-answer questions) is generated from the ars-verbi site: `python build_questions.py <ars-verbi/public>`.

Play: https://nmo-soc.github.io/soc-at-hanging-rock/

## Maps

`maps.js` holds the seven areas (grounds, library, bush track, creek, rock base, climb, summit). `node test_maps.mjs` checks every warp, chest and the ending are reachable.
