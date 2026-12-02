// Pure data so test_maps.mjs can check it. Legend: G grass P path T tree R boulder B wall D door F flower
// W water b bridge S stone path C cliff U steps H floor K shelf r rug M summit stone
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
        {id:'Sara', name:'Sara Waybourne', wander:true, x:6, y:4, c:'#e8e0d0', hair:'#c8a060', talk:['Miranda once told me everything begins and ends at exactly the right time and place.', 'Notice how often the film circles back to time. It is worth a whole paragraph in an essay.']},
        {id:'Tom', name:'The Groundsman', wander:true, x:16, y:6, c:'#6a7a4a', hair:'#777', talk:['Mind the gate. Only the Headmistress holds the key.', 'Stuck in a battle? A hint scroll from a chest narrows the answers down.']}],
  chests:[], signs:[{x:9, y:11, text:'APPLEYARD COLLEGE. Young ladies do not leave the grounds without the Headmistress’s key.'}],
  warps:[...vw(2, [10, 11], 'hall', [10, 11], 12), ...vw(13, [10, 11], 'road', [10, 11], 1, 'gate')]},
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
  warps:[{x:10, y:13, to:'climb', tx:10, ty:1}]}
};
if (typeof module !== 'undefined') module.exports = MAPS;
