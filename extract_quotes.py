# One-off: pull "who said it" quotes from ars-verbi's Picnic character quote bank.
import re, json, html, sys
src = sys.argv[1]
t = open(src, encoding='utf8').read()
out = {}
for m in re.finditer(r'<section class="level4" id="[^"]+">\s*<h2 class="hl4">(.*?)</h2>(.*?)</section>', t, re.S):
    name = html.unescape(re.sub('<.*?>', '', m.group(1))).strip()
    if name.startswith('The Investigators'): continue
    qs = []
    for li in re.findall(r'<li><p>(.*?)</p>', m.group(2), re.S):
        q = html.unescape(re.sub(r'<em>.*?</em>', '', li, flags=re.S))
        q = re.sub('<.*?>', '', q).strip()
        q = re.sub(r'\s*[—–-]\s*$', '', q).strip().strip('“”"').strip()
        if 25 < len(q) < 160: qs.append(q)
    if qs: out[name] = qs
open('quotes.js','w',encoding='utf8').write('const QUOTES='+json.dumps(out,ensure_ascii=False,indent=1)+';
')
print({k: len(v) for k, v in out.items()})
