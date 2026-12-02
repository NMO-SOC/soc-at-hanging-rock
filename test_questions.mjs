// Run: node test_questions.mjs. Sanity checks on the generated question bank.
import fs from 'fs';
const Q = JSON.parse(fs.readFileSync('questions.js', 'utf8').replace('const QUESTIONS=', '').replace(/;\s*$/, ''));
let bad = 0;
const fail = m => { console.log('FAIL', m); bad++; };
for (const q of Q) {
  const id = q.q.slice(0, 60);
  if (q.t === 'mc') {
    const all = [q.a, ...q.o];
    if (q.o.length !== 3) fail('needs 3 distractors: ' + id);
    if (new Set(all).size !== all.length) fail('duplicate options: ' + id);
  } else if (q.t === 'sa') {
    if (!q.kw || q.kw.length < 2) fail('short answer needs 2+ keywords: ' + id);
  } else fail('unknown type: ' + id);
  if (/�|â€|Ã/.test(JSON.stringify(q))) fail('bad encoding: ' + id);
}
for (const k of ['picnic-who', 'lottery-story', 'technique', 'jackson', 'jackson-sa']) if (!Q.some(q => q.cat === k)) fail('missing category ' + k);
console.log(bad ? bad + ' problems' : Q.length + ' questions ok');
process.exit(bad ? 1 : 0);
