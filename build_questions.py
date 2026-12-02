# Builds questions.js from the ars-verbi site's built HTML.  Usage: python build_questions.py <ars-verbi/public>
import re, json, html, random, sys, os
random.seed(7)
D = sys.argv[1]
rd = lambda f: open(os.path.join(D, f), encoding='utf8').read()
txt = lambda s: html.unescape(re.sub(r'<.*?>', '', s, flags=re.S)).strip()
strip = lambda q: q.strip().strip('‘’“”"\'').strip()
Q = []

def mc(cat, q, a, pool):
    d = random.sample([x for x in pool if x != a], 3)
    Q.append(dict(t='mc', cat=cat, q=q, a=a, o=d))

def sa(cat, q, a, kw):
    Q.append(dict(t='sa', cat=cat, q=q, a=a, kw=kw))

def sections(t, tag='h2 class="hl4"'):
    return re.findall(r'<%s>(.*?)</h2>(.*?)(?=<h2|\Z)' % tag, t, re.S)

def items(body):
    return [re.sub(r'<span class="qb-uses">.*?</span>', '', li, flags=re.S) for li in re.findall(r'<li><p>(.*?)</p>', body, re.S)]

# 1. Picnic: quote -> speaker (character quote bank)
who = {}
for name, body in sections(rd('p02-character-quote-bank.html')):
    name = txt(name)
    if name.startswith('The Investigators'): continue
    for li in items(body):
        q = strip(txt(re.sub(r'<em>.*?</em>', '', li, flags=re.S)).rstrip('—–- ').strip())
        if 25 < len(q) < 170: who.setdefault(name, []).append(q)
for n, qs in who.items():
    for q in qs: mc('picnic-who', 'Who said: “%s”' % q, n, list(who))

# 2. quote -> theme (Picnic, Lottery)
def themes(f, cat, textq):
    t = rd(f); th = [txt(h) for h, _ in sections(t)]
    for h, body in sections(t):
        for li in items(body):
            m = re.match(r'(.*?):\s*(.*)', txt(li), re.S)
            q = strip(m.group(2)) if m else ''
            if 25 < len(q) < 190: mc(cat, textq + '“%s”' % q, txt(h), th)
themes('p02-thematic-quote-bank.html', 'picnic-theme', 'Which theme in Picnic at Hanging Rock does this quote best support? ')
themes('p03-quote-banks.html', 'lottery-theme', 'Which theme in The Lottery and Other Stories does this quote best support? ')

# 3. Lottery: quote -> story
st = [txt(h) for h, _ in sections(rd('p03-character-quote-bank.html'))]
for h, body in sections(rd('p03-character-quote-bank.html')):
    for li in items(body):
        q = strip(txt(re.sub(r'<em>.*?</em>', '', li, flags=re.S)).rstrip('—–- ').strip())
        if 25 < len(q) < 170: mc('lottery-story', 'Which story is this from? “%s”' % q, txt(h), st)

# 4. Glossary: definition -> term (MC) and define term (short answer)
STOP = set('about which where their there these those being other would could should while through between rather often usually something someone things because'.split())
gl = re.findall(r'<b>(.*?)</b> <span class="gl-src">(.*?)</span><p>(.*?)</p>', rd('glossary.html'), re.S)
terms = [txt(a) for a, _, _ in gl]
for a, c, d in gl:
    a, d = txt(a), re.split(r'\s+e\.g\.', txt(d))[0].strip()
    if len(d) < 25: continue
    mc('technique', 'Which term matches this definition? ' + d, a, terms)
    ws = sorted({w[:5] for w in re.findall(r'[a-z]{5,}', d.lower()) if w not in STOP}, key=len, reverse=True)
    if len(ws) >= 2: sa('technique-sa', 'In your own words, what is "%s"?' % a, d, ws[:8])

# 5. Vocabulary: give a stronger word
for h, body in re.findall(r'<h2>Instead of “(.*?)”</h2>(.*?)(?=<h2|\Z)', rd('vocabulary.html'), re.S):
    ws = re.findall(r'<span>(.*?)</span>', body)
    if len(ws) > 4: sa('vocab', 'Give one stronger analytical verb to use instead of ‘%s’.' % h, ', '.join(ws[:6]) + '…', ws, ) ; Q[-1]['exact'] = True

open('questions.js', 'w', encoding='utf8').write('const QUESTIONS=' + json.dumps(Q, ensure_ascii=False) + ';\n')
from collections import Counter; print(len(Q), Counter(q['cat'] for q in Q))
