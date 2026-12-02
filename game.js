// Appleyard College quest: tiny top-down RPG, no dependencies. Art is drawn in code (no copyrighted assets).
const T = 16, W = 20, H = 14, cv = document.getElementById('c'), g = cv.getContext('2d');
const box = document.getElementById('box'), hud = document.getElementById('hud');
const SOLID = 'TRBWCK', STUDENTS = ['Miranda', 'Marion', 'Irma', 'Edith'];
const save = Object.assign({beaten: [], xp: 0, opened: [], cur: 'grounds', ended: false}, JSON.parse(localStorage.getItem('appleyard-quest') || '{}'));
if (!MAPS[save.cur]) save.cur = 'grounds';
const store = () => localStorage.setItem('appleyard-quest', JSON.stringify(save));
const has = id => save.beaten.includes(id);
const unlocked = {gate: () => has('Mrs Appleyard')};
const maxHearts = () => 4 + save.opened.filter(id => MAPS_CHESTS[id] && MAPS_CHESTS[id].type == 'heart').length;
const MAPS_CHESTS = {}; Object.values(MAPS).forEach(m => (m.chests || []).forEach(c => MAPS_CHESTS[c.id] = c));
let cur = save.cur, mode = 'walk', flash = 0;
const p = {x: 10, y: 11, dir: 'up'};
if (cur != 'grounds' && save.x != null) { p.x = save.x; p.y = save.y; } else if (cur != 'grounds') [p.x, p.y] = [10, 12];
const M = () => MAPS[cur];

const shuffle = a => a.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function tile(ch, x, y, now) {
 const X = x * T, Y = y * T, s = (x * 7 + y * 13) % 5;
 px(X, Y, T, T, '#5aa34a');
 if (s == 0) px(X + 3, Y + 4, 2, 2, '#4b8f3d'); if (s == 2) px(X + 10, Y + 9, 2, 2, '#4b8f3d');
 if (ch == 'P') { px(X, Y, T, T, '#d8b878'); px(X + 4, Y + 5, 2, 2, '#c4a266'); px(X + 11, Y + 11, 2, 2, '#c4a266'); }
 if (ch == 'T') { px(X, Y, T, T, '#2f6b2a'); px(X + 2, Y + 2, 12, 9, '#3f8a38'); px(X + 6, Y + 11, 4, 5, '#6b4a2a'); }
 if (ch == 'R') { px(X, Y, T, T, '#8a8a92'); px(X + 1, Y + 2, 14, 10, '#a8a8b0'); px(X + 4, Y + 5, 3, 2, '#7a7a82'); }
 if (ch == 'B') { px(X, Y, T, T, '#b86a50'); px(X, Y + 12, T, 4, '#8a4a38'); px(X + 3, Y + 3, 4, 5, '#f4e9c8'); px(X + 10, Y + 3, 4, 5, '#f4e9c8'); }
 if (ch == 'D') { px(X, Y, T, T, '#b86a50'); px(X + 2, Y + 2, 12, 14, '#5a3a24'); px(X + 11, Y + 9, 2, 2, '#e8c46a'); }
 if (ch == 'F') { px(X + 6, Y + 6, 4, 4, '#e86a8a'); px(X + 7, Y + 7, 2, 2, '#ffd84a'); }
 if (ch == 'W') { px(X, Y, T, T, '#3a7fc4'); const o = Math.floor(now / 400 + x) % 2 * 4; px(X + 2 + o, Y + 5, 5, 1, '#8ec4f0'); px(X + 8 - o, Y + 11, 5, 1, '#8ec4f0'); }
 if (ch == 'b') { px(X, Y, T, T, '#3a7fc4'); px(X + 2, Y, 12, T, '#9a6a3a'); for (let i = 0; i < T; i += 4) px(X + 2, Y + i, 12, 1, '#6b4a2a'); }
 if (ch == 'S') { px(X, Y, T, T, '#b8b0a0'); px(X + 2, Y + 3, 5, 4, '#a8a090'); px(X + 9, Y + 9, 5, 4, '#a8a090'); }
 if (ch == 'C') { px(X, Y, T, T, '#6a5a50'); px(X, Y, T, 3, '#8a7a6a'); px(X + 3, Y + 6, 4, 2, '#4a3a34'); px(X + 9, Y + 11, 5, 2, '#4a3a34'); }
 if (ch == 'U') { px(X, Y, T, T, '#b8b0a0'); for (let i = 0; i < T; i += 4) px(X + 1, Y + i, 14, 2, '#8a8478'); }
 if (ch == 'H') { px(X, Y, T, T, '#b8844a'); px(X, Y + 15, T, 1, '#8a5a30'); px(X + 7, Y, 1, T, '#9a6a38'); }
 if (ch == 'K') { px(X, Y, T, T, '#5a3a24'); for (let i = 0; i < 3; i++) { px(X + 1, Y + 2 + i * 5, 14, 3, ['#a03a3a', '#3a5aa0', '#3a8a4a'][(i + x) % 3]); } }
 if (ch == 'r') { px(X, Y, T, T, '#9a2f3a'); px(X + 1, Y + 1, 14, 14, '#b84050'); }
 if (ch == 'M') { px(X, Y, T, T, '#d8d0c0'); px(X + 3, Y + 4, 4, 3, '#c8c0b0'); px(X + 10, Y + 10, 4, 3, '#c8c0b0'); }
}
function person(o, dir) {
 const X = o.x * T, Y = o.y * T - 2;
 px(X + 4, Y + 14, 8, 2, 'rgba(0,0,0,.25)'); px(X + 4, Y + 8, 8, 7, o.c); px(X + 5, Y + 2, 6, 6, '#f0c8a0');
 px(X + 4, Y + 1, 8, 3, o.hair); px(X + 4, Y + 3, 1, 5, o.hair); px(X + 11, Y + 3, 1, 5, o.hair);
 if (dir != 'up') { px(X + 6, Y + 5, 1, 1, '#222'); px(X + 9, Y + 5, 1, 1, '#222'); }
 if (o.boss) px(X + 4, Y + 8, 8, 2, '#fff');
}
function chest(c) {
 const X = c.x * T, Y = c.y * T, open = save.opened.includes(c.id);
 px(X + 2, Y + 7, 12, 8, '#8a4a20'); px(X + 2, Y + 7, 12, 2, '#a85a28'); px(X + 2, Y + 11, 12, 1, '#5a2e12');
 if (open) { px(X + 2, Y + 3, 12, 4, '#6a3818'); px(X + 4, Y + 5, 8, 2, '#222'); } else { px(X + 2, Y + 3, 12, 4, '#a85a28'); px(X + 7, Y + 7, 2, 3, '#e8c46a'); }
}
function sign(s) { const X = s.x * T, Y = s.y * T; px(X + 7, Y + 9, 2, 6, '#6b4a2a'); px(X + 2, Y + 3, 12, 7, '#c89a5a'); px(X + 4, Y + 5, 8, 1, '#6b4a2a'); px(X + 4, Y + 7, 6, 1, '#6b4a2a'); }
const visible = n => !(n.block && (has(n.id) || cheat));
function draw(now) {
 const m = M();
 m.rows.forEach((r, y) => [...r].forEach((ch, x) => tile(ch, x, y, now)));
 m.signs.forEach(sign); m.chests.forEach(chest);
 m.npcs.filter(visible).forEach(n => {
  person(n, 'down');
  if (!has(n.id) && !n.boss) { px(n.x * T + 6, n.y * T - 8, 4, 5, '#e8c46a'); px(n.x * T + 7, n.y * T - 10, 2, 1, '#e8c46a'); }
 });
 person(p, p.dir);
 if (m.ending) { px(m.ending.x * T + 4, m.ending.y * T + 4, 8, 8, 'rgba(255,240,180,' + (0.5 + 0.4 * Math.sin(now / 300)) + ')'); }
 if (flash > 0) { px(0, 0, W * T, H * T, 'rgba(0,0,0,' + flash + ')'); flash -= 0.08; }
 hud.textContent = m.name + '   ♥ ' + maxHearts() + '   XP ' + save.xp + (cheat ? '   [CHEAT ON]' : '');
 requestAnimationFrame(draw);
}
const objAt = (x, y) => {
 const m = M();
 return m.npcs.filter(visible).find(n => n.x == x && n.y == y) || m.chests.find(c => c.x == x && c.y == y) || m.signs.find(s => s.x == x && s.y == y);
};
const dv = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
function go(to, tx, ty) { cur = to; p.x = tx; p.y = ty; save.cur = cur; save.x = tx; save.y = ty; store(); flash = 1; }
function move(d) {
 if (mode != 'walk') return; p.dir = d;
 const m = M(), nx = p.x + dv[d][0], ny = p.y + dv[d][1];
 if (nx < 0 || ny < 0 || nx >= W || ny >= H || SOLID.includes(m.rows[ny][nx]) || objAt(nx, ny)) return;
 const w = m.warps.find(w => w.x == nx && w.y == ny);
 if (w && w.req && !unlocked[w.req]()) return say('Gate', ['The gate is locked. Mrs Appleyard keeps the key. Defeat the four students, then face her at the school door.']);
 p.x = nx; p.y = ny;
 if (w) go(w.to, w.tx, w.ty);
 else if (m.ending && nx == m.ending.x && ny == m.ending.y) ending();
}
function act() {
 if (mode != 'walk') return;
 const o = objAt(p.x + dv[p.dir][0], p.y + dv[p.dir][1]); if (!o) return;
 if (o.text && !o.id) return say('Sign', [o.text]);
 if (o.type) return openChest(o);
 const name = o.name || o.id;
 if (o.boss && !STUDENTS.every(has)) return say(name, ['"Girls who have not mastered their lessons do not see me. Come back when you have spoken to every student."']);
 const lines = o.boss ? ['"So you think you know this school. Prove it. Five questions, on everything."']
  : o.block ? ['"You cannot pass. Not until you have answered me."'] : has(o.id) ? ['"You beat me already, but another round never hurt."'] : ['"Let us see how well you have read."'];
 say(name, lines, () => battle(o));
}
function openChest(c) {
 if (save.opened.includes(c.id)) return say('Chest', ['It is empty.']);
 save.opened.push(c.id);
 if (c.type == 'xp') save.xp += 40;
 store();
 say('Chest', ['You found ' + (c.type == 'tip' ? 'a study tip: ' : '') + c.text + (c.type == 'xp' ? ' (+40 XP)' : '')]);
}
function show(html) { box.innerHTML = html; box.style.display = 'block'; }
function say(who, lines, next) {
 mode = 'talk'; let i = 0;
 const step = () => {
  if (i >= lines.length) { box.style.display = 'none'; mode = 'walk'; if (next) next(); return; }
  show('<b>' + who + '</b><p>' + lines[i++] + '</p><button id="nx">Continue</button>');
  const b = document.getElementById('nx'); b.onclick = step; b.focus();
 };
 step();
}
const hpOf = n => n.hp || (n.boss ? 5 : 3);
const pick = n => shuffle(QUESTIONS.filter(q => !n.cats || n.cats.includes(q.cat))).slice(0, hpOf(n));
const norm = s => s.toLowerCase().replace(/[^a-z ]/g, '');
const mark = (q, ans) => { const a = norm(ans); if (q.exact) return q.kw.some(w => a.split(' ').includes(w)); return q.kw.filter(w => a.includes(w)).length >= Math.min(2, q.kw.length); };
let cheat = false, typed = '';
function battle(n) {
 if (cheat) return win(n);
 mode = 'battle'; let hp = hpOf(n), me = maxHearts(); const qs = pick(n), name = n.name || n.id;
 const hearts = () => '<b>' + name + '</b> ' + '♥'.repeat(hp) + ' &nbsp;|&nbsp; You ' + '♥'.repeat(me);
 const result = ok => { if (ok) { hp--; save.xp += 10; } else me--; ask(); };
 const ask = () => {
  if (hp <= 0) return win(n);
  if (me <= 0) { mode = 'walk'; box.style.display = 'none'; return say('You', ['You are out of strength. Review the guide and try again.']); }
  const q = qs[hp - 1];
  if (q.t == 'mc') {
   const opts = shuffle([q.a, ...q.o]);
   show(hearts() + '<p>' + q.q + '</p>' + opts.map(o => '<button>' + o + '</button>').join(''));
   box.querySelectorAll('button').forEach(b => b.onclick = () => b.textContent == q.a ? result(true) : say('Not quite', ['The answer was: ' + q.a], () => { mode = 'battle'; result(false); }));
  } else {
   show(hearts() + '<p>' + q.q + '</p><input id="sa" style="width:100%;padding:8px;font:inherit" autocomplete="off"><button id="go">Answer</button>');
   const inp = document.getElementById('sa'); inp.focus();
   const check = () => {
    const ok = mark(q, inp.value);
    show(hearts() + '<p>' + (ok ? 'Good answer.' : 'Not quite.') + ' Model answer: ' + q.a + '</p><button id="a">' + (ok ? 'Strike!' : 'Continue') + '</button>' + (ok ? '' : '<button id="b">Mine was right too</button>'));
    document.getElementById('a').onclick = () => result(ok); const b = document.getElementById('b'); if (b) b.onclick = () => result(true);
   };
   document.getElementById('go').onclick = check; inp.onkeydown = e => { if (e.key == 'Enter') check(); e.stopPropagation(); };
  }
 };
 ask();
}
function win(n) {
 if (!has(n.id)) save.beaten.push(n.id); save.xp += 50; store(); mode = 'walk'; box.style.display = 'none';
 say(n.name || n.id, [n.boss ? '"Very well. Here is the key to the gate. Do not go near the Rock, girls never come back from it." The gate to the Bush Track is now open.'
  : n.block ? '"Go on, then. The way is clear."' : '"Well done. Go and find the others."']);
}
function ending() {
 mode = 'talk'; save.ended = true; save.xp += 200; store();
 say('The Summit', ['You reach the top of the Rock. The air is still. Somewhere below, a watch has stopped.',
  'A voice, or the wind: ‘Everything begins and ends at exactly the right time and place.’',
  'There is no sign of the girls. You came to prove you knew the story. The Rock does not care.',
  'THE END. You collected ' + save.opened.length + ' chests, defeated ' + save.beaten.length + ' opponents and earned ' + save.xp + ' XP. Walk back down to keep exploring.']);
}
addEventListener('keydown', e => {
 if (e.target.tagName == 'INPUT') return;
 if (mode == 'walk' && e.key.length == 1) { typed = (typed + e.key.toLowerCase()).slice(-8); if (typed == 'xyzzyxyz') { cheat = !cheat; typed = ''; } }
 const m = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'}[e.key];
 if (m) { e.preventDefault(); move(m); } else if (e.key == ' ' || (e.key == 'Enter' && mode == 'walk')) { if (mode == 'walk') { e.preventDefault(); act(); } }
});
document.querySelectorAll('#pad button').forEach(b => b.onclick = () => b.dataset.k == 'act' ? act() : move(b.dataset.k));
requestAnimationFrame(draw);
