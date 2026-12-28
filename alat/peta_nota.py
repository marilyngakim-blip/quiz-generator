#!/usr/bin/env python3
"""Jana nota/peta-kuiz.json: id kuiz -> [id nota, bab, tajuk] untuk pautan nota di Papan Misi.
Jalankan dari folder repo selepas menambah atau mengubah nota:  python3 alat/peta_nota.py"""
import glob, json, os
peta = {}
for f in sorted(glob.glob('nota/*.json')):
    if f.endswith('peta-kuiz.json'): continue
    d = json.load(open(f, encoding='utf8'))
    if not isinstance(d, dict) or not isinstance(d.get('bab'), list): continue
    nid = os.path.basename(f)[:-5]
    for b in d['bab']:
        t = b.get('l') or (f"{d['lbl']} {b['n']}" if d.get('lbl') else f"Unit {b['no']}" if b.get('no') else f"Bab {b['n']}")
        if b.get('ms'): t += ': ' + b['ms']
        for k in b.get('kuiz') or []:
            q = k.get('id') if isinstance(k, dict) else k
            # sama seperti carian asal: nota dengan awalan id kuiz sahaja
            if q and q.startswith(nid + '-'): peta.setdefault(q, [nid, b['n'], t])
json.dump(peta, open('nota/peta-kuiz.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(peta), 'kuiz')
