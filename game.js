// Appleyard College quest: tiny top-down RPG, no dependencies. Art and sound are generated in code (no copyrighted assets).
const T = 16, W = 20, H = 14, cv = document.getElementById('c'), g = cv.getContext('2d');
const S = cv.width / 320; // internal resolution multiplier: pixel art stays crisp, text renders sharp
const box = document.getElementById('box'), hud = document.getElementById('hud'), jr = document.getElementById('journal');
const SOLID = 'TRBWCKZ', STUDENTS = ['Miranda', 'Marion', 'Irma', 'Edith'], WALKABLE = 'GPFHS', BOYS = ['Bobby', 'Harry', 'Dickie'];
const STAGES = {1: {start: ['grounds', 10, 11], title: 'STAGE 1 · APPLEYARD COLLEGE · ST VALENTINE’S DAY, 1900'},
 2: {start: ['sq1', 10, 11], title: 'STAGE 2 · THE LOTTERY · JUNE 27TH'}};
const BASE = {easy: 6, normal: 4, hard: 3}, DIFFS = ['easy', 'normal', 'hard'];
const ITEMS = {potion: ['Heart potion', 30, 'restores 2 HP in a duel'], hint: ['Hint scroll', 20, 'narrows down a question'], skip: ['Skip token', 40, 'passes a question'],
 tonic: ['Stamina tonic', 35, 'restores 3 SP in a duel'], shield: ['Shield charm', 60, 'blocks one enemy attack in a duel'], sharpen: ['Sharp pencil', 50, 'your next strike deals +2 damage'], revive: ['Revive charm', 120, 'rise again with half HP if you fall in a duel']};
const UPGRADES = {sp: ['Bigger satchel', '+1 max SP in duels', [120, 240, 360]], hp: ['Padded blazer', '+2 max HP in duels', [150, 300, 450]], power: ['Sharpened nib', '+1 Power Strike damage', [200, 400]]};
const CATS = {'picnic-who': 'Picnic: who said it', 'picnic-theme': 'Picnic: themes', 'lottery-story': 'Lottery: which story', 'lottery-theme': 'Lottery: themes',
 technique: 'Techniques', 'technique-sa': 'Techniques (in your own words)', vocab: 'Analytical vocabulary',
 'lottery-plot': 'The Lottery: plot and characters', 'lottery-sa': 'The Lottery: in your own words',
 jackson: 'Jackson stories: plot and analysis', 'jackson-sa': 'Jackson stories: in your own words'};
// Saving must never crash the game: storage can be blocked (private mode, locked-down school browsers) or hold a corrupt save.
const KEY = 'appleyard-quest';
let saveOK = true;
const loadSave = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v == 'object' && !Array.isArray(v) ? v : {}; } catch (e) { saveOK = false; return {}; } };
const save = Object.assign({beaten: [], xp: 0, opened: [], cur: 'grounds', ended: false, items: {}, tips: [], learned: {}, wrong: {}, stats: {}, flags: {}, visited: {}, claimed: {}, up: {}, diff: 'normal', mute: false}, loadSave());
['beaten', 'opened', 'tips'].forEach(k => { if (!Array.isArray(save[k])) save[k] = []; });
['items', 'learned', 'wrong', 'stats', 'flags', 'visited', 'claimed', 'up'].forEach(k => { if (!save[k] || typeof save[k] != 'object' || Array.isArray(save[k])) save[k] = {}; });
Object.keys(ITEMS).forEach(k => { if (!(save.items[k] >= 0)) save.items[k] = 0; });
['streak', 'flawless', 'noItem'].forEach(k => { if (!(save.stats[k] >= 0)) save.stats[k] = 0; });
['sp', 'hp', 'power'].forEach(k => { if (!(save.up[k] >= 0)) save.up[k] = 0; });
if (!BASE[save.diff]) save.diff = 'normal';
if (typeof save.xp != 'number' || save.xp < 0) save.xp = 0;
if (!MAPS[save.cur]) save.cur = 'grounds';
save.visited[save.cur] = 1;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { saveOK = false; } };
const has = id => save.beaten.includes(id);
const unlocked = {gate: () => has('Mrs Appleyard'), boys: () => BOYS.every(has)};
const MAPS_CHESTS = {}; Object.values(MAPS).forEach(m => (m.chests || []).forEach(c => MAPS_CHESTS[c.id] = c));
const maxHearts = () => BASE[save.diff] + save.opened.filter(id => MAPS_CHESTS[id] && MAPS_CHESTS[id].type == 'heart').length;
let cur = save.cur, mode = 'walk', flash = 0, cheat = false, typed = '';
const p = {x: 10, y: 11, dir: 'up', ox: 0, oy: 0, step: 0};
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
const nb = (x, y) => (M().rows[y] || '')[x] || ' ';
const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
let banner = {text: '', t: 999}, bannerFor = '', B = null, qtick = 0;
const notified = {};

function tile(ch, x, y, now) {
 const X = x * T, Y = y * T, h = hash(x, y), m = M(), inside = m.rows.some(r => r.includes('H'));
 // grass base with tufts (also sits under most objects)
 px(X, Y, T, T, '#5db04a');
 const tx = h % 11 + 2, ty = (h >> 4) % 9 + 3;
 px(X + tx, Y + ty, 1, 2, '#3f8c35'); px(X + tx + 1, Y + ty + 1, 1, 1, '#3f8c35'); px(X + tx - 1, Y + ty + 1, 1, 1, '#3f8c35');
 if (h % 5 == 0) px(X + (h >> 8) % 12 + 2, Y + (h >> 6) % 12 + 2, 2, 1, '#74c45e');
 if (ch == 'P') {
  px(X, Y, T, T, '#dcc08a');
  if (!'PD'.includes(nb(x, y - 1))) px(X, Y, T, 2, '#b8996a'); if (!'PD'.includes(nb(x, y + 1))) px(X, Y + 14, T, 2, '#b8996a');
  if (!'PD'.includes(nb(x - 1, y))) px(X, Y, 2, T, '#b8996a'); if (!'PD'.includes(nb(x + 1, y))) px(X + 14, Y, 2, T, '#b8996a');
  px(X + 4 + h % 3, Y + 5, 2, 1, '#c4a266'); px(X + 10, Y + 10 + h % 3, 2, 2, '#c4a266'); px(X + 7, Y + 7, 1, 1, '#efd9a8');
 }
 if (ch == 'S') {
  const st2 = m.stage == 2;
  px(X, Y, T, T, st2 ? '#cfc6b0' : '#bdb5a5'); px(X, Y + 7, T, 1, st2 ? '#a89f8a' : '#9a9282'); px(X, Y + 15, T, 1, st2 ? '#a89f8a' : '#9a9282');
  px(X + (y % 2 ? 4 : 8), Y, 1, 8, st2 ? '#a89f8a' : '#9a9282'); px(X + (y % 2 ? 11 : 3), Y + 8, 1, 7, st2 ? '#a89f8a' : '#9a9282');
  px(X + 1, Y + 1, 2, 1, '#ece4d0');
 }
 if (ch == 'W') {
  px(X, Y, T, T, '#3b82c8'); px(X, Y + 8, T, 8, '#3577b8');
  if (nb(x, y - 1) != 'W' && nb(x, y - 1) != 'b') px(X, Y, T, 2, '#bfe0f5');
  const o = Math.floor(now / 350 + x + y) % 3 * 3; px(X + 2 + o, Y + 5, 5, 1, '#9fd0f0'); px(X + 8 - o, Y + 11, 5, 1, '#9fd0f0');
 }
 if (ch == 'b') {
  px(X, Y, T, T, '#3577b8'); px(X + 1, Y, 14, T, '#a0703c'); px(X + 1, Y, 1, T, '#6b4423'); px(X + 14, Y, 1, T, '#6b4423');
  for (let i = 1; i < T; i += 4) px(X + 2, Y + i, 12, 1, '#7a4f26'); px(X + 4, Y + 3, 1, 1, '#d4a060'); px(X + 10, Y + 9, 1, 1, '#d4a060');
 }
 if (ch == 'T') {
  px(X + 1, Y + 1, 14, 12, '#2d6a2a'); px(X + 2, Y, 12, 11, '#3d8b37'); px(X + 3, Y + 2, 5, 3, '#5fb04f'); px(X + 9, Y + 6, 4, 3, '#2d6a2a');
  px(X + 6, Y + 11, 4, 5, '#6b4423'); px(X + 6, Y + 11, 1, 5, '#8b5a2b'); px(X + 5, Y + 14, 6, 2, '#2d6a2a');
 }
 if (ch == 'R') {
  px(X + 1, Y + 13, 14, 2, 'rgba(0,0,0,.2)'); px(X + 1, Y + 4, 14, 10, '#6d6d76'); px(X + 2, Y + 3, 12, 10, '#9a9aa4');
  px(X + 4, Y + 4, 5, 2, '#c8c8d0'); px(X + 9, Y + 8, 3, 3, '#7d7d86');
 }
 if (ch == 'Z') {
  px(X + 1, Y + 13, 14, 2, 'rgba(0,0,0,.2)'); px(X + 2, Y + 8, 12, 6, '#8a8a92'); px(X + 4, Y + 5, 8, 6, '#a8a8b0'); px(X + 6, Y + 3, 4, 5, '#c0c0c8'); px(X + 3, Y + 11, 3, 2, '#6a6a72'); px(X + 7, Y + 4, 2, 1, '#e0e0e8');
 }
 if (ch == 'B') {
  if (inside) { // interior stone wall
   px(X, Y, T, T, '#8a6a5a'); for (let r = 0; r < 4; r++) { px(X, Y + r * 4 + 3, T, 1, '#6a4e40'); px(X + ((r + x) % 2 ? 5 : 11), Y + r * 4, 1, 3, '#6a4e40'); }
  } else if (nb(x, y - 1) != 'B') { // roof
   px(X, Y, T, T, '#b5503c'); for (let r = 0; r < 4; r++) { px(X, Y + r * 4 + 3, T, 1, '#8c3a2a'); px(X + ((r) % 2 ? 4 : 10), Y + r * 4, 1, 3, '#8c3a2a'); } px(X, Y, T, 1, '#d46a50');
  } else { // wall with window
   px(X, Y, T, T, '#efe3c8'); px(X, Y + 14, T, 2, '#b8a888'); px(X + 4, Y + 3, 8, 7, '#5a3a24'); px(X + 5, Y + 4, 6, 5, '#7fb4e0'); px(X + 8, Y + 4, 1, 5, '#5a3a24'); px(X + 5, Y + 6, 6, 1, '#5a3a24'); px(X + 5, Y + 4, 2, 1, '#cfe8f8');
  }
 }
 if (ch == 'D') {
  px(X, Y, T, T, inside ? '#8a6a5a' : '#efe3c8'); px(X + 1, Y + 1, 14, 15, '#3a2412'); px(X + 3, Y + 3, 10, 13, '#6b4423'); px(X + 3, Y + 3, 10, 1, '#8b5a2b');
  px(X + 8, Y + 3, 1, 13, '#4a2e1a'); px(X + 10, Y + 10, 2, 2, '#e8c46a'); px(X, Y + 15, T, 1, '#8c7a5a');
 }
 if (ch == 'F') {
  const sw = Math.round(Math.sin(now / 500 + x * 2));
  px(X + 7 + sw, Y + 9, 1, 4, '#3f8c35'); px(X + 5 + sw, Y + 6, 2, 2, '#ff7a9a'); px(X + 9 + sw, Y + 6, 2, 2, '#ff7a9a'); px(X + 7 + sw, Y + 4, 2, 2, '#ff7a9a'); px(X + 7 + sw, Y + 8, 2, 1, '#ff7a9a'); px(X + 7 + sw, Y + 6, 2, 2, '#ffe14a');
 }
 if (ch == 'C') {
  px(X, Y, T, T, '#7a6a5e'); px(X + 3 + h % 4, Y + 5, 5, 1, '#5e4f45'); px(X + 8, Y + 11, 6, 1, '#5e4f45'); px(X + 2, Y + 9, 1, 3, '#5e4f45');
  if (nb(x, y - 1) != 'C') { px(X, Y, T, 4, '#a09080'); px(X, Y + 4, T, 1, '#5e4f45'); px(X + 3, Y + 1, 4, 1, '#c0b0a0'); }
 }
 if (ch == 'U') { px(X, Y, T, T, '#bdb5a5'); for (let i = 0; i < T; i += 4) { px(X + 1, Y + i, 14, 2, '#d8d0c0'); px(X + 1, Y + i + 2, 14, 2, '#8a8478'); } }
 if (ch == 'H') { px(X, Y, T, T, y % 2 ? '#c4915a' : '#b8844a'); px(X, Y + 15, T, 1, '#8a5a30'); px(X + ((y % 2) ? 5 : 11), Y, 1, T, '#9a6a38'); px(X + 2, Y + 4, 2, 1, '#d4a470'); }
 if (ch == 'K') {
  px(X, Y, T, T, '#4a2e1a'); px(X + 1, Y + 1, 14, 14, '#6b4423');
  for (let i = 0; i < 2; i++) { px(X + 1, Y + 7 + i * 7, 14, 1, '#3a2412'); for (let j = 0; j < 6; j++) px(X + 2 + j * 2, Y + 2 + i * 7 + (j % 2), 2, 5 - (j % 2), ['#a03a3a', '#3a5aa0', '#3a8a4a', '#c8a030', '#7a3a8a'][(j + x + i) % 5]); }
 }
 if (ch == 'r') {
  px(X, Y, T, T, '#a03040'); px(X + 1, Y + 1, 14, 14, '#c24a5a'); px(X + 3, Y + 3, 10, 10, '#a03040');
  if (nb(x - 1, y) != 'r') px(X, Y, 2, T, '#e8c46a'); if (nb(x + 1, y) != 'r') px(X + 14, Y, 2, T, '#e8c46a');
 }
 if (ch == 'M') { px(X, Y, T, T, '#dcd4c4'); px(X + 3, Y + 4, 4, 3, '#cac2b0'); px(X + 10, Y + 10, 4, 3, '#cac2b0'); px(X + 1, Y + 12, 3, 1, '#ece6d8'); }
}

// 16x16 character sprite. dir: up/down/left/right, step: 0/1 walk frame
function drawChar(o, dir, step, X, Y) {
 const sk = '#f2c9a0', pants = o.pants || '#3a3a52', dress = o.dress;
 px(X + 3, Y + 14, 10, 2, 'rgba(0,0,0,.28)');
 // legs
 if (!dress) { px(X + 5, Y + (step ? 12 : 11), 3, step ? 3 : 4, pants); px(X + 8, Y + (step ? 11 : 12), 3, step ? 4 : 3, pants); }
 else { px(X + 5, Y + 12, 2, 3, sk); px(X + 9, Y + 12, 2, 3, sk); }
 px(X + 5, Y + 14, 3, 1, '#2a1a12'); px(X + 8, Y + 14, 3, 1, '#2a1a12');
 // body
 if (dress) { px(X + 4, Y + 7, 8, 4, o.c); px(X + 3, Y + 10, 10, 3, o.c); px(X + 3, Y + 12, 10, 1, 'rgba(0,0,0,.2)'); px(X + 4, Y + 9, 8, 1, 'rgba(0,0,0,.18)'); }
 else { px(X + 4, Y + 7, 8, 5, o.c); px(X + 4, Y + 10, 8, 1, 'rgba(0,0,0,.25)'); }
 if (o.boss) { px(X + 6, Y + 7, 4, 2, '#fff'); }
 const a = step ? 1 : 0;
 if (dir == 'left') { px(X + 6, Y + 8 + a, 3, 3, sk); } else if (dir == 'right') { px(X + 7, Y + 8 + a, 3, 3, sk); }
 else { px(X + 3, Y + 8 + a, 1, 3, sk); px(X + 12, Y + 8 + (1 - a), 1, 3, sk); }
 if (o.pack && dir != 'down') px(X + 5, Y + 7, 6, 4, '#7a4a22');
 if (o.pack && dir == 'down') { px(X + 4, Y + 7, 1, 4, '#7a4a22'); px(X + 11, Y + 7, 1, 4, '#7a4a22'); }
 // head
 px(X + 4, Y + 1, 8, 7, sk); px(X + 5, Y, 6, 1, sk); px(X + 5, Y + 8, 6, 1, sk);
 const hr = o.hair;
 if (dir == 'up') { px(X + 4, Y, 8, 8, hr); px(X + 5, Y - 1, 6, 1, hr); }
 else if (dir == 'down') { px(X + 4, Y, 8, 3, hr); px(X + 3, Y + 1, 1, 5, hr); px(X + 12, Y + 1, 1, 5, hr); px(X + 6, Y + 4, 1, 2, '#222'); px(X + 9, Y + 4, 1, 2, '#222'); px(X + 5, Y + 6, 1, 1, '#e8a090'); px(X + 10, Y + 6, 1, 1, '#e8a090'); }
 else if (dir == 'left') { px(X + 4, Y, 8, 3, hr); px(X + 8, Y + 1, 4, 6, hr); px(X + 5, Y + 4, 1, 2, '#222'); }
 else { px(X + 4, Y, 8, 3, hr); px(X + 4, Y + 1, 4, 6, hr); px(X + 10, Y + 4, 1, 2, '#222'); }
 if (o.cap) { px(X + 3, Y - 1, 10, 3, o.cap); px(X + 5, Y - 2, 6, 1, o.cap); if (dir == 'down') px(X + 4, Y + 2, 8, 1, 'rgba(0,0,0,.25)'); if (dir == 'left') px(X + 2, Y + 1, 3, 1, o.cap); if (dir == 'right') px(X + 11, Y + 1, 3, 1, o.cap); }
}
const FEM = /^(Mrs|Miss|Mademoiselle|Marcia|Tessie|Sara|Miranda|Marion|Irma|Edith|The Florist|Daphne)/;
const look = o => ({...o, dress: o.dress ?? FEM.test(o.name || o.id)});
const PLAYER = {c: '#2f4f8a', hair: '#4a3020', pants: '#55555f', pack: true}; // plain school uniform, no costume
function heart(X, Y, c) { px(X + 1, Y, 2, 1, c); px(X + 5, Y, 2, 1, c); px(X, Y + 1, 4, 2, c); px(X + 4, Y + 1, 4, 2, c); px(X + 1, Y + 3, 6, 1, c); px(X + 2, Y + 4, 4, 1, c); px(X + 3, Y + 5, 2, 1, c); px(X + 1, Y + 1, 1, 1, '#fff'); }
function chest(c, now) {
 const X = c.x * T, Y = c.y * T, open = save.opened.includes(c.id);
 px(X + 2, Y + 14, 12, 2, 'rgba(0,0,0,.25)'); px(X + 2, Y + 7, 12, 8, '#8a4a20'); px(X + 2, Y + 7, 12, 1, '#c27a3a'); px(X + 2, Y + 11, 12, 1, '#5a2e12'); px(X + 2, Y + 7, 1, 8, '#6a3818'); px(X + 13, Y + 7, 1, 8, '#6a3818');
 px(X + 2, Y + 9, 12, 1, '#e8c46a'); px(X + 2, Y + 13, 12, 1, '#e8c46a');
 if (open) { px(X + 2, Y + 3, 12, 4, '#6a3818'); px(X + 4, Y + 5, 8, 2, '#1a1a1a'); }
 else { px(X + 2, Y + 3, 12, 4, '#a85a28'); px(X + 2, Y + 3, 12, 1, '#c27a3a'); px(X + 7, Y + 8, 2, 3, '#ffe14a');
  if (Math.sin(now / 250 + c.x) > 0.6) { px(X + 12, Y + 2, 1, 3, '#fff'); px(X + 11, Y + 3, 3, 1, '#fff'); } }
}
function sign(s) { const X = s.x * T, Y = s.y * T; if (s.board) return noticeBoard(X, Y); px(X + 3, Y + 14, 10, 2, 'rgba(0,0,0,.2)'); px(X + 7, Y + 9, 2, 6, '#6b4423'); px(X + 2, Y + 2, 12, 8, '#8a5a2b'); px(X + 3, Y + 3, 10, 6, '#d4a868'); px(X + 4, Y + 4, 8, 1, '#6b4423'); px(X + 4, Y + 6, 6, 1, '#6b4423'); }
function noticeBoard(X, Y) {
 px(X + 3, Y + 14, 10, 2, 'rgba(0,0,0,.2)'); px(X + 3, Y + 9, 2, 6, '#6b4423'); px(X + 11, Y + 9, 2, 6, '#6b4423');
 px(X + 1, Y + 1, 14, 10, '#5a3a1a'); px(X + 2, Y + 2, 12, 8, '#c89a5a'); px(X + 3, Y + 3, 4, 5, '#fffdf4'); px(X + 8, Y + 3, 5, 3, '#f4e9c8'); px(X + 8, Y + 7, 5, 2, '#fffdf4');
 px(X + 4, Y + 3, 1, 1, '#e03a3a'); px(X + 10, Y + 3, 1, 1, '#e03a3a'); px(X + 4, Y + 5, 2, 1, '#8a8a8a'); px(X + 4, Y + 6, 2, 1, '#8a8a8a');
}
const visible = n => !(n.block && (has(n.id) || cheat));

// Pokemon-style battle scene drawn behind the dialogue box. B is set by the battle and duel screens.
function drawBattle(now) {
 px(0, 0, 320, 224, '#bfe6f5'); px(0, 0, 320, 40, '#9fd8f0'); px(0, 62, 320, 162, '#6fbf5a'); px(0, 62, 320, 3, '#4a9a3a');
 for (let i = 0; i < 8; i++) { px(i * 44 + 8, 90 + (i % 3) * 14, 6, 2, '#5aa84a'); px(i * 40 + 20, 130 + (i % 2) * 10, 5, 2, '#5aa84a'); }
 const ell = (cx, cy, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); g.fill(); };
 ell(238, 78, 42, 9, '#4a9a3a'); ell(238, 76, 38, 7, '#7bcf64'); ell(78, 124, 48, 10, '#4a9a3a'); ell(78, 122, 44, 8, '#7bcf64');
 const spr = (o, dir, cx, cy, s) => { g.save(); g.translate(cx - 8 * s, cy - 16 * s); g.scale(s, s); drawChar(o, dir, 0, 0, 0); g.restore(); };
 const bob = Math.round(Math.sin(now / 400));
 spr(look(B.o), 'down', 238, 72 + bob, 3); spr(PLAYER, 'up', 78, 118 - bob, 4);
 const bar = (x, y, w, v, m, label) => { const r = Math.max(0, v) / m; px(x, y, w, 6, '#222'); px(x + 1, y + 1, w - 2, 4, '#555'); px(x + 1, y + 1, Math.round((w - 2) * r), 4, r > 0.5 ? '#3ac84a' : r > 0.2 ? '#e8c030' : '#e03a3a'); g.fillStyle = '#222'; g.fillText(label, x - 14, y + 6); };
 g.font = 'bold 8px monospace'; g.textBaseline = 'alphabetic';
 px(8, 8, 128, 30, '#f8f0d8'); px(10, 10, 124, 26, '#2a2a2a'); px(11, 11, 122, 24, '#f8f0d8'); g.fillStyle = '#222'; g.fillText(B.name, 15, 21); bar(38, 26, 90, B.hp, B.hm, 'HP');
 px(176, 112, 136, B.sp != null ? 38 : 30, '#f8f0d8'); px(178, 114, 132, B.sp != null ? 34 : 26, '#2a2a2a'); px(179, 115, 130, B.sp != null ? 32 : 24, '#f8f0d8'); g.fillStyle = '#222'; g.fillText('You', 183, 125); bar(206, 130, 96, B.me, B.mm, 'HP');
 if (B.sp != null) { const r = B.sp / B.spm; px(206, 140, 96, 6, '#222'); px(207, 141, 94, 4, '#555'); px(207, 141, Math.round(94 * r), 4, '#3a8ae0'); g.fillStyle = '#222'; g.fillText('SP', 192, 146); }
 if (B.osp != null && B.osp >= 2) { g.fillStyle = '#c03030'; g.fillText('!! gathering strength', 15, 47); }
}

// per-frame movement: smooth tween toward the tile, plus held keys
const held = {}, tapped = {};
function update() {
 for (const k of ['ox', 'oy']) { const v = p[k]; if (v) p[k] = v > 0 ? Math.max(0, v - 2) : Math.min(0, v + 2); }
 if (mode == 'walk' && !p.ox && !p.oy) {
  const d = ['up', 'down', 'left', 'right'].find(k => held[k] || tapped[k]);
  tapped.up = tapped.down = tapped.left = tapped.right = false;
  if (d) move(d);
 }
}
function draw(now) {
 g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false;
 update();
 const m = M();
 const h1 = document.querySelector('h1'), tt = STAGES[m.stage || 1].title; if (h1.textContent != tt) h1.textContent = tt;
 if (bannerFor != cur) { bannerFor = cur; banner = {text: m.name, t: 0}; }
 if (++qtick % 90 == 0) { const r = QUESTS.find(q => q.stage == (m.stage || 1) && !save.claimed[q.id] && !notified[q.id] && q.now() >= q.goal); if (r) { notified[r.id] = 1; banner = {text: 'Quest ready: ' + r.title, t: 0}; } }
 m.rows.forEach((r, y) => [...r].forEach((ch, x) => tile(ch, x, y, now)));
 if (m.lottery) { const X = m.lottery.x * T, Y = m.lottery.y * T; px(X + 2, Y + 13, 12, 3, 'rgba(0,0,0,.3)'); px(X + 3, Y + 5, 10, 9, '#2a2a2a'); px(X + 3, Y + 5, 10, 2, '#4a4a4a'); px(X + 5, Y + 8, 2, 1, '#666'); px(X + 9, Y + 11, 2, 1, '#666'); px(X + 3, Y + 5, 1, 9, '#1a1a1a'); }
 const ents = [...m.signs.map(s => ({y: s.y, f: () => sign(s)})), ...m.chests.map(c => ({y: c.y, f: () => chest(c, now)})),
  ...m.npcs.filter(visible).map(n => ({y: n.y, f: () => {
   const bob = Math.sin(now / 420 + n.x) > 0.8 ? 1 : 0;
   drawChar(look(n), n.dir || 'down', n.step || 0, n.x * T, n.y * T - 2 - bob);
   if (!n.talk && !n.shop && !n.boss && !n.duel && !has(n.id)) mark2(n, now); if (n.duel && !has(n.id)) mark2(n, now);
  }})), {y: p.y + (p.oy || 0) / T, f: () => drawChar(PLAYER, p.dir, p.ox || p.oy ? Math.floor(p.step) % 2 : 0, p.x * T + (p.ox || 0), p.y * T + (p.oy || 0) - 2)}];
 ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
 if (m.ending) { const a = 0.5 + 0.4 * Math.sin(now / 300); px(m.ending.x * T + 3, m.ending.y * T + 3, 10, 10, 'rgba(255,240,180,' + a + ')'); px(m.ending.x * T + 6, m.ending.y * T + 6, 4, 4, 'rgba(255,255,255,' + a + ')'); }
 // hearts, coins, items (Zelda-style HUD)
 const i = save.items, hn = maxHearts(); px(0, 0, 320, 17, 'rgba(0,0,0,.45)');
 for (let k = 0; k < hn; k++) heart(4 + (k % 12) * 9, 3 + Math.floor(k / 12) * 7, '#e8344a');
 const cx = 4 + Math.min(hn, 12) * 9 + 6; px(cx, 4, 6, 6, '#ffd23f'); px(cx + 1, 5, 4, 4, '#e8a800'); px(cx + 2, 6, 2, 2, '#ffd23f');
 g.font = 'bold 8px monospace'; g.fillStyle = '#fff'; g.fillText(String(save.xp), cx + 9, 10);
 const hudItems = ['P' + i.potion, 'H' + i.hint, 'S' + i.skip, ...[['T', 'tonic'], ['D', 'shield'], ['K', 'sharpen'], ['R', 'revive']].filter(([, k]) => i[k] > 0).map(([c, k]) => c + i[k])];
 if (m.stage == 2) hudItems.push(DUELISTS.filter(has).length + '/' + DUELISTS.length);
 g.fillStyle = '#ffe9d0'; g.textAlign = 'right'; g.fillText(hudItems.join(' '), 316, 10); g.textAlign = 'left';
 // area name banner
 if (banner.t < 150) { banner.t++; const k = banner.t < 15 ? banner.t / 15 : banner.t > 130 ? (150 - banner.t) / 20 : 1; const w = banner.text.length * 5 + 24; const bx = 160 - w / 2, by = 22 - (1 - k) * 20;
  px(bx - 2, by - 2, w + 4, 16, '#2a1f14'); px(bx, by, w, 12, '#f4e9c8'); g.fillStyle = '#2a1f14'; g.textAlign = 'center'; g.fillText(banner.text, 160, by + 9); g.textAlign = 'left'; }
 if (cheat) { g.font = 'bold 8px monospace'; g.fillStyle = '#e8344a'; g.fillText('CHEAT ON', 4, 219); }
 if (B && (mode == 'battle' || (mode == 'talk' && B.on))) drawBattle(now);
 if (flash > 0) { g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, W * T, H * T); g.arc(160, 112, Math.max(0, (1 - flash)) * 200, 0, 6.2832, true); g.fill('evenodd'); flash -= 0.07; }
 document.getElementById('wrap').classList.toggle('battle', !!(B && (mode == 'battle' || (mode == 'talk' && B.on))));
 hud.textContent = m.name + ', ' + maxHearts() + ' hearts, ' + save.xp + ' XP, potions ' + i.potion + ', hints ' + i.hint + ', skips ' + i.skip + (cheat ? ', cheat on' : '') + (saveOK ? '' : ', progress not being saved');
 requestAnimationFrame(draw);
}
function mark2(n, now) { const X = n.x * T, Y = n.y * T - 12 + Math.round(Math.sin(now / 200)); px(X + 7, Y, 2, 5, '#ffd23f'); px(X + 7, Y + 6, 2, 2, '#ffd23f'); px(X + 6, Y - 1, 4, 1, '#a07000'); }
const blink = cls => { cv.classList.add(cls); setTimeout(() => cv.classList.remove(cls), 280); };

// ---- world ----
const objAt = (x, y) => {
 const m = M();
 return m.npcs.filter(visible).find(n => n.x == x && n.y == y) || m.chests.find(c => c.x == x && c.y == y) || m.signs.find(s => s.x == x && s.y == y)
  || (m.lottery && m.lottery.x == x && m.lottery.y == y ? {lottery: true} : undefined);
};
setInterval(() => {
 if (mode != 'walk') return;
 const m = M();
 m.npcs.filter(n => n.wander).forEach(n => {
  n.hx ??= n.x; n.hy ??= n.y;
  const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0], [0, 0]][Math.floor(Math.random() * 6)], nx = n.x + dx, ny = n.y + dy;
  if (Math.abs(nx - n.hx) > 3 || Math.abs(ny - n.hy) > 3 || !m.rows[ny] || !WALKABLE.includes(m.rows[ny][nx])) return;
  if ((nx == p.x && ny == p.y) || objAt(nx, ny) || m.warps.some(w => w.x == nx && w.y == ny)) return;
  n.x = nx; n.y = ny; n.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up'; n.step = 1 - (n.step || 0);
 });
}, 700);
const dv = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
function go(to, tx, ty) { save.visited[to] = 1; cur = to; p.x = tx; p.y = ty; p.ox = p.oy = 0; save.cur = cur; save.x = tx; save.y = ty; store(); flash = 1; sfx.warp(); }
function move(d) {
 if (mode != 'walk') return; p.dir = d;
 const m = M(), nx = p.x + dv[d][0], ny = p.y + dv[d][1];
 if (nx < 0 || ny < 0 || nx >= W || ny >= H || SOLID.includes(m.rows[ny][nx]) || objAt(nx, ny)) return;
 const w = m.warps.find(w => w.x == nx && w.y == ny);
 if (w && w.req && !unlocked[w.req]()) return say('Blocked', [w.msg || 'You cannot go that way yet.']);
 p.x = nx; p.y = ny; p.ox = -dv[d][0] * T; p.oy = -dv[d][1] * T; p.step++; sfx.step();
 if (w) go(w.to, w.tx, w.ty);
 else if (m.ending && nx == m.ending.x && ny == m.ending.y) ending();
}
function act() {
 if (mode != 'walk') return;
 const o = objAt(p.x + dv[p.dir][0], p.y + dv[p.dir][1]); if (!o) return;
 if (o.c) o.dir = {up: 'down', down: 'up', left: 'right', right: 'left'}[p.dir];
 if (o.board) return board(M().stage || 1);
 if (o.text && !o.id) return say('Sign', [o.text]);
 if (o.lottery) return lottery();
 if (o.type) return openChest(o);
 const name = o.name || o.id;
 if (o.shop) return shop(name);
 if (o.take && save.flags[o.take.need] && !save.flags[o.take.set]) { save.flags[o.take.set] = 1; store(); return say(name, [o.take.line]); }
 if (o.talk) { const ls = [...o.talk]; if (o.give && !save.flags[o.give]) { save.flags[o.give] = 1; store(); ls.push(o.giveLine); } return say(name, ls); }
 if (o.duel) return say(name, [has(o.id) ? '"Back for another round? Very well."' : o.intro], () => duel(o));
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
function show(html) {
 box.innerHTML = html; box.style.display = 'block';
 const f = box.querySelector('button:not(:disabled)'); if (f && !box.querySelector('input,textarea')) f.focus();
}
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
function shop(who = 'The Librarian') {
 mode = 'talk';
 const render = msg => {
  show('<b>' + who + '</b><p>' + (msg || 'Study points buy useful things. You have ' + save.xp + ' XP.') + '</p>' +
   Object.entries(ITEMS).map(([k, [n, c, d]]) => '<button data-k="' + k + '">' + n + ' – ' + c + ' XP: ' + d + ' (you have ' + save.items[k] + ')</button>').join('') +
   Object.entries(UPGRADES).map(([k, [n, d, costs]]) => { const lv = save.up[k]; return lv >= costs.length ? '<button disabled>' + n + ': ' + d + ' (maxed)</button>' : '<button data-u="' + k + '">' + n + ' – ' + costs[lv] + ' XP: ' + d + ' (level ' + lv + '/' + costs.length + ')</button>'; }).join('') +
   '<button id="lv">Leave</button>');
  box.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => {
   const k = b.dataset.k, c = ITEMS[k][1];
   if (save.xp < c) return render('Not enough XP for that.');
   save.xp -= c; save.items[k]++; store(); sfx.chest(); render('Bought: ' + ITEMS[k][0] + '.');
  });
  box.querySelectorAll('button[data-u]').forEach(b => b.onclick = () => {
   const k = b.dataset.u, c = UPGRADES[k][2][save.up[k]];
   if (save.xp < c) return render('Not enough XP for that.');
   save.xp -= c; save.up[k]++; store(); sfx.chest(); render('Upgraded: ' + UPGRADES[k][0] + '.');
  });
  document.getElementById('lv').onclick = () => { box.style.display = 'none'; mode = 'walk'; };
 };
 render();
}
function board(stage) {
 mode = 'talk';
 const rt = r => [r.xp ? r.xp + ' XP' : '', ...Object.entries(r.items || {}).map(([k, n]) => n + ' x ' + ITEMS[k][0])].filter(Boolean).join(', ');
 const render = msg => {
  const list = QUESTS.filter(q => q.stage == stage);
  show('<b>Notice board: side quests</b><p>' + (msg || 'Finish quests for XP and items to spend in the shop.') + '</p>' + list.map(q => {
   const now = Math.min(q.goal, q.now()), done = now >= q.goal, cl = save.claimed[q.id];
   return '<p><b>' + q.title + '</b> ' + (cl ? '(claimed)' : now + '/' + q.goal) + '<br>' + q.desc + ' Reward: ' + rt(q.reward) + '</p>' + (done && !cl ? '<button data-q="' + q.id + '">Claim: ' + q.title + '</button>' : '');
  }).join('') + '<button id="lv">Close</button>');
  box.querySelectorAll('button[data-q]').forEach(b => b.onclick = () => {
   const q = QUESTS.find(x => x.id == b.dataset.q); save.claimed[q.id] = 1; save.xp += q.reward.xp || 0;
   Object.entries(q.reward.items || {}).forEach(([k, n]) => save.items[k] += n); store(); sfx.chest(); render('Claimed: ' + q.title + '!');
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
 const top = () => (B = {on: true, o: n, name, hp, hm: hpOf(n), me, mm: maxHearts()}) && '<b>' + name + '</b> ' + '♥'.repeat(hp) + ' &nbsp;|&nbsp; You ' + '♥'.repeat(me) + (streak > 1 ? ' &nbsp;|&nbsp; Streak x' + streak : '');
 const bar = () => ['potion', 'hint', 'skip'].filter(k => save.items[k] > 0 && !(k == 'hint' && save.diff == 'hard'))
  .map(k => '<button class="it" data-it="' + k + '">' + ITEMS[k][0] + ' (' + save.items[k] + ')</button>').join('');
 const right = (q, free) => {
  sfx.ok(); blink('hit'); hp--; streak++; save.stats.streak = Math.max(save.stats.streak, streak); if (!free) { save.xp += 10 + (streak >= 3 ? 5 : 0); save.learned[q.q] = 1; if (save.wrong[q.q] && --save.wrong[q.q] <= 0) delete save.wrong[q.q]; } store(); hinted = false; gone = []; ask();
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
function faint(n, missed, again = battle) {
 const list = missed.slice(0, 6).map(q => '<li>' + q.q + '<br><b>' + q.a + '</b></li>').join('');
 show('<b>You are out of strength.</b><p>Review what you missed, then try again.</p><ul>' + list + '</ul><button id="re">Rematch</button><button id="lv">Walk away</button>');
 document.getElementById('re').onclick = () => again(n);
 document.getElementById('lv').onclick = () => { B = null; box.style.display = 'none'; mode = 'walk'; };
}
function win(n) {
 B = null; const first = !has(n.id); if (first) save.beaten.push(n.id); save.xp += first ? 50 : 10; store(); mode = 'walk'; box.style.display = 'none'; sfx.win();
 say(n.name || n.id, [n.boss ? '"Very well. Here is the key to the gate. Do not go near the Rock, girls never come back from it." The gate to the Bush Track is now open.'
  : n.block ? '"Go on, then. The way is clear."' : '"Well done. Go and find the others."']);
}
function ending() {
 mode = 'talk'; if (!save.ended) { save.ended = true; save.xp += 200; } store(); sfx.win();
 say('The Summit', ['You reach the top of the Rock. The air is still. Somewhere below, a watch has stopped.',
  'A voice, or the wind: ‘Everything begins and ends at exactly the right time and place.’',
  'There is no sign of the girls. You came to prove you knew the story. The Rock does not care.',
  'THE END. You collected ' + save.opened.length + ' chests, defeated ' + save.beaten.length + ' opponents and earned ' + save.xp + ' XP. Walk back down to keep exploring.']);
}

// ---- duels: story arenas in stage 2 (health, stamina, telegraphed heavy attacks) ----
const DUELISTS = Object.values(MAPS).flatMap(m => m.npcs.filter(n => n.duel).map(n => n.id));
const meter = (v, m) => '█'.repeat(Math.max(0, v)) + '░'.repeat(Math.max(0, m - Math.max(0, v))) + ' ' + Math.max(0, v) + '/' + m;
const duelPool = s => QUESTIONS.filter(q => q.story == s || (q.cat == 'lottery-story' && q.a.includes(s)) || (q.cat == 'lottery-theme' && (q.src || '').includes(s)));
function duel(n) {
 if (cheat) return duelWin(n);
 mode = 'battle';
 const d = n.duel, name = n.name || n.id, MAXHP = maxHearts() * 2 + 2 * save.up.hp, MAXSP = 5 + save.up.sp, POW = 5 + save.up.power, pool = duelPool(n.story), used = new Set(), missed = [];
 const atk = Math.max(1, d.atk + (save.diff == 'hard' ? 1 : save.diff == 'easy' ? -1 : 0));
 let me = MAXHP, sp = MAXSP, hp = d.hp, osp = 0, turn = 0, guard = false, streak = 0, shield = false, sharp = false, tookDmg = false, usedItem = false;
 const status = () => (B = {on: true, o: n, name, hp, hm: d.hp, me, mm: MAXHP, sp, spm: MAXSP, osp, ospm: 3}) && '<b>' + name + '</b> HP ' + meter(hp, d.hp) + ' &nbsp;SP ' + meter(osp, 3) + (osp >= 2 ? ' <i>(gathering strength!)</i>' : '') +
  '<br><b>You</b> HP ' + meter(me, MAXHP) + ' &nbsp;SP ' + meter(sp, MAXSP) + (streak > 1 ? ' &nbsp;Streak x' + streak : '') + (shield ? ' &nbsp;[shield]' : '') + (sharp ? ' &nbsp;[sharp]' : '');
 const nextQ = kind => {
  const ofKind = () => pool.filter(q => kind == 'sa' ? q.t == 'sa' : q.t == 'mc');
  let c = ofKind().filter(q => !used.has(q.q));
  if (!c.length) { used.clear(); c = ofKind(); }
  if (!c.length) c = pool.filter(q => q.t == 'mc');
  const weak = c.filter(q => save.wrong[q.q]);
  return shuffle(weak.length && Math.random() < 0.5 ? weak : c)[0];
 };
 const question = (kind, cb) => {
  const q = nextQ(kind); used.add(q.q); let hinted = false, gone = [];
  const finish = (ok, free) => {
   if (ok && !free) { save.xp += 5; save.learned[q.q] = 1; if (save.wrong[q.q] && --save.wrong[q.q] <= 0) delete save.wrong[q.q]; }
   if (!ok) { streak = 0; missed.push(q); save.wrong[q.q] = (save.wrong[q.q] || 0) + 1; }
   store(); cb(ok);
  };
  const items = () => ['hint', 'skip'].filter(k => save.items[k] > 0 && !(k == 'hint' && save.diff == 'hard'))
   .map(k => '<button class="it" data-it="' + k + '">' + ITEMS[k][0] + ' (' + save.items[k] + ')</button>').join('');
  const useItem = k => { save.items[k]--; usedItem = true; store(); if (k == 'skip') return finish(true, true); hinted = true; if (q.t == 'mc') gone = shuffle(q.o).slice(0, 2); render(); };
  const render = () => {
   if (q.t == 'mc') {
    const opts = (q.shuf ??= shuffle([q.a, ...q.o])).filter(o => !gone.includes(o));
    show(status() + '<p>' + q.q + '</p>' + opts.map(o => '<button class="o">' + o + '</button>').join('') + '<div>' + items() + '</div>');
    box.querySelectorAll('button.o').forEach(b => b.onclick = () => b.textContent == q.a ? finish(true) : (sfx.bad(), say('Not quite', ['The answer was: ' + q.a], () => { mode = 'battle'; finish(false); })));
   } else {
    show(status() + '<p>' + q.q + '</p>' + (hinted ? '<p><i>Hint: try using the word "' + q.kw[0] + '…".</i></p>' : '') +
     '<input id="sa" style="width:100%;padding:8px;font:inherit" autocomplete="off"><button id="go" class="o">Answer</button><div>' + items() + '</div>');
    const inp = document.getElementById('sa'); inp.focus();
    const check = () => {
     const ok = mark(q, inp.value);
     show(status() + '<p>' + (ok ? 'Good answer.' : 'Not quite.') + ' Model answer: ' + q.a + '</p><button id="a">' + (ok ? 'Strike!' : 'Continue') + '</button>' + (ok ? '' : '<button id="b">Mine was right too</button>'));
     document.getElementById('a').onclick = () => finish(ok); const b = document.getElementById('b'); if (b) b.onclick = () => finish(true);
    };
    document.getElementById('go').onclick = check; inp.onkeydown = e => { if (e.key == 'Enter') check(); e.stopPropagation(); };
   }
   box.querySelectorAll('button.it').forEach(b => b.onclick = () => useItem(b.dataset.it));
  };
  render();
 };
 const enemy = msg => {
  turn++; osp++;
  let dmg = atk, mv = d.moves[(turn - 1) % 2];
  if (osp >= 3) { dmg = atk + 1; mv = d.moves[2]; osp = 0; }
  let line;
  if (guard) { line = name + ' uses ' + mv + ', but you block it! (+1 SP)'; sp = Math.min(MAXSP, sp + 1); sfx.ok(); }
  else if (shield) { shield = false; line = name + ' uses ' + mv + ', but your shield charm absorbs it!'; sfx.ok(); }
  else { me -= dmg; tookDmg = true; line = name + ' uses ' + mv + ' (-' + dmg + ' HP).'; sfx.bad(); blink('shake'); }
  guard = false;
  if (me <= 0 && save.items.revive > 0) { save.items.revive--; usedItem = true; store(); me = Math.ceil(MAXHP / 2); line += ' Your revive charm shatters and you rise again!'; }
  if (me <= 0) return duelLose(n, missed);
  menu(msg + ' ' + line);
 };
 const hit = (dmg, msg) => { streak++; save.stats.streak = Math.max(save.stats.streak, streak); if (streak >= 3) dmg++; if (sharp) { dmg += 2; sharp = false; } hp -= dmg; sfx.ok(); blink('hit'); if (hp <= 0) return duelWin(n, {flawless: !tookDmg, noItem: !usedItem}); enemy(msg + ' (-' + dmg + ' HP).'); };
 const choose2 = a => {
  if (a == 'rest') { sp = Math.min(MAXSP, sp + 2); return enemy('You catch your breath (+2 SP).'); }
  if (a == 'quick') return question('mc', ok => ok ? hit(2, 'Quick Strike lands') : enemy('Your strike misses.'));
  if (a == 'power') { sp -= 2; return question('sa', ok => ok ? (osp = Math.max(0, osp - 2), hit(POW, 'Power Strike lands and staggers them')) : enemy('Your power strike fails.')); }
  if (a == 'guard') { sp -= 1; return question('mc', ok => { guard = ok; enemy(ok ? 'You raise your guard.' : 'Your guard slips.'); }); }
 };
 const useMenuItem = k => {
  if (k == 'shield' && shield) return menu('Your shield charm is already active.');
  if (k == 'sharpen' && sharp) return menu('Your pencil is already sharpened.');
  save.items[k]--; usedItem = true; store();
  if (k == 'potion') { me = Math.min(MAXHP, me + 2); return menu('You drink a potion (+2 HP).'); }
  if (k == 'tonic') { sp = Math.min(MAXSP, sp + 3); return menu('You drink a tonic (+3 SP).'); }
  if (k == 'shield') { shield = true; return menu('A shield charm glows around you.'); }
  sharp = true; menu('Your next strike will deal +2 damage.');
 };
 const menu = msg => {
  show(status() + '<p>' + (msg || 'Your move.') + '</p>' +
   '<button class="o" data-a="quick">Quick Strike (free): multiple choice, 2 damage</button>' +
   '<button class="o" data-a="power"' + (sp < 2 ? ' disabled' : '') + '>Power Strike (2 SP): short answer, ' + POW + ' damage, drains their stamina</button>' +
   '<button class="o" data-a="guard"' + (sp < 1 ? ' disabled' : '') + '>Guard (1 SP): answer to block this turn’s attack</button>' +
   '<button class="o" data-a="rest">Rest: recover 2 SP</button>' +
   ['potion', 'tonic', 'shield', 'sharpen'].filter(k => save.items[k] > 0).map(k => '<button class="it" data-u="' + k + '">' + ITEMS[k][0] + ' (' + save.items[k] + '): ' + ITEMS[k][2] + '</button>').join(''));
  box.querySelectorAll('button[data-a]').forEach(b => b.onclick = () => choose2(b.dataset.a));
  box.querySelectorAll('button[data-u]').forEach(b => b.onclick = () => useMenuItem(b.dataset.u));
 };
 menu();
}
function duelWin(n, flags = {}) {
 B = null; if (flags.flawless) save.stats.flawless++; if (flags.noItem) save.stats.noItem++; const first = !has(n.id); if (first) save.beaten.push(n.id); save.xp += first ? 80 : 20; store(); mode = 'walk'; box.style.display = 'none'; sfx.win();
 const lines = [n.outro];
 if (first && DUELISTS.every(has) && !save.scholar) { save.scholar = true; save.xp += 300; store(); lines.push('You have beaten every story. Title earned: JACKSON SCHOLAR! (+300 XP)'); }
 say(n.name || n.id, lines);
}
function duelLose(n, missed) { sfx.bad(); faint(n, missed, duel); }

// ---- stage 2: the draw ----
function choose(who, prompt, labels, cb) {
 mode = 'talk';
 show('<b>' + who + '</b><p>' + prompt + '</p>' + labels.map((l, i) => '<button data-i="' + i + '">' + l + '</button>').join(''));
 box.querySelectorAll('button').forEach(b => b.onclick = () => { box.style.display = 'none'; mode = 'walk'; cb(+b.dataset.i); });
}
function lottery() {
 if (!has('Summers Square')) return say('Mr Summers', ['"Not yet. Everyone must be quiet and in their place first." (Speak to Mr Summers and answer his questions.)']);
 choose('Content note', 'The next scene follows the story’s ending, in which a villager is stoned to death. It is not graphic, but you may skip it.', ['Continue', 'Not now'], i => i == 0 ? draw1() : 0);
}
function draw1() {
 say('Mr Summers', ['"Mr Hutchinson, you draw for your family. Take your time, son."'], () =>
  choose('The Black Box', 'Folded slips of paper. Which do you take?', ['The slip on top', 'A slip from the middle', 'A slip from the bottom'], () =>
   say('The Black Box', ['You unfold it slowly. A black spot, made with a pencil from the coal company office.',
    'It would not have mattered which slip you chose. The Hutchinsons were always going to be it.',
    'Mrs Hutchinson protests: ‘You didn’t give him time enough to take any paper he wanted. It wasn’t fair!’ No one listens.',
    'Now the family draws, one slip each.'], () =>
     choose('The Draw', 'Five slips, one for each Hutchinson. Which do you reach for?', ['Bill', 'Bill Jr.', 'Nancy', 'Dave', 'Tessie'], () =>
      say('The Draw', ['Each of them opens a slip. Four are blank. Tessie holds the one with the black spot.',
       'The crowd moves in. Mrs Delacroix lifts a stone so large she needs both hands. Someone hands little Davy a few pebbles.',
       'Tessie’s voice carries across the square: ‘It isn’t fair, it isn’t right.’',
       'The story ends here. Jackson never tells us what anyone feels, so you have to decide what she is saying.'], reflect)))));
}
function reflect() {
 const q = QUESTIONS.find(x => x.q.startsWith('What is Jackson criticising'));
 mode = 'talk';
 show('<b>Final question</b><p>' + q.q + '</p><input id="sa" style="width:100%;padding:8px;font:inherit" autocomplete="off"><button id="go" class="o">Answer</button>');
 const inp = document.getElementById('sa'); inp.focus();
 const done = () => { const ok = mark(q, inp.value);
  show('<b>Final question</b><p>' + (ok ? 'Well said. ' : 'Compare with this: ') + q.a + '</p><button id="a">Finish</button>');
  document.getElementById('a').onclick = () => { box.style.display = 'none'; mode = 'walk'; if (!save.ended2) { save.ended2 = true; save.xp += 200; store(); }
   say('Stage 2 complete', ['THE END. You collected ' + save.opened.length + ' chests, defeated ' + save.beaten.length + ' opponents and earned ' + save.xp + ' XP.', 'Use the Stages button to replay Stage 1 or revisit any area.']); }; };
 document.getElementById('go').onclick = done; inp.onkeydown = e => { if (e.key == 'Enter') done(); e.stopPropagation(); };
}

// ---- stage menu ----
function menu() {
 mode = 'menu';
 show('<b>APPLEYARD QUEST</b><p>Choose a stage. Progress, items and your journal carry across both.</p>' +
  '<button data-s="1">Stage 1: Appleyard College (Picnic at Hanging Rock)</button><button data-s="2">Stage 2: The Lottery (Shirley Jackson)</button>' +
  '<p style="font-size:12px;margin-top:6px">Stage 2 includes the violent ending of “The Lottery”, without graphic detail.</p>' +
  '<button id="ct">Continue: ' + M().name + '</button>');
 box.querySelectorAll('button[data-s]').forEach(b => b.onclick = () => { const [id, x, y] = STAGES[b.dataset.s].start; box.style.display = 'none'; mode = 'walk'; go(id, x, y); });
 document.getElementById('ct').onclick = () => { box.style.display = 'none'; mode = 'walk'; };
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
document.getElementById('bn').onclick = () => {
 if (mode != 'walk') return; mode = 'talk';
 show('<b>New game</b><p>This erases your progress, items and journal on this device.</p><button id="y">Yes, erase everything</button><button id="n">Cancel</button>');
 document.getElementById('y').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
 document.getElementById('n').onclick = () => { box.style.display = 'none'; mode = 'walk'; };
};
document.getElementById('bs').onclick = () => { if (mode == 'walk') menu(); };
menu();
document.getElementById('bm').onclick = () => { save.mute = !save.mute; store(); syncBar(); };
document.getElementById('bd').onclick = () => { if (mode != 'walk') return; save.diff = DIFFS[(DIFFS.indexOf(save.diff) + 1) % 3]; store(); syncBar(); say('Mode', ['Mode set to ' + save.diff + '. You start battles with ' + maxHearts() + ' hearts.']); };
syncBar();
addEventListener('pointerdown', audioStart);
addEventListener('keydown', e => {
 audioStart();
 if (e.target.tagName == 'INPUT' || e.target.tagName == 'TEXTAREA') return;
 if (e.key == 'j' || e.key == 'J' || (e.key == 'Escape' && mode == 'journal')) return journal();
 if ((mode == 'walk' || mode == 'menu') && e.key.length == 1) { typed = (typed + e.key.toLowerCase()).slice(-8); if (typed == 'xyzzyxyz') { cheat = !cheat; typed = ''; banner = {text: 'CHEAT ' + (cheat ? 'ON' : 'OFF'), t: 0}; sfx.win(); } }
 const m = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'}[e.key];
 if ((e.key == 'ArrowUp' || e.key == 'ArrowDown') && mode != 'walk' && box.style.display == 'block') {
  e.preventDefault(); const bs = [...box.querySelectorAll('button:not(:disabled)')]; if (bs.length) { const i = bs.indexOf(document.activeElement); bs[(i + (e.key == 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus(); } return;
 }
 if (m) { e.preventDefault(); if (mode == 'walk') { held[m] = tapped[m] = true; p.dir = m; } } else if (e.key == ' ' || (e.key == 'Enter' && mode == 'walk')) { if (mode == 'walk') { e.preventDefault(); act(); } }
});
addEventListener('keyup', e => { const m = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'}[e.key]; if (m) held[m] = false; });
addEventListener('blur', () => { held.up = held.down = held.left = held.right = false; });
document.querySelectorAll('#pad button').forEach(b => {
 const k = b.dataset.k;
 if (k == 'act') { b.onclick = act; return; }
 b.onpointerdown = e => { e.preventDefault(); held[k] = tapped[k] = true; p.dir = k; };
 ['onpointerup', 'onpointerleave', 'onpointercancel'].forEach(ev => b[ev] = () => { held[k] = false; });
});
requestAnimationFrame(draw);
