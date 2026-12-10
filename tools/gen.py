"""章回数据生成：用 tools/units.py 切出来的单元编号写事件，省去手抄原文标记。
用法见 tools/spec/chNN.py：  from gen import *; ch(...); ev(...); write()"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from units import units

J = lambda x: json.dumps(x, ensure_ascii=False)
_state = {}

def ch(n, label, title, subtitle, intro, start):
    _state.update(n=n, label=label, title=title, subtitle=subtitle, intro=intro, start=start, events=[], units=units(n), k=0, prev=None)

def ev(title, loc, scene, show, voice, rng, after=None, collect=None, kind='main', needs='prev', beats=None):
    S = _state
    S['k'] += 1
    eid = f"e{S['n']}_{S['k']}"
    a, b = rng if isinstance(rng, tuple) else (rng, rng)
    pages = []
    for u in S['units'][a:b + 1]:
        p = {'from': u['from'], 'to': u['to']}
        if u['t'] == 'v': p['verse'] = True
        pages.append(p)
    e = {'id': eid, 'title': title, 'loc': loc, 'scene': scene, 'show': show, 'kind': kind,
         'needs': (S['prev'] if needs == 'prev' else needs), 'voice': voice, 'pages': pages, 'after': after, 'collect': collect}
    S['events'].append(e)
    if kind == 'main' or needs == 'prev': S['prev'] = eid
    return eid

def write():
    S = _state
    out = ["import type { Chapter } from '../../types.ts';", '', f"export const ch{S['n']:02d}: Chapter = {{", f"  n: {S['n']},", f"  label: {J(S['label'])},", f"  title: {J(S['title'])},", f"  subtitle: {J(S['subtitle'])},", '  intro: [']
    out += [f"    {J(x)}," for x in S['intro']]
    out += ['  ],', "  anchor: 'none',", f"  start: {J(S['start'])},", '  events: [']
    for e in S['events']:
        out.append('    {')
        out.append(f"      id: {J(e['id'])},"); out.append(f"      title: {J(e['title'])},"); out.append(f"      loc: {J(e['loc'])},"); out.append(f"      scene: {J(e['scene'])},")
        if e['show']: out.append(f"      show: {J(e['show'])},")
        out.append(f"      kind: {J(e['kind'])},")
        if e['needs']: out.append(f"      needs: [{J(e['needs'])}],")
        out.append(f"      voice: {J(e['voice'])},")
        out.append('      pages: [')
        for p in e['pages']:
            out.append(f"        {{ from: {J(p['from'])}, to: {J(p['to'])}{', verse: true' if p.get('verse') else ''} }},")
        out.append('      ],')
        if e['after']: out.append(f"      after: {J(e['after'])},")
        if e['collect']:
            c = e['collect']; out.append(f"      collect: {{ id: {J(c[0])}, name: {J(c[1])}, note: {J(c[2])} }},")
        out.append('    },')
    out += ['  ],', '};', '']
    n = S['n']
    open(f'src/data/chapters/ch{n:02d}.ts', 'w').write('\n'.join(out))
    # 登记
    p = 'src/data/index.ts'; s = open(p).read()
    imp = f"import {{ ch{n:02d} }} from './chapters/ch{n:02d}.ts';"
    if imp not in s:
        s = re.sub(r"(import \{ ch\d+ \} from '\./chapters/ch\d+\.ts';\n)(?!import \{ ch)", lambda m: m.group(1) + imp + '\n', s, count=1)
        s = re.sub(r"(CHAPTERS: Chapter\[\] = \[[^\]]*)\]", lambda m: m.group(1) + f", ch{n:02d}]", s)
        open(p, 'w').write(s)
    print(f"ch{n}: {len(S['events'])} events")
