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
  window.MISI = {
    MULA: '2026-12-23',     // bintang dikira mulai tarikh ini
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

    // Subjek yang anak boleh pilih: kuiz buku teks (Unit/Tema/Bab) atau karangan dan kefahaman yang baru dimuat naik.
    PILIHAN: [BM, BI, BC],

    // Hadiah: dibuka apabila jumlah bintang mencapai bilangan ini (paling banyak 8 bintang sehari).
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
})();
