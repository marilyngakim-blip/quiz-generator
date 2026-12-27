#!/usr/bin/env python3
"""Jana quizzes/topik.json: subtopik bagi setiap soalan, untuk laman Analisis Kelemahan.

Jalankan dari akar repo:  python3 alat/tag_topik.py
Hanya kuiz yang bercampur subtopik perlu ditanda di TAG. Kuiz lain guna subtopik pada tajuknya.
'v' = createdAt kuiz semasa ditanda. Jika kuiz diterbitkan semula, tag lama diabaikan
sehingga skrip ini dijalankan semula (semak dahulu susunan soalannya).
"""
import glob, json, os, re

def julat(s):
    out = []
    for p in s.split(','):
        a, _, b = p.partition('-')
        out += range(int(a), int(b or a) + 1)
    return out

M, S = 'mathematics-tingkatan-2-', 'science-tingkatan-2-'
# id kuiz → { subtopik: nombor soalan }.  '*' = semua soalan yang belum ditanda.
TAG = {
  M+'1.1-1.3': {'1.1 Patterns': '1,2,3,4,9,11,14,20', '1.2 Sequences': '5,6,8,10,16', '1.3 Patterns and Sequences': '*'},
  M+'4.1-4.2': {'4.1 Regular Polygons': '1,2,3', '4.2 Interior and Exterior Angles of Polygons': '*'},
  M+'5.1-5.3': {'5.1 Properties of Circles': '1,2,3,4', '5.2 Symmetry Properties of Chords': '8,9,11,12,20', '5.3 Circumference and Area of a Circle': '*'},
  M+'6.1-6.4': {'6.1 Geometric Properties of 3D Shapes': '1,2,3,4', '6.2 Nets of 3D Shapes': '5,9', '6.3 Surface Area of 3D Shapes': '6,8,11,14,15,19', '6.4 Volume of 3D Shapes': '*'},
  M+'7.1-7.3': {'7.1 Distance': '3,4,5,9,10,11,12', '7.2 Midpoint': '6,7,8,13,14,15,18,20', '7.3 The Cartesian Coordinate System': '*'},
  M+'8.1-8.2': {'8.1 Functions': '1,2,3,4,5,10', '8.2 Graphs of Functions': '*'},
  M+'9.1-9.2': {'9.1 Speed': '1,4,6,7,9,10,11,12,13,17,20', '9.2 Acceleration': '*'},
  M+'11.1-11.3': {'11.1 Transformations': '1,3,8', '11.2 Translation': '2,6,7,9,15,17,19', '11.3 Reflection': '*'},
  M+'11.4-11.6': {'11.5 Isometry': '5,6,7', '11.6 Rotational Symmetry': '8,9,10,15,16', '11.4 Rotation': '*'},
  M+'13.1-13.4': {'13.1 Experimental Probability': '2,4', '13.3 Probability of the Complement': '6,9,20', '13.4 Simple Probability': '14,15,17,18,19', '13.2 Theoretical Probability': '*'},
  M+'2.1': {'2.1 Expansion': '*'}, M+'2.2': {'2.2 Factorisation': '*'}, M+'2.3': {'2.3 Algebraic Expressions': '*'},
  M+'3.1': {'3.1 Algebraic Formulae': '*'}, M+'10.1': {'10.1 Gradient': '*'}, M+'12.1': {'12.1 Measures of Central Tendencies': '*'},
  S+'bab-2-set-1': {'2.2 Nutrient Cycle': '7,8,9,10,14,15,18,20', '2.1 Energy Flow': '*'},
  S+'bab-3-set-1': {'3.1 Classes of Food': '1,2,3,4,5,6,7,11,12,13,14', '3.2 Importance of a Balanced Diet': '*'},
  S+'bab-3-set-2': {'3.4 Absorption and Transportation': '7,10,14,15,18', '3.5 Defecation': '8,16', '3.3 Human Digestive System': '*'},
  'sejarah-tingkatan-2-3.3-3.4': {'3.4 Struktur Sosial': '4,5,8,9,10,14', '3.3 Seni Bina': '*'},
  'geografi-tingkatan-2-1.1-1.2': {'1.2 Jarak': '6,7,8,13,14,15,17,18,19,20', '1.1 Skala': '*'},
  'geografi-tingkatan-2-2.1-2.3': {'Bab 2 Ciri Peta Topografi': '1,2,3,10', 'Bab 2 Garisan Grid': '4,9,20', 'Bab 2 Rujukan Grid dan Arah': '*'},
  'matematik-tahun-6-8.1-8.2': {'8.1 Carta Pai': '1,2,3,4,9,10,11,16,18,19', '8.2 Kebolehjadian': '*'},
  'matematik-tahun-6-2.1-2.2': {'2.1 Pecahan': '1,2,3,4,13,14,17', '2.2 Perpuluhan': '*'},
}

def baca(p):
    with open(p, encoding='utf-8') as f: return json.load(f)

def kemas(t, kat):
    t = t.replace('&', 'dan').strip()
    t = {'Teka-teki visual': 'Teka-teki Visual', 'Nombor dan digit': 'Nombor dan Digit', 'Nombor dan operasi': 'Nombor dan Operasi',
         'Masalah perkataan dan masa': 'Masalah Perkataan dan Masa', 'Masalah perkataan': 'Masalah Perkataan dan Masa',
         'Kombinatorik dan corak': 'Kombinatorik dan Corak', 'Geometri dan ukuran': 'Ruang 3D dan Geometri'}.get(t, t)
    if kat == 'Benjamin':
        t = {'Logik': 'Logik dan Kombinatorik', 'Kombinatorik': 'Logik dan Kombinatorik', 'Masa': 'Masalah Perkataan dan Masa', 'Geometri': 'Luas dan Perimeter'}.get(t, t)
        # Label bebas dalam skema Kertas 2020 → enam topik Benjamin.
        t = {'Gabungan nombor': 'Nombor dan Digit', 'Pembahagian': 'Nombor dan Digit', 'Penambahan': 'Nombor dan Digit', 'Token': 'Nombor dan Digit',
             'Neraca': 'Masalah Perkataan dan Masa', 'Umur': 'Masalah Perkataan dan Masa', 'Purata': 'Masalah Perkataan dan Masa',
             'Kelajuan': 'Masalah Perkataan dan Masa', 'Graf': 'Masalah Perkataan dan Masa', 'Andaian': 'Masalah Perkataan dan Masa',
             'Pantulan': 'Teka-teki Visual', 'Putaran': 'Teka-teki Visual', 'Warna songsang': 'Teka-teki Visual',
             'Isi padu': 'Ruang 3D', 'Piramid bola': 'Ruang 3D'}.get(t, t)
    if kat == 'Ecolier' and t == 'Ruang 3D': t = 'Ruang 3D dan Geometri'
    if kat == 'Cadet':
        t = {'Kombinatorik': 'Kombinatorik dan Corak', 'Kelajuan dan kadar': 'Masa Kelajuan dan Kadar', 'Masalah Perkataan dan Masa': 'Masalah Perkataan', 'Geometri 2D': 'Perimeter dan Sudut'}.get(t, t)
    return t

def main():
    quiz = {}
    for p in glob.glob('quizzes/*.json'):
        d = baca(p)
        if isinstance(d, dict) and 'questions' in d: quiz[d['id']] = d
    hasil = {}

    for qid, tag in TAG.items():
        d = quiz[qid]; n = len(d['questions']); arr = [None] * n
        for nama, s in tag.items():
            if s == '*': continue
            for i in julat(s):
                assert arr[i - 1] is None, (qid, i, 'ditanda dua kali')
                arr[i - 1] = nama
        lalai = [k for k, s in tag.items() if s == '*'][0]
        hasil[qid] = [a or lalai for a in arr]

    # Kangaroo: topik ada dalam penerangan "[Benjamin 2023 S17 · Logik dan Kombinatorik]".
    peta, kurung = {}, re.compile(r'\[(Ecolier|Benjamin|Cadet) (\d{4}) S(\d+)[^\]·]*·\s*([^\]·]+)')
    kang = {}
    for qid in quiz:
        if not qid.startswith('kangaroo-'): continue
        p = 'quizzes/penerangan/%s.json' % qid
        if not os.path.exists(p): continue
        kang[qid] = [kurung.match(x or '') for x in baca(p)['penerangan']]
        for m in kang[qid]:
            if m: peta.setdefault((m[1], m[2], int(m[3])), kemas(m[4], m[1]))
    for qid, ms in kang.items():
        t = quiz[qid]['title']; n = len(quiz[qid]['questions'])
        if len(ms) != n or re.search('Topikal|Berperingkat', t): continue
        k = re.match(r'Kangaroo (\w+) (\d{4}) Set (\d)$', t)
        if k:
            saiz = 7 if k[1] == 'Ecolier' else 8
            arr = [peta.get((k[1], k[2], saiz * (int(k[3]) - 1) + i + 1)) for i in range(n)]
        else:
            arr = [kemas(m[4], m[1]) if m else None for m in ms]
        if sum(a is not None for a in arr) >= n * 0.5: hasil[qid] = [a or 'Topik lain' for a in arr]

    out = {}
    for qid in sorted(hasil):
        arr = hasil[qid]; assert len(arr) == len(quiz[qid]['questions'])
        nama = sorted(set(arr))
        out[qid] = {'v': quiz[qid]['createdAt'], 'n': nama, 't': [nama.index(a) for a in arr]}
    with open('quizzes/topik.json', 'w', encoding='utf-8') as f:
        f.write('{\n' + ',\n'.join(json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in out.items()) + '\n}\n')
    print(len(out), 'kuiz ditanda,', sum(len(v['t']) for v in out.values()), 'soalan')

if __name__ == '__main__': main()
