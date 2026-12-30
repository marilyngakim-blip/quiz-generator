"""Simpan soalan semasa sesuatu kuiz sebelum kuiz itu diubah, supaya "Lihat semula" di Papan Misi masih boleh
memaparkan soalan asal yang dijawab anak.   Guna: python3 alat/arkib_kuiz.py <id kuiz> [<id kuiz> ...]
Hasil: quizzes/arkib/<id>.<cap>.json (cap sama dengan capKuiz() dalam assets/common.js)."""
import json, os, sys


def cap(quiz):
    t = '\n'.join('|'.join([q['q']] + q['options']) for q in quiz['questions'])
    b, h, s = t.encode('utf-16-le'), 5381, ''
    for i in range(0, len(b), 2):
        h = (h * 33 + b[i] + 256 * b[i + 1]) % 4294967296
    while h:
        h, m = divmod(h, 36)
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[m] + s
    return s


if __name__ == '__main__':
    os.makedirs('quizzes/arkib', exist_ok=True)
    for i in sys.argv[1:]:
        quiz = json.load(open(f'quizzes/{i}.json', encoding='utf-8'))
        p = f'quizzes/penerangan/{i}.json'
        d = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
        quiz['jawapan'], quiz['penerangan'] = d.get('jawapan') or [], d.get('penerangan') or []
        out = f'quizzes/arkib/{i}.{cap(quiz)}.json'
        json.dump(quiz, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(out)
