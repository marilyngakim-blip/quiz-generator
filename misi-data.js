// Tetapan Papan Misi (misi.html). Ubah di sini sahaja, kemudian Commit changes.
// Jadual daripada fail "Jadual Belajar Anak.xlsx" (tab Jadual Ringkas).
// Nama subjek mesti sama dengan SUBJEK dalam site.js.
(function () {
  const M = 'Matematik', S = 'Sains', K = 'Kangaroo Math', BM = 'Bahasa Melayu', BC = 'Bahasa Cina', BI = 'English';
  const ADIK = {
    Isnin:  [M, BC, 'Buku Cina'],
    Selasa: [S, BM, 'Buku Melayu'],
    Rabu:   [K, BC, 'Buku Cina'],
    Khamis: [M, BI, 'Buku Inggeris'],
    Jumaat: [S, BM, 'Buku Melayu'],
    Sabtu:  [K, BC, 'Buku Cina'],
    Ahad:   [S, BI, 'Buku Inggeris']
  };
  const ADIK2 = Object.assign({}, ADIK, { Ahad: [BM, BI, 'Buku Inggeris'] });
  window.MISI = {
    MULA: '2026-12-23',     // bintang dikira mulai tarikh ini
    BARU: '2026-12-28',     // peraturan bintang baharu bermula tarikh ini; hari sebelumnya kekal ikut peraturan lama
    PISAH: '2026-12-29',    // mulai tarikh ini: nota 1 bintang + kuiz 1 bintang, dan nota mesti dibaca dahulu
    NOTA_DAHULU: true,      // kunci kuiz (cubaan pertama) sehingga notanya dibaca hari itu; false = tidak dikunci
    NOTA_JUMLAH: 60,        // masa minimum (saat) keseluruhan satu nota
    NOTA_SAAT: 15,          // masa minimum (saat) bagi setiap bahagian nota supaya dikira dibaca
    SASARAN: 82,            // markah sasaran setiap subjek (%)
    SELESAI_MIN: 40,        // markah minimum supaya kuiz dikira selesai (%)

    // Hari: [Subjek 1, Subjek 2, buku yang dibaca]
    JADUAL: {
      Elzeario: ADIK,
      Ezequiel: ADIK,
      Elnathan: {
        Isnin:  [M, BM, 'Buku Melayu'],
        Selasa: [S, BC, 'Buku Cina'],
        Rabu:   [K, 'Sejarah', 'Buku Inggeris'],
        Khamis: [M, BM, 'Buku Melayu'],
        Jumaat: [S, BC, 'Buku Cina'],
        Sabtu:  [K, BI, 'Buku Inggeris'],
        Ahad:   ['RBT', 'Geografi', 'Buku Cina']
      }
    },

    // Perubahan jadual mengikut tarikh ('dari' = tarikh mula; yang terkini digunakan). JADUAL di atas kekal untuk hari sebelumnya,
    // supaya bintang yang sudah dikumpul tidak berubah. Disusun supaya semua kuiz habis selewat-lewatnya Julai 2027.
    JADUAL_BARU: [
      { dari: '2026-12-30', jadual: { Elzeario: ADIK2, Ezequiel: ADIK2 } },                 // BM 3 kali, Sains 2 kali seminggu
      { dari: '2027-03-22', jadual: {                                                       // slot Kangaroo diganti
        Ezequiel: {
          Isnin:  [M, BC, 'Buku Cina'],
          Selasa: [S, BM, 'Buku Melayu'],
          Rabu:   ['Sejarah', BC, 'Buku Cina'],
          Khamis: [S, BI, 'Buku Inggeris'],
          Jumaat: [S, BM, 'Buku Melayu'],
          Sabtu:  ['Sejarah', BC, 'Buku Cina'],
          Ahad:   [BM, BI, 'Buku Inggeris']
        },
        Elnathan: {
          Isnin:  [M, BM, 'Buku Melayu'],
          Selasa: [S, BC, 'Buku Cina'],
          Rabu:   ['Geografi', 'Sejarah', 'Buku Inggeris'],
          Khamis: [M, BM, 'Buku Melayu'],
          Jumaat: [S, BC, 'Buku Cina'],
          Sabtu:  ['Sejarah', BI, 'Buku Inggeris'],
          Ahad:   ['RBT', 'Geografi', 'Buku Cina']
        }
      } }
    ],

    // Bab permulaan kuiz baharu = bab terakhir yang anak itu belajar sebelum kuiz dibahagi 3 hari. Mulai tarikh 'dari', kuiz bermula dari bab ini.
    // Bab sebelumnya masih boleh dibuka di laman utama, dan dicadangkan semula selepas bab terakhir siap.
    MULA_BAB: {
      Elzeario: { [S]: { dari: '2026-12-29', bab: 3 } },
      Ezequiel: { [S]: { dari: '2026-12-29', bab: 2 } },
      Elnathan: { [S]: { dari: '2026-12-29', bab: 2 }, Sejarah: { dari: '2026-12-29', bab: 4 }, [M]: { dari: '2026-12-29', bab: 3 }, [BM]: { dari: '2026-12-29', bab: 3 }, Geografi: { dari: '2026-12-29', bab: 2 } }
    },

    // Peraturan bintang (mulai BARU), untuk setiap subjek hari itu:
    //   Baca nota: 1 bintang (dikira sendiri selepas semua bahagian nota dibaca)
    //   Kuiz di web: 1 bintang (nota sudah dibaca dan markah SELESAI_MIN ke atas)
    //   Subjek TANPA_NOTA: kuiz sahaja, 2 bintang ('web')
    //   Tugasan buku (ditanda sendiri oleh anak): 1 bintang
    // Piano dan baca buku: 1 bintang setiap satu.
    BINTANG: { web: 2, nota: 1, kuiz: 1, kerja: 1, piano: 1, buku: 1, bonus: 0 },   // bonus 0: tiada bonus, paling banyak 8 bintang sehari
    TANPA_NOTA: [K],        // subjek yang belum ada nota di web: misi web hanya kuiz
    KERJA: {
      bahasa: { emoji: '✍️', nama: 'Salin dan baca karangan', ket: 'Salin satu karangan dalam buku, kemudian baca dengan kuat' },
      lain:   { emoji: '📒', nama: 'Latihan buku kerja', ket: 'Sekurang-kurangnya 2 muka surat, topik sama seperti di web' }
    },

    // Karangan untuk misi "Salin dan baca karangan" (karangan.html?id=…). Letak yang terbaru di atas.
    // auto: true = bintang misi ini dikira sendiri apabila kuiz karangan itu lulus (SELESAI_MIN), mulai tarikh 'dari'.
    // Kuiz itu tidak dikira lagi untuk misi web, supaya satu kuiz tidak memberi bintang dua kali.
    // Kuiz lain bertajuk "… (Karangan …)" yang terbit mulai KARANGAN_BARU masuk sendiri untuk semua anak pada tahap itu
    // (Elzeario Tahun 3, Ezequiel Tahun 6, Elnathan Tingkatan 2). Senarai di bawah menambah pautan ke laman karangan.
    KARANGAN_BARU: '2026-12-28',
    KARANGAN: {
      Elzeario: {
        [BC]: [{ id: 'bahasa-cina-tahun-3-karangan-kartun-kegemaran-saya', tajuk: '我最爱看的动画片', ms: 'Kartun yang paling saya suka', auto: true, dari: '2026-12-28' }]
      },
      Ezequiel: {
        [BC]: [{ id: 'bahasa-cina-tahun-6-karangan-cara-belajar-matematik', tajuk: '学习数学的方法', ms: 'Cara belajar matematik', auto: true, dari: '2026-12-28' }]
      },
      Elnathan: {
        [BC]: [{ id: 'bahasa-cina-tingkatan-2-karangan-larangan-telefon-bimbit', tajuk: '校方不允许学生携带手机到校', ms: 'Sekolah melarang murid membawa telefon bimbit', auto: true, dari: '2026-12-29' }]
      }
    },

    // Subjek yang anak boleh pilih: kuiz buku teks (Unit/Tema/Bab) atau karangan dan kefahaman yang baru dimuat naik.
    PILIHAN: [BM, BI, BC],

    // Hadiah: dibuka apabila jumlah bintang mencapai bilangan ini (mulai 28 Dis paling banyak 8 bintang sehari).
    HADIAH: [
      { bintang: 30,  emoji: '🍝', nama: 'Pilih menu makan malam' },
      { bintang: 80,  emoji: '🎬', nama: 'Pilih filem malam keluarga' },
      { bintang: 150, emoji: '🍽️', nama: 'Pilih tempat makan hujung minggu' },
      { bintang: 250, emoji: '🎁', nama: 'Hadiah kecil pilihan sendiri (hingga RM10)' },
      { bintang: 400, emoji: '🏆', nama: 'Hadiah besar pilihan sendiri (hingga RM20)' }
    ],

    // Pelan Kangaroo: sasaran purata mengikut tempoh ('dari' = tarikh mula fasa).
    KANGAROO: [
      { dari: '2026-12-01', nama: 'Fasa 1: Asas topikal', sasaran: 70 },
      { dari: '2027-01-01', nama: 'Fasa 2: Set kecil kertas lepas', sasaran: 80 },
      { dari: '2027-02-01', nama: 'Fasa 3: Kertas penuh bermasa', sasaran: 85 }
    ]
  };
  // Jadual seminggu bagi seorang anak pada satu tarikh ('YYYY-MM-DD').
  window.MISI.jadualPada = (nama, tarikh) => (window.MISI.JADUAL_BARU || []).reduce(
    (j, x) => x.dari <= tarikh && x.jadual[nama] ? x.jadual[nama] : j, (window.MISI.JADUAL || {})[nama]) || {};
})();
