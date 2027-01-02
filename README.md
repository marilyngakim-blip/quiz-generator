# Quiz Generator – Kuiz Web (GitHub Pages)

Kuiz aneka pilihan dalam bentuk laman web. Murid menjawab di telefon atau komputer. Selepas
menekan **Hantar**, mereka terus nampak markah, soalan yang betul/salah dan jawapan betul.
Setiap cubaan direkodkan dalam Google Sheet anda.

```
Anda tampal 40 soalan di Google Sheet → menu KUIZ WEB → Terbitkan
        │
        ├── Kunci jawapan disimpan dalam Sheet (tab "Kunci") – tidak dilihat murid
        └── Soalan (tanpa jawapan) dihantar ke GitHub → laman kuiz untuk murid

Murid hantar jawapan → Google Sheet menyemak → markah + jawapan betul dipaparkan
                                              → rekod di tab "Markah"
```

Format soalan sama seperti Sheet Quiz Generator (Google Form) yang sedia ada:
**Question | A | B | C | D | Answer | Marks**, bermula di A7. Jadi baris yang sama boleh
ditampal ke Quiz Generator jika anda mahukan Google Form juga.

---

## Persediaan (sekali sahaja)

### Langkah 1 – Hidupkan GitHub Pages

1. Pastikan repo ini **Public** (Settings → General → Danger Zone → Change visibility).
2. Settings → **Pages** → Source: *Deploy from a branch* → Branch: **main**, folder **/ (root)** → Save.
3. Selepas ~1 minit, laman anda: `https://marilyngakim-blip.github.io/quiz-generator/`
   (kuiz contoh: `quiz.html?id=contoh`).

### Langkah 2 – Google Sheet "Kuiz Web"

1. Cipta Google Sheet baharu (akaun Gmail peribadi), namakan **Kuiz Web**.
2. **Extensions → Apps Script**. Padam kod sedia ada, tampal isi fail
   [`apps-script/Code.gs`](apps-script/Code.gs), kemudian Save.
3. Kembali ke Sheet, muat semula. Menu **KUIZ WEB → Sediakan Sheet (kali pertama)**.
   Benarkan akses apabila diminta.
4. Di Apps Script: **Deploy → New deployment** → jenis **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy → salin **Web app URL** (berakhir dengan `/exec`).

### Langkah 3 – Token GitHub (supaya Sheet boleh menerbitkan kuiz)

1. GitHub → Settings → Developer settings → **Personal access tokens → Fine-grained tokens**
   → Generate new token.
   - Repository access: **Only select repositories → quiz-generator**
   - Permissions → Repository permissions → **Contents: Read and write**
   - Salin token.
2. Apps Script → **Project Settings** (ikon gear) → **Script properties** → tambah:

| Property | Nilai |
|---|---|
| `GITHUB_TOKEN` | token dari langkah 3.1 |
| `GITHUB_REPO` | `marilyngakim-blip/quiz-generator` |
| `WEBAPP_URL` | URL `/exec` dari langkah 2.4 |

Jangan kongsi token atau Sheet ini dengan murid.

---

## Cara buat kuiz baharu

1. Minta Claude: *"Buat kuiz Sejarah subtopik 1.3-1.4"*. Claude memberi 40 soalan dalam format
   TSV (Question, A, B, C, D, Answer, Marks).
2. Dalam Sheet **Kuiz Web**, klik **KUIZ WEB → Kosongkan Input Kuiz** (supaya tiada soalan lama tertinggal), kemudian di tab **Input Kuiz**:
   - B1: tajuk, contoh `Sejarah Tingkatan 2 (1.3-1.4)`
   - Kosongkan A7:H300, kemudian tampal soalan di **A7**.
   - (Pilihan) Lajur H: pautan gambar Google Drive untuk soalan bergambar (lihat "Gambar soalan").
3. Menu **KUIZ WEB → Terbitkan Kuiz ke GitHub**. Semak kotak pengesahan (jumlah soalan, soalan pertama dan terakhir, amaran gambar dari kuiz lain) sebelum tekan **Yes**.
4. Tunggu mesej **BERJAYA**. Pautan murid dipaparkan dan disimpan di **B2**. Laman siap
   dalam ~1 minit.

Menerbitkan tajuk yang sama sekali lagi akan **menggantikan** soalan kuiz itu (anda akan ditanya
dahulu). Markah lama kekal.

## Pindahkan kuiz dari Google Form

1. Buka Google Form (akaun yang sama dengan Sheet Kuiz Web), salin pautan dari bar alamat semasa
   **mengedit** Form (`https://docs.google.com/forms/d/…/edit`).
2. Sheet **Kuiz Web** → **KUIZ WEB → Import dari Google Form** → tampal pautan → OK.
3. Soalan aneka pilihan (4 pilihan, ada kunci jawapan) disalin ke tab Input Kuiz, tajuk Form di B1.
   Mesej akhir menyenaraikan soalan yang dilangkau (tiada kunci jawapan / bukan 4 pilihan).
4. Ubah tajuk di B1 supaya bermula dengan nama subjek (contoh `Sejarah Tingkatan 2 (1.3)`), kemudian
   **KUIZ WEB → Terbitkan Kuiz ke GitHub**.

Gambar soalan turut disalin: ia disimpan dalam folder Drive **Kuiz Web – Gambar**, pautannya di lajur H,
dan dimuat naik ke GitHub semasa Terbitkan. Gambar pada *pilihan jawapan* tidak disokong. Ulang langkah ini
untuk setiap Form.

## Ubah perkataan kad imbas 听写

Buka `aplikasi/tingxie-tahun5-data.js` atau `aplikasi/tingxie-tahun2-data.js` di GitHub → ikon pensel ✏️.
Setiap perkataan satu baris: `["aksara", "pinyin", "maksud BM", 1],` (1 = huruf wajib tulis ★, 0 = tidak).
Tambah/buang baris, kemudian **Commit changes**. Jika tersilap tanda petik/koma, aplikasi memaparkan amaran
dan tidak rosak selamanya – betulkan sahaja fail itu.

## Gambar soalan (lajur H)

Lajur H di tab Input Kuiz boleh berisi:
- pautan fail **Google Drive** (muat naik gambar ke Drive → klik kanan → *Copy link* → tampal), atau
- pautan gambar `https://…` lain.

Semasa **Terbitkan**, gambar dimuat naik ke `quizzes/img/<kuiz>/` dan dipaparkan di atas pilihan jawapan.
Saiz maksimum 5 MB setiap gambar.

## Sambung kuiz yang belum siap (walaupun di peranti lain)

Setiap jawapan disimpan automatik, mengikut nama anak:
- serta-merta dalam peranti yang digunakan, dan
- dalam tab **Draf** di Google Sheet (±2 saat kemudian), supaya boleh disambung di telefon/komputer lain.

Bila kembali ke kuiz yang sama, jawapan dipulihkan dan butang **➜ Sambung menjawab** membawa ke soalan
pertama yang belum dijawab (**🔄 Mula semula** memadam jawapan yang disimpan). Draf dipadam selepas
jawapan dihantar. Label kemajuan menunjukkan status: *☁️ disimpan*, *⏳ menyimpan…* atau
*💾 disimpan dalam peranti ini sahaja* (Sheet tidak dapat dihubungi / skrip belum dikemas kini).

> Selepas mengubah `Code.gs`, gunakan **Deploy → Manage deployments → ✏️ Edit → Version: New version →
> Deploy** supaya Web App menggunakan kod baharu (URL kekal sama).

Kad imbas 听写 menyimpan kedudukan dalam setiap sesi dan mod (dalam peranti itu sahaja).

## Rekod markah anak-anak

Bila anak pilih nama di muka depan:
- kotak **📋 Rekod** menunjukkan bilangan kuiz dijawab, cubaan dan purata markah terkini;
- setiap kad kuiz menunjukkan markah setiap cubaan (*Cubaan 1: 28/40 · Cubaan 2: 34/40*);
- tapisan **✅ Sudah dijawab / ⏳ Belum dijawab**.

Sebelum menjawab kali kedua, laman kuiz menunjukkan **📊 Markah kamu sebelum ini**; selepas hantar,
**📊 Perbandingan markah** menyenaraikan semua cubaan dengan beza markah (📈 +6).
Rekod diambil dari tab **Markah** di Google Sheet (sama di semua peranti; perlu Deploy versi baharu
selepas mengemas kini `Code.gs`). Jika Sheet tidak dapat dihubungi, rekod dalam peranti itu digunakan.

## Melihat markah

Tab **Markah**: masa, kuiz, nama, kelas, nombor cubaan, markah, peratus dan jawapan murid.
Lajur **Cubaan** menunjukkan jika murid menjawab lebih daripada sekali.

## Papan Misi (`misi.html`)

Empat misi setiap hari mengikut jadual anak: dua kuiz subjek, piano dan baca buku.
- Misi kuiz siap sendiri apabila anak menjawab kuiz subjek itu pada hari yang sama (40% ke atas).
  Hanya **cubaan pertama** setiap kuiz diberi bintang; jika semua kuiz subjek itu sudah dijawab, ulangan dikira 1 bintang.
- Bagi subjek dalam `PILIHAN` (BM, English, Bahasa Cina), anak memilih kuiz buku teks (Unit/Tema/Bab) atau
  karangan dan kefahaman (semua kuiz lain, terbaru dahulu). Kuiz yang baru diterbitkan masuk sendiri. Bintangnya sama.
- Nombor muka surat buku karangan: medan `hal` dalam `quizzes/petikan/<id>.json`, tajuk kuiz `…-ms N)` dan `ms` dalam `misi-data.js`.
  Sebelum menambah karangan baharu, semak `hal` bagi tahap yang sama supaya muka surat itu tidak dibuat dua kali
  (Bahasa Cina Tahun 3 setakat ini: m.s. 1–50; Bahasa Cina Tahun 6, buku 华文4·5·6年级: m.s. 2).
- Satu hari satu karangan: `KARANGAN_HARIAN` dalam `misi-data.js` (Elzeario, Bahasa Cina). Urutan ikut `hal`; karangan yang belum lulus dibawa ke hari berikutnya.
- Karangan untuk misi "Salin dan baca karangan": senarai `KARANGAN` dalam `misi-data.js`, dibuka dalam `karangan.html?id=…`
  (teks daripada `quizzes/petikan/<id>.json`). Kuiz bertajuk `… (Karangan …)` yang terbit mulai `KARANGAN_BARU` masuk sendiri;
  1 bintang dikira apabila kuiznya lulus, dan kuiz itu tidak dikira untuk misi web.
- Setiap hari Kangaroo Math, latihan buku kerja diganti dengan satu kuiz **Kancil Science** (1 bintang, dikira sendiri). Tetapan: `GANTI_KERJA`. Susunan: topikal, set kertas, kemudian simulasi.
- Kuiz Kangaroo dan Kancil Science Tahun 3 (Ecolier, Alpha): paling banyak **8 soalan** setiap kuiz.
- Kuiz yang sudah dijawab kekal dalam kad misi hari itu dan dalam **Kuiz yang sudah dijawab** (semua hari). **Lihat semula**
  membuka `quiz.html?id=…&semak=1&cubaan=N`: jawapan anak, jawapan betul dan penerangan, tanpa mengubah markah atau bintang.
  Jawapan setiap cubaan disimpan dalam tab **Draf** (QuizId `semakan.<id kuiz>`; jawapan sebelum 30 Dis 2026 dibaca daripada tab Markah melalui formula dalam baris `semakan-lama`); **jangan padam baris itu**.
- **Sebelum mengubah soalan kuiz yang sudah dijawab**, jalankan `python3 alat/arkib_kuiz.py <id kuiz>` supaya soalan asal kekal boleh dilihat
  semula (`quizzes/arkib/`). Tanpa arkib, laman menunjukkan soalan terkini dengan jawapan betul sahaja.
- Piano dan baca buku ditanda oleh anak. Kecuali `BUKU_AUTO` dalam `misi-data.js`: bagi Elzeario, pada hari Buku Cina, misi baca buku siap sendiri apabila kuiz karangan Bahasa Cina hari itu lulus. Tanda disimpan dalam tab **Draf** (QuizId `papan-misi`); **jangan padam baris itu**.
- Bintang dikira semula daripada tab Markah dan tanda itu, bermula dari tarikh `MULA`.
- Jadual, hadiah, bilangan bintang dan fasa Kangaroo: ubah dalam [`misi-data.js`](misi-data.js).

## Analisis Kelemahan (`analisis.html`)

Laman untuk guru/ibu bapa: subtopik paling lemah setiap murid dan seluruh kelas, soalan yang dijawab salah,
serta pautan ke kuiz dan nota topik itu. Data dibaca dari tab **Markah** dan **Kunci**, dan dilindungi PIN.

Persediaan (sekali sahaja):
1. Apps Script: ganti kod dengan [`apps-script/Code.gs`](apps-script/Code.gs) terkini → Save.
2. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** (URL kekal sama).
3. Muat semula Sheet → **KUIZ WEB → Tetapkan PIN Analisis** (sekurang-kurangnya 6 aksara).

Sebelum langkah ini siap, laman hanya boleh dibuka dalam **mod ringkas** (markah setiap kuiz, tanpa soalan).

- *Lemah* < 60%, *Sederhana* 60–79%, *Kuasai* ≥ 80%. Kurang daripada 5 soalan ditanda "data sedikit".
- Cubaan yang separuh atau lebih soalannya kosong tidak dikira.
- Cubaan pada versi lama kuiz (kunci sudah berubah) dikira sebagai markah keseluruhan sahaja, tanpa butiran soalan.
- Subtopik diambil daripada tajuk kuiz. Kuiz yang bercampur subtopik ditanda soalan demi soalan dalam
  `quizzes/topik.json`, dijana oleh `alat/tag_topik.py`. Jika kuiz itu diterbitkan semula, semak tag dalam skrip
  dan jalankan semula; sementara itu laman kembali menggunakan tajuk kuiz.

## Mahu Google Form juga?

Salin baris soalan dari tab Input Kuiz (A7:G…) dan tampal ke Sheet Quiz Generator di A7, set
B1, kemudian **QUIZ GENERATOR → Create Current Quiz** seperti biasa.

## Had GitHub Pages (akaun percuma)

- Saiz laman 1 GB (satu kuiz ≈ 20 KB), trafik ~100 GB sebulan. Lebih daripada cukup untuk sekolah.
- Repo mesti Public. Soalan boleh dilihat umum, **jawapan tidak** (kekal dalam Google Sheet).

## Ubah muka depan (`site.js`)

Buka [`site.js`](site.js) di GitHub → ikon pensel ✏️ → ubah → **Commit changes**.

- `TAJUK`, `SUBTAJUK`: teks besar di muka depan.
- `TAHAP`: senarai tahap (Tingkatan 2, Tahun 6, Tahun 3). Tahap kuiz diambil daripada tajuknya,
  contoh `Matematik Tahun 6 (1.1)` → Tahun 6.
- `ANAK`: nama, tahap dan emoji setiap anak. Bila anak pilih nama, hanya subjek dan kuiz tahapnya
  dipaparkan, dan namanya diisi automatik dalam kuiz. Markah terbaik dipaparkan pada kad kuiz.
- `SUBJEK`: petak subjek (nama, emoji, warna), `awalan` tajuk kuiz yang dikira sebagai subjek itu
  (contoh `Mathematics` dan `Matematik`), dan `tahap` yang ada subjek itu.

- `PAUTAN`: aplikasi/latihan lain (bukan kuiz dari Google Sheet) yang dipaparkan sebagai kad, contoh
  kad imbas 听写 dalam folder `aplikasi/`. Isi `tajuk`, `url`, `subjek`, `tahap` dan `ket` (keterangan).
  Markah aplikasi ini tidak direkodkan di Google Sheet.

- `KATA_TAHAP`: kata kunci dalam tajuk yang menentukan tahap jika tajuk tiada "Tingkatan/Tahun",
  contoh kategori Kangaroo Math: Pre-Ecolier/Ecolier → Tahun 3, Benjamin → Tahun 6, Cadet → Tingkatan 2.

Tajuk kuiz yang baik: **Subjek + Tahap + (subtopik)**, contoh `Sains Tahun 3 (1.1)`.
Di tab **Markah**, lajur *Kelas* kini mengandungi tahap kuiz.

## Fail dalam repo ini

| Fail | Fungsi |
|---|---|
| `index.html`, `assets/home.js` | Muka depan: pilih anak, petak subjek, senarai kuiz |
| `quiz.html`, `assets/quiz.js` | Laman menjawab kuiz (markah, bintang, konfeti) |
| `assets/style.css`, `assets/common.js` | Reka bentuk dan fungsi dikongsi |
| `site.js` | Tetapan muka depan (tahap, anak, subjek, pautan aplikasi) |
| `manifest.webmanifest`, `sw.js`, `assets/pasang.js` | App "Jom Kuiz!": nama dan ikon, simpanan luar talian, butang Pasang app |
| `aplikasi/tingxie-tahun5.html`, `aplikasi/tingxie-tahun2.html` | Kad imbas 听写 Bahasa Cina Tahun 5 dan Tahun 2 |
| `aplikasi/tingxie-tahun5-data.js`, `aplikasi/tingxie-tahun2-data.js` | Senarai perkataan kad imbas – edit di sini (satu perkataan satu baris) |
| `quizzes/*.json` | Soalan setiap kuiz (tanpa jawapan) – dijana oleh Sheet |
| `quizzes/index.json` | Senarai kuiz – dijana oleh Sheet |
| `config.js` | URL Web App – dijana oleh Sheet |
| `apps-script/Code.gs` | Skrip untuk Google Sheet |

## TaipSoalan

Folder [`taipsoalan/`](taipsoalan/) mengandungi sistem Python untuk menaip semula kertas soalan Matematik SPM Kertas 2 kepada fail Word yang bersih. Lihat [`taipsoalan/README.md`](taipsoalan/README.md).

## Kemas kini laman (cache)

`index.html` dan `quiz.html` memuatkan fail CSS/JS dengan nombor versi (`?v=20261125`). Selepas mengubah
fail dalam `assets/`, `site.js` atau `config.js`, tukar nombor itu (contoh tarikh hari ini) supaya telefon
mengambil fail baharu dan bukan salinan lama.

## Cetak kuiz (salinan offline)

Di laman setiap kuiz, tekan **🖨️ Cetak soalan** (atau buka `print.html?id=<id kuiz>`). Halaman cetak
menyediakan kertas soalan A4 hitam putih: ruang Nama/Kelas/Tarikh/Markah, semua soalan, pilihan dan rajah
(tanpa jawapan), serta **Kertas Jawapan** (bulatan A–D/E) di halaman akhir – boleh dimatikan sebelum cetak.
Tekan **Cetak / Simpan PDF**.

## Folder unit/bab/topikal

Di muka depan, kuiz dikumpul dalam folder yang boleh dibuka/tutup, dijana automatik daripada tajuk:
`(3.1-3.2)` → **Bab 3**, `(Unit 2 Bahagian 4)` → **Unit 2**, `(Tema 1 …)` → **Tema 1**, `(Bab 1)` → **Bab 1**,
`(Pemahaman …)` → **Pemahaman**; Kangaroo: `2021 Set 2` → **Kertas 2021**, serta **Diagnostik**, **Topikal**,
**Berperingkat**, **Simulasi**. Tajuk lain masuk **Lain-lain**, kecuali ditetapkan dalam `FOLDER` di `site.js` (id kuiz → folder). Kuiz dalam folder disusun ikut nombor.

### 1 bab = 3 hari (Sains Tahun 3, Tahun 6, Science Tingkatan 2, Matematik Tahun 3)

Bahasa Melayu Tahun 3, Bahasa Melayu Tahun 6 dan Geografi Tingkatan 2: 1 bab = 2 hari (2 nota + 2 kuiz). English Tingkatan 2: 1 unit = 5 hari.

- Setiap bab ada 3 kuiz: `sains-tahun-3-bab-01-hari-1`, `…-hari-2`, `…-hari-3` (Tahun 3: 10 soalan, Tahun 6: 20 soalan, aras 5:3:2).
- Nota `nota/sains-tahun-3.json` dan `-6.json` dibahagi dengan medan `"hari"` seperti Bahasa Cina, jadi nota hari itu sepadan dengan kuiznya.
- Kuiz lama (`sains-tahun-3-1.1`, `sains-tahun-6-2.1` …) tidak lagi disenaraikan, tetapi fail, kunci dan rekod markahnya masih ada. Semua soalannya sudah dipindahkan ke kuiz hari.
- Kunci jawapan ditulis terus ke tab Kunci, bukan melalui menu Terbitkan. Menerbitkan semula dari menu akan membuang pinyin dan terjemahan.

### Papan Misi: nota dahulu, kemudian kuiz

- Mulai `PISAH` dalam `misi-data.js`, 2 bintang web bagi setiap subjek dibahagi: baca nota 1 bintang, kuiz 1 bintang. Kangaroo (`TANPA_NOTA`) kekal 2 bintang untuk kuiz.
- Nota dikira dibaca apabila setiap bahagian berada di skrin sekurang-kurangnya `NOTA_SAAT` saat. Bar di bawah laman nota menunjukkan kemajuan.
- Cubaan pertama kuiz dikunci sehingga notanya dibaca pada hari itu, termasuk dari muka depan. Kunci ini tidak dikenakan jika tiada anak dipilih, kuiz tiada nota, atau kuiz sudah pernah dijawab. Matikan dengan `NOTA_DAHULU: false`.
- Kuiz baharu mesti ada dalam `nota/peta-kuiz.json` (lihat di bawah) supaya dikunci pada nota yang betul.

### Papan Misi: pautan nota yang laju

Selepas menambah atau mengubah nota, jalankan `python3 alat/peta_nota.py` untuk mengemas kini `nota/peta-kuiz.json`. Papan Misi mencari pautan nota dalam fail kecil ini dahulu, bukan dalam fail nota yang besar.

### Bahasa Cina Tahun 3 dan Tahun 6: 1 unit = 3 hari

- Setiap unit ada 3 kuiz: `bahasa-cina-tahun-3-unit-01-hari-1`, `…-hari-2`, `…-hari-3`. Tahun 3: 10 soalan setiap kuiz. Tahun 6: 20 soalan.
- Nota juga 3 bahagian. Dalam `nota/bahasa-cina-tahun-3.json` dan `-6.json`, medan `"hari"` setiap unit menetapkan bahagian (`s`), kata kunci (`k`) dan "Cuba jawab" (`u`) bagi setiap hari. Pautan: `nota.html?id=bahasa-cina-tahun-3&bab=1&hari=2` (`hari=semua` untuk semua).
- Di `site.js`, `hari: [topik 1, topik 2, topik 3]` meletakkan kad nota dalam folder unit yang sama dengan kuiznya.
- Kuiz lama satu unit (`…-unit-01.json`, 20 soalan) tidak lagi disenaraikan, tetapi failnya masih ada.

## Carian soalan

Kotak **🔍 Cari soalan** di muka depan mencari dalam teks soalan dan pilihan jawapan (semua perkataan mesti ada,
huruf besar/kecil tidak penting) bagi tahap anak yang dipilih dan subjek semasa; **Cari semua tahap** meluaskan
carian. Soalan dimuat turun sekali sahaja semasa carian pertama. Tekan hasil untuk membuka kuiz terus pada soalan
itu (`quiz.html?id=…&q=N`).

## Permainan Cari Kata

Di laman setiap kuiz, tekan **🔤 Cari Kata** (`carikata.html?quiz=<id kuiz>`). Perkataan dipilih secara
automatik daripada pilihan jawapan (dan teks soalan) kuiz itu, jadi setiap kuiz ada permainannya sendiri;
setiap kali "Main lagi", perkataan dan grid berubah.
- Tahun 1–3: grid 9×9, 6 perkataan, mendatar dan menegak sahaja.
- Tahap lain: grid 12×12, 9 perkataan, semua arah termasuk pepenjuru dan terbalik.
- Kuiz bahasa Cina (cth Sains SJKC): istilah 2–5 aksara daripada pilihan jawapan (找字), grid lebih kecil.
- Kuiz nombor sahaja (cth Matematik) tidak sesuai dan akan memaparkan mesej.
Pilih perkataan dengan menekan huruf pertama kemudian huruf terakhir, atau seret. Masa terbaik setiap anak
disimpan dalam peranti.

---

## Modul PdPc 2027 (versi murid)

Folder [`modul-pdpc/`](modul-pdpc/) ialah laman murid untuk Modul Matematik SPM Tingkatan 4 dan 5:
soalan setiap bab (boleh dimuat turun untuk cetak / PDF) dan peta minda Tingkatan 4.

- Pautan: `https://marilyngakim-blip.github.io/quiz-generator/modul-pdpc/`
- RPH, rak bahan dan skema jawapan **tidak** dimasukkan di sini. Semuanya kekal di laman
  Claude milik guru, termasuk butang kebenaran untuk membuka skema.
