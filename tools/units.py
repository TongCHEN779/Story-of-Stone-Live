"""把某回原文切成“单元”（每个 ≤ MAXLEN 字），并给出可直接用作 Excerpt 的 from/to 标记。
用法：python3 tools/units.py 6      # 打印单元大纲
被 tools/gen.py 导入。"""
import json, re, sys
MAXLEN = 620

def load(n):
    d = json.load(open(f'public/text/ch{n:03d}.json'))
    return d['blocks']

def split_para(s):
    if len(s) <= MAXLEN: return [s]
    sents = re.findall(r'.*?[。！？]”?’?|.+$', s)
    out, cur = [], ''
    for t in sents:
        if cur and len(cur) + len(t) > MAXLEN:
            out.append(cur); cur = ''
        cur += t
    if cur: out.append(cur)
    return out

def units(n):
    blocks = load(n)
    raw = []
    for b in blocks:
        parts = [b['s']] if b['t'] == 'v' else split_para(b['s'])
        for p in parts: raw.append({'t': b['t'], 's': p})
    # 合并过短的段（“题曰：”之类）到下一段
    merged = []
    carry = ''
    for u in raw:
        if len(u['s']) < 15 and u['t'] == 'p':
            carry += u['s']; continue
        if carry: u = {'t': u['t'], 's': carry + u['s']} if u['t']=='p' else u; carry = ''
        merged.append(u)
    text = '\n'.join(b['s'] for b in blocks)
    res = []; pos = 0
    for u in merged:
        s = u['s']
        a = text.find(s, pos)
        if a < 0:  # 合并产生了跨段字符串：退回逐段定位
            a = text.find(s[:20], pos)
        end = a + len(s)
        k = 6
        while text.find(s[:k]) != a and k < len(s): k += 1
        frm = s[:k]
        j = 5
        while True:
            to = s[-j:]
            if text.find(to, a) + len(to) == end or j >= len(s): break
            j += 1
        res.append({'t': u['t'], 'len': len(s), 'from': frm, 'to': to, 's': s})
        pos = end
    return res

if __name__ == '__main__':
    n = int(sys.argv[1])
    for i, u in enumerate(units(n)):
        s = u['s'].replace('\n', ' / ')
        print(f"{i:>2}{u['t']} {u['len']:>4} {s[:54]}{' … ' + s[-34:] if len(s) > 90 else ''}")
