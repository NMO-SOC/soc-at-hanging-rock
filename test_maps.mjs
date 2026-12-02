// Run: node test_maps.mjs. Checks sizes, warp targets and reachability using the game's real solidity rules:
// chests, signs and non-blocking NPCs are solid; "block" NPCs vanish when beaten, so they count as passable.
import {createRequire} from 'module';
const MAPS = createRequire(import.meta.url)('./maps.js');
const SOL = 'TRBWCKZ';
let bad = 0;
const fail = m => { console.log('FAIL', m); bad++; };
const walk = (m, x, y) => {
  const c = m.rows[y]?.[x];
  if (!c || SOL.includes(c)) return false;
  return ![...(m.chests || []), ...(m.signs || []), ...m.npcs.filter(n => !n.block)].some(o => o.x == x && o.y == y);
};
for (const [id, m] of Object.entries(MAPS)) {
  if (m.rows.length != 14 || m.rows.some(r => r.length != 20)) fail(id + ' size');
  for (const w of m.warps) {
    if (!MAPS[w.to]) { fail(id + ' warp to ' + w.to); continue; }
    if (!walk(MAPS[w.to], w.tx, w.ty)) fail(`${id}->${w.to} lands on blocked tile (${w.tx},${w.ty})`);
    if (!walk(m, w.x, w.y)) fail(id + ' warp tile blocked');
  }
}
const seen = new Set(), reach = {}, q = [['grounds', 10, 11], ['sq1', 10, 11]];
while (q.length) {
  const [id, x, y] = q.pop(), k = id + '|' + x + ',' + y;
  if (seen.has(k)) continue;
  seen.add(k);
  if (!walk(MAPS[id], x, y)) continue;
  (reach[id] ??= new Set()).add(x + ',' + y);
  const w = MAPS[id].warps.find(w => w.x == x && w.y == y);
  if (w) q.push([w.to, w.tx, w.ty]);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) q.push([id, x + dx, y + dy]);
}
for (const [id, m] of Object.entries(MAPS)) {
  const next = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach[id]?.has((x + dx) + ',' + (y + dy)));
  for (const o of [...m.npcs, ...(m.chests || []), ...(m.signs || []), ...(m.lottery ? [m.lottery] : [])]) if (!next(o.x, o.y)) fail(`${id}: nothing reachable beside object at ${o.x},${o.y}`);
  if (m.ending && !reach[id]?.has(m.ending.x + ',' + m.ending.y)) fail('ending unreachable');
}
if (!reach.summit) fail('summit not reachable');
if (!reach.sq2) fail('stage 2 draw square not reachable');
for (const id of Object.keys(MAPS)) if (!reach[id]) fail(id + ' not reachable from either stage start');
console.log(bad ? bad + ' problems' : 'maps ok');
process.exit(bad ? 1 : 0);
