/* Halaman admin: pengurus login lalu mengubah isi website. Tidak perlu diedit. */
(function () {
  "use strict";
  var C = window.DUMAS_CONFIG || {}, SITE = window.SITE || {};
  var UMUM = U.UMUM, $ = U.$, hariIni = U.today;

  /* ---------- alat bantu ---------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function tombol(txt, judul, cls) {
    var b = el("button", "adm-sm" + (cls ? " " + cls : ""), txt);
    b.type = "button";
    if (judul) { b.title = judul; b.setAttribute("aria-label", judul); }
    return b;
  }

  function salin(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function say(node, txt, err) { node.textContent = txt || ""; node.className = "msg" + (err ? " err" : ""); }

  // Baca / tulis isian bertingkat lewat alamat bertitik, misal "tentang.judul".
  function ambil(o, p) {
    return p.split(".").reduce(function (a, k) { return a == null ? undefined : a[k]; }, o);
  }
  function taruh(o, p, v) {
    var ks = p.split("."), last = ks.pop();
    ks.forEach(function (k) {
      if (o[k] == null || typeof o[k] != "object") o[k] = {};
      o = o[k];
    });
    o[last] = v;
  }

  // "Pojok Kuliner & UMKM" → "pojok-kuliner-umkm"
  function slug(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function waktu(ts) {
    try { return new Date(ts).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }); }
    catch (e) { return ts; }
  }

  function urlCss(u) { return u ? "url(" + JSON.stringify(u) + ")" : ""; }
  function tglOk(t) { return /^\d{4}-\d{2}-\d{2}$/.test(t || ""); }

  function pesanAwal(html) {
    var p = $("pesanAwal");
    p.innerHTML = html;
    p.hidden = false;
    $("fLogin").hidden = true;
    $("editor").hidden = true;
  }

  if (!window.supabase) {
    pesanAwal("<h1 class='adm-h1'>Tidak bisa memuat</h1><p class='muted'>Pustaka Supabase gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.</p>");
    return;
  }
  if (!C.supabaseUrl || !C.supabaseKey) {
    pesanAwal("<h1 class='adm-h1'>Admin belum tersambung</h1><p class='muted'>Isi <b>supabaseUrl</b> dan <b>supabaseKey</b> di file config.js terlebih dahulu. Langkahnya ada di PANDUAN.txt.</p>");
    return;
  }
  var sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);

  /* ---------- susunan formulir ---------- */
  function T(k, l, h) { return { k: k, t: "text", l: l, h: h }; }
  function A(k, l, h) { return { k: k, t: "area", l: l, h: h }; }
  function D(k, l, h) { return { k: k, t: "date", l: l, h: h }; }
  function FOTO(k, l, h) { return { k: k, t: "foto", l: l, h: h }; }
  function G(l, fields, h, k) { return { t: "group", l: l, fields: fields, h: h, k: k }; }

  var BAGIAN = [
    { kunci: "agenda", judul: "Agenda", ket: "Kegiatan mendatang. Agenda yang tanggalnya sudah lewat otomatis tidak tampil di website, dan urutannya otomatis menurut tanggal.",
      f: { k: "v", t: "list", l: "Daftar agenda", tambah: "Tambah agenda", atas: true,
        baru: function () { return { tanggal: hariIni(), judul: "", jam: "", ket: "" }; },
        nama: function (x) { return (x.tanggal || "????-??-??") + " · " + (x.judul || "Agenda baru"); },
        fields: [D("tanggal", "Tanggal"), T("judul", "Nama kegiatan"), T("jam", "Jam", "Misal: 07.00 – 10.00 WIB"), A("ket", "Keterangan singkat")] },
      rapikan: function (d) {
        for (var i = 0; i < d.length; i++) {
          if (!d[i].judul || !d[i].judul.trim()) return "Ada agenda yang belum diberi nama kegiatan.";
          if (!tglOk(d[i].tanggal)) return "Agenda \"" + d[i].judul + "\" belum diberi tanggal.";
        }
      } },
    { kunci: "pengumuman", judul: "Pengumuman", ket: "Kabar untuk warga dan pengunjung. Di website, pengumuman terbaru otomatis tampil paling atas.",
      f: { k: "v", t: "list", l: "Daftar pengumuman", tambah: "Tulis pengumuman", atas: true,
        baru: function () { return { tanggal: hariIni(), judul: "", isi: "" }; },
        nama: function (x) { return (x.tanggal || "") + " · " + (x.judul || "Pengumuman baru"); },
        fields: [D("tanggal", "Tanggal"), T("judul", "Judul"), A("isi", "Isi pengumuman")] },
      rapikan: function (d) {
        for (var i = 0; i < d.length; i++) {
          if (!d[i].judul || !d[i].judul.trim()) return "Ada pengumuman yang belum diberi judul.";
          if (!tglOk(d[i].tanggal)) return "Pengumuman \"" + d[i].judul + "\" belum diberi tanggal.";
        }
      } },
    { kunci: "galeri", judul: "Galeri", ket: "Foto suasana di bagian Galeri beranda, tampil sesuai urutan di sini.",
      f: { k: "v", t: "list", l: "Foto galeri", tambah: "Tambah foto galeri", atas: true,
        baru: function () { return { judul: "", foto: "" }; },
        nama: function (x) { return x.judul || (x.foto ? "Foto tanpa keterangan" : "Foto baru"); },
        fields: [FOTO("foto", "Foto"), T("judul", "Keterangan foto")] } },
    { kunci: "keuangan", judul: "Keuangan", ket: "Catatan kas yang tampil di halaman Laporan Keuangan. Saldo, total, grafik, dan rincian per kategori dihitung otomatis dari transaksi di bawah.",
      f: G(null, [
        G("Pengaturan laporan", [
          { k: "contoh", t: "cek", l: "Tampilkan label \"Data contoh\"", h: "Hilangkan centang setelah semua transaksi contoh diganti dengan catatan kas asli." },
          A("ket", "Keterangan di atas laporan"),
          { k: "saldoAwal", t: "uang", l: "Saldo awal (Rp)", h: "Saldo kas sebelum transaksi paling awal di daftar." }
        ]),
        { k: "transaksi", t: "list", l: "Transaksi", tambah: "Catat transaksi", atas: true,
          baru: function () { return { tanggal: hariIni(), jenis: "masuk", kategori: "", ket: "", jumlah: 0 }; },
          nama: function (x) { return (x.tanggal || "") + " · " + (x.jenis == "keluar" ? "−" : "+") + "Rp " + (+x.jumlah || 0).toLocaleString("id-ID") + " · " + (x.ket || x.kategori || "Transaksi baru"); },
          fields: [
            D("tanggal", "Tanggal"),
            { k: "jenis", t: "pilih", l: "Jenis", opsi: [["masuk", "Pemasukan"], ["keluar", "Pengeluaran"]] },
            { k: "jumlah", t: "uang", l: "Jumlah (Rp)", h: "Tulis angkanya saja, misal 1500000." },
            { k: "kategori", t: "text", l: "Kategori", h: "Pilih dari saran atau tulis baru. Misal: Iuran warga, Sewa lapak UMKM, Kebersihan, Acara.", saran: kategoriKas },
            T("ket", "Keterangan")
          ] }
      ], null, "v"),
      rapikan: function (d) {
        d.saldoAwal = Math.round(+d.saldoAwal || 0);
        d.contoh = !!d.contoh;
        var tx = d.transaksi || [];
        for (var i = 0; i < tx.length; i++) {
          var t = tx[i];
          if (!tglOk(t.tanggal)) return "Ada transaksi yang belum diberi tanggal.";
          if (!(+t.jumlah > 0)) return "Transaksi tanggal " + t.tanggal + " belum diisi jumlahnya.";
          if (t.jenis != "keluar") t.jenis = "masuk";
          t.jumlah = Math.round(+t.jumlah);
          t.kategori = String(t.kategori || "").trim() || "Lainnya";
          t.ket = String(t.ket || "").trim();
        }
        tx.sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0; });
      } },
    { kunci: "struktur", judul: "Struktur organisasi", ket: "Bagan pengurus di halaman Struktur Organisasi. Tiap tingkat tampil sebagai satu baris bagan, dari atas ke bawah.",
      f: G(null, [
        G("Pengaturan", [
          { k: "contoh", t: "cek", l: "Tampilkan label \"Nama contoh\"", h: "Hilangkan centang setelah semua nama diganti dengan nama pengurus asli." },
          A("ket", "Keterangan di atas bagan")
        ]),
        { k: "tingkat", t: "list", l: "Tingkat bagan", tambah: "Tambah tingkat",
          baru: function () { return { judul: "", orang: [] }; },
          nama: function (x) { return (x.judul || "Tingkat baru") + " · " + (x.orang || []).length + " orang"; },
          fields: [
            T("judul", "Nama tingkat", "Misal: Ketua, Sekretaris & Bendahara, Seksi-seksi."),
            { k: "orang", t: "list", l: "Pengurus di tingkat ini", tambah: "Tambah pengurus",
              baru: function () { return { jabatan: "", nama: "", foto: "" }; },
              nama: function (x) { return (x.jabatan || "Jabatan") + " · " + (x.nama || "Nama"); },
              fields: [T("jabatan", "Jabatan"), T("nama", "Nama"), FOTO("foto", "Foto", "Boleh dikosongkan, nanti tampil inisial nama.")] }
          ] }
      ], null, "v"),
      rapikan: function (d) {
        d.contoh = !!d.contoh;
        var tk = d.tingkat || [];
        for (var i = 0; i < tk.length; i++) {
          var o = tk[i].orang || [];
          for (var j = 0; j < o.length; j++) {
            if (!String(o[j].nama || "").trim()) return "Ada pengurus di tingkat \"" + (tk[i].judul || i + 1) + "\" yang belum diberi nama.";
            if (!String(o[j].jabatan || "").trim()) return "Jabatan " + o[j].nama + " belum diisi.";
          }
        }
      } },
    { kunci: "area", judul: "Area", ket: "Area kegiatan. Tiap area punya halaman detail sendiri dengan beberapa bagian berisi foto.",
      f: { k: "v", t: "list", l: "Daftar area", tambah: "Tambah area",
        baru: function () { return { id: "", nama: "", sub: "", ket: "", isi: "", hari: "Senin – Minggu", jam: "", fasilitas: "", foto: "", bagian: [] }; },
        nama: function (x) { return x.nama || "Area baru"; },
        fields: [
          T("nama", "Nama area"),
          T("sub", "Judul kecil", "Tampil di bawah nama area di halaman detail."),
          A("ket", "Ringkasan singkat", "Tampil di kartu area di beranda."),
          A("isi", "Deskripsi lengkap", "Tampil di halaman detail area."),
          T("hari", "Hari buka"), T("jam", "Jam buka", "Misal: 05.00 – 21.00"), T("fasilitas", "Fasilitas"),
          FOTO("foto", "Foto utama area"),
          { k: "bagian", t: "list", l: "Bagian di halaman detail", tambah: "Tambah bagian",
            baru: function () { return { judul: "", teks: "", foto: [] }; },
            nama: function (x) { return x.judul || "Bagian baru"; },
            fields: [T("judul", "Judul bagian"), A("teks", "Teks"), { k: "foto", t: "fotos", l: "Foto", max: 5, h: "1 sampai 5 foto. Foto pertama tampil paling besar." }] },
          T("id", "Kode alamat halaman", "Dibuat otomatis dari nama bila dikosongkan. Bila diubah, link lama ke area ini tidak berlaku lagi.")
        ] },
      rapikan: function (d) {
        var dipakai = {};
        for (var i = 0; i < d.length; i++) {
          var a = d[i];
          if (!a.nama || !a.nama.trim()) return "Ada area yang belum diberi nama.";
          a.id = slug(a.id) || slug(a.nama);
          if (dipakai[a.id]) return "Kode alamat \"" + a.id + "\" dipakai dua area. Ganti salah satunya.";
          dipakai[a.id] = 1;
          (a.bagian || []).forEach(function (b) { b.foto = (b.foto || []).filter(Boolean); });
        }
      } },
    { kunci: "umum", judul: "Info umum", ket: "Identitas, banner, bagian Tentang, aturan, kontak, dan lokasi.",
      f: G(null, [
        G("Identitas", [T("nama", "Nama di menu atas"), T("lembaga", "Nama lembaga"), T("slogan", "Slogan", "Tampil di bagian bawah website.")]),
        G("Banner beranda", [FOTO("fotoHero", "Foto banner", "Sebaiknya foto mendatar (landscape). Juga dipakai sebagai banner halaman area."), T("beranda.judul", "Judul besar"), A("beranda.teks", "Teks di bawah judul")]),
        G("Angka sekilas", [{ k: "angka", t: "list", l: "Kotak angka di bawah banner", tambah: "Tambah angka", baru: function () { return { nilai: "", label: "" }; }, nama: function (x) { return (x.nilai || "?") + " · " + (x.label || ""); }, fields: [T("nilai", "Angka / teks besar"), T("label", "Keterangan")] }]),
        G("Tentang", [T("tentang.judul", "Judul"), A("tentang.isi", "Isi"), FOTO("tentang.foto", "Foto kawasan"),
          { k: "tentang.nilai", t: "list", l: "Nilai-nilai", tambah: "Tambah nilai", baru: function () { return { judul: "", isi: "" }; }, nama: function (x) { return x.judul || "Nilai baru"; }, fields: [T("judul", "Judul"), A("isi", "Penjelasan")] }]),
        G("Aturan kawasan", [{ k: "aturan", t: "strings", l: "Daftar aturan", tambah: "Tambah aturan" }]),
        G("Kontak & lokasi", [
          T("alamat", "Alamat"), A("lokasi", "Petunjuk arah"),
          T("petaUrl", "Peta Google Maps", "Boleh dikosongkan: peta otomatis mengikuti Alamat. Isi hanya bila peta kurang tepat (Google Maps > Bagikan > Sematkan peta > Salin HTML, lalu tempel di sini)."),
          T("waNomor", "Nomor WhatsApp penerima formulir", "Misal 081234567890. Formulir izin & saran dikirim ke nomor ini."),
          T("waTampil", "Nomor WhatsApp yang ditampilkan"), T("email", "Email"),
          { k: "sosial", t: "list", l: "Media sosial", tambah: "Tambah media sosial", baru: function () { return { nama: "", url: "" }; }, nama: function (x) { return x.nama || "Media sosial baru"; }, fields: [T("nama", "Nama", "Misal: Instagram"), T("url", "Link", "Misal: https://instagram.com/akun")] }
        ])
      ], null, "v"),
      rapikan: function (d) {
        var m = String(d.petaUrl || "").match(/src=["']([^"']+)["']/);
        if (m) d.petaUrl = m[1];
        d.petaUrl = String(d.petaUrl || "").trim();
        var wa = String(d.waNomor || "").replace(/\D/g, "");
        if (wa.charAt(0) == "0") wa = "62" + wa.slice(1);
        d.waNomor = wa;
        d.aturan = (d.aturan || []).map(function (s) { return String(s).trim(); }).filter(Boolean);
      } }
  ];
  function kategoriKas() {
    var s = state.keuangan, ada = {};
    ["Iuran warga", "Sewa lapak UMKM", "Donasi", "Kebersihan", "Perawatan", "Penghijauan", "Acara"].forEach(function (k) { ada[k] = 1; });
    if (s) (s.holder.v.transaksi || []).forEach(function (t) { if (t.kategori) ada[t.kategori] = 1; });
    return Object.keys(ada);
  }
  function bagian(k) { for (var i = 0; i < BAGIAN.length; i++) if (BAGIAN[i].kunci == k) return BAGIAN[i]; }

  /* ---------- keadaan ---------- */
  var state = {}, aktif = null, sedangUnggah = 0, terbuka = new WeakSet(), dlId = 0;

  function awal(k) {
    if (k == "keuangan") return salin(SITE.keuangan) || { contoh: false, ket: "", saldoAwal: 0, transaksi: [] };
    if (k == "struktur") return salin(SITE.struktur) || { contoh: false, ket: "", tingkat: [] };
    if (k != "umum") return salin(SITE[k]) || [];
    var o = {}; UMUM.forEach(function (x) { if (SITE[x] !== undefined) o[x] = salin(SITE[x]); }); return o;
  }
  function isi(k, row) {
    var data = awal(k);
    if (row) data = k == "umum" ? Object.assign(data, row.data) : row.data;
    state[k] = { holder: { v: data }, ada: !!row, waktu: row && row.diubah_pada, oleh: row && row.diubah_oleh, kotor: false };
  }
  function ubah() { var s = state[aktif]; if (s && !s.kotor) { s.kotor = true; gambarTab(); } }
  function adaKotor() { return BAGIAN.some(function (b) { return state[b.kunci] && state[b.kunci].kotor; }); }
  window.addEventListener("beforeunload", function (e) { if (adaKotor()) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- foto ---------- */
  function kecilkan(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res(b) : rej(new Error("Foto gagal diproses.")); }, "image/jpeg", 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(new Error("Foto tidak bisa dibaca. Coba simpan ulang sebagai JPG.")); };
      img.src = u;
    });
  }
  function unggah(file) {
    sedangUnggah++;
    return kecilkan(file).then(function (blob) {
      var path = new Date().toISOString().slice(0, 7) + "/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + ".jpg";
      return sb.storage.from("foto").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false }).then(function (r) {
        if (r.error) throw new Error("Gagal mengunggah: " + r.error.message);
        return sb.storage.from("foto").getPublicUrl(path).data.publicUrl;
      });
    }).finally(function () { sedangUnggah--; });
  }
  function pilihFile(multi, cb) {
    var inp = el("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = !!multi;
    inp.onchange = function () { cb(Array.prototype.slice.call(inp.files || [])); };
    inp.click();
  }

  /* ---------- pembuat formulir ---------- */
  function field(f, obj) {
    if (f.t == "group") return grup(f, obj);
    if (f.t == "list") return daftar(f, obj);
    if (f.t == "strings") return daftarTeks(f, obj);
    if (f.t == "foto") return foto(f, obj);
    if (f.t == "fotos") return banyakFoto(f, obj);
    var lb = el("label");
    if (f.t == "cek") {
      var c = el("input"); c.type = "checkbox"; c.className = "cek"; c.checked = !!ambil(obj, f.k);
      c.addEventListener("change", function () { taruh(obj, f.k, c.checked); ubah(); });
      lb.className = "cek-l"; lb.appendChild(c); lb.appendChild(document.createTextNode(" " + f.l));
      if (f.h) lb.appendChild(el("small", "help", f.h));
      return lb;
    }
    lb.appendChild(document.createTextNode(f.l));
    if (f.t == "pilih") {
      var sel = el("select"), cur = ambil(obj, f.k);
      f.opsi.forEach(function (o) { var op = el("option", null, o[1]); op.value = o[0]; sel.appendChild(op); });
      sel.value = cur || f.opsi[0][0]; if (!cur) taruh(obj, f.k, sel.value);
      sel.addEventListener("change", function () { taruh(obj, f.k, sel.value); ubah(); sel.dispatchEvent(new Event("input", { bubbles: true })); });
      lb.appendChild(sel);
      if (f.h) lb.appendChild(el("small", "help", f.h));
      return lb;
    }
    if (f.t == "uang") {
      var u = el("input"); u.inputMode = "numeric"; u.autocomplete = "off";
      var n = +ambil(obj, f.k) || 0; u.value = n ? n.toLocaleString("id-ID") : "";
      u.addEventListener("input", function () { taruh(obj, f.k, +u.value.replace(/\D/g, "") || 0); ubah(); });
      u.addEventListener("blur", function () { var v = +ambil(obj, f.k) || 0; u.value = v ? v.toLocaleString("id-ID") : ""; });
      lb.appendChild(u);
      if (f.h) lb.appendChild(el("small", "help", f.h));
      return lb;
    }
    var inp = f.t == "area" ? el("textarea") : el("input");
    if (f.t == "date") inp.type = "date";
    var v = ambil(obj, f.k); inp.value = v == null ? "" : v;
    inp.addEventListener("input", function () { taruh(obj, f.k, inp.value); ubah(); });
    lb.appendChild(inp);
    if (f.saran) {
      var dl = el("datalist"); dl.id = "dl" + (++dlId);
      f.saran().forEach(function (s) { var o = el("option"); o.value = s; dl.appendChild(o); });
      inp.setAttribute("list", dl.id); lb.appendChild(dl);
    }
    if (f.h) lb.appendChild(el("small", "help", f.h));
    return lb;
  }
  function grup(f, obj) {
    if (f.k) obj = ambil(obj, f.k);
    var box = f.l ? el("fieldset") : el("div");
    if (f.l) box.appendChild(el("legend", null, f.l));
    if (f.h) box.appendChild(el("p", "help", f.h));
    f.fields.forEach(function (x) { box.appendChild(field(x, obj)); });
    return box;
  }
  function daftar(f, obj) {
    var arr = ambil(obj, f.k); if (!Array.isArray(arr)) { arr = []; taruh(obj, f.k, arr); }
    var box = el("div", "fld"), wadah = el("div");
    box.appendChild(el("span", "fld-l", f.l));
    var tambah = tombol("+ " + (f.tambah || "Tambah"), null, "add");
    function gambar() {
      wadah.innerHTML = "";
      if (!arr.length) wadah.appendChild(el("p", "help", "Belum ada isi."));
      arr.forEach(function (it, i) {
        var d = el("details", "itm"); if (terbuka.has(it)) d.open = true;
        d.addEventListener("toggle", function () { if (d.open) terbuka.add(it); else terbuka.delete(it); });
        var s = el("summary"), nm = el("span", "itm-n", f.nama(it)), aksi = el("span", "itm-a");
        [["↑", "Naikkan", -1], ["↓", "Turunkan", 1]].forEach(function (b) {
          var x = tombol(b[0], b[1]); x.disabled = b[2] < 0 ? i == 0 : i == arr.length - 1;
          x.onclick = function (e) { e.preventDefault(); arr.splice(i + b[2], 0, arr.splice(i, 1)[0]); ubah(); gambar(); };
          aksi.appendChild(x);
        });
        var h = tombol("Hapus", "Hapus " + f.nama(it), "del");
        h.onclick = function (e) { e.preventDefault(); if (confirm("Hapus \"" + f.nama(it) + "\"?")) { arr.splice(i, 1); ubah(); gambar(); } };
        aksi.appendChild(h);
        s.appendChild(nm); s.appendChild(aksi); d.appendChild(s);
        var body = el("div", "itm-b");
        f.fields.forEach(function (x) { body.appendChild(field(x, it)); });
        d.appendChild(body);
        d.addEventListener("input", function () { nm.textContent = f.nama(it); });
        wadah.appendChild(d);
      });
    }
    tambah.onclick = function () {
      var it = f.baru(); terbuka.add(it);
      if (f.atas) arr.unshift(it); else arr.push(it);
      ubah(); gambar();
      var d = wadah.children[f.atas ? 0 : arr.length - 1], inp = d && d.querySelector("input,textarea");
      if (inp) inp.focus();
    };
    if (f.atas) { box.appendChild(tambah); box.appendChild(wadah); } else { box.appendChild(wadah); box.appendChild(tambah); }
    gambar();
    return box;
  }
  function daftarTeks(f, obj) {
    var arr = ambil(obj, f.k); if (!Array.isArray(arr)) { arr = []; taruh(obj, f.k, arr); }
    var box = el("div", "fld"), wadah = el("div");
    box.appendChild(el("span", "fld-l", f.l)); box.appendChild(wadah);
    function gambar() {
      wadah.innerHTML = "";
      arr.forEach(function (v, i) {
        var row = el("div", "str-row"), inp = el("input");
        inp.value = v; inp.setAttribute("aria-label", f.l + " " + (i + 1));
        inp.addEventListener("input", function () { arr[i] = inp.value; ubah(); });
        row.appendChild(inp);
        [["↑", "Naikkan", -1], ["↓", "Turunkan", 1]].forEach(function (b) {
          var x = tombol(b[0], b[1]); x.disabled = b[2] < 0 ? i == 0 : i == arr.length - 1;
          x.onclick = function () { arr.splice(i + b[2], 0, arr.splice(i, 1)[0]); ubah(); gambar(); };
          row.appendChild(x);
        });
        var h = tombol("✕", "Hapus", "del"); h.onclick = function () { arr.splice(i, 1); ubah(); gambar(); };
        row.appendChild(h);
        wadah.appendChild(row);
      });
    }
    var tambah = tombol("+ " + (f.tambah || "Tambah"), null, "add");
    tambah.onclick = function () { arr.push(""); ubah(); gambar(); wadah.lastChild.querySelector("input").focus(); };
    box.appendChild(tambah);
    gambar();
    return box;
  }
  function foto(f, obj) {
    var box = el("div", "fld"), row = el("div", "foto-row"), th = el("div", "thumb"), st = el("small", "help");
    var pilih = tombol("Pilih foto"), hapus = tombol("Hapus foto", null, "del");
    box.appendChild(el("span", "fld-l", f.l));
    function tampil() { var u = ambil(obj, f.k); th.style.backgroundImage = urlCss(u); th.textContent = u ? "" : "Belum ada foto"; hapus.hidden = !u; pilih.textContent = u ? "Ganti foto" : "Pilih foto"; }
    pilih.onclick = function () {
      pilihFile(false, function (files) {
        if (!files[0]) return;
        pilih.disabled = true; st.className = "help"; st.textContent = "Mengunggah foto…";
        unggah(files[0]).then(function (url) { taruh(obj, f.k, url); ubah(); tampil(); st.textContent = ""; })
          .catch(function (e) { st.className = "help err"; st.textContent = e.message; })
          .then(function () { pilih.disabled = false; });
      });
    };
    hapus.onclick = function () { taruh(obj, f.k, ""); ubah(); tampil(); };
    row.appendChild(th); row.appendChild(pilih); row.appendChild(hapus);
    box.appendChild(row); box.appendChild(st);
    if (f.h) box.appendChild(el("small", "help", f.h));
    tampil();
    return box;
  }
  function banyakFoto(f, obj) {
    var arr = ambil(obj, f.k); if (!Array.isArray(arr)) { arr = []; taruh(obj, f.k, arr); }
    for (var i = arr.length - 1; i >= 0; i--) if (!arr[i]) arr.splice(i, 1);
    var box = el("div", "fld"), grid = el("div", "thumbs"), st = el("small", "help"), tambah = tombol("+ Tambah foto", null, "add");
    box.appendChild(el("span", "fld-l", f.l)); box.appendChild(grid); box.appendChild(tambah); box.appendChild(st);
    if (f.h) box.appendChild(el("small", "help", f.h));
    function gambar() {
      grid.innerHTML = "";
      arr.forEach(function (u, i) {
        var t = el("div", "thumb"); t.style.backgroundImage = urlCss(u);
        if (i == 0) t.appendChild(el("span", "badge", "Utama"));
        var a = el("div", "thumb-a");
        var kiri = tombol("◀", "Pindah ke depan"); kiri.disabled = i == 0;
        kiri.onclick = function () { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); ubah(); gambar(); };
        var h = tombol("✕", "Hapus foto", "del"); h.onclick = function () { arr.splice(i, 1); ubah(); gambar(); };
        a.appendChild(kiri); a.appendChild(h); t.appendChild(a); grid.appendChild(t);
      });
      tambah.hidden = arr.length >= f.max;
    }
    tambah.onclick = function () {
      pilihFile(true, function (files) {
        files = files.slice(0, f.max - arr.length);
        if (!files.length) return;
        tambah.disabled = true; st.className = "help";
        var n = 0;
        files.reduce(function (p, file) {
          return p.then(function () {
            st.textContent = "Mengunggah foto " + (++n) + " dari " + files.length + "…";
            return unggah(file).then(function (url) { arr.push(url); ubah(); gambar(); });
          });
        }, Promise.resolve())
          .then(function () { st.textContent = ""; })
          .catch(function (e) { st.className = "help err"; st.textContent = e.message; })
          .then(function () { tambah.disabled = false; });
      });
    };
    gambar();
    return box;
  }

  /* ---------- tab & panel ---------- */
  var TAB = [{ kunci: "izin", judul: "Izin lokasi" }].concat(BAGIAN.map(function (b) { return { kunci: b.kunci, judul: b.judul }; })).concat([{ kunci: "akun", judul: "Akun saya" }]);
  var jumlahMenunggu = 0;
  function gambarTab() {
    var t = $("tabs"); t.innerHTML = "";
    TAB.forEach(function (x) {
      var b = el("button", null, x.judul); b.type = "button"; b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", x.kunci == aktif);
      if (state[x.kunci] && state[x.kunci].kotor) { var d = el("span", "dot", "●"); d.title = "Ada perubahan yang belum disimpan"; b.appendChild(d); }
      if (x.kunci == "izin" && jumlahMenunggu) { var n = el("span", "adm-jml", String(jumlahMenunggu)); n.title = jumlahMenunggu + " pengajuan menunggu"; b.appendChild(n); }
      b.onclick = function () { bukaTab(x.kunci); };
      t.appendChild(b);
    });
  }
  function bukaTab(k) {
    aktif = k; gambarTab();
    var p = $("panel"); p.innerHTML = "";
    if (k == "akun") return panelAkun(p);
    if (k == "izin") return panelIzin(p);
    var b = bagian(k), s = state[k], head = el("div", "pn-h");
    head.appendChild(el("h2", null, b.judul));
    head.appendChild(el("p", "muted", b.ket));
    head.appendChild(el("p", "pn-info", s.ada ? "Terakhir disimpan " + waktu(s.waktu) + (s.oleh ? " oleh " + s.oleh : "") + "." : "Belum pernah disimpan ke database. Isi di bawah diambil dari content.js."));
    p.appendChild(head);
    p.appendChild(field(b.f, s.holder));
    var bar = el("div", "bar"), btn = el("button", "btn", "Simpan " + b.judul.toLowerCase()), msg = el("p", "msg");
    msg.setAttribute("role", "status");
    btn.type = "button"; btn.onclick = function () { simpan(k, btn, msg); };
    bar.appendChild(btn); bar.appendChild(msg); p.appendChild(bar);
    if (!s.kotor) segarkan(k);
    return msg;
  }

  // Ambil versi terbaru bila pengurus lain baru saja menyimpan.
  function segarkan(k) {
    sb.from("konten").select("kunci,data,diubah_pada,diubah_oleh").eq("kunci", k).maybeSingle().then(function (r) {
      var s = state[k];
      if (r.error || !r.data || s.kotor || aktif != k || r.data.diubah_pada == s.waktu) return;
      isi(k, r.data); bukaTab(k);
    });
  }

  function simpan(k, btn, msg) {
    if (sedangUnggah) return say(msg, "Tunggu sebentar, foto masih diunggah.", 1);
    var b = bagian(k), s = state[k], data = salin(s.holder.v);
    var salah = b.rapikan && b.rapikan(data);
    if (salah) return say(msg, salah, 1);
    btn.disabled = true; say(msg, "Menyimpan…");
    var q = s.ada
      ? sb.from("konten").update({ data: data }).eq("kunci", k).eq("diubah_pada", s.waktu).select("diubah_pada,diubah_oleh")
      : sb.from("konten").insert({ kunci: k, data: data }).select("diubah_pada,diubah_oleh");
    q.then(function (r) {
      if (r.error && r.error.code != "23505") throw new Error(r.error.message);
      if (r.error || !r.data || !r.data.length) return bentrok(k, msg);
      s.holder.v = data; s.ada = true; s.waktu = r.data[0].diubah_pada; s.oleh = r.data[0].diubah_oleh; s.kotor = false;
      say(bukaTab(k), "Tersimpan. Website sudah memakai isi terbaru.");
    }).catch(function (e) { say(msg, "Gagal menyimpan: " + e.message, 1); })
      .then(function () { btn.disabled = false; });
  }
  function bentrok(k, msg) {
    say(msg, "Bagian ini baru saja disimpan oleh pengurus lain, jadi perubahan Anda BELUM tersimpan. Salin dulu tulisan Anda bila perlu, lalu muat versi terbaru.", 1);
    var m = tombol("Muat versi terbaru");
    m.onclick = function () {
      if (!confirm("Perubahan Anda di bagian ini akan dibuang. Lanjutkan?")) return;
      sb.from("konten").select("kunci,data,diubah_pada,diubah_oleh").eq("kunci", k).maybeSingle().then(function (r) {
        if (r.error) return say(msg, "Gagal memuat: " + r.error.message, 1);
        isi(k, r.data); bukaTab(k);
      });
    };
    msg.parentNode.appendChild(m);
  }

  /* ---------- Izin lokasi: pengajuan dari formulir website ---------- */
  var IZIN_ST = { menunggu: "Menunggu", disetujui: "Disetujui", ditolak: "Ditolak", dibatalkan: "Dibatalkan" };
  var filterIzin = "menunggu";
  function jamIzin(t) { return String(t || "").slice(0, 5).replace(":", "."); }
  function waIntl(no) { var d = String(no || "").replace(/\D/g, ""); return d.charAt(0) == "0" ? "62" + d.slice(1) : d; }
  function bersihErr(m) { return String(m || "").replace(/^(BENTROK|DATA):\s*/, ""); }

  function panelIzin(p) {
    var head = el("div", "pn-h");
    head.appendChild(el("h2", null, "Izin lokasi"));
    head.appendChild(el("p", "muted", "Pengajuan dari formulir website. Pemohon tidak bisa memilih jam yang sudah dipakai kegiatan lain di area yang sama (status Menunggu atau Disetujui). Menolak atau membatalkan pengajuan membuat jamnya bisa dipilih lagi."));
    p.appendChild(head);
    var bar = el("div", "izn-filter");
    [["menunggu", "Menunggu"], ["datang", "Akan datang"], ["semua", "Semua"]].forEach(function (x) {
      var b = tombol(x[1]); b.setAttribute("aria-pressed", filterIzin == x[0]);
      b.onclick = function () { filterIzin = x[0]; bukaTab("izin"); };
      bar.appendChild(b);
    });
    var segar = tombol("↻ Muat ulang"); segar.onclick = function () { bukaTab("izin"); }; bar.appendChild(segar);
    p.appendChild(bar);
    var list = el("div", "izn-list"), msg = el("p", "msg");
    list.appendChild(el("p", "muted", "Memuat pengajuan…"));
    p.appendChild(msg); p.appendChild(list);

    sb.from("izin").select("*").order("tanggal", { ascending: true }).order("jam_mulai", { ascending: true }).limit(1000).then(function (r) {
      if (r.error) throw new Error(r.error.message);
      var semua = r.data || [], hari = hariIni();
      jumlahMenunggu = semua.filter(function (x) { return x.status == "menunggu"; }).length;
      gambarTab();
      var rows = semua.filter(function (x) {
        if (filterIzin == "menunggu") return x.status == "menunggu";
        if (filterIzin == "datang") return x.tanggal >= hari && (x.status == "menunggu" || x.status == "disetujui");
        return true;
      });
      if (filterIzin == "semua") rows.sort(function (a, b) { return a.dibuat_pada < b.dibuat_pada ? 1 : -1; });
      list.innerHTML = "";
      if (!rows.length) { list.appendChild(el("p", "muted", filterIzin == "menunggu" ? "Tidak ada pengajuan yang menunggu." : "Belum ada pengajuan.")); return; }
      rows.forEach(function (x) { list.appendChild(kartuIzin(x, msg)); });
    }).catch(function (e) {
      list.innerHTML = "";
      say(msg, "Gagal memuat pengajuan: " + e.message + ". Pastikan supabase-izin.sql sudah dijalankan.", 1);
    });
    return msg;
  }

  function kartuIzin(x, msg) {
    var c = el("div", "izn izn-" + x.status);
    var atas = el("div", "izn-atas");
    atas.appendChild(el("b", null, x.kegiatan));
    atas.appendChild(el("span", "st st-" + x.status, IZIN_ST[x.status] || x.status));
    c.appendChild(atas);
    c.appendChild(el("p", "izn-waktu", x.area + " · " + U.tglPanjang(x.tanggal) + " · " + jamIzin(x.jam_mulai) + "–" + jamIzin(x.jam_selesai) + " WIB"));
    var info = el("p", "izn-info");
    info.appendChild(document.createTextNode(x.nama + " · "));
    var wa = el("a", null, x.kontak); wa.href = "https://wa.me/" + waIntl(x.kontak); wa.target = "_blank"; wa.rel = "noopener";
    info.appendChild(wa);
    info.appendChild(document.createTextNode(" · " + x.peserta + " peserta · Kode " + x.kode));
    c.appendChild(info);
    if (x.ket) c.appendChild(el("p", "izn-ket", x.ket));
    c.appendChild(el("p", "help", "Diajukan " + waktu(x.dibuat_pada) + (x.diubah_oleh ? " · terakhir diubah " + waktu(x.diubah_pada) + " oleh " + x.diubah_oleh : "")));

    var lab = el("label", null, "Catatan untuk pemohon (opsional)");
    var cat = el("textarea"); cat.rows = 2; cat.value = x.catatan || ""; cat.placeholder = "Misal: harap membawa kantong sampah sendiri / alasan penolakan";
    lab.appendChild(cat); c.appendChild(lab);

    var aksi = el("div", "izn-aksi"), st = el("p", "msg");
    function ubahStatus(baru, tanya) {
      if (tanya && !confirm(tanya)) return;
      st.className = "msg"; st.textContent = "Menyimpan…";
      sb.from("izin").update({ status: baru, catatan: cat.value.trim() || null }).eq("id", x.id).select().then(function (r) {
        if (r.error) throw new Error(bersihErr(r.error.message));
        if (!r.data || !r.data.length) throw new Error("Tidak tersimpan. Muat ulang halaman lalu coba lagi.");
        var y = r.data[0];
        c.replaceWith(kartuIzin(y, msg));
        jumlahMenunggu += (y.status == "menunggu" ? 1 : 0) - (x.status == "menunggu" ? 1 : 0);
        gambarTab();
      }).catch(function (e) { st.className = "msg err"; st.textContent = e.message; });
    }
    if (x.status == "menunggu") {
      var ok = tombol("✓ Setujui", null, "izn-ok"); ok.onclick = function () { ubahStatus("disetujui"); }; aksi.appendChild(ok);
      var no = tombol("✕ Tolak", null, "del"); no.onclick = function () { ubahStatus("ditolak", "Tolak pengajuan " + x.kode + "?"); }; aksi.appendChild(no);
    } else if (x.status == "disetujui") {
      var bt = tombol("Batalkan izin", null, "del"); bt.onclick = function () { ubahStatus("dibatalkan", "Batalkan izin " + x.kode + " yang sudah disetujui?"); }; aksi.appendChild(bt);
    } else {
      var lagi = tombol("Kembalikan ke Menunggu"); lagi.onclick = function () { ubahStatus("menunggu"); }; aksi.appendChild(lagi);
    }
    var simpanCat = tombol("Simpan catatan"); simpanCat.onclick = function () { ubahStatus(x.status); }; aksi.appendChild(simpanCat);
    if (x.status != "menunggu") {
      var kabar = tombol("Kabari pemohon (WA)");
      kabar.onclick = function () {
        var t = "Halo " + x.nama + ", pengajuan izin lokasi " + (SITE.nama || "Danau Duta") + " dengan kode " + x.kode +
          " (" + x.kegiatan + ", " + x.area + ", " + U.tglPanjang(x.tanggal) + " pukul " + jamIzin(x.jam_mulai) + "–" + jamIzin(x.jam_selesai) + ") " +
          ({ disetujui: "telah DISETUJUI.", ditolak: "belum dapat kami setujui.", dibatalkan: "dibatalkan." })[x.status] +
          (x.catatan ? "\nCatatan: " + x.catatan : "") + "\nTerima kasih.";
        window.open("https://wa.me/" + waIntl(x.kontak) + "?text=" + encodeURIComponent(t), "_blank", "noopener");
      };
      aksi.appendChild(kabar);
    }
    var hapus = tombol("Hapus", "Hapus pengajuan ini", "del");
    hapus.onclick = function () {
      if (!confirm("Hapus permanen pengajuan " + x.kode + "? Data tidak bisa dikembalikan.")) return;
      sb.from("izin").delete().eq("id", x.id).then(function (r) {
        if (r.error) { st.className = "msg err"; st.textContent = r.error.message; return; }
        if (x.status == "menunggu") { jumlahMenunggu--; gambarTab(); }
        c.remove();
      });
    };
    aksi.appendChild(hapus);
    c.appendChild(aksi); c.appendChild(st);
    return c;
  }

  function panelAkun(p) {
    var head = el("div", "pn-h");
    head.appendChild(el("h2", null, "Akun saya"));
    head.appendChild(el("p", "muted", "Ganti password akun Anda. Untuk menambah pengurus baru, minta pemilik akun Supabase mengikuti PANDUAN.txt."));
    p.appendChild(head);
    var f = el("form", "card"); f.noValidate = true; f.style.maxWidth = "440px";
    f.innerHTML = '<label>Password baru<input name="a" type="password" autocomplete="new-password" minlength="8"></label>' +
      '<label>Ulangi password baru<input name="b" type="password" autocomplete="new-password"></label>' +
      '<button class="btn">Ganti password</button><p class="msg" role="status"></p>';
    f.onsubmit = function (e) {
      e.preventDefault();
      var a = f.elements.a.value, b = f.elements.b.value, m = f.querySelector(".msg");
      if (a.length < 8) return say(m, "Password minimal 8 karakter.", 1);
      if (a != b) return say(m, "Kedua password tidak sama.", 1);
      say(m, "Menyimpan…");
      sb.auth.updateUser({ password: a }).then(function (r) {
        if (r.error) return say(m, "Gagal: " + r.error.message, 1);
        f.reset(); say(m, "Password sudah diganti.");
      });
    };
    p.appendChild(f);
  }

  /* ---------- login ---------- */
  function tampilLogin() { $("pesanAwal").hidden = true; $("editor").hidden = true; $("keluar").hidden = true; $("who").textContent = ""; $("fLogin").hidden = false; }
  $("fLogin").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, m = f.querySelector(".msg"), em = f.elements.email.value.trim(), pw = f.elements.password.value;
    if (!em || !pw) return say(m, "Isi email dan password.", 1);
    say(m, "Memeriksa…");
    sb.auth.signInWithPassword({ email: em, password: pw }).then(function (r) {
      if (r.error) return say(m, /invalid login/i.test(r.error.message) ? "Email atau password salah." : r.error.message, 1);
      say(m, ""); masuk(r.data.session);
    });
  });
  $("keluar").addEventListener("click", function () {
    if (adaKotor() && !confirm("Ada perubahan yang belum disimpan. Tetap keluar?")) return;
    BAGIAN.forEach(function (b) { if (state[b.kunci]) state[b.kunci].kotor = false; });
    sb.auth.signOut().then(function () { location.reload(); });
  });

  function masuk(sess) {
    $("fLogin").hidden = true; $("keluar").hidden = false; $("who").textContent = sess.user.email;
    sb.rpc("is_pengurus").then(function (r) {
      if (r.error) throw new Error(r.error.message);
      if (!r.data) return pesanAwal("<h1 class='adm-h1'>Belum terdaftar</h1><p class='muted'>Akun ini belum terdaftar sebagai pengurus. Minta pemilik akun Supabase menambahkan email Anda ke daftar pengurus.</p>");
      return sb.from("konten").select("kunci,data,diubah_pada,diubah_oleh").then(function (q) {
        if (q.error) throw new Error(q.error.message);
        var rows = {}; q.data.forEach(function (x) { rows[x.kunci] = x; });
        BAGIAN.forEach(function (b) { isi(b.kunci, rows[b.kunci]); });
        $("pesanAwal").hidden = true; $("editor").hidden = false;
        bukaTab("izin");
      });
    }).catch(function (e) {
      pesanAwal("<h1 class='adm-h1'>Gagal tersambung</h1><p class='muted'>Database belum siap: " + e.message.replace(/[<>&]/g, "") + "</p><p class='muted'>Pastikan file supabase-setup.sql sudah dijalankan di Supabase.</p>");
    });
  }

  sb.auth.getSession().then(function (r) { if (r.data && r.data.session) masuk(r.data.session); else tampilLogin(); });
})();
