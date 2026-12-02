/* Halaman beranda (index.html). Isinya diambil dari content.js / admin. Tidak perlu diedit. */
U.siap(function () {
  var S = U.S, $ = U.$, esc = U.esc, bg = U.bg;
  var MAKS_PDF = 5 * 1024 * 1024; // batas ukuran lampiran formulir izin

  document.title = S.nama + " – " + S.lembaga;
  U.nav();
  U.foot();
  U.waButton();

  hero();
  tentang();
  area();
  denah();
  agenda();
  galeri();
  info();
  lokasi();
  formulir();

  /* ---------- Banner & angka sekilas ---------- */
  function hero() {
    $("heroKicker").textContent = S.lembaga;
    $("heroJudul").textContent = S.beranda.judul;
    $("heroTeks").textContent = S.beranda.teks;
    pasangFoto($("heroBg"), S.fotoHero);

    $("stats").innerHTML = S.angka.map(function (a) {
      return '<div class="stat"><b>' + esc(a.nilai) + '</b><span>' + esc(a.label) + '</span></div>';
    }).join("");
  }

  function pasangFoto(el, foto) {
    if (!foto) return;
    el.style.backgroundImage = "url(" + JSON.stringify(foto) + ")";
    el.classList.add("photo");
  }

  /* ---------- Tentang ---------- */
  function tentang() {
    var T = S.tentang;
    $("tentangJudul").textContent = T.judul;
    $("tentangIsi").textContent = T.isi;
    pasangFoto($("tentangFoto"), T.foto);

    $("nilai").innerHTML = T.nilai.map(function (n, i) {
      return '<div class="value"><i>0' + (i + 1) + '</i>' +
        '<div><h3>' + esc(n.judul) + '</h3><p>' + esc(n.isi) + '</p></div></div>';
    }).join("");
  }

  /* ---------- Kartu area (menuju halaman detail) ---------- */
  function area() {
    $("areaList").innerHTML = S.area.map(function (a, i) {
      var nomor = a.foto ? "" : '<em>' + String(i + 1).padStart(2, "0") + '</em>';
      return '<a class="area" href="' + U.areaUrl(a) + '">' +
        '<div class="ph" style="' + bg(a.foto, i) + '">' + nomor + '</div>' +
        '<div class="bd"><h3>' + esc(a.nama) + '</h3><p>' + esc(a.ket) + '</p>' +
        '<span class="chip">Buka ' + esc(a.jam) + '</span><span class="more">Lihat area →</span></div></a>';
    }).join("");
  }

  /* ---------- Denah kawasan ----------
     Titik yang terhubung ke area langsung membuka halaman area itu;
     titik lain menampilkan keterangannya di samping peta. */
  function denah() {
    var D = S.denah || [], g = $("denahTitik");
    if (!g || !D.length) {
      if ($("denah")) $("denah").hidden = true;
      return;
    }

    gambarLapak();

    var titik = D.map(function (p) { return { p: p, a: cariArea(p.area) }; });
    g.innerHTML = titik.map(titikSvg).join("");
    sesuaikanLabel(g);
    $("denahList").innerHTML = titik.map(itemDaftar).join("");
    $("denahInfo").innerHTML = '<p class="muted">Ketuk titik pada peta atau pilih dari daftar untuk melihat keterangannya. ' +
      'Titik yang punya halaman sendiri langsung membuka halamannya.</p>';

    function nomorDari(e) {
      var n = e.target.closest && e.target.closest("[data-i]");
      return n ? +n.getAttribute("data-i") : -1;
    }
    function tanpaHalaman(i) { return i >= 0 && !titik[i].a; }

    g.addEventListener("click", function (e) { var i = nomorDari(e); if (tanpaHalaman(i)) pilih(i); });
    g.addEventListener("keydown", function (e) {
      var i = nomorDari(e);
      if (tanpaHalaman(i) && (e.key == "Enter" || e.key == " ")) { e.preventDefault(); pilih(i); }
    });
    g.addEventListener("mouseover", function (e) { var i = nomorDari(e); if (i >= 0) pilih(i); });
    g.addEventListener("focusin", function (e) { var i = nomorDari(e); if (i >= 0) pilih(i); });
    $("denahList").addEventListener("click", function (e) { var i = nomorDari(e); if (tanpaHalaman(i)) pilih(i); });

    function pilih(i) {
      var t = titik[i], p = t.p;
      Array.prototype.forEach.call(document.querySelectorAll("#denahTitik .dt, #denahList [data-i]"), function (n) {
        n.classList.toggle("on", n.getAttribute("data-i") == String(i));
      });
      $("denahInfo").innerHTML = '<p class="eyebrow">Titik ' + esc(p.no) + '</p><h3>' + esc(p.nama) + '</h3>' +
        '<p>' + esc(t.a ? (t.a.ket || p.ket) : p.ket) + '</p>' +
        (t.a ? '<a class="btn" href="' + U.areaUrl(t.a) + '">Lihat ' + esc(t.a.nama) + ' →</a>' : '');
    }
  }

  // Kotak lapak A-01 … B-03 di dalam Area UMKM
  function gambarLapak() {
    var xs = [1393, 1427, 1461, 1495, 1529, 1563], html = "";
    function lapak(x, y, warna, label) {
      return '<rect x="' + x + '" y="' + y + '" width="28" height="22" rx="3" fill="' + warna + '"/>' +
        '<text x="' + (x + 14) + '" y="' + (y + 14) + '">' + label + '</text>';
    }
    xs.forEach(function (x, i) { html += lapak(x, 752, "#b5452f", "A-0" + (i + 1)); });
    xs.forEach(function (x, i) {
      html += i < 3 ? lapak(x, 895, "#b5452f", "A-0" + (i + 7)) : lapak(x, 895, "#e0a640", "B-0" + (i - 2));
    });
    $("denahLapak").innerHTML = html;
  }

  function cariArea(id) {
    for (var i = 0; i < S.area.length; i++) if (id && S.area[i].id == id) return S.area[i];
    return null;
  }

  function warnaTerang(c) { return /^#?(fff|ffffff)$/i.test(c || ""); }

  function titikSvg(t, i) {
    var p = t.p, kiri = p.label == "kiri", w = p.warna || "#0f5c63", terang = warnaTerang(w);
    function bulat(x, y) {
      return '<circle class="dt-c" cx="' + x + '" cy="' + y + '" r="28" fill="' + esc(w) + '"' + (terang ? ' stroke="#c9c5ba"' : '') + '/>' +
        '<text class="dt-no" x="' + x + '" y="' + (y + 9) + '" text-anchor="middle" fill="' + (terang ? "#1f2d2e" : "#fff") + '">' + esc(p.no) + '</text>';
    }
    // Titik utama berlabel nama; "lain" = lokasi tambahan (misal beberapa lahan parkir) tanpa label.
    var isi =
      '<g class="dt-lbl"><rect class="dt-bg" rx="10" y="' + (p.y - 27) + '" height="54"/>' +
      '<text class="dt-tx" x="' + (kiri ? p.x - 46 : p.x + 46) + '" y="' + (p.y + 10) + '" text-anchor="' + (kiri ? "end" : "start") + '">' + esc(p.nama) + '</text></g>' +
      bulat(p.x, p.y) +
      (p.lain || []).map(function (q) { return bulat(q.x, q.y); }).join("");
    return t.a
      ? '<a class="dt" data-i="' + i + '" href="' + U.areaUrl(t.a) + '" aria-label="' + esc(p.nama + ", buka halaman area") + '">' + isi + '</a>'
      : '<g class="dt" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(p.nama + ", lihat keterangan") + '">' + isi + '</g>';
  }

  // Lebar kotak putih label menyesuaikan panjang tulisannya.
  function sesuaikanLabel(g) {
    Array.prototype.forEach.call(g.querySelectorAll(".dt-lbl"), function (l) {
      var b = l.querySelector("text").getBBox(), r = l.querySelector("rect");
      r.setAttribute("x", b.x - 14);
      r.setAttribute("width", b.width + 28);
    });
  }

  function itemDaftar(t, i) {
    var p = t.p, w = p.warna || "#0f5c63", terang = warnaTerang(w);
    var gaya = "background:" + esc(w) + ";color:" + (terang ? "#1f2d2e" : "#fff") + (terang ? ";box-shadow:inset 0 0 0 1px #c9c5ba" : "");
    var no = '<span class="no" style="' + gaya + '">' + esc(p.no) + '</span>';
    return '<li>' + (t.a
      ? '<a href="' + U.areaUrl(t.a) + '" data-i="' + i + '">' + no + esc(p.nama) + '<span class="go">Lihat area →</span></a>'
      : '<button type="button" data-i="' + i + '">' + no + esc(p.nama) + '</button>') + '</li>';
  }

  /* ---------- Agenda (yang sudah lewat disembunyikan) ---------- */
  function agenda() {
    var hari = U.today();
    var list = S.agenda
      .filter(function (a) { return a.tanggal >= hari; })
      .sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; });

    $("agendaList").innerHTML = list.length ? list.map(function (a) {
      var x = U.tgl(a.tanggal);
      return '<article class="ev"><div class="date"><b>' + x.d + '</b><small>' + x.m + '</small></div><div>' +
        (a.tanggal == hari ? '<span class="now">HARI INI</span>' : '') +
        '<h3>' + esc(a.judul) + '</h3><p>' + esc(a.jam) + '</p><p>' + esc(a.ket) + '</p></div></article>';
    }).join("") : '<p class="empty">Belum ada agenda mendatang. Pantau terus media sosial kami.</p>';
  }

  /* ---------- Galeri (klik foto untuk melihat ukuran penuh) ---------- */
  function galeri() {
    var adaFoto = S.galeri.filter(function (g) { return g.foto; });
    $("galList").innerHTML = S.galeri.map(function (g, i) {
      var k = adaFoto.indexOf(g);
      var tombol = k >= 0 ? '<button type="button" class="lb-open" data-lb="' + k + '" aria-label="Lihat foto: ' + esc(g.judul) + '"></button>' : '';
      return '<figure style="' + bg(g.foto, i + 2) + '">' + tombol + '<figcaption>' + esc(g.judul) + '</figcaption></figure>';
    }).join("");
    U.lightbox($("galList"), adaFoto);
  }

  /* ---------- Pengumuman (terbaru di atas) & aturan ---------- */
  function info() {
    var news = S.pengumuman.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0; });
    $("newsList").innerHTML = news.length ? news.map(function (p) {
      return '<article class="news"><time datetime="' + esc(p.tanggal) + '">' + U.tglPanjang(p.tanggal) + '</time>' +
        '<h3>' + esc(p.judul) + '</h3><p>' + esc(p.isi) + '</p></article>';
    }).join("") : '<p class="empty">Belum ada pengumuman.</p>';

    $("aturanList").innerHTML = S.aturan.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("");
  }

  /* ---------- Lokasi ----------
     Peta otomatis dari alamat, kecuali petaUrl diisi sendiri.
     Tombol membuka Google Maps (di HP: aplikasi Maps). */
  function lokasi() {
    var q = encodeURIComponent(S.alamat || "");
    var petaSrc = S.petaUrl || (S.alamat ? "https://maps.google.com/maps?q=" + q + "&z=16&output=embed" : "");
    var mapsLink = "https://www.google.com/maps/search/?api=1&query=" + q;

    $("alamat").textContent = S.alamat;
    $("arah").textContent = S.lokasi;
    $("bukaMaps").hidden = !S.alamat;
    $("bukaMaps").href = mapsLink;
    $("peta").innerHTML = petaSrc
      ? '<iframe src="' + esc(petaSrc) + '" loading="lazy" title="Peta lokasi ' + esc(S.nama) + '" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
        '<a class="map-buka" href="' + esc(mapsLink) + '" target="_blank" rel="noopener">Buka di Google Maps ↗</a>'
      : '<p class="empty">Peta belum dipasang.</p>';
  }

  /* ---------- Formulir izin & saran → WhatsApp ---------- */
  function formulir() {
    document.addEventListener("submit", function (e) {
      var f = e.target;
      if (f.id != "fIzin" && f.id != "fSaran") return;
      e.preventDefault();

      var d = bacaForm(f);
      if (d.kosong) {
        say(f, "Mohon isi: " + d.kosong.parentNode.firstChild.textContent.trim(), 1);
        d.kosong.focus();
        return;
      }
      if (!U.waNo()) { say(f, "Maaf, nomor WhatsApp pengurus belum diatur. Silakan hubungi pengurus langsung.", 1); return; }
      if (d.file) {
        if (!/\.pdf$/i.test(d.file.name) && d.file.type != "application/pdf") { say(f, "Lampiran harus berupa file PDF.", 1); return; }
        if (d.file.size > MAKS_PDF) { say(f, "Lampiran terlalu besar (maksimal 5 MB).", 1); return; }
      }

      var teks = f.id == "fIzin" ? pesanIzin(d.o) : pesanSaran(d.o);

      if (!d.file) {
        bukaWA(null, teks);
        selesai(f, "WhatsApp terbuka. Tekan kirim di sana untuk menyelesaikan.");
        return;
      }

      var C = window.DUMAS_CONFIG || {};
      if (!C.supabaseUrl || !C.supabaseKey) {
        // Belum ada tempat menyimpan PDF: pemohon mengirim file-nya langsung di chat.
        bukaWA(null, teks + "\nLampiran: file PDF saya kirim di chat ini.");
        selesai(f, "WhatsApp terbuka. Tekan kirim, lalu kirimkan juga file PDF-nya di chat tersebut.");
        return;
      }
      kirimDenganLampiran(f, C, d, teks);
    });
  }

  function say(f, txt, err) {
    var m = f.querySelector(".msg");
    m.textContent = txt;
    m.className = "msg" + (err ? " err" : "");
  }

  function selesai(f, txt) { say(f, txt); f.reset(); }

  // Ambil isian formulir dan tandai kolom wajib yang masih kosong.
  function bacaForm(f) {
    var o = {}, kosong = null, file = null;
    Array.prototype.forEach.call(f.elements, function (el) {
      if (!el.name) return;
      if (el.type == "file") { file = el.files && el.files[0] || null; return; }
      o[el.name] = el.value.trim();
      var bad = el.required && !o[el.name];
      el.classList.toggle("bad", bad);
      if (bad && !kosong) kosong = el;
    });
    return { o: o, kosong: kosong, file: file };
  }

  function pesanIzin(o) {
    return "*Pengajuan izin lokasi " + S.nama + "*" +
      "\nNama: " + o.nama +
      "\nWA: " + o.kontak +
      "\nKegiatan: " + o.kegiatan +
      "\nTanggal: " + U.tglPanjang(o.tanggal) +
      "\nPeserta: " + o.peserta + " orang" +
      "\nKeterangan: " + (o.ket || "-");
  }

  function pesanSaran(o) {
    return "*Saran untuk " + S.nama + "*\nDari: " + (o.nama || "Anonim") + "\n\n" + o.pesan;
  }

  // w: jendela yang sudah dibuka lebih dulu (boleh null).
  function bukaWA(w, teks) {
    var url = "https://wa.me/" + U.waNo() + "?text=" + encodeURIComponent(teks);
    if (w) w.location.href = url;
    else window.open(url, "_blank", "noopener");
  }

  // Unggah PDF ke Supabase, lalu tautannya ikut di pesan WhatsApp.
  function kirimDenganLampiran(f, C, d, teks) {
    // Jendela dibuka sekarang (saat diklik) agar tidak diblokir browser,
    // lalu diarahkan ke WhatsApp setelah unggahan selesai.
    var w = window.open("", "_blank");
    if (w) {
      w.opener = null;
      w.document.write("<p style='font-family:sans-serif;padding:24px'>Mengunggah lampiran, mohon tunggu…</p>");
    }
    var btn = f.querySelector("button");
    btn.disabled = true;
    say(f, "Mengunggah lampiran…");

    var base = C.supabaseUrl.replace(/\/+$/, "");
    var nama = String(d.o.nama || "pemohon").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "pemohon";
    var path = "izin/" + U.today().slice(0, 7) + "/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + "-" + nama + ".pdf";
    var headers = { apikey: C.supabaseKey, "Content-Type": "application/pdf", "x-upsert": "false" };
    if (/^eyJ/.test(C.supabaseKey)) headers.Authorization = "Bearer " + C.supabaseKey;

    fetch(base + "/storage/v1/object/lampiran/" + path, { method: "POST", headers: headers, body: d.file })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); })
      .then(function () {
        bukaWA(w, teks + "\nLampiran PDF: " + base + "/storage/v1/object/public/lampiran/" + path);
        selesai(f, "WhatsApp terbuka. Tekan kirim di sana untuk menyelesaikan.");
      })
      .catch(function (err) {
        console.warn("Gagal mengunggah lampiran", err);
        if (w) w.close();
        say(f, "Lampiran gagal diunggah. Coba lagi, atau kosongkan lampiran lalu kirim PDF-nya langsung di chat WhatsApp.", 1);
      })
      .then(function () { btn.disabled = false; });
  }
});
