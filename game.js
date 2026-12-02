// Appleyard College quest: tiny top-down RPG, no dependencies. Art and sound are generated in code (no copyrighted assets).
const T = 16, W = 20, H = 14, cv = document.getElementById('c'), g = cv.getContext('2d');
const box = document.getElementById('box'), hud = document.getElementById('hud'), jr = document.getElementById('journal');
const SOLID = 'TRBWCK', STUDENTS = ['Miranda', 'Marion', 'Irma', 'Edith'], WALKABLE = 'GPFH';
const BASE = {easy: 6, normal: 4, hard: 3}, DIFFS = ['easy', 'normal', 'hard'];
const ITEMS = {potion: ['Heart potion', 30], hint: ['Hint scroll', 20], skip: ['Skip token', 40]};
const CATS = {'picnic-who': 'Picnic: who said it', 'picnic-theme': 'Picnic: themes', 'lottery-story': 'Lottery: which story', 'lottery-theme': 'Lottery: themes',
 technique: 'Techniques', 'technique-sa': 'Techniques (in your own words)', vocab: 'Analytical vocabulary'};
const save = Object.assign({beaten: [], xp: 0, opened: [], cur: 'grounds', ended: false, items: {potion: 0, hint: 0, skip: 0}, tips: [], learned: {}, wrong: {}, diff: 'normal', mute: false},
 JSON.parse(localStorage.getItem('appleyard-quest') || '{}'));
if (!MAPS[save.cur]) save.cur = 'grounds';
const store = () => localStorage.setItem('appleyard-quest', JSON.stringify(save));
const has = id => save.beaten.includes(id);
const unlocked = {gate: () => has('Mrs Appleyard')};
const MAPS_CHESTS = {}; Object.values(MAPS).forEach(m => (m.chests || []).forEach(c => MAPS_CHESTS[c.id] = c));
const maxHearts = () => BASE[save.diff] + save.opened.filter(id => MAPS_CHESTS[id] && MAPS_CHESTS[id].type == 'heart').length;
let cur = save.cur, mode = 'walk', flash = 0, cheat = false, typed = '';
const p = {x: 10, y: 11, dir: 'up'};
if (cur != 'grounds') { p.x = save.x ?? 10; p.y = save.y ?? 12; }
const M = () => MAPS[cur];

// ---- sound (WebAudio, started on first key/click) ----
let ac = null, beat = 0;
function tone(f, d = 0.08, type = 'square', v = 0.05, when = 0) {
 if (!ac || save.mute) return;
 const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime + when;
 o.type = type; o.frequency.value = f; gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
 o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + d);
}
const sfx = {
 step: () => tone(90, 0.03, 'triangle', 0.03), ok: () => { tone(660, 0.08); tone(880, 0.12, 'square', 0.05, 0.08); }, bad: () => tone(180, 0.3, 'sawtooth', 0.06),
 chest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'square', 0.05, i * 0.09)), warp: () => tone(330, 0.2, 'triangle', 0.06),
 win: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.15, 'square', 0.05, i * 0.1))};
const TUNE = [220, 262, 330, 262, 196, 247, 294, 247];
function audioStart() {
 if (ac) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
 setInterval(() => { tone(TUNE[beat++ % 8] * (cur == 'summit' ? 2 : 1), 0.4, 'triangle', 0.025); }, 450);
}

// ---- drawing ----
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
 if (ch == 'K') { px(X, Y, T, T, '#5a3a24'); for (let i = 0; i < 3; i++) px(X + 1, Y + 2 + i * 5, 14, 3, ['#a03a3a', '#3a5aa0', '#3a8a4a'][(i + x) % 3]); }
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
  if (!n.talk && !n.shop && !n.boss && !has(n.id)) { px(n.x * T + 6, n.y * T - 8, 4, 5, '#e8c46a'); px(n.x * T + 7, n.y * T - 10, 2, 1, '#e8c46a'); }
 });
 person(p, p.dir);
 if (m.ending) px(m.ending.x * T + 4, m.ending.y * T + 4, 8, 8, 'rgba(255,240,180,' + (0.5 + 0.4 * Math.sin(now / 300)) + ')');
 if (flash > 0) { px(0, 0, W * T, H * T, 'rgba(0,0,0,' + flash + ')'); flash -= 0.08; }
 const i = save.items;
 hud.textContent = m.name + '   ♥' + maxHearts() + '  XP ' + save.xp + '   P' + i.potion + ' H' + i.hint + ' S' + i.skip + (cheat ? '  [CHEAT]' : '');
 requestAnimationFrame(draw);
}
const blink = cls => { cv.classList.add(cls); setTimeout(() => cv.classList.remove(cls), 280); };

// ---- world ----
const objAt = (x, y) => {
 const m = M();
 return m.npcs.filter(visible).find(n => n.x == x && n.y == y) || m.chests.find(c => c.x == x && c.y == y) || m.signs.find(s => s.x == x && s.y == y);
};
setInterval(() => {
 if (mode != 'walk') return;
 const m = M();
 m.npcs.filter(n => n.wander).forEach(n => {
  n.hx ??= n.x; n.hy ??= n.y;
  const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0], [0, 0]][Math.floor(Math.random() * 6)], nx = n.x + dx, ny = n.y + dy;
  if (Math.abs(nx - n.hx) > 3 || Math.abs(ny - n.hy) > 3 || !m.rows[ny] || !WALKABLE.includes(m.rows[ny][nx])) return;
  if ((nx == p.x && ny == p.y) || objAt(nx, ny) || m.warps.some(w => w.x == nx && w.y == ny)) return;
  n.x = nx; n.y = ny;
 });
}, 700);
const dv = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
function go(to, tx, ty) { cur = to; p.x = tx; p.y = ty; save.cur = cur; save.x = tx; save.y = ty; store(); flash = 1; sfx.warp(); }
function move(d) {
 if (mode != 'walk') return; p.dir = d;
 const m = M(), nx = p.x + dv[d][0], ny = p.y + dv[d][1];
 if (nx < 0 || ny < 0 || nx >= W || ny >= H || SOLID.includes(m.rows[ny][nx]) || objAt(nx, ny)) return;
 const w = m.warps.find(w => w.x == nx && w.y == ny);
 if (w && w.req && !unlocked[w.req]()) return say('Gate', ['The gate is locked. Mrs Appleyard keeps the key. Defeat the four students, then face her at the school door.']);
 p.x = nx; p.y = ny; sfx.step();
 if (w) go(w.to, w.tx, w.ty);
 else if (m.ending && nx == m.ending.x && ny == m.ending.y) ending();
}
function act() {
 if (mode != 'walk') return;
 const o = objAt(p.x + dv[p.dir][0], p.y + dv[p.dir][1]); if (!o) return;
 if (o.text && !o.id) return say('Sign', [o.text]);
 if (o.type) return openChest(o);
 const name = o.name || o.id;
 if (o.shop) return shop();
 if (o.talk) return say(name, o.talk);
 if (o.boss && !STUDENTS.every(has)) return say(name, ['"Girls who have not mastered their lessons do not see me. Come back when you have spoken to every student."']);
 const lines = o.boss ? ['"So you think you know this school. Prove it. Five questions, on everything."']
  : o.block ? ['"You cannot pass. Not until you have answered me."'] : has(o.id) ? ['"You beat me already, but another round never hurt."'] : ['"Let us see how well you have read."'];
 say(name, lines, () => battle(o));
}
function openChest(c) {
 if (save.opened.includes(c.id)) return say('Chest', ['It is empty.']);
 save.opened.push(c.id); sfx.chest();
 if (c.type == 'xp') save.xp += 40;
 if (c.type == 'item') save.items[c.item]++;
 if (c.type == 'tip' && !save.tips.includes(c.text)) save.tips.push(c.text);
 store();
 say('Chest', ['You found ' + (c.type == 'tip' ? 'a study tip (saved to your journal): ' : '') + c.text + (c.type == 'xp' ? ' (+40 XP)' : '')]);
}

// ---- dialogue ----
function show(html) { box.innerHTML = html; box.style.display = 'block'; }
function say(who, lines, next) {
 mode = 'talk'; let i = 0;
 const step = () => {
  if (i >= lines.length) { box.style.display = 'none'; mode = 'walk'; if (next) next(); return; }
  const line = lines[i++];
  show('<b>' + who + '</b><p id="tx"></p><button id="nx">Continue</button>');
  const tx = document.getElementById('tx'), b = document.getElementById('nx'); let k = 0;
  const fin = () => { clearInterval(timer); tx.textContent = line; k = line.length; };
  const timer = setInterval(() => { tx.textContent = line.slice(0, ++k); if (k >= line.length) fin(); }, 18);
  b.onclick = () => k < line.length ? fin() : step(); b.focus();
 };
 step();
}
function shop() {
 mode = 'talk';
 const render = msg => {
  show('<b>The Librarian</b><p>' + (msg || 'Study points buy useful things. You have ' + save.xp + ' XP.') + '</p>' +
   Object.entries(ITEMS).map(([k, [n, c]]) => '<button data-k="' + k + '">' + n + ' – ' + c + ' XP (you have ' + save.items[k] + ')</button>').join('') + '<button id="lv">Leave</button>');
  box.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => {
   const k = b.dataset.k, c = ITEMS[k][1];
   if (save.xp < c) return render('Not enough XP for that.');
   save.xp -= c; save.items[k]++; store(); sfx.chest(); render('Bought a ' + ITEMS[k][0].toLowerCase() + '.');
  });
  document.getElementById('lv').onclick = () => { box.style.display = 'none'; mode = 'walk'; };
 };
 render();
}

// ---- battle ----
const hpOf = n => n.hp || (n.boss ? 5 : 3);
function pick(n) {
 const k = hpOf(n), pool = shuffle(QUESTIONS.filter(q => !n.cats || n.cats.includes(q.cat)));
 const weak = pool.filter(q => save.wrong[q.q]), rest = pool.filter(q => !save.wrong[q.q]);
 return shuffle([...weak.slice(0, Math.ceil(k / 2)), ...rest, ...weak.slice(Math.ceil(k / 2))].slice(0, k));
}
const norm = s => s.toLowerCase().replace(/[^a-z ]/g, '');
const mark = (q, ans) => { const a = norm(ans); if (q.exact) return q.kw.some(w => a.split(' ').includes(w)); return q.kw.filter(w => a.includes(w)).length >= Math.min(2, q.kw.length); };
function battle(n) {
 if (cheat) return win(n);
 mode = 'battle'; let hp = hpOf(n), me = maxHearts(), streak = 0, hinted = false, gone = [];
 const qs = pick(n), name = n.name || n.id, missed = [];
 const top = () => '<b>' + name + '</b> ' + '♥'.repeat(hp) + ' &nbsp;|&nbsp; You ' + '♥'.repeat(me) + (streak > 1 ? ' &nbsp;|&nbsp; Streak x' + streak : '');
 const bar = () => ['potion', 'hint', 'skip'].filter(k => save.items[k] > 0 && !(k == 'hint' && save.diff == 'hard'))
  .map(k => '<button class="it" data-it="' + k + '">' + ITEMS[k][0] + ' (' + save.items[k] + ')</button>').join('');
 const right = (q, free) => {
  sfx.ok(); blink('hit'); hp--; streak++; if (!free) { save.xp += 10 + (streak >= 3 ? 5 : 0); save.learned[q.q] = 1; if (save.wrong[q.q] && --save.wrong[q.q] <= 0) delete save.wrong[q.q]; } store(); hinted = false; gone = []; ask();
 };
 const wrong = q => { sfx.bad(); blink('shake'); me--; streak = 0; missed.push(q); save.wrong[q.q] = (save.wrong[q.q] || 0) + 1; store(); hinted = false; gone = []; };
 const useItem = (k, q) => {
  save.items[k]--; store();
  if (k == 'potion') me = Math.min(maxHearts(), me + 1);
  if (k == 'hint') { hinted = true; if (q.t == 'mc') gone = shuffle(q.o).slice(0, 2); }
  if (k == 'skip') return right(q, true);
  render(q);
 };
 const render = q => {
  const bind = () => box.querySelectorAll('button.it').forEach(b => b.onclick = () => useItem(b.dataset.it, q));
  if (q.t == 'mc') {
   const opts = (q.shuf ??= shuffle([q.a, ...q.o])).filter(o => !gone.includes(o));
   show(top() + '<p>' + q.q + '</p>' + opts.map(o => '<button class="o">' + o + '</button>').join('') + '<div>' + bar() + '</div>');
   box.querySelectorAll('button.o').forEach(b => b.onclick = () => b.textContent == q.a ? right(q) : (wrong(q), say('Not quite', ['The answer was: ' + q.a], () => { mode = 'battle'; ask(); })));
  } else {
   show(top() + '<p>' + q.q + '</p>' + (hinted ? '<p><i>Hint: ' + (q.exact ? 'one answer starts with "' + q.kw[0][0] + '".' : 'try using the word "' + q.kw[0] + '…".') + '</i></p>' : '') +
    '<input id="sa" style="width:100%;padding:8px;font:inherit" autocomplete="off"><button id="go" class="o">Answer</button><div>' + bar() + '</div>');
   const inp = document.getElementById('sa'); inp.focus();
   const check = () => {
    const ok = mark(q, inp.value);
    show(top() + '<p>' + (ok ? 'Good answer.' : 'Not quite.') + ' Model answer: ' + q.a + '</p><button id="a">' + (ok ? 'Strike!' : 'Continue') + '</button>' + (ok ? '' : '<button id="b">Mine was right too</button>'));
    document.getElementById('a').onclick = () => { if (ok) right(q); else { wrong(q); ask(); } };
    const b = document.getElementById('b'); if (b) b.onclick = () => right(q);
   };
   document.getElementById('go').onclick = check; inp.onkeydown = e => { if (e.key == 'Enter') check(); e.stopPropagation(); };
  }
  bind();
 };
 const ask = () => {
  if (hp <= 0) return win(n);
  if (me <= 0) return faint(n, missed);
  render(qs[hp - 1]);
 };
 ask();
}
function faint(n, missed) {
 const list = missed.slice(0, 6).map(q => '<li>' + q.q + '<br><b>' + q.a + '</b></li>').join('');
 show('<b>You are out of strength.</b><p>Review what you missed, then try again.</p><ul>' + list + '</ul><button id="re">Rematch</button><button id="lv">Walk away</button>');
 document.getElementById('re').onclick = () => battle(n);
 document.getElementById('lv').onclick = () => { box.style.display = 'none'; mode = 'walk'; };
}
function win(n) {
 if (!has(n.id)) save.beaten.push(n.id); save.xp += 50; store(); mode = 'walk'; box.style.display = 'none'; sfx.win();
 say(n.name || n.id, [n.boss ? '"Very well. Here is the key to the gate. Do not go near the Rock, girls never come back from it." The gate to the Bush Track is now open.'
  : n.block ? '"Go on, then. The way is clear."' : '"Well done. Go and find the others."']);
}
function ending() {
 mode = 'talk'; save.ended = true; save.xp += 200; store(); sfx.win();
 say('The Summit', ['You reach the top of the Rock. The air is still. Somewhere below, a watch has stopped.',
  'A voice, or the wind: ‘Everything begins and ends at exactly the right time and place.’',
  'There is no sign of the girls. You came to prove you knew the story. The Rock does not care.',
  'THE END. You collected ' + save.opened.length + ' chests, defeated ' + save.beaten.length + ' opponents and earned ' + save.xp + ' XP. Walk back down to keep exploring.']);
}

// ---- journal ----
function journal() {
 if (mode == 'journal') { jr.style.display = 'none'; mode = 'walk'; return; }
 if (mode != 'walk') return;
 mode = 'journal';
 const got = QUESTIONS.filter(q => save.learned[q.q]), pct = Math.round(100 * got.length / QUESTIONS.length);
 const strip = s => s.replace(/^(Which term matches this definition\? |Who said: |Which story is this from\? |Which theme in .*? does this quote best support\? )/, '');
 const by = {}; got.forEach(q => (by[q.cat] ??= []).push(q));
 jr.innerHTML = '<button id="jx">Close (J)</button><h2>Journal: ' + got.length + ' of ' + QUESTIONS.length + ' answers learned (' + pct + '%)</h2>' +
  '<p>Every question you answer correctly is saved here for revision.</p>' +
  (save.tips.length ? '<h2>Study tips</h2><ul>' + save.tips.map(t => '<li>' + t + '</li>').join('') + '</ul>' : '') +
  Object.entries(by).map(([c, qs]) => '<h2>' + (CATS[c] || c) + ' (' + qs.length + ')</h2><ul>' + qs.map(q => '<li>' + strip(q.q) + ' <b>→ ' + q.a + '</b></li>').join('') + '</ul>').join('') +
  (got.length ? '' : '<p>Nothing yet. Win some battles!</p>');
 jr.style.display = 'block'; document.getElementById('jx').onclick = journal;
}

// ---- controls ----
const syncBar = () => { document.getElementById('bm').textContent = 'Sound: ' + (save.mute ? 'off' : 'on'); document.getElementById('bd').textContent = 'Mode: ' + save.diff[0].toUpperCase() + save.diff.slice(1); };
document.getElementById('bj').onclick = journal;
document.getElementById('bm').onclick = () => { save.mute = !save.mute; store(); syncBar(); };
document.getElementById('bd').onclick = () => { if (mode != 'walk') return; save.diff = DIFFS[(DIFFS.indexOf(save.diff) + 1) % 3]; store(); syncBar(); say('Mode', ['Mode set to ' + save.diff + '. You start battles with ' + maxHearts() + ' hearts.']); };
syncBar();
addEventListener('pointerdown', audioStart);
addEventListener('keydown', e => {
 audioStart();
 if (e.target.tagName == 'INPUT') return;
 if (e.key == 'j' || e.key == 'J' || (e.key == 'Escape' && mode == 'journal')) return journal();
 if (mode == 'walk' && e.key.length == 1) { typed = (typed + e.key.toLowerCase()).slice(-8); if (typed == 'xyzzyxyz') { cheat = !cheat; typed = ''; } }
 const m = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'}[e.key];
 if (m) { e.preventDefault(); move(m); } else if (e.key == ' ' || (e.key == 'Enter' && mode == 'walk')) { if (mode == 'walk') { e.preventDefault(); act(); } }
});
document.querySelectorAll('#pad button').forEach(b => b.onclick = () => b.dataset.k == 'act' ? act() : move(b.dataset.k));
requestAnimationFrame(draw);
