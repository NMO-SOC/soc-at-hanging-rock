# Appleyard College

A free, top-down browser RPG for VCE English: walk Appleyard College, challenge the students, and face Mrs Appleyard by recognising who said each *Picnic at Hanging Rock* quote.

- No dependencies, no accounts. Progress saves in the browser (`localStorage`).
- Pixel art is drawn in code; no copyrighted assets.
- `questions.js` (~500 multiple-choice and short-answer questions) is generated from the ars-verbi site: `python build_questions.py <ars-verbi/public>`.

Play: https://nmo-soc.github.io/soc-at-hanging-rock/

## Maps

`maps.js` holds the seven areas (grounds, library, bush track, creek, rock base, climb, summit). `node test_maps.mjs` checks every warp, chest and the ending are reachable.

## Features

Sound (WebAudio, generated in code), battle polish, review and rematch after fainting, items and a shop, a revision journal (press J), roaming townspeople, adaptive questions (missed ones come back) and Easy/Normal/Hard modes. Cheat for testing: type `xyzzyxyz` while walking.

## Stages

- **Stage 1:** Appleyard College (Picnic at Hanging Rock), seven areas ending at the summit.
- **Stage 2:** The Lottery (Shirley Jackson), four areas that follow the story: the square, the black box, the village road, then the draw and a final question.

Use the Stages button to switch. `build_questions.py` also holds hand-written plot and analysis questions for The Lottery.

## Story duels

Stage 2 has a hub, The Story Row, reached from the east side of the square. Each of the eleven other Jackson stories has a door and a duel arena. Duels use health and stamina: Quick Strike (free, multiple choice), Power Strike (2 SP, short answer, staggers the enemy), Guard (1 SP) and Rest. Enemies telegraph a heavy attack every third turn. Questions come from `jackson_questions.py` plus the quote and theme banks. Beat all eleven for the Jackson Scholar title.

## Tests

`node test_maps.mjs` (every area and warp reachable) and `node test_questions.mjs` (question bank sanity). Saving never crashes the game: blocked or corrupt storage falls back to memory-only play with a notice.

## Side quests and the shop

Notice boards (Stage 1 grounds, Stage 2 square and Story Row) list side quests defined in `quests.js`: counting goals, fetch quests that NPCs hand out, and challenge quests such as a flawless duel. Rewards are XP and items. Shops (The Librarian, The Stationer) sell consumables (heart potion, stamina tonic, shield charm, sharp pencil, revive charm, hint, skip) and permanent upgrades (satchel +SP, blazer +HP, nib +Power damage). All progress is stored in the browser.

**Releasing:** when you change a script, bump the `?v=` number on the script tags in `index.html` so browsers fetch the new file instead of a cached one.
