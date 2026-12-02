// Pure data so test_maps.mjs can check it. Legend: G grass P path T tree R boulder B wall D door F flower
// Z stone pile  W water b bridge S stone path C cliff U steps H floor K shelf r rug M summit stone
const vw = (y, xs, to, tx, ty, req) => xs.map((x, i) => ({x, y, to, tx: tx[i], ty, req}));
const MAPS = {
 grounds: {name:'Appleyard College', rows:[
  'TTTTTTTTTTTTTTTTTTTT','TGGGGGGGBBBBBBGGGGGT','TGGFGGGGBBDDBBGGFGGT','TGGGGGGGGPPPGGGGGGGT','TGGGGGGGGPPPGGGFGGGT',
  'TGFGGGGGPPPPPPGGGGGT','TGGGGGGGPGGGGPGGGGGT','TPPPPPPPPGGGGPPPPPPT','TGGGGGGGPGGGGPGGGGGT','TGGFGGGGPGGGGPGGFGGT',
  'TGGGGGGGPPPPPPGGGGGT','TGGGGGGGGGPPGGGGGGGT','TRRRRRRRRRPPRRRRRRRT','TTTTTTTTTTPPTTTTTTTT'],
  npcs:[{id:'Miranda', cats:['picnic-who'], x:3, y:4, c:'#f4e9c8', hair:'#e8c46a'},
        {id:'Marion', cats:['technique','technique-sa'], x:16, y:4, c:'#e8d8f0', hair:'#3a2a1a'},
        {id:'Irma', cats:['lottery-story','lottery-theme'], x:3, y:9, c:'#f0d0d0', hair:'#a0522d'},
        {id:'Edith', cats:['picnic-theme','vocab','technique-sa'], x:16, y:9, c:'#d8f0d8', hair:'#7a4a2a'},
        {id:'Mrs Appleyard', boss:true, x:10, y:3, c:'#222', hair:'#bbb'},
        {id:'Sara', name:'Sara Waybourne', wander:true, x:6, y:4, c:'#e8e0d0', hair:'#c8a060', talk:['Miranda once told me everything begins and ends at exactly the right time and place.', 'Notice how often the film circles back to time. It is worth a whole paragraph in an essay.'], give:'note1', giveLine:'Oh, would you do me a favour? Take this note to the Groundsman. He is usually near the east path. (Quest: A Note for the Groundsman)'},
        {id:'Tom', name:'The Groundsman', wander:true, x:16, y:6, c:'#6a7a4a', hair:'#777', talk:['Mind the gate. Only the Headmistress holds the key.', 'Stuck in a battle? A hint scroll from a chest narrows the answers down.'], take:{need:'note1', set:'note1done', line:'A note from Miss Waybourne? Thank you. Tell her the roses are fine. (Quest complete: claim your reward at the notice board.)'}}],
  chests:[], signs:[{x:9, y:11, text:'APPLEYARD COLLEGE. Young ladies do not leave the grounds without the Headmistress’s key.'}, {x:13, y:11, board:true, text:'NOTICE BOARD'}],
  warps:[...vw(2, [10, 11], 'hall', [10, 11], 12), ...vw(13, [10, 11], 'road', [10, 11], 1, 'gate').map(w => ({...w, msg:'The gate is locked. Mrs Appleyard keeps the key. Defeat the four students, then face her at the school door.'}))]},
 hall: {name:'The Library', rows:[
  'BBBBBBBBBBBBBBBBBBBB','BKKKKKKKKKKKKKKKKKKB','BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB','BHHHrrrrrrrrrrrrHHHB',
  'BHHHrrrrrrrrrrrrHHHB','BHHHHHHHHHHHHHHHHHHB','BKKHHHHHHHHHHHHHHKKB','BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB',
  'BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB','BBBBBBBBBBDDBBBBBBBB'],
  npcs:[{id:'Librarian', name:'The Librarian', shop:true, x:14, y:9, c:'#4a6a8a', hair:'#ddd'}, {id:'Miss McCraw (Library)', name:'Miss McCraw', cats:['technique','picnic-theme','lottery-theme'], x:9, y:6, c:'#555', hair:'#999'}],
  chests:[{id:'h1', x:2, y:3, type:'heart', text:'a heart container. You can take one more hit.'},
          {id:'h2', x:17, y:3, type:'tip', text:'Name the technique, quote the evidence, then explain the effect on the reader. Every time.'}],
  signs:[{x:6, y:2, text:'LIBRARY. Silence, girls.'}],
  warps:vw(13, [10, 11], 'grounds', [11, 11], 3)},
 road: {name:'The Bush Track', rows:[
  'TTTTTTTTTTPPTTTTTTTT','TGGGGGGGGGPPGGGGGGGT','TGGFGGTTGGPPGGGGFGGT','TGGGGGTTGGPPGGGGGGGT','TGGGGGGGGGPPGGTTGGGT',
  'TGFGGGGGGGPPGGTTGGGT','TGGGGGGGGGPPGGGGGGGT','TGGGGTTGGGPPGGGGFGGT','TGGGGTTGGGPPGGGGGGGT','TGGGFGGGGGPPGGGGGGGT',
  'TGGGGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT','TTTTTTTTTTPPTTTTTTTT'],
  npcs:[{id:'Coachman', name:'The Coachman', wander:true, x:14, y:10, c:'#5a4a3a', hair:'#555', talk:['Past the creek lies the Rock. They say it waited a million years for us.', 'Technical terms win marks. The glossary on the study site lists every technique.']}, {id:'Mademoiselle', name:'Mademoiselle de Poitiers', cats:['lottery-story','vocab'], x:14, y:6, c:'#8a3a7a', hair:'#444'}],
  chests:[{id:'r1', x:3, y:6, type:'item', item:'hint', text:'a hint scroll. Use it in battle to narrow down an answer.'}],
  signs:[{x:9, y:3, text:'TO HANGING ROCK. Mind the snakes and the ants.'}],
  warps:[...vw(0, [10, 11], 'grounds', [10, 11], 12), ...vw(13, [10, 11], 'creek', [10, 11], 1)]},
 creek: {name:'Hanging Rock Creek', rows:[
  'TTTTTTTTTTPPTTTTTTTT','TGGGGGGGGGPPGGGGGGGT','TGGFGGGGGGPPGGGGFGGT','TGGGGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT',
  'TGGGGGGGGGPPGGGGGGGT','TWWWWWWWWWbWWWWWWWWT','TGGGGGGGGGPPGGGGGGGP','TGGGGGGGGGPPPPPPPPPP','TGGGGGGGGGGGGGGGGGGT',
  'TGGFGGGGGGGGGGGFGGGT','TGGGGGGGGGGGGGGGGGGT','TGGGGGGGGGGGGGGGGGGT','TTTTTTTTTTTTTTTTTTTT'],
  npcs:[{id:'Hussey', name:'Mr Hussey', wander:true, x:5, y:9, c:'#7a5a4a', hair:'#222', talk:['The water here runs cold. A good spot to think about nature as a force in the story.', 'Quotes stick when you attach each one to a theme.']}, {id:'Albert', name:'Albert Crundall', cats:['picnic-who','picnic-theme','technique'], x:10, y:6, c:'#6a5a3a', hair:'#a0522d', block:true}],
  chests:[{id:'c1', x:3, y:10, type:'heart', text:'a heart container. The creek runs cold and clear.'},
          {id:'c2', x:16, y:3, type:'item', item:'potion', text:'a heart potion. Use it in battle to restore a heart.'}],
  signs:[{x:9, y:5, text:'The bridge is narrow, and a young man stands guard.'}],
  warps:[...vw(0, [10, 11], 'road', [10, 11], 12), ...[7, 8].map(y => ({x:19, y, to:'rockbase', tx:1, ty:y}))]},
 rockbase: {name:'The Foot of the Rock', rows:[
  'CCCCCCCCCCUCCCCCCCCC','CCCCCCCCCCSCCCCCCCCC','CCCCCCCCCCSCCCCCCCCC','CCCCCCCCCCSCCCCCCCCC','CCCCRRGGGGSGGGRRCCCC',
  'CCRRGGGGGGSGGGGGGRRC','CRRGGGGGGGSGGGGGGGRC','PGGGGGGGGGSGGGGGGGGC','PSSSSSSSSSSGGGGFGGGC','CGGGGGGGGGGGGGGGGGGC',
  'CGGFGGGGGGGGGGGGGGGC','CGGGGGGGGGGGGGGGGGGC','CRRGGGGGGGGGGGGGGRRC','CCCCCCCCCCCCCCCCCCCC'],
  npcs:[{id:'Surveyor', name:'The Surveyor', wander:true, x:14, y:11, c:'#8a7a4a', hair:'#444', talk:['Marion would have loved to measure this Rock.', 'Control and reason against the unknowable: the Rock puts that theme to the test.']}, {id:'Michael', name:'Michael Fitzhubert', cats:['technique-sa','lottery-theme','lottery-story'], x:10, y:3, c:'#3a4a7a', hair:'#e8c46a', block:true}],
  chests:[{id:'b1', x:3, y:10, type:'tip', text:'Embed short quotes inside your own sentence. A quote dropped in on its own is not analysis.'},
          {id:'b2', x:16, y:6, type:'item', item:'skip', text:'a skip token. Use it in battle to pass a question.'}],
  signs:[{x:9, y:6, text:'THE ROCK. Waiting a million years, just for us.'}],
  warps:[...[7, 8].map(y => ({x:0, y, to:'creek', tx:18, ty:y})), {x:10, y:0, to:'climb', tx:10, ty:12}]},
 climb: {name:'The Climb', rows:[
  'CCCCCCCCCCUCCCCCCCCC','CCCCCCCCCCSSSSSSSCCC','CCCCCCCCCCCCCCCCSCCC','CCCCCCCCCCCCCCCCSCCC','CCCCCCCCCCCCCCCCSCCC',
  'CCCSSSSSSSSSSSSSSCCC','CCCSCCCCCCCCCCCCCCCC','CCCSCCCCCCCCCCCCCCCC','CCCSCCCCCCCCCCCCCCCC','CCSSSSSSSSSCCCCCCCCC',
  'CCCCCCCCCCSSCCCCCCCC','CCCCCCCCCCSSCCCCCCCC','CCCCCCCCCCSCCCCCCCCC','CCCCCCCCCCSCCCCCCCCC'],
  npcs:[{id:'Miss McCraw', cats:null, hp:4, x:16, y:3, c:'#555', hair:'#999', block:true}],
  chests:[{id:'k1', x:2, y:9, type:'heart', text:'a heart container, hidden in a crevice.'}],
  signs:[{x:11, y:10, text:'No one who goes up the Rock has been known to come down the same.'}],
  warps:[{x:10, y:0, to:'summit', tx:10, ty:12}, {x:10, y:13, to:'rockbase', tx:10, ty:1}]},
 summit: {name:'The Summit', rows:[
  'CCCCCCCCCCCCCCCCCCCC','CCCCRRMMMMMMMMRRCCCC','CCCRMMMMMMMMMMMMRCCC','CCRMMMMMMMMMMMMMMRCC','CCRMMMMMMMMMMMMMMRCC',
  'CCRMMMMMMMMMMMMMMRCC','CCRMMMMMMMMMMMMMMRCC','CCRMMMMMMMMMMMMMMRCC','CCRMMMMMMMMMMMMMMRCC','CCRMMMMMMMMMMMMMMRCC',
  'CCRMMMMMMMMMMMMMMRCC','CCRMMMMMMMMMMMMMMRCC','CCCRMMMMMMMMMMMMRCCC','CCCCCCCCCCMCCCCCCCCC'],
  npcs:[], chests:[], signs:[], ending:{x:10, y:2},
  warps:[{x:10, y:13, to:'climb', tx:10, ty:1}]},

 // ---- Stage 2: The Lottery ----
 sq1: {stage:2, name:'The Square, June 27th', rows:[
  'TTTTTTTTTTTTTTTTTTTT','TBBBBBBGBBBBBBGBBBBT','TBBBBBBGBBDDBBGBBBBT','TGGGGGGSSSSSSSSGGGGT','TGGGGGGSSSSSSSSGGGGT',
  'TGGGGGGSSSSSSSSGGGFT','TGGGGGGSSSSSSSSGGGGT','TGGGGGGSSSSSSSSGGGGT','TGGZZGGSSSSSSSSGGZGT','TGGGGGGSSSSSSSSGGGGT',
  'TGGGGGGSSSSSSSSGGGGT','TGGGGGGGGPPGGGGGGGGP','TGGGGGGGGPPGGGGGGGGP','TTTTTTTTTTPPTTTTTTTT'],
  npcs:[{id:'Bobby', name:'Bobby Martin', cats:['lottery-plot','lottery-story'], x:4, y:5, c:'#c8a060', hair:'#5a3a1a'},
        {id:'Harry', name:'Harry Jones', cats:['lottery-plot','lottery-theme'], x:16, y:5, c:'#6a8aa8', hair:'#3a2a1a'},
        {id:'Dickie', name:'Dickie Delacroix', cats:['lottery-story','lottery-plot'], x:16, y:9, c:'#a86a6a', hair:'#8a6a3a'},
        {id:'Villager1', name:'A Villager', wander:true, x:4, y:10, c:'#8a8a6a', hair:'#555', talk:['About three hundred of us live here, so the lottery does not take long. Two hours, and everyone is home for noon dinner.', 'The boys always get there first. Watch what they do with the stones.'], give:'letter1', giveLine:'Would you take this letter to Mr Graves, the postmaster? He is on the Story Row, east of the square. (Quest: Letters for the Postmaster)'}],
  chests:[{id:'s1', x:2, y:10, type:'tip', text:'Jackson opens with sunshine and flowers. A cheerful setting makes later violence hit harder. Name this contrast in your essay.'}],
  signs:[{x:8, y:11, text:'THE SQUARE. Between the post office and the bank. The lottery begins at ten.'}, {x:12, y:11, board:true, text:'NOTICE BOARD'}],
  warps:[...[11, 12].map(y => ({x:19, y, to:'lhub', tx:1, ty:y})), ...vw(2, [10, 11], 'box', [10, 11], 12), ...vw(13, [10, 11], 'lroad', [10, 11], 1, 'boys').map(w => ({...w, msg:'The boys are still piling up stones. Speak to Bobby, Harry and Dickie before the road opens.'}))]},
 box: {stage:2, name:'Mr Summers’s Office', rows:[
  'BBBBBBBBBBBBBBBBBBBB','BKKKKKKKKKKKKKKKKKKB','BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB','BHHHrrrrrrrrrrrrHHHB',
  'BHHHrrrrrrrrrrrrHHHB','BHHHHHHHHHHHHHHHHHHB','BKKHHHHHHHHHHHHHHKKB','BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB',
  'BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB','BHHHHHHHHHHHHHHHHHHB','BBBBBBBBBBDDBBBBBBBB'],
  npcs:[{id:'Summers (Office)', name:'Mr Summers', cats:['lottery-plot','lottery-theme'], x:6, y:6, c:'#8a6a3a', hair:'#aaa'},
        {id:'Graves', name:'Mr Graves', cats:['lottery-story','lottery-plot'], x:13, y:6, c:'#3a3a4a', hair:'#666'}],
  chests:[{id:'bx1', x:2, y:3, type:'heart', text:'a heart container, tucked behind the coal ledgers.'},
          {id:'bx2', x:17, y:3, type:'tip', text:'The black box is a symbol: shabby and splintered, yet no one will replace it. Tradition is kept because it is old, not because it is good.'}],
  signs:[{x:10, y:3, text:'THE BLACK BOX. Shabby, stained and patched with pieces of the one before it. Everyone knows it should be replaced. No one will do it.'}],
  warps:vw(13, [10, 11], 'sq1', [10, 11], 3)},
 lroad: {stage:2, name:'The Village Road', rows:[
  'TTTTTTTTTTPPTTTTTTTT','TGGGGGGGGGPPGGGGGGGT','TGGFGGGGGGPPGGGFGGGT','TGGGGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT',
  'TGGGGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT','TTTTTTTTTTPTTTTTTTTT','TGGGGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT',
  'TGGFGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT','TGGGGGGGGGPPGGGGGGGT','TTTTTTTTTTPPTTTTTTTT'],
  npcs:[{id:'Warner', name:'Old Man Warner', cats:['lottery-plot','lottery-sa'], hp:4, x:10, y:7, c:'#6a5a4a', hair:'#eee', block:true},
        {id:'Delacroix', name:'Mrs Delacroix', cats:['lottery-theme','lottery-story'], x:14, y:4, c:'#8a5a7a', hair:'#7a5a3a'},
        {id:'Dunbar', name:'Mrs Dunbar', cats:['technique','vocab'], x:5, y:4, c:'#5a7a6a', hair:'#555'},
        {id:'AdamsL', name:'Mr Adams', wander:true, x:16, y:10, c:'#7a6a5a', hair:'#444', talk:['They say a village to the north is talking of giving up the lottery.', 'I do not expect it to come to anything. Old Man Warner would not hear of it.']}],
  chests:[{id:'lc1', x:2, y:10, type:'heart', text:'a heart container, left beside the road.'},
          {id:'lc2', x:17, y:2, type:'tip', text:'Old Man Warner defends the lottery with proverbs and fear. Ask who benefits from a tradition and who pays for it.'}],
  signs:[{x:9, y:2, text:'TO THE SQUARE. Everyone attends.'}],
  warps:[...vw(0, [10, 11], 'sq1', [10, 11], 12), ...vw(13, [10, 11], 'sq2', [10, 11], 1)]},
 sq2: {stage:2, name:'The Square: The Draw', rows:[
  'TTTTTTTTTTPPTTTTTTTT','TGGGGGGGGGPPGGGGGGGT','TBBBBBBGSSSSSSSGBBBT','TBBBBBBGSSSSSSSGBBBT','TGGGGGGGSSSSSSSGGGGT',
  'TGGGGGGGSSSSSSSGGGGT','TGGGGGGGSSSSSSSGGGGT','TGGGGGGGSSSSSSSGGGGT','TGGGGGGGSSSSSSSGGGGT','TGGGGGGGSSSSSSSGGGGT',
  'TGGGGGGGSSSSSSSGGGGT','TGGGGGGGGGGGGGGGGGGT','TGGGGGGGGGGGGGGGGGGT','TTTTTTTTTTTTTTTTTTTT'],
  npcs:[{id:'Summers Square', name:'Mr Summers', cats:null, hp:5, x:11, y:5, c:'#8a6a3a', hair:'#aaa'},
        {id:'Tessie', name:'Tessie Hutchinson', wander:true, x:4, y:7, c:'#d89a9a', hair:'#7a3a2a', talk:['I clean forgot what day it was. Wouldn’t have me leave my dishes in the sink, now?', 'Everyone is smiling and joking. Remember how friendly it all feels.']},
        {id:'BillH', name:'Bill Hutchinson', wander:true, x:15, y:7, c:'#6a7a9a', hair:'#4a3a2a', talk:['Come on, Tessie, we are all waiting.', 'Funny how nobody wants to go first.']},
        {id:'MrsGraves', name:'Mrs Graves', wander:true, x:5, y:10, c:'#8a8a9a', hair:'#666', talk:['Everyone in the village is here. It is only a ritual, after all.', 'Some people grumble, but no one stays away.']}],
  chests:[{id:'d1', x:2, y:11, type:'tip', text:'Jackson never explains or judges. The calm, matter-of-fact tone makes the reader do the moral work. Quote the plain narration and explain the effect.'}],
  signs:[], lottery:{x:11, y:7},
  warps:vw(0, [10, 11], 'lroad', [10, 11], 12)},
 lhub: {stage:2, name:'The Story Row', rows:[
  'TTTTTTTTTTTTTTTTTTTT','TBBBBBBBBBBBBBBBBBBT','TBDBBDBBDBBDBBDBBDBT','TSSSSSSSSSSSSSSSSSST','TGGGGGGGGPPGGGGGGGGT',
  'TGGGGGGGGPPGGGGGGGGT','TBBBBBBBBBBBBBBBGGGT','TBDBBDBBDBBDBBDBGGGT','TSSSSSSSSSSSSSSSSSST','TGGGGGGGGPPGGGGGGGGT',
  'TGGFGGGGGPPGGGFGGGGT','PGGGGGGGGPPGGGGGGGGT','PGGGGGGGGPPGGGGGGGGT','TTTTTTTTTTTTTTTTTTTT'],
  npcs:[{id:'Postmaster', name:'Mr Graves (Postmaster)', wander:true, x:4, y:10, c:'#3a3a4a', hair:'#666', talk:['Each door on this row is one of Shirley Jackson’s stories. Step inside to duel one of its characters.', 'Duels use Health and Stamina. A quick strike is free, a power strike costs stamina, guarding blocks the next hit, and resting restores stamina. Watch for the enemy gathering strength.'], take:{need:'letter1', set:'letter1done', line:'A letter for me? Thank you, that has been waiting a while. (Quest complete: claim your reward at the notice board.)'}},
        {id:'Stationer', name:'The Stationer', shop:true, x:6, y:12, c:'#6a4a8a', hair:'#555'}],
  chests:[{id:'lh1', x:17, y:10, type:'heart', text:'a heart container, left in a pigeonhole.'}, {id:'lh2', x:2, y:12, type:'item', item:'potion', text:'a heart potion. It restores health in a duel.'}],
  signs:[{x:8, y:10, text:'THE STORY ROW. Eleven stories, eleven doors. Win a duel at each to earn the title Jackson Scholar.'}, {x:12, y:10, board:true, text:'NOTICE BOARD'}],
  warps:[...[11, 12].map(y => ({x:0, y, to:'sq1', tx:18, ty:y}))]}
};

// ---- Stage 2: the story hub and one duel arena per story ----
const rp = (c, n) => c.repeat(n);
const put = (row, x, ch) => row.slice(0, x) + ch + row.slice(x + 1);
const ARENA = {
 room: () => [rp('B', 20), 'B' + rp('K', 18) + 'B', ...Array(3).fill('B' + rp('H', 18) + 'B'), ...Array(2).fill('BHHH' + rp('r', 12) + 'HHHB'), ...Array(6).fill('B' + rp('H', 18) + 'B'), 'BBBBBBBBBBDDBBBBBBBB'],
 garden: () => { const g = ['T' + rp('G', 18) + 'T']; const rows = Array(12).fill(g[0]).map((r, y) => y == 2 ? put(put(r, 3, 'F'), 15, 'F') : y == 7 ? put(r, 6, 'F') : y >= 8 ? put(put(r, 10, 'P'), 11, 'P') : r); return [rp('T', 20), ...rows, 'TTTTTTTTTTPPTTTTTTTT']; },
 street: () => [rp('T', 20), ...Array(2).fill('T' + rp('B', 18) + 'T'), ...Array(10).fill('T' + rp('S', 18) + 'T'), 'TTTTTTTTTTPPTTTTTTTT']
};
const STORYMAPS = [
 {key:'Daemon Lover', id:'sd1', kind:'street', name:'“The Daemon Lover”: The Street', sign:'THE DAEMON LOVER. A woman of thirty-four searches the streets for a man who never arrives.',
  tip:'Unreliable perspective: when no witness can confirm what the protagonist says, ask what Jackson wants you to doubt.',
  opp:{id:'DL_Florist', name:'The Florist', c:'#c8508a', hair:'#7a3a2a', moves:['Hard Sell', 'False Memory', 'Blank Stare'], intro:'"Chrysanthemums? I remember a man buying some. Or did I? Beat me and see what you remember."', outro:'"Perhaps nobody remembers anything. Perhaps that is the point."'}},
 {key:'Like Mother Used to Make', id:'sd2', kind:'room', name:'“Like Mother Used to Make”: The Flat', sign:'LIKE MOTHER USED TO MAKE. A man who loves his neat little apartment loses it to a loud neighbour over a cherry pie.',
  tip:'Contrast control with disorder: David’s neat flat against Marcia’s clutter shows identity tied to home.',
  opp:{id:'LM_Marcia', name:'Marcia', c:'#e07a4a', hair:'#7a3a1a', moves:['Loud Entrance', 'Borrowed Pie', 'Hostess Charm'], intro:'"Davie, darling! What a lovely little flat. Mine, of course. Now, who wants pie?"', outro:'"Oh, you are no fun. Fine, have your flat back, Davie."'}},
 {key:'The Villager', id:'sd3', kind:'room', name:'“The Villager”: The Apartment', sign:'THE VILLAGER. A stenographer in Greenwich Village borrows someone else’s artistic life for a few minutes.',
  tip:'Props reveal character: the half-read novel shows Miss Clarence cares about appearing sophisticated.',
  opp:{id:'V_Harris', name:'Mr Harris', c:'#4a6a8a', hair:'#333', moves:['Mistaken Identity', 'Polite Nod', 'Tight Squeeze'], intro:'"You must be the owner. Artie is going to Paris? Good for him. Now, prove you know the story."', outro:'"I see. You are not the owner at all. Her shoulders ache already."'}},
 {key:'The Witch', id:'sd4', kind:'room', name:'“The Witch”: The Train', sign:'THE WITCH. An empty train, a four-year-old boy and a friendly stranger with a terrible story.',
  tip:'Children in Jackson often ignore the social convention adults obey. Use the contrast between Johnny and his mother.',
  opp:{id:'W_Stranger', name:'The Old Man', c:'#7a7a8a', hair:'#ddd', moves:['Gentle Smile', 'Gruesome Tale', 'Lollipop Distraction'], intro:'"What a fine boy. Do you love your little sister? Let me tell you a story."', outro:'"Prob’ly I was a witch. Off you go, then."'}},
 {key:'The Renegade', id:'sd5', kind:'garden', name:'“The Renegade”: The Country Road', sign:'THE RENEGADE. A newcomer to a small country town learns what her neighbours are capable of.',
  tip:'The ambiguous title points to both the dog and Mrs Walpole. Use ambiguity to show layered meaning.',
  opp:{id:'R_White', name:'Mr White', c:'#8a6a4a', hair:'#aaa', moves:['Neighbourly Advice', 'Casual Cruelty', 'Spiked Collar'], intro:'"A dead chicken round her neck, that is what I would do. Friendly advice, of course."', outro:'"Well. Maybe there is a kinder way. Do not tell the others I said so."'}},
 {key:'Charles', id:'sd6', kind:'room', name:'“Charles”: The Kindergarten', sign:'CHARLES. A kindergartner comes home every day with stories about a very badly behaved boy.',
  tip:'Dramatic irony: the reader works it out before the narrator. Name it and explain the effect on the reader.',
  opp:{id:'C_Laurie', name:'Laurie', c:'#4a8a6a', hair:'#c8a060', moves:['Innocent Stare', 'Y’old Dust Mop', 'Charles Did It'], intro:'"I did not do it. Charles did it. Charles always does it."', outro:'"Okay, okay. There is no Charles. Please do not tell Mother."'}},
 {key:'After You, My Dear Alphonse', id:'sd7', kind:'room', name:'“After You, My Dear Alphonse”: The Kitchen', sign:'AFTER YOU, MY DEAR ALPHONSE. Over lunch, a mother’s polite kindness turns out to rest on prejudice.',
  tip:'Polite surfaces can hide prejudice. Quote the dialogue where each of Mrs Wilson’s assumptions is corrected.',
  opp:{id:'A_Wilson', name:'Mrs Wilson', c:'#c8a050', hair:'#8a5a2a', moves:['Disappointed Sigh', 'Old Clothes Offer', 'Gingerbread Withdrawn'], intro:'"I am not angry, only disappointed. Now, who would like some gingerbread? Only if you earn it."', outro:'"Well. Perhaps I assumed too much. Take the gingerbread."'}},
 {key:'Flower Garden', id:'sd8', kind:'garden', name:'“Flower Garden”: The Cottage', sign:'FLOWER GARDEN. A widow’s garden flourishes until the town decides she does not belong.',
  tip:'Compare the two gardens: Mrs MacLane’s thriving flowers and Mrs Winning’s dutiful nasturtiums show freedom against constraint.',
  opp:{id:'F_Winning', name:'Mrs Winning', c:'#9a6a8a', hair:'#6a4a3a', moves:['Cold Greeting', 'Pressure From Town', 'Public Laugh'], intro:'"I would speak to you, but they are watching. Everyone is always watching."', outro:'"I should have said hello. I should have said so much."'}},
 {key:'Elizabeth', id:'sd9', kind:'street', name:'“Elizabeth”: The City', sign:'ELIZABETH. A literary agent in New York pins her hopes on a visit from a writer who left years ago.',
  tip:'Foils highlight what a character lacks: Daphne’s youth shows how much Elizabeth believes she has lost.',
  opp:{id:'E_Shax', name:'Robert Shax', c:'#3a4a5a', hair:'#555', moves:['Cold Shoulder', 'New Assistant', 'Business Excuse'], intro:'"I hired a girl. I meant to tell you. Anyway, shall we discuss the agency?"', outro:'"Perhaps you are right about Jim Harris. Perhaps not."'}},
 {key:'The Tooth', id:'sd10', kind:'street', name:'“The Tooth”: The Bus Station', sign:'THE TOOTH. On an overnight bus to the dentist, a woman meets a man who talks of white sand.',
  tip:'Names as symbols of identity: Clara loses her name items as she loses her sense of self.',
  opp:{id:'T_Jim', name:'Jim', c:'#3a5a9a', hair:'#c8b070', moves:['White Sand Dream', 'Pearl Toss', 'Blue Suit Vanish'], intro:'"The sand is so white it looks like snow. Come with me, if you can remember who you are."', outro:'"Now you see me, now you do not. Run, Clara."'}},
 {key:'Of Course', id:'sd11', kind:'garden', name:'“Of Course”: The Back Garden', sign:'OF COURSE. A friendly new neighbour turns out to be ruled by a husband who never appears.',
  tip:'Irony in the title: ‘Of course’ signals politeness, not agreement. Quote the repeated phrase and explain the effect.',
  opp:{id:'O_Harris', name:'Mrs Harris', c:'#8a9a6a', hair:'#7a6a4a', moves:['Polite Smile', 'Husband Says No', 'Thoughtful Neighbours'], intro:'"It means such a lot to have thoughtful neighbours. Now, no movies, of course."', outro:'"Of course. Of course. Oh dear, I do hope Mr Harris never finds out."'}}
];
STORYMAPS.forEach((s, i) => {
 const top = i < 6, dx = top ? 2 + 3 * i : 2 + 3 * (i - 6), dy = top ? 2 : 7;
 MAPS[s.id] = {stage:2, name:s.name, rows:ARENA[s.kind](), story:s.key,
  npcs:[{...s.opp, x:10, y:5, story:s.key, duel:{hp:10, atk:2, moves:s.opp.moves}, intro:s.opp.intro, outro:s.opp.outro}],
  chests:[{id:s.id + 'c', x:3, y:3, type:'tip', text:s.tip}], signs:[{x:16, y:3, text:s.sign}],
  warps:vw(13, [10, 11], 'lhub', [dx, dx], dy + 1)};
 MAPS.lhub.warps.push({x:dx, y:dy, to:s.id, tx:10, ty:12});
});

if (typeof module !== 'undefined') module.exports = MAPS;
