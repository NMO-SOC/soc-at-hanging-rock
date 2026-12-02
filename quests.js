// Side quests, read by game.js. Progress is computed from the save, so nothing here needs a server.
// now() returns current progress, goal is the target. Fetch quests use flags set by NPCs (give/take in maps.js).
const STAGE1_AREAS = ['grounds', 'hall', 'road', 'creek', 'rockbase', 'climb', 'summit'];
const STAGE2_AREAS = Object.keys(MAPS).filter(id => MAPS[id].stage == 2);
const cnt = o => Object.keys(o).length;
const QUESTS = [
 {id:'first', stage:1, title:'First Steps', desc:'Defeat 2 opponents.', goal:2, now:() => save.beaten.length, reward:{xp:30, items:{hint:1}}},
 {id:'treasure', stage:1, title:'Treasure Hunter', desc:'Open 5 chests.', goal:5, now:() => save.opened.length, reward:{xp:40, items:{potion:1}}},
 {id:'streak', stage:1, title:'Hot Streak', desc:'Answer 5 questions in a row correctly in one fight.', goal:5, now:() => save.stats.streak, reward:{xp:50, items:{tonic:1}}},
 {id:'bookworm', stage:1, title:'Bookworm', desc:'Learn 30 answers (they are saved in your journal).', goal:30, now:() => cnt(save.learned), reward:{xp:60, items:{shield:1}}},
 {id:'note', stage:1, title:'A Note for the Groundsman', desc:'Sara Waybourne has a note. Deliver it to the Groundsman.', goal:1, now:() => save.flags.note1done ? 1 : 0, reward:{xp:40, items:{sharpen:1}}},
 {id:'explore1', stage:1, title:'Explorer', desc:'Visit all 7 areas of Appleyard and the Rock.', goal:7, now:() => STAGE1_AREAS.filter(id => save.visited[id]).length, reward:{xp:80, items:{revive:1}}},
 {id:'collector', stage:2, title:'Collector of Stories', desc:'Win 3 story duels.', goal:3, now:() => DUELISTS.filter(has).length, reward:{xp:60, items:{potion:2}}},
 {id:'letter', stage:2, title:'Letters for the Postmaster', desc:'A villager in the square has a letter. Deliver it to Mr Graves on the Story Row.', goal:1, now:() => save.flags.letter1done ? 1 : 0, reward:{xp:50, items:{tonic:2}}},
 {id:'flawless', stage:2, title:'Flawless', desc:'Win a story duel without losing any health.', goal:1, now:() => save.stats.flawless, reward:{xp:100, items:{shield:2}}},
 {id:'pure', stage:2, title:'Pure Skill', desc:'Win a story duel without using any item.', goal:1, now:() => save.stats.noItem, reward:{xp:80, items:{sharpen:1}}},
 {id:'bookworm2', stage:2, title:'Bookworm II', desc:'Learn 100 answers.', goal:100, now:() => cnt(save.learned), reward:{xp:150, items:{revive:1}}},
 {id:'master', stage:2, title:'Story Master', desc:'Win 6 story duels.', goal:6, now:() => DUELISTS.filter(has).length, reward:{xp:120, items:{sharpen:2, tonic:1}}},
 {id:'explore2', stage:2, title:'Explorer II', desc:'Visit every area of Stage 2, including all eleven story arenas.', goal:STAGE2_AREAS.length, now:() => STAGE2_AREAS.filter(id => save.visited[id]).length, reward:{xp:150, items:{potion:2, revive:1}}}
];
