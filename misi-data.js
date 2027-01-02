// Tetapan Papan Misi (misi.html). Ubah di sini sahaja, kemudian Commit changes.
// Jadual daripada fail "Jadual Belajar Anak.xlsx" (tab Jadual Ringkas).
// Nama subjek mesti sama dengan SUBJEK dalam site.js.
(function () {
  const M = 'Matematik', S = 'Sains', K = 'Kangaroo Math', BM = 'Bahasa Melayu', BC = 'Bahasa Cina', BI = 'English', KS = 'Kancil Science';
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
    TANPA_NOTA: [K, KS],        // subjek yang belum ada nota di web: misi web hanya kuiz
    KERJA: {
      bahasa: { emoji: '✍️', nama: 'Salin dan baca karangan', ket: 'Salin satu karangan dalam buku, kemudian baca dengan kuat' },
      lain:   { emoji: '📒', nama: 'Latihan buku kerja', ket: 'Sekurang-kurangnya 2 muka surat, topik sama seperti di web' }
    },

    // Tugasan buku diganti dengan kuiz web subjek lain: setiap hari Kangaroo Math, anak juga menjawab satu kuiz Kancil Science
    // (Elzeario Alpha, Ezequiel Beta, Elnathan Gamma). Nilainya sama dengan tugasan buku: 1 bintang, dikira sendiri. 'dari' = tarikh mula.
    GANTI_KERJA: { [K]: { subjek: KS, dari: '2026-12-30' } },

    // Karangan untuk misi "Salin dan baca karangan" (karangan.html?id=…). Letak yang terbaru di atas.
    // auto: true = bintang misi ini dikira sendiri apabila kuiz karangan itu lulus (SELESAI_MIN), mulai tarikh 'dari'.
    // Kuiz itu tidak dikira lagi untuk misi web, supaya satu kuiz tidak memberi bintang dua kali.
    // Kuiz lain bertajuk "… (Karangan …)" yang terbit mulai KARANGAN_BARU masuk sendiri untuk semua anak pada tahap itu
    // (Elzeario Tahun 3, Ezequiel Tahun 6, Elnathan Tingkatan 2). Senarai di bawah menambah pautan ke laman karangan.
    KARANGAN_BARU: '2026-12-28',
    // Satu hari satu karangan: setiap hari (juga hari yang tiada Bahasa Cina dalam JADUAL) anak ini dapat satu karangan,
    // ikut nombor muka surat (hal). Karangan yang belum lulus kekal sebagai karangan hari berikutnya. Nilainya 1 bintang. 'dari' = tarikh mula.
    KARANGAN_HARIAN: { Elzeario: { subjek: BC, dari: '2027-01-02' } },
    // Misi "Baca Buku Cina" siap sendiri apabila karangan hari itu siap (baca, salin dan lulus kuiznya). Hanya pada hari JADUAL anak itu ialah 'buku' ini.
    // Anak yang tiada di sini masih menanda "Dah siap" sendiri. 'dari' = tarikh mula.
    BUKU_AUTO: { Elzeario: { buku: 'Buku Cina', subjek: BC, dari: '2027-01-02' } },
    KARANGAN: {
      Elzeario: {
        [BC]: [{ id: 'bahasa-cina-tahun-3-karangan-ikan-emas-saya-ms-1', hal: 1, tajuk: '我的小金鱼', ms: 'Ikan emas saya (buku karangan m.s. 1)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-hari-jadi-saya', hal: 4, tajuk: '我的生日', ms: 'Hari jadi saya (buku karangan m.s. 4)', auto: true, dari: '2026-12-30' },
          { id: 'bahasa-cina-tahun-3-karangan-kartun-kegemaran-saya', hal: 6, tajuk: '我最爱看的动画片', ms: 'Kartun yang paling saya suka (buku karangan m.s. 6)', auto: true, dari: '2026-12-28' },
          { id: 'bahasa-cina-tahun-3-karangan-hobi-saya-ms-2', hal: 2, tajuk: '我的爱好', ms: 'Hobi Saya (buku karangan m.s. 2)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-rumah-baharu-saya-ms-3', hal: 3, tajuk: '我的新家', ms: 'Rumah Baharu Saya (buku karangan m.s. 3)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-buku-yang-paling-saya-suka-ms-5', hal: 5, tajuk: '我最喜欢的一本书', ms: 'Buku yang Paling Saya Suka (buku karangan m.s. 5)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-buah-tempatan-kegemaran-saya-ms-7', hal: 7, tajuk: '我最爱吃的本地水果', ms: 'Buah Tempatan Kegemaran Saya (buku karangan m.s. 7)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-sukan-kegemaran-saya-ms-8', hal: 8, tajuk: '我最喜欢的运动', ms: 'Sukan Kegemaran Saya (buku karangan m.s. 8)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-mata-pelajaran-kegemaran-saya-ms-9', hal: 9, tajuk: '我最喜欢的科目', ms: 'Mata Pelajaran Kegemaran Saya (buku karangan m.s. 9)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-tentang-diri-saya-ms-10', hal: 10, tajuk: '我的自述', ms: 'Tentang Diri Saya (buku karangan m.s. 10)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-emak-saya-ms-11', hal: 11, tajuk: '我的妈妈', ms: 'Emak Saya (buku karangan m.s. 11)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-kawan-baik-saya-ms-12', hal: 12, tajuk: '我的好朋友', ms: 'Kawan Baik Saya (buku karangan m.s. 12)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-jiran-saya-ms-13', hal: 13, tajuk: '我的邻居', ms: 'Jiran Saya (buku karangan m.s. 13)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-cita-cita-saya-ms-14', hal: 14, tajuk: '我的志愿', ms: 'Cita-cita Saya (buku karangan m.s. 14)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-orang-yang-paling-saya-sayangi-ms-15', hal: 15, tajuk: '我最敬爱的人', ms: 'Orang yang Paling Saya Sayangi (buku karangan m.s. 15)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-tokoh-yang-paling-saya-kagumi-ms-16', hal: 16, tajuk: '我最钦佩的伟人', ms: 'Tokoh yang Paling Saya Kagumi (buku karangan m.s. 16)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-peristiwa-yang-tidak-dapat-saya-lupakan-ms-17', hal: 17, tajuk: '我最难忘的一件事', ms: 'Peristiwa yang Tidak Dapat Saya Lupakan (buku karangan m.s. 17)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-perkara-yang-membuat-saya-malu-ms-18', hal: 18, tajuk: '一件令我惭愧的事', ms: 'Perkara yang Membuat Saya Malu (buku karangan m.s. 18)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-kali-pertama-saya-berenang-ms-19', hal: 19, tajuk: '我第一次游泳', ms: 'Kali Pertama Saya Berenang (buku karangan m.s. 19)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-satu-mimpi-ngeri-ms-20', hal: 20, tajuk: '一个恶梦', ms: 'Satu Mimpi Ngeri (buku karangan m.s. 20)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-gigi-saya-tercabut-ms-21', hal: 21, tajuk: '我掉牙了', ms: 'Gigi Saya Tercabut (buku karangan m.s. 21)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-kisah-cabut-gigi-ms-22', hal: 22, tajuk: '拔牙记', ms: 'Kisah Cabut Gigi (buku karangan m.s. 22)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-saya-sakit-ms-23', hal: 23, tajuk: '我生病了', ms: 'Saya Sakit (buku karangan m.s. 23)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-emak-sakit-ms-24', hal: 24, tajuk: '妈妈生病了', ms: 'Emak Sakit (buku karangan m.s. 24)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-membantu-emak-buat-kerja-rumah-ms-25', hal: 25, tajuk: '帮妈妈做家务', ms: 'Membantu Emak Buat Kerja Rumah (buku karangan m.s. 25)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-pergi-ke-pasar-ms-26', hal: 26, tajuk: '到菜市场去', ms: 'Pergi ke Pasar (buku karangan m.s. 26)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-bersiar-di-pusat-beli-belah-ms-27', hal: 27, tajuk: '逛百货商场', ms: 'Bersiar di Pusat Beli-belah (buku karangan m.s. 27)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-di-dalam-bas-ms-28', hal: 28, tajuk: '在巴士上', ms: 'Di Dalam Bas (buku karangan m.s. 28)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-jangan-cepat-marah-ms-29', hal: 29, tajuk: '不应该发脾气', ms: 'Jangan Cepat Marah (buku karangan m.s. 29)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-berani-mengaku-salah-ms-30', hal: 30, tajuk: '勇于认错', ms: 'Berani Mengaku Salah (buku karangan m.s. 30)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-kanak-kanak-yang-bertimbang-rasa-ms-31', hal: 31, tajuk: '有同情心的孩子', ms: 'Kanak-kanak yang Bertimbang Rasa (buku karangan m.s. 31)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-kanak-kanak-yang-berwaspada-ms-32', hal: 32, tajuk: '机警的孩子', ms: 'Kanak-kanak yang Berwaspada (buku karangan m.s. 32)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-saya-tertipu-ms-33', hal: 33, tajuk: '我受骗了', ms: 'Saya Tertipu (buku karangan m.s. 33)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-bermain-layang-layang-ms-34', hal: 34, tajuk: '放风筝', ms: 'Bermain Layang-layang (buku karangan m.s. 34)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-memancing-di-tepi-sungai-ms-35', hal: 35, tajuk: '河边钓鱼', ms: 'Memancing di Tepi Sungai (buku karangan m.s. 35)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-belajar-menunggang-basikal-ms-36', hal: 36, tajuk: '学习骑自行车', ms: 'Belajar Menunggang Basikal (buku karangan m.s. 36)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-malam-ketiadaan-elektrik-ms-37', hal: 37, tajuk: '一个停电的晚上', ms: 'Malam Ketiadaan Elektrik (buku karangan m.s. 37)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-sekolah-saya-ms-38', hal: 38, tajuk: '我的学校', ms: 'Sekolah Saya (buku karangan m.s. 38)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-kehidupan-di-sekolah-ms-39', hal: 39, tajuk: '我的校园生活', ms: 'Kehidupan di Sekolah (buku karangan m.s. 39)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-hari-pertama-sekolah-ms-40', hal: 40, tajuk: '开学的第一天', ms: 'Hari Pertama Sekolah (buku karangan m.s. 40)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-guru-kelas-saya-ms-41', hal: 41, tajuk: '我的班主任', ms: 'Guru Kelas Saya (buku karangan m.s. 41)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-rakan-sekelas-baharu-saya-ms-42', hal: 42, tajuk: '我的新同学', ms: 'Rakan Sekelas Baharu Saya (buku karangan m.s. 42)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-kelas-yang-paling-saya-suka-ms-43', hal: 43, tajuk: '我最喜欢上的课', ms: 'Kelas yang Paling Saya Suka (buku karangan m.s. 43)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-waktu-rehat-ms-44', hal: 44, tajuk: '下课了', ms: 'Waktu Rehat (buku karangan m.s. 44)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-suasana-di-kantin-ms-45', hal: 45, tajuk: '食堂景象', ms: 'Suasana di Kantin (buku karangan m.s. 45)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-saya-bertugas-hari-ini-ms-46', hal: 46, tajuk: '我当值日生', ms: 'Saya Bertugas Hari Ini (buku karangan m.s. 46)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-gotong-royong-kelas-ms-47', hal: 47, tajuk: '班级大扫除', ms: 'Gotong-royong Kelas (buku karangan m.s. 47)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-sebelum-dan-selepas-peperiksaan-ms-48', hal: 48, tajuk: '考试前后', ms: 'Sebelum dan Selepas Peperiksaan (buku karangan m.s. 48)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-hari-terima-buku-laporan-ms-49', hal: 49, tajuk: '发成绩册的一天', ms: 'Hari Terima Buku Laporan (buku karangan m.s. 49)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-3-karangan-menyertai-pertandingan-nyanyian-ms-50', hal: 50, tajuk: '参加歌唱比赛', ms: 'Menyertai Pertandingan Nyanyian (buku karangan m.s. 50)', auto: true, dari: '2027-01-02' }]
      },
      Ezequiel: {
        [BC]: [{ id: 'bahasa-cina-tahun-6-karangan-cara-bermain-guli-ms-2', hal: 2, tajuk: '打弹子的玩法', ms: 'Cara bermain guli (buku karangan m.s. 2)', auto: true, dari: '2027-01-02' },
          { id: 'bahasa-cina-tahun-6-karangan-sebab-saya-mahu-ke-angkasa', tajuk: '我想去太空的理由', ms: 'Sebab saya mahu ke angkasa lepas', auto: true, dari: '2026-12-30' },
          { id: 'bahasa-cina-tahun-6-karangan-cara-belajar-matematik', tajuk: '学习数学的方法', ms: 'Cara belajar matematik', auto: true, dari: '2026-12-28' }]
      },
      Elnathan: {
        [BC]: [{ id: 'bahasa-cina-tingkatan-2-karangan-malam-yang-sunyi', tajuk: '静谧的夜色', ms: 'Malam yang sunyi', auto: true, dari: '2027-01-01' },
          { id: 'bahasa-cina-tingkatan-2-karangan-larangan-telefon-bimbit', tajuk: '校方不允许学生携带手机到校', ms: 'Sekolah melarang murid membawa telefon bimbit', auto: true, dari: '2026-12-29' }]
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
})();
