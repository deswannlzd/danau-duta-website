/* ==========================================================
   ISI WEBSITE DANAU DUTA — cukup edit file ini.
   Simpan (Ctrl+S), lalu refresh browser.
   Aturan: teks selalu di antara tanda kutip "...", dan
   setiap baris/blok dipisah dengan koma.
   ========================================================== */
var SITE = {
  nama: "Danau Duta",
  lembaga: "Pokdarwis",
  slogan: "Dari masyarakat, untuk lingkungan dan kebersamaan.",
  alamat: "Q2PC+76Q, RT.012/RW.014, Harapan Baru, Bekasi Utara, Bekasi, West Java 17123",
  waTampil: "0817-7511-4302",
  waNomor: "6281775114302",          // format 628120000000 (tanpa + dan tanpa 0 di depan). Wajib diisi agar formulir bisa terkirim.
  email: "dumaspokdarwis@gmail.com",
  sosial: [
    { nama: "Instagram", url: "https://www.instagram.com/dumas.keren/" },
    { nama: "Facebook", url: "#" },
    { nama: "YouTube", url: "#" }
  ],

  // Foto: taruh file di folder gambar/ lalu tulis namanya, misal "gambar/hero.jpg". Kosongkan "" bila belum ada.
  fotoHero: "gambar/hero.jpg",

  beranda: {
    judul: "DANAU DUTA",
    teks: "Danau Duta adalah ruang terbuka hijau di tengah perumahan yang dikelola oleh warga dan untuk warga.",
  },

  angka: [
    { nilai: "05.00 – 21.00", label: "Jam buka setiap hari" },
    { nilai: "Gratis", label: "Masuk kawasan" }
  ],

  tentang: {
    judul: "Dikelola warga, dijaga bersama",
    isi: "Danau Duta dikelola oleh Kelompok Sadar Wisata (Pokdarwis) Dumas bersama warga sekitar. Kami merawat kawasan danau agar tetap bersih, aman, dan bermanfaat sebagai ruang olahraga, rekreasi keluarga, kegiatan budaya, dan ekonomi kreatif warga.",
    foto: "gambar/hero.jpg",
    nilai: [
      { judul: "Hijau", isi: "Menjaga danau dan taman tetap asri, bersih, dan bebas sampah." },
      { judul: "Sehat", isi: "Menyediakan ruang olahraga dan rekreasi yang nyaman bagi semua umur." },
      { judul: "Berdaya", isi: "Membuka peluang usaha bagi UMKM dan pelaku kreatif warga sekitar." }
    ]
  },

  /* AREA — tiap area punya halaman detail sendiri (area.html?id=...).
     id    : huruf kecil tanpa spasi, harus unik
     foto  : foto utama area
     bagian: daftar bagian di halaman detail. Tiap bagian punya judul, teks, dan
             foto (1 sampai 5 foto; tata letak mosaik menyesuaikan jumlahnya). */
  area: [
    {
      id: "jogging-track", nama: "Jogging Track", sub: "Lintasan Keliling Danau Duta",
      ket: "Lintasan keliling danau untuk jalan pagi, lari, dan bersepeda santai.",
      isi: "Lintasan sepanjang tepi danau yang teduh dan rata, nyaman untuk jalan pagi, lari santai, maupun bersepeda bersama keluarga.",
      hari: "Senin – Minggu", jam: "05.00 – 21.00", fasilitas: "Penerangan, bangku, tempat sampah", foto: "",
      bagian: [
        { judul: "Lintasan Utama", teks: "Jalur keliling danau dengan pemandangan air dan pepohonan.", foto: ["", "", "", ""] },
        { judul: "Titik Istirahat", teks: "Bangku dan gazebo kecil di beberapa titik lintasan.", foto: ["", "", ""] },
        { judul: "Senam Minggu Pagi", teks: "Setiap Minggu pagi warga berkumpul untuk senam bersama.", foto: [""] }
      ]
    },
    {
      id: "taman-bunga", nama: "Taman Bunga", sub: "Taman Bunga Danau Duta",
      ket: "Taman tepi danau hasil gerakan tanam bunga bersama warga.",
      isi: "Taman yang tumbuh dari gerakan tanam bunga bersama warga. Tempat favorit untuk berfoto dan bersantai di sore hari.",
      hari: "Senin – Minggu", jam: "06.00 – 18.00", fasilitas: "Spot foto, jalur setapak", foto: "gambar/taman-bunga-utama.jpg",
      bagian: [
        { judul: "Kebun Bunga", teks: "Ragam bunga yang ditanam dan dirawat bersama.", foto: ["gambar/taman-bunga-1.jpg", "gambar/taman-bunga-2.jpg"] },
        { judul: "Spot Foto", teks: "Sudut-sudut cantik untuk berfoto bersama keluarga.", foto: ["gambar/taman-bunga-3.jpg"] }
      ]
    },
    {
      id: "wisata-kano", nama: "Wisata Kano", sub: "Berkano di Danau Duta",
      ket: "Menyusuri danau dengan kano bersama keluarga dan teman.",
      isi: "Rasakan serunya mendayung kano di tengah Danau Duta sambil menikmati pemandangan pepohonan dan taman bunga di sepanjang tepi danau. Cocok untuk keluarga, pemula, maupun rombongan.",
      hari: "Senin – Minggu", jam: "07.00 – 17.00", fasilitas: "Kano, pelampung, dermaga bambu", foto: "gambar/kano-2.jpg",
      bagian: [
        { judul: "Mendayung Kano", teks: "Kano untuk satu sampai dua orang, bisa dipakai bergantian. Petugas siap membantu pengunjung yang baru pertama kali mencoba.", foto: ["gambar/kano-1.jpg", "gambar/kano-2.jpg"] },
        { judul: "Dermaga Kano", teks: "Naik dan turun kano dari dermaga bambu di sisi timur danau. Pelampung tersedia di dermaga.", foto: ["gambar/taman-bunga-3.jpg"] },
        { judul: "Aman Berkano", teks: "Wajib memakai pelampung selama di atas air. Anak-anak harus didampingi orang dewasa. Kegiatan kano dihentikan saat hujan atau angin kencang.", foto: [""] }
      ]
    },
    {
      id: "area-komersil", nama: "Area Komersil", sub: "Stand Bunga & UMKM Danau Duta",
      ket: "Stand bunga, kuliner, dan produk kreatif warga dalam satu kawasan.",
      isi: "Pusat belanja warga di Danau Duta: stand bunga dan tanaman hias, aneka kuliner, serta produk kreatif buatan warga sekitar. Cocok untuk bersantai sambil menikmati senja di danau.",
      hari: "Senin – Minggu", jam: "06.00 – 21.00", fasilitas: "Stand bunga, meja makan, area duduk", foto: "",
      bagian: [
        { judul: "Stand Bunga", teks: "Bibit bunga, tanaman hias, dan pot dari warga penggiat Gerakan Duta Berbunga. Bisa dibawa pulang atau dipesan untuk acara.", foto: ["", "", ""] },
        { judul: "Kuliner UMKM", teks: "Jajanan, makanan berat, dan minuman dari pelaku UMKM warga.", foto: ["", "", "", ""] },
        { judul: "Produk Kreatif", teks: "Kerajinan dan produk lokal hasil karya warga.", foto: ["", ""] },
        { judul: "Jadi Mitra", teks: "Ingin membuka stand bunga atau UMKM? Ajukan lewat formulir izin lokasi di halaman utama.", foto: [""] }
      ]
    }
  ],

  /* DENAH KAWASAN (bagian "Peta kawasan" di beranda).
     area : id area di atas -> titik membuka halaman area itu. Kosongkan "" bila tidak punya halaman.
     ket  : keterangan yang muncul saat titik diklik (untuk titik tanpa halaman area).
     x, y : posisi titik di gambar denah; label "kiri" = tulisan di sebelah kiri titik. */
  denah: [
    { no: 1, nama: "Area komersil", area: "area-komersil", ket: "Stand bunga, lapak kuliner, dan produk kreatif warga.", warna: "#d07a32", x: 1494, y: 835 },
    { no: 2, nama: "Fasilitas", area: "", ket: "Toilet, mushola, dan tempat cuci tangan di sisi selatan danau, dekat gerbang utama.", warna: "#3f5f93", x: 900, y: 945 },
    { no: 3, nama: "Gerbang utama", area: "", ket: "Pintu masuk utama kawasan dari Jl. Danau Duta Raya.", warna: "#1f2d2e", x: 718, y: 920, label: "kiri" },
    { no: 4, nama: "Parkir", area: "", ket: "Tiga lahan parkir motor dan mobil: di depan gerbang utama (Jl. Danau Duta Raya), di sisi utara (Jl. Danau Duta Utara), dan di sisi barat danau.", warna: "#5d6669", x: 720, y: 1005,
      lain: [{ x: 880, y: 530 }, { x: 243, y: 640 }] },   // lain = lahan parkir lainnya (titik tanpa label)
    { no: 5, nama: "Dermaga kano", area: "wisata-kano", ket: "Dermaga bambu di sisi barat danau, tempat naik dan turun kano.", warna: "#7d55a8", x: 350, y: 591 },
    { no: 6, nama: "Jogging track", area: "jogging-track", ket: "Lintasan keliling danau untuk jalan pagi, lari, dan bersepeda santai.", warna: "#a8683a", x: 580, y: 435 },
    { no: 7, nama: "Danau", area: "", ket: "Danau Duta, pusat kawasan. Dilarang berenang dan memancing di area terlarang.", warna: "#2f7f8a", x: 708, y: 678 },
    { no: 8, nama: "Area hijau", area: "", ket: "Taman dan pepohonan rindang di sisi barat danau.", warna: "#4f8a45", x: 262, y: 810 }
  ],

  // Agenda: tanggal format TAHUN-BULAN-HARI. Agenda yang sudah lewat otomatis disembunyikan.
  agenda: [
    { tanggal: "2026-11-29", judul: "Gerakan Duta Berbunga", jam: "07.00 – 10.00 WIB", ket: "Aksi tanam bunga sepanjang tepi danau." },
    { tanggal: "2026-11-30", judul: "Kerja Bakti", jam: "06.00 – 08.00 WIB", ket: "Kerja Bakti Bersama warga." },
    { tanggal: "2026-12-06", judul: "Seni Lembur Duta", jam: "16.00 – 21.00 WIB", ket: "Pertunjukan seni dan budaya lokal." },
    { tanggal: "-", judul: "-", jam: "-", ket: "-" }
  ],

  // Pengumuman: yang terbaru taruh paling atas.
  pengumuman: [
    { tanggal: "2026-11-24", judul: "Aturan penggunaan lokasi & kebersihan kawasan", isi: "Pengunjung wajib membuang sampah pada tempatnya dan tidak memberi makan ikan dengan makanan sisa. Kegiatan berkelompok lebih dari 30 orang wajib mengajukan izin lokasi." },
    { tanggal: "2026-11-23", judul: "Dibuka: mitra stand bunga dan kuliner", isi: "Warga yang ingin membuka stand di Area Komersil dapat mendaftar melalui formulir izin lokasi atau menghubungi pengurus." }
  ],

  galeri: [
    { judul: "Pagi di jogging track", foto: "" },
    { judul: "Tanam bunga bersama", foto: "gambar/taman-bunga-utama.jpg" },
    { judul: "Senam minggu pagi", foto: "" },
    { judul: "Berkano di danau", foto: "gambar/taman-bunga-3.jpg" },
    { judul: "Senja di danau", foto: "" },
    { judul: "Stand UMKM", foto: "" }
  ],

  /* LAPORAN KEUANGAN (halaman keuangan.html).
     contoh   : true = muncul label "Data contoh". Ubah ke false setelah diisi data asli.
     saldoAwal: saldo kas sebelum transaksi pertama di daftar (angka tanpa titik).
     transaksi: jenis "masuk" atau "keluar"; jumlah ditulis angka tanpa titik, misal 1500000.
     PERHATIAN: transaksi di bawah ini hanya CONTOH, ganti dengan catatan kas asli. */
  keuangan: {
    contoh: true,
    ket: "Catatan kas Pokdarwis Dumas, dibuka untuk warga sebagai bentuk transparansi pengelolaan Danau Duta.",
    saldoAwal: 2500000,
    transaksi: [
      { tanggal: "2026-07-05", jenis: "masuk", kategori: "Iuran warga", ket: "Iuran kas bulan Juli", jumlah: 1200000 },
      { tanggal: "2026-07-12", jenis: "keluar", kategori: "Kebersihan", ket: "Kantong sampah dan sapu lidi", jumlah: 350000 },
      { tanggal: "2026-07-20", jenis: "masuk", kategori: "Sewa lapak UMKM", ket: "Retribusi lapak bulan Juli", jumlah: 600000 },
      { tanggal: "2026-08-05", jenis: "masuk", kategori: "Iuran warga", ket: "Iuran kas bulan Agustus", jumlah: 1150000 },
      { tanggal: "2026-08-14", jenis: "keluar", kategori: "Acara", ket: "Konsumsi dan hadiah lomba 17 Agustus", jumlah: 1800000 },
      { tanggal: "2026-08-17", jenis: "masuk", kategori: "Donasi", ket: "Sumbangan warga untuk lomba 17 Agustus", jumlah: 1000000 },
      { tanggal: "2026-08-20", jenis: "masuk", kategori: "Sewa lapak UMKM", ket: "Retribusi lapak bulan Agustus", jumlah: 650000 },
      { tanggal: "2026-09-05", jenis: "masuk", kategori: "Iuran warga", ket: "Iuran kas bulan September", jumlah: 1250000 },
      { tanggal: "2026-09-10", jenis: "keluar", kategori: "Perawatan", ket: "Perbaikan lampu jogging track", jumlah: 900000 },
      { tanggal: "2026-09-20", jenis: "masuk", kategori: "Sewa lapak UMKM", ket: "Retribusi lapak bulan September", jumlah: 650000 },
      { tanggal: "2026-10-05", jenis: "masuk", kategori: "Iuran warga", ket: "Iuran kas bulan Oktober", jumlah: 1200000 },
      { tanggal: "2026-10-15", jenis: "keluar", kategori: "Penghijauan", ket: "Bibit bunga perdu", jumlah: 1400000 },
      { tanggal: "2026-10-20", jenis: "masuk", kategori: "Sewa lapak UMKM", ket: "Retribusi lapak bulan Oktober", jumlah: 700000 },
      { tanggal: "2026-11-05", jenis: "masuk", kategori: "Iuran warga", ket: "Iuran kas bulan November", jumlah: 1300000 },
      { tanggal: "2026-11-12", jenis: "keluar", kategori: "Kebersihan", ket: "Honor petugas kebersihan", jumlah: 750000 },
      { tanggal: "2026-11-20", jenis: "masuk", kategori: "Sewa lapak UMKM", ket: "Retribusi lapak bulan November", jumlah: 700000 },
      { tanggal: "2026-11-22", jenis: "keluar", kategori: "Acara", ket: "Persiapan Gerakan Duta Berbunga", jumlah: 650000 }
    ]
  },

  /* STRUKTUR ORGANISASI (halaman struktur.html).
     contoh : true = muncul label "Nama contoh". Ubah ke false setelah diisi nama asli.
     tingkat: baris bagan dari atas ke bawah. Tiap baris berisi satu atau beberapa orang.
     foto   : boleh kosong "", nanti tampil inisial nama. */
  struktur: {
    contoh: true,
    ket: "Susunan pengurus Kelompok Sadar Wisata (Pokdarwis) Dumas yang mengelola kawasan Danau Duta.",
    tingkat: [
      { judul: "Pelindung & Pembina", orang: [
        { jabatan: "Pelindung", nama: "Ketua RW 014", foto: "" },
        { jabatan: "Pembina", nama: "Nama Pembina", foto: "" }
      ] },
      { judul: "Ketua", orang: [
        { jabatan: "Ketua", nama: "Nama Ketua", foto: "" },
        { jabatan: "Wakil Ketua", nama: "Nama Wakil Ketua", foto: "" }
      ] },
      { judul: "Sekretaris & Bendahara", orang: [
        { jabatan: "Sekretaris", nama: "Nama Sekretaris", foto: "" },
        { jabatan: "Bendahara", nama: "Nama Bendahara", foto: "" }
      ] },
      { judul: "Seksi-seksi", orang: [
        { jabatan: "Seksi Kebersihan & Lingkungan", nama: "Nama Koordinator", foto: "" },
        { jabatan: "Seksi Keamanan", nama: "Nama Koordinator", foto: "" },
        { jabatan: "Seksi Wisata Kano", nama: "Nama Koordinator", foto: "" },
        { jabatan: "Seksi Area Komersil", nama: "Nama Koordinator", foto: "" },
        { jabatan: "Seksi Humas & Dokumentasi", nama: "Nama Koordinator", foto: "" }
      ] }
    ]
  },

  aturan: [
    "Buang sampah pada tempatnya.",
    "Dilarang berenang dan memancing di area terlarang.",
    "Awasi anak-anak di sekitar tepi danau.",
    "Kegiatan rombongan wajib mengajukan izin lokasi."
  ],

  lokasi: "Masuk melalui gerbang utama Perumahan Duta Harapan. Parkir motor dan mobil tersedia di sisi timur danau.",
  petaUrl: ""   // boleh kosong: peta otomatis mengikuti alamat. Isi src dari Google Maps (Bagikan > Sematkan peta) hanya bila titiknya kurang tepat.
};
