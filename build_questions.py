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
            if 25 < len(q) < 190:
                mc(cat, textq + '“%s”' % q, txt(h), th)
                Q[-1]['src'] = m.group(1) if m else ''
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


# 6. Hand-written plot/analysis questions for "The Lottery" (stage 2). Facts follow the story and the site's study guide.
def x(cat, q, a, o): Q.append(dict(t='mc', cat=cat, q=q, a=a, o=o))
def xs(q, a, kw): sa('lottery-sa', q, a, kw)
x('lottery-plot', 'On what date does the lottery take place?', 'June 27th', ['June 21st', 'July 4th', 'August 27th'])
x('lottery-plot', 'What do the boys put in their pockets at the start of the story?', 'Stones', ['Slips of paper', 'Coins', 'Wood chips'])
x('lottery-plot', 'Who conducts the lottery?', 'Mr Summers', ['Mr Graves', 'Old Man Warner', 'Bill Hutchinson'])
x('lottery-plot', 'Who assists Mr Summers, as the postmaster?', 'Mr Graves', ['Mr Adams', 'Mr Martin', 'Old Man Warner'])
x('lottery-plot', 'Who says ‘Lottery in June, corn be heavy soon’?', 'Old Man Warner', ['Mr Summers', 'Mr Adams', 'Tessie Hutchinson'])
x('lottery-plot', 'Why is the title of the story ironic?', 'A lottery suggests a prize, but this ‘winner’ is killed', ['The lottery has no winner at all', 'The villagers never gamble', 'The draw is run by a lottery company'])
x('lottery-plot', 'What replaced the original wood chips used in the lottery?', 'Slips of paper', ['Coloured stones', 'Playing cards', 'Metal tokens'])
x('lottery-plot', 'Which character arrives late, saying she forgot what day it was?', 'Tessie Hutchinson', ['Mrs Delacroix', 'Mrs Dunbar', 'Mrs Graves'])
x('lottery-plot', 'What does Tessie protest when her husband draws the marked slip?', 'That he was not given enough time to choose', ['That the slips were forged', 'That the lottery should be held in July', 'That her children were too young'])
x('lottery-plot', 'What does Old Man Warner call the villages that talk of giving up the lottery?', 'A pack of crazy fools', ['Cowards and traitors', 'Lazy farmers', 'Foolish children'])
x('lottery-plot', 'What does the name ‘Mr Graves’ hint at?', 'Death', ['Wealth', 'Honesty', 'The harvest'])
x('lottery-plot', 'Which young child is handed pebbles to take part?', 'Little Davy Hutchinson', ['Bobby Martin', 'Dickie Delacroix', 'Nancy Hutchinson'])
x('lottery-plot', 'What effect does the ‘clear and sunny’ opening setting have?', 'The calm start makes the violence more shocking', ['It tells the reader the lottery is safe', 'It shows the village is poor', 'It signals a coming storm'])
x('lottery-plot', 'What do the villagers having forgotten the ritual yet remembered the stones suggest?', 'The violence outlives any meaning the tradition had', ['The stones were holy', 'The ritual was easy to remember', 'The box was lost on purpose'])
x('lottery-plot', 'Which family draws the marked slip?', 'The Hutchinsons', ['The Delacroixs', 'The Martins', 'The Dunbars'])
x('lottery-plot', 'What marks the fatal slip of paper?', 'A black spot', ['A red cross', 'A torn corner', 'A signature'])
x('lottery-plot', 'How is the tone of the narration best described?', 'Calm and matter-of-fact, never judging the villagers', ['Angry and accusing', 'Tearful and sentimental', 'Comic and mocking'])
x('lottery-plot', 'Who tells Mr Summers about villages giving up the lottery?', 'Mr Adams', ['Mr Martin', 'Mr Graves', 'Bill Hutchinson'])
xs('In your own words, why is the title ‘The Lottery’ ironic?', 'A lottery usually promises luck or a prize, but here the ‘winner’ is stoned to death.', ['winne', 'prize', 'kill', 'stone', 'death', 'dies'])
xs('What do Mr Summers and Mr Graves represent in the story?', 'The authority figures who keep the ritual going and make it seem normal and official.', ['autho', 'tradi', 'ritua', 'power', 'contr', 'offic'])
xs('What does Old Man Warner’s attitude to change show?', 'He defends tradition and fears change, showing how fear of progress keeps harmful customs alive.', ['tradi', 'fear', 'chang', 'progr', 'resis', 'refus'])
xs('Why does Tessie protest only after she is chosen?', 'She accepted the lottery until it threatened her, showing how people support cruel customs until they become the victim.', ['selfi', 'until', 'threa', 'hypoc', 'victi', 'fair'])
xs('What does the detail that the villagers remember the stones but not the ritual suggest?', 'The violence has outlived any meaning the tradition once had; people keep the cruelty without understanding why.', ['viole', 'outli', 'meani', 'ritua', 'tradi', 'empty'])
xs('What is Jackson criticising in ‘The Lottery’?', 'Blind conformity to tradition, ritual violence and scapegoating, where ordinary people take part without questioning.', ['tradi', 'blind', 'confo', 'viole', 'scape', 'ritua'])

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jackson_questions import JACKSON
for key, (mcs, sas) in JACKSON.items():
    for q, a, o in mcs: Q.append(dict(t='mc', cat='jackson', story=key, q=q, a=a, o=o))
    for q, a, kw in sas: Q.append(dict(t='sa', cat='jackson-sa', story=key, q=q, a=a, kw=kw))

open('questions.js', 'w', encoding='utf8').write('const QUESTIONS=' + json.dumps(Q, ensure_ascii=False) + ';\n')
from collections import Counter; print(len(Q), Counter(q['cat'] for q in Q))
