// Appleyard College quest: tiny top-down RPG, no dependencies. Art is drawn in code (no copyrighted assets).
const T = 16, W = 20, H = 14, cv = document.getElementById('c'), g = cv.getContext('2d');
const box = document.getElementById('box'), hud = document.getElementById('hud');
// map: G grass, P path, T tree, R rock, B building wall, D door, F flower
const MAP = [
 'TTTTTTTTTTTTTTTTTTTT',
 'TGGGGGGGBBBBBBGGGGGT',
 'TGGFGGGGBBDDBBGGFGGT',
 'TGGGGGGGGPPPGGGGGGGT',
 'TGGGGGGGGPPPGGGFGGGT',
 'TGFGGGGGPPPPPPGGGGGT',
 'TGGGGGGGPGGGGPGGGGGT',
 'TPPPPPPPPGGGGPPPPPPT',
 'TGGGGGGGPGGGGPGGGGGT',
 'TGGFGGGGPGGGGPGGFGGT',
 'TGGGGGGGPPPPPPGGGGGT',
 'TGGGGGGGGGPPGGGGGGGT',
 'TRRRRRRRRRPPRRRRRRRT',
 'TTTTTTTTTTTTTTTTTTTT'];
const SOLID = 'TRB';
const NPCS = [
 {n:'Miranda', cats:['picnic-who'], x:3, y:4, c:'#f4e9c8', hair:'#e8c46a'}, {n:'Marion', cats:['technique','technique-sa'], x:16, y:4, c:'#e8d8f0', hair:'#3a2a1a'},
 {n:'Irma', cats:['lottery-story','lottery-theme'], x:3, y:9, c:'#f0d0d0', hair:'#a0522d'}, {n:'Edith', cats:['picnic-theme','vocab','technique-sa'], x:16, y:9, c:'#d8f0d8', hair:'#7a4a2a'}];
const BOSS = {n:'Mrs Appleyard', x:10, y:3, c:'#222', hair:'#bbb', boss:true};
const save = Object.assign({beaten:[], xp:0}, JSON.parse(localStorage.getItem('appleyard-quest') || '{}'));
const store = () => localStorage.setItem('appleyard-quest', JSON.stringify(save));
const p = {x:10, y:11, dir:'up'};
let mode = 'walk', t0 = 0;

const shuffle = a => a.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function tile(ch, x, y) {
 const X = x * T, Y = y * T, s = (x * 7 + y * 13) % 5;
 px(X, Y, T, T, '#5aa34a');
 if (s == 0) px(X + 3, Y + 4, 2, 2, '#4b8f3d'); if (s == 2) px(X + 10, Y + 9, 2, 2, '#4b8f3d');
 if (ch == 'P') { px(X, Y, T, T, '#d8b878'); px(X + 4, Y + 5, 2, 2, '#c4a266'); px(X + 11, Y + 11, 2, 2, '#c4a266'); }
 if (ch == 'T') { px(X, Y, T, T, '#2f6b2a'); px(X + 2, Y + 2, 12, 9, '#3f8a38'); px(X + 6, Y + 11, 4, 5, '#6b4a2a'); }
 if (ch == 'R') { px(X, Y, T, T, '#8a8a92'); px(X + 1, Y + 2, 14, 10, '#a8a8b0'); px(X + 4, Y + 5, 3, 2, '#7a7a82'); }
 if (ch == 'B') { px(X, Y, T, T, '#b86a50'); px(X, Y + 12, T, 4, '#8a4a38'); px(X + 3, Y + 3, 4, 5, '#f4e9c8'); px(X + 10, Y + 3, 4, 5, '#f4e9c8'); }
 if (ch == 'D') { px(X, Y, T, T, '#b86a50'); px(X + 2, Y + 2, 12, 14, '#5a3a24'); px(X + 11, Y + 9, 2, 2, '#e8c46a'); }
 if (ch == 'F') { px(X + 6, Y + 6, 4, 4, '#e86a8a'); px(X + 7, Y + 7, 2, 2, '#ffd84a'); }
}
function person(o, dir) {
 const X = o.x * T, Y = o.y * T - 2;
 px(X + 4, Y + 14, 8, 2, 'rgba(0,0,0,.25)'); px(X + 4, Y + 8, 8, 7, o.c); px(X + 5, Y + 2, 6, 6, '#f0c8a0');
 px(X + 4, Y + 1, 8, 3, o.hair); px(X + 4, Y + 3, 1, 5, o.hair); px(X + 11, Y + 3, 1, 5, o.hair);
 if (dir != 'up') { px(X + 6, Y + 5, 1, 1, '#222'); px(X + 9, Y + 5, 1, 1, '#222'); }
 if (o.boss) px(X + 4, Y + 8, 8, 2, '#fff');
}
function draw(now) {
 MAP.forEach((r, y) => [...r].forEach((ch, x) => tile(ch, x, y)));
 NPCS.forEach(n => { person(n, 'down'); if (!save.beaten.includes(n.n)) { px(n.x * T + 6, n.y * T - 8, 4, 5, '#e8c46a'); px(n.x * T + 7, n.y * T - 10, 2, 1, '#e8c46a'); } });
 person(BOSS, 'down'); person(p, p.dir);
 hud.textContent = 'Defeated ' + save.beaten.length + '/' + NPCS.length + (save.beaten.length == NPCS.length ? '  -  Mrs Appleyard awaits' : '') + '   XP ' + save.xp;
 requestAnimationFrame(draw);
}
const at = (x, y) => [...NPCS, BOSS].find(n => n.x == x && n.y == y);
const dv = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]};
function move(d) {
 if (mode != 'walk') return; p.dir = d;
 const nx = p.x + dv[d][0], ny = p.y + dv[d][1];
 if (nx < 0 || ny < 0 || nx >= W || ny >= H || SOLID.includes(MAP[ny][nx]) || at(nx, ny)) return;
 p.x = nx; p.y = ny;
}
function act() {
 if (mode != 'walk') return;
 const n = at(p.x + dv[p.dir][0], p.y + dv[p.dir][1]); if (!n) return;
 if (n.boss && save.beaten.length < NPCS.length) return say(n.n, ['"Girls who have not mastered their lessons do not see me. Come back when you have spoken to every student."']);
 const done = save.beaten.includes(n.n);
 say(n.n, [n.boss ? '"So you think you know this school. Prove it. Five questions, on everything."' : done ? '"You beat me already, but another round never hurt."' : '"Let us see how well you have read."'], () => battle(n));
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
const pick = n => { const pool = QUESTIONS.filter(q => !n.cats || n.cats.includes(q.cat)); return shuffle(pool).slice(0, n.boss ? 5 : 3); };
const norm = s => s.toLowerCase().replace(/[^a-z ]/g, '');
const mark = (q, ans) => { const a = norm(ans); if (q.exact) return q.kw.some(w => a.split(' ').includes(w)); return q.kw.filter(w => a.includes(w)).length >= Math.min(2, q.kw.length); };
function battle(n) {
 mode = 'battle'; let hp = n.boss ? 5 : 3, me = 4; const qs = pick(n);
 const hearts = () => '<b>' + n.n + '</b> ' + '♥'.repeat(hp) + ' &nbsp;|&nbsp; You ' + '♥'.repeat(me);
 const result = (ok, ans) => { if (ok) { hp--; save.xp += 10; } else me--; ask(); };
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
   const go = () => {
    const ok = mark(q, inp.value);
    show(hearts() + '<p>' + (ok ? 'Good answer.' : 'Not quite.') + ' Model answer: ' + q.a + '</p><button id="a">' + (ok ? 'Strike!' : 'Continue') + '</button>' + (ok ? '' : '<button id="b">Mine was right too</button>'));
    document.getElementById('a').onclick = () => result(ok); const b = document.getElementById('b'); if (b) b.onclick = () => result(true);
   };
   document.getElementById('go').onclick = go; inp.onkeydown = e => { if (e.key == 'Enter') go(); e.stopPropagation(); };
  }
 };
 ask();
}
function win(n) {
 if (!save.beaten.includes(n.n)) save.beaten.push(n.n); save.xp += 50; store(); mode = 'walk'; box.style.display = 'none';
 say(n.n, [n.boss ? 'You have mastered the quotes of Appleyard College. Next: themes and techniques (coming soon).' : '"Well done. Go and find the others."']);
}
addEventListener('keydown', e => {
 if (e.target.tagName == 'INPUT') return;
 const m = {ArrowUp:'up', w:'up', ArrowDown:'down', s:'down', ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right'}[e.key];
 if (m) { e.preventDefault(); move(m); } else if (e.key == ' ' || (e.key == 'Enter' && mode == 'walk')) { if (mode == 'walk') { e.preventDefault(); act(); } }
});
document.querySelectorAll('#pad button').forEach(b => b.onclick = () => b.dataset.k == 'act' ? act() : move(b.dataset.k));
draw();
