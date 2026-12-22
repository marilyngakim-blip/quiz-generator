// Tetapan muka depan. Ubah di sini sahaja.
// (config.js dijana oleh Google Sheet – jangan campur.)
window.SITE = {
  TAJUK: 'Jom Kuiz!',
  SUBTAJUK: 'Belajar sambil bermain — jawab, semak, ulang!',

  // Tahap persekolahan. Tahap kuiz diambil daripada tajuknya,
  // contoh "Mathematics Tingkatan 2 (2.1)" → Tingkatan 2, "Matematik Tahun 6 (1.1)" → Tahun 6.
  TAHAP: ['Tingkatan 2', 'Tahun 6', 'Tahun 3'],

  // Anak-anak. Bila anak pilih nama, hanya subjek dan kuiz untuk tahapnya dipaparkan.
  ANAK: [
    { nama: 'Elnathan', tahap: 'Tingkatan 2', emoji: '🦁' },
    { nama: 'Ezequiel', tahap: 'Tahun 6',     emoji: '🚀' },
    { nama: 'Elzeario', tahap: 'Tahun 3',     emoji: '🏀' }
  ],

  // Subjek di muka depan.
  //  nama  : nama yang dipaparkan
  //  awalan: awal tajuk kuiz yang dikira sebagai subjek ini (huruf besar/kecil tidak penting)
  //  tahap : tahap yang ada subjek ini
  SUBJEK: [
    { nama: 'Matematik',      awalan: ['Mathematics', 'Matematik'],  emoji: '🔢', warna: '#ff8a3d', tahap: ['Tingkatan 2', 'Tahun 6', 'Tahun 3'] },
    { nama: 'Sains',          awalan: ['Science', 'Sains'],          emoji: '🔬', warna: '#2bb3a3', tahap: ['Tingkatan 2', 'Tahun 6', 'Tahun 3'] },
    { nama: 'Bahasa Melayu',  awalan: ['Bahasa Melayu', 'BM'],       emoji: '📖', warna: '#ff6b6b', tahap: ['Tingkatan 2', 'Tahun 6', 'Tahun 3'] },
    { nama: 'English',        awalan: ['English', 'Bahasa Inggeris'], emoji: '🔤', warna: '#5b8def', tahap: ['Tingkatan 2', 'Tahun 6', 'Tahun 3'] },
    { nama: 'Bahasa Cina',    awalan: ['Bahasa Cina', 'BC'],         emoji: '🏮', warna: '#d64545', tahap: ['Tingkatan 2', 'Tahun 6', 'Tahun 3'] },
    { nama: 'Sejarah',        awalan: ['Sejarah'],                   emoji: '🏛️', warna: '#c47f3a', tahap: ['Tingkatan 2', 'Tahun 6'] },
    { nama: 'Geografi',       awalan: ['Geografi'],                  emoji: '🌏', warna: '#3fae5a', tahap: ['Tingkatan 2'] },
    { nama: 'RBT',            awalan: ['RBT', 'Reka Bentuk'],        emoji: '🛠️', warna: '#8e6cd8', tahap: ['Tingkatan 2', 'Tahun 6'] },
    { nama: 'Kangaroo Math',  awalan: ['Kangaroo'],                  emoji: '🦘', warna: '#e0a800', tahap: ['Tingkatan 2', 'Tahun 6', 'Tahun 3'] }
  ],

  // Folder khas: id kuiz → nama folder (mengatasi folder automatik daripada tajuk).
  FOLDER: {
    'bahasa-melayu-tahun-3-anak-perempuan-yang-baik-ms-9': 'Pemahaman'
  },

  // Tajuk tanpa "Tingkatan/Tahun": kata kunci → tahap (kategori Kangaroo Math).
  KATA_TAHAP: {
    'Pre-Ecolier': 'Tahun 3',   // Tahun 1–2
    'Ecolier': 'Tahun 3',       // Tahun 3–4
    'Benjamin': 'Tahun 6',      // Tahun 5–6
    'Cadet': 'Tingkatan 2'      // Tingkatan 1–2
  },

  // Aplikasi/latihan lain (bukan kuiz dari Google Sheet) yang dipaparkan sebagai kad kuiz.
  //  url   : halaman dalam repo ini (contoh folder aplikasi/) atau pautan https://…
  //  subjek: nama subjek di atas;  tahap: tahap yang dipaparkan
  //  folder: (pilihan) 'Nota' untuk nota; jika tiada, masuk folder Kad Imbas
  PAUTAN: [
    { tajuk: '听写 Kad Imbas Tahun 5 (Ulang kaji)', url: 'aplikasi/tingxie-tahun5.html',
      subjek: 'Bahasa Cina', tahap: 'Tahun 6', ket: '200 perkataan · 20 sesi · Belajar, Kuiz, Tulis' },
    { tajuk: '听写 Kad Imbas Tahun 2 (Ulang kaji)', url: 'aplikasi/tingxie-tahun2.html',
      subjek: 'Bahasa Cina', tahap: 'Tahun 3', ket: '240 perkataan · 24 sesi · Belajar, Kuiz, Tulis' },
    { tajuk: 'Nota Bab 1: Kemahiran Saintifik 科学技能', url: 'nota.html?id=sains-tahun-3&bab=1',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🔍', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 2: Peraturan Bilik Sains 科学室规则', url: 'nota.html?id=sains-tahun-3&bab=2',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🥼', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 3: Manusia 人类', url: 'nota.html?id=sains-tahun-3&bab=3',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🧒', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 4: Haiwan 动物', url: 'nota.html?id=sains-tahun-3&bab=4',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🦁', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 5: Tumbuhan 植物', url: 'nota.html?id=sains-tahun-3&bab=5',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🌱', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 6: Pengukuran 测量', url: 'nota.html?id=sains-tahun-3&bab=6',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '📏', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 7: Ketumpatan 密度', url: 'nota.html?id=sains-tahun-3&bab=7',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🛟', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 8: Asid dan Alkali 酸与碱', url: 'nota.html?id=sains-tahun-3&bab=8',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🍋', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 9: Sistem Suria 太阳系', url: 'nota.html?id=sains-tahun-3&bab=9',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🪐', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 10: Mesin 机械', url: 'nota.html?id=sains-tahun-3&bab=10',
      subjek: 'Sains', tahap: 'Tahun 3', folder: 'Nota', emoji: '🏗️', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 1: Kemahiran Saintifik 科学技能', url: 'nota.html?id=sains-tahun-6&bab=1',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🔍', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 2: Manusia 人类', url: 'nota.html?id=sains-tahun-6&bab=2',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '👶', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 3: Mikroorganisma 微生物', url: 'nota.html?id=sains-tahun-6&bab=3',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🦠', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 4: Hubungan Antara Hidupan 生物之间的相互关系', url: 'nota.html?id=sains-tahun-6&bab=4',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🐠', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 5: Pemeliharaan dan Pemuliharaan 保护和复育', url: 'nota.html?id=sains-tahun-6&bab=5',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🦧', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 6: Daya 力', url: 'nota.html?id=sains-tahun-6&bab=6',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '⚽', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 7: Laju 速度', url: 'nota.html?id=sains-tahun-6&bab=7',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🏎️', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 8: Teknologi Pengawetan Makanan 食物保存技术', url: 'nota.html?id=sains-tahun-6&bab=8',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🥫', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 9: Bahan Buangan 废物', url: 'nota.html?id=sains-tahun-6&bab=9',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '♻️', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 10: Gerhana Bulan dan Gerhana Matahari 月食与日食', url: 'nota.html?id=sains-tahun-6&bab=10',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🌕', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 11: Galaksi 星系', url: 'nota.html?id=sains-tahun-6&bab=11',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🌌', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 12: Kestabilan dan Kekuatan 稳度与强度', url: 'nota.html?id=sains-tahun-6&bab=12',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🏗️', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: 'Nota Bab 13: Teknologi 工艺', url: 'nota.html?id=sains-tahun-6&bab=13',
      subjek: 'Sains', tahap: 'Tahun 6', folder: 'Nota', emoji: '🤖', ket: 'Nota mudah · 中文 + pinyin + BM · 🔊' },
    { tajuk: "Nota Chapter 1: Biodiversity (Biodiversiti)", url: 'nota.html?id=science-tingkatan-2&bab=1',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🌿', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 2: Ecosystem (Ekosistem)", url: 'nota.html?id=science-tingkatan-2&bab=2',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🌳', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 3: Nutrition (Nutrisi)", url: 'nota.html?id=science-tingkatan-2&bab=3',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🥦', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 4: Human Health (Kesihatan Manusia)", url: 'nota.html?id=science-tingkatan-2&bab=4',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '💉', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 5: Water and Solution (Air dan Larutan)", url: 'nota.html?id=science-tingkatan-2&bab=5',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '💧', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 6: Acid and Alkali (Asid dan Alkali)", url: 'nota.html?id=science-tingkatan-2&bab=6',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🍋', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 7: Electricity and Magnetism (Keelektrikan dan Kemagnetan)", url: 'nota.html?id=science-tingkatan-2&bab=7',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '⚡', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 8: Force and Motion (Daya dan Gerakan)", url: 'nota.html?id=science-tingkatan-2&bab=8',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '⚽', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 9: Heat (Haba)", url: 'nota.html?id=science-tingkatan-2&bab=9',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🔥', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 10: Sound Waves (Gelombang Bunyi)", url: 'nota.html?id=science-tingkatan-2&bab=10',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🔊', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 11: Stars and Galaxies in the Universe (Bintang dan Galaksi dalam Alam Semesta)", url: 'nota.html?id=science-tingkatan-2&bab=11',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🌌', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 12: Solar System (Sistem Suria)", url: 'nota.html?id=science-tingkatan-2&bab=12',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🪐', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: "Nota Chapter 13: Meteoroid, Asteroid, Comet (Meteoroid, Asteroid, Komet)", url: 'nota.html?id=science-tingkatan-2&bab=13',
      subjek: 'Sains', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '☄️', ket: 'English + BM · peta minda · 🔊' },
    { tajuk: 'Nota Bab 1: Kerajaan Alam Melayu', url: 'nota.html?id=sejarah-tingkatan-2&bab=1',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🗺️', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 2: Sistem Pemerintahan dan Kegiatan Ekonomi Masyarakat Kerajaan Alam Melayu', url: 'nota.html?id=sejarah-tingkatan-2&bab=2',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '👑', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 3: Sosiobudaya Masyarakat Kerajaan Alam Melayu', url: 'nota.html?id=sejarah-tingkatan-2&bab=3',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '📜', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 4: Agama, Kepercayaan dan Keunikan Warisan Masyarakat Kerajaan Alam Melayu', url: 'nota.html?id=sejarah-tingkatan-2&bab=4',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🛕', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 5: Kesultanan Melayu Melaka', url: 'nota.html?id=sejarah-tingkatan-2&bab=5',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '⛵', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 6: Kesultanan Johor Riau', url: 'nota.html?id=sejarah-tingkatan-2&bab=6',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🏯', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 7: Kesultanan Melayu Pahang, Perak, Terengganu dan Selangor', url: 'nota.html?id=sejarah-tingkatan-2&bab=7',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🏰', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 8: Kerajaan Kedah, Kelantan, Negeri Sembilan dan Perlis', url: 'nota.html?id=sejarah-tingkatan-2&bab=8',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🕌', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 9: Warisan Kerajaan Kedah, Kelantan, Negeri Sembilan dan Perlis', url: 'nota.html?id=sejarah-tingkatan-2&bab=9',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🪁', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 10: Sarawak dan Sabah', url: 'nota.html?id=sejarah-tingkatan-2&bab=10',
      subjek: 'Sejarah', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🛶', ket: 'Nota mudah BM · peta minda · garis masa · 🔊' },
    { tajuk: 'Nota Bab 1: Skala dan Jarak', url: 'nota.html?id=geografi-tingkatan-2&bab=1',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🗺️', ket: 'Nota mudah BM · peta minda · peta · jom kira · 🔊' },
    { tajuk: 'Nota Bab 2: Peta Topografi', url: 'nota.html?id=geografi-tingkatan-2&bab=2',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🧭', ket: 'Nota mudah BM · peta minda · peta topografi · jom kira · 🔊' },
    { tajuk: 'Nota Bab 3: Pengaruh Pergerakan Bumi terhadap Cuaca dan Iklim', url: 'nota.html?id=geografi-tingkatan-2&bab=3',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🌍', ket: 'Nota mudah BM · peta minda · rajah bumi · jom kira · 🔊' },
    { tajuk: 'Nota Bab 4: Cuaca dan Iklim di Malaysia', url: 'nota.html?id=geografi-tingkatan-2&bab=4',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '⛈️', ket: 'Nota mudah BM · peta minda · peta · graf · 🔊' },
    { tajuk: 'Nota Bab 5: Pengangkutan di Malaysia', url: 'nota.html?id=geografi-tingkatan-2&bab=5',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🚌', ket: 'Nota mudah BM · peta minda · peta · jom kira · 🔊' },
    { tajuk: 'Nota Bab 6: Telekomunikasi di Malaysia', url: 'nota.html?id=geografi-tingkatan-2&bab=6',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '📱', ket: 'Nota mudah BM · peta minda · garis masa · peta · 🔊' },
    { tajuk: 'Nota Bab 7: Kepelbagaian Iklim dan Pengaruhnya di Asia', url: 'nota.html?id=geografi-tingkatan-2&bab=7',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🌏', ket: 'Nota mudah BM · peta minda · peta iklim · graf · 🔊' },
    { tajuk: 'Nota Bab 8: Jenis dan Kemajuan Pengangkutan di Asia', url: 'nota.html?id=geografi-tingkatan-2&bab=8',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🚄', ket: 'Nota mudah BM · peta minda · peta · jom kira · 🔊' },
    { tajuk: 'Nota Bab 9: Pemanasan Global', url: 'nota.html?id=geografi-tingkatan-2&bab=9',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🌡️', ket: 'Nota mudah BM · peta minda · rajah · 🔊' },
    { tajuk: 'Nota Bab 10: Teknologi Hijau', url: 'nota.html?id=geografi-tingkatan-2&bab=10',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🌱', ket: 'Nota mudah BM · peta minda · rajah · jom kira · 🔊' },
    { tajuk: 'Nota Bab 11: Panduan Kerja Lapangan', url: 'nota.html?id=geografi-tingkatan-2&bab=11',
      subjek: 'Geografi', tahap: 'Tingkatan 2', folder: 'Nota', emoji: '🔎', ket: 'Nota mudah BM · peta minda · peta pemikiran · 🔊' }
  ]
};
