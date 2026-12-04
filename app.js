/* Halaman beranda (index.html). Isinya diambil dari content.js / admin. Tidak perlu diedit. */
U.siap(function () {
  var S = U.S, $ = U.$, esc = U.esc, bg = U.bg;
  // Formulir izin
  var C = window.DUMAS_CONFIG || {};
  var ONLINE = !!(C.supabaseUrl && C.supabaseKey && window.fetch);
  var SELURUH = "Seluruh kawasan";
  var SIMPAN_KODE = "izin-saya";
  var STATUS = { menunggu: "Menunggu persetujuan", disetujui: "Disetujui", ditolak: "Ditolak", dibatalkan: "Dibatalkan" };
  var cacheJadwal = {}, bentrokSekarang = null;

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

  /* ---------- Formulir izin (tersimpan di database) & saran → WhatsApp ---------- */

  function rpc(nama, isi) {
    var h = { apikey: C.supabaseKey, "Content-Type": "application/json" };
    if (/^eyJ/.test(C.supabaseKey)) h.Authorization = "Bearer " + C.supabaseKey;
    return fetch(C.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/rpc/" + nama, { method: "POST", headers: h, body: JSON.stringify(isi || {}), cache: "no-store" })
      .then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) {
          if (!r.ok) throw new Error(((j && j.message) || "Gagal tersambung (HTTP " + r.status + ")").replace(/^(BENTROK|DATA):\s*/, ""));
          return j;
        });
      });
  }
  function jam(t) { return String(t || "").slice(0, 5).replace(":", "."); }
  function menit(t) { var p = String(t || "").split(":"); return p.length < 2 ? NaN : (+p[0]) * 60 + (+p[1]); }
  function badge(st) { return '<span class="st st-' + esc(st) + '">' + esc(STATUS[st] || st) + "</span>"; }

  function formulir() {
    izinSiapkan();
    document.addEventListener("submit", function (e) {
      var f = e.target;
      if (f.id == "fCek") { e.preventDefault(); return cekKode(f); }
      if (f.id != "fIzin" && f.id != "fSaran") return;
      e.preventDefault();

      var d = bacaForm(f);
      if (d.kosong) {
        say(f, "Mohon isi: " + d.kosong.parentNode.firstChild.textContent.trim(), 1);
        d.kosong.focus();
        return;
      }
      if (f.id == "fIzin") return kirimIzin(f, d.o);
      if (!U.waNo()) { say(f, "Maaf, nomor WhatsApp pengurus belum diatur. Silakan hubungi pengurus langsung.", 1); return; }
      bukaWA(null, pesanSaran(d.o));
      selesai(f, "WhatsApp terbuka. Tekan kirim di sana untuk menyelesaikan.");
    });
  }

  /* --- Pilihan area, jadwal terpakai, dan cegah jam bentrok --- */

  function izinSiapkan() {
    var sel = $("izinArea");
    if (!sel) return;
    S.area.forEach(function (a) { var o = document.createElement("option"); o.value = o.textContent = a.nama; sel.appendChild(o); });
    var o = document.createElement("option"); o.value = SELURUH; o.textContent = SELURUH + " (semua area)"; sel.appendChild(o);
    $("izinTgl").min = U.today();
    ["izinArea", "izinTgl", "izinMulai", "izinSelesai"].forEach(function (id) {
      $(id).addEventListener("change", periksaJadwal);
      $(id).addEventListener("input", periksaJadwal);
    });
    if (!ONLINE) { $("izinStatus").hidden = true; $("izinKirim").textContent = "Kirim lewat WhatsApp"; return; }
    tampilSaya();
  }

  function ambilJadwal(tgl) {
    if (!cacheJadwal[tgl]) {
      cacheJadwal[tgl] = rpc("jadwal_izin", { p_dari: tgl, p_sampai: tgl })
        .catch(function (e) { delete cacheJadwal[tgl]; throw e; });
    }
    return cacheJadwal[tgl];
  }

  function periksaJadwal() {
    var area = $("izinArea").value, tgl = $("izinTgl").value, box = $("izinJadwal");
    var m = menit($("izinMulai").value), s = menit($("izinSelesai").value);
    var btn = $("izinKirim");
    bentrokSekarang = null;
    btn.disabled = false;
    if (!ONLINE || !area || !tgl) { box.hidden = true; return; }
    ambilJadwal(tgl).then(function (rows) {
      if (area != $("izinArea").value || tgl != $("izinTgl").value) return; // sudah diganti
      var kena = rows.filter(function (r) { return r.area == area || r.area == SELURUH || area == SELURUH; });
      var html = "<b>Jadwal terpakai: " + esc(area) + ", " + esc(U.tglPanjang(tgl)) + "</b>";
      if (!kena.length) html += '<p class="kosong">Belum ada kegiatan. Semua jam masih tersedia.</p>';
      else {
        html += "<ul>" + kena.map(function (r) {
          var tabrak = !isNaN(m) && !isNaN(s) && s > m && menit(r.jam_mulai) < s && m < menit(r.jam_selesai);
          if (tabrak && !bentrokSekarang) bentrokSekarang = r;
          return '<li class="' + (tabrak ? "kena" : "") + '"><span class="jam">' + jam(r.jam_mulai) + "–" + jam(r.jam_selesai) + "</span> " +
            esc(r.kegiatan) + (area == SELURUH || r.area == SELURUH ? " · " + esc(r.area) : "") + " " + badge(r.status) + "</li>";
        }).join("") + "</ul>";
        if (bentrokSekarang) html += '<p class="peringatan">Jam yang Anda pilih bertabrakan dengan kegiatan di atas. Pilih jam lain atau area lain.</p>';
        else html += '<p class="form-help">Pilih jam di luar jadwal di atas.</p>';
      }
      if (!isNaN(m) && !isNaN(s) && s <= m) html += '<p class="peringatan">Jam selesai harus setelah jam mulai.</p>';
      box.innerHTML = html;
      box.hidden = false;
      btn.disabled = !!bentrokSekarang;
    }).catch(function () {
      box.innerHTML = '<p class="form-help">Jadwal belum bisa dimuat. Pengajuan tetap diperiksa otomatis saat dikirim.</p>';
      box.hidden = false;
    });
  }

  /* --- Kirim pengajuan --- */
  function kirimIzin(f, o) {
    if (menit(o.selesai) <= menit(o.mulai)) { say(f, "Jam selesai harus setelah jam mulai.", 1); return; }
    if (o.tanggal < U.today()) { say(f, "Tanggal sudah lewat.", 1); return; }
    if (!ONLINE) {
      if (!U.waNo()) { say(f, "Maaf, nomor WhatsApp pengurus belum diatur. Silakan hubungi pengurus langsung.", 1); return; }
      bukaWA(null, pesanIzin(o, ""));
      selesai(f, "WhatsApp terbuka. Tekan kirim di sana untuk menyelesaikan.");
      return;
    }
    if (bentrokSekarang) { say(f, "Jam yang dipilih bertabrakan dengan kegiatan lain di area ini.", 1); return; }
    var btn = $("izinKirim");
    btn.disabled = true;
    say(f, "Mengirim pengajuan…");
    rpc("ajukan_izin", {
      p_nama: o.nama, p_kontak: o.kontak, p_kegiatan: o.kegiatan, p_area: o.area, p_tanggal: o.tanggal,
      p_mulai: o.mulai, p_selesai: o.selesai, p_peserta: parseInt(o.peserta, 10) || 0, p_ket: o.ket || null
    }).then(function (kode) {
      simpanKode(kode);
      delete cacheJadwal[o.tanggal];
      f.reset();
      $("izinJadwal").hidden = true;
      say(f, "");
      var lama = f.parentNode.querySelector(".izin-ok");
      if (lama) lama.remove();
      var ok = document.createElement("div");
      ok.className = "izin-ok";
      ok.innerHTML = "Pengajuan terkirim dan menunggu persetujuan pengurus.<br>Kode pengajuan Anda: <b class='kode'>" + esc(kode) + "</b>" +
        "<br><small class='form-help'>Simpan kode ini untuk mengecek status di bawah formulir.</small>" +
        (U.waNo() ? "<button type='button' class='btn'>Kabari pengurus lewat WhatsApp</button>" : "");
      var b = ok.querySelector("button");
      if (b) b.onclick = function () { bukaWA(null, pesanIzin(o, kode)); };
      f.parentNode.insertBefore(ok, f.nextSibling);
      tampilSaya();
    }).catch(function (e) {
      say(f, e.message, 1);
      delete cacheJadwal[o.tanggal];
      periksaJadwal();
    }).then(function () { btn.disabled = !!bentrokSekarang; });
  }

  /* --- Status pengajuan (kode disimpan di perangkat pemohon) --- */
  function kodeSaya() {
    try { return JSON.parse(localStorage.getItem(SIMPAN_KODE) || "[]").filter(function (k) { return /^IZ-[0-9A-F]{6}$/.test(k); }); }
    catch (e) { return []; }
  }
  function simpanKode(k) {
    var a = kodeSaya().filter(function (x) { return x != k; });
    a.unshift(k);
    try { localStorage.setItem(SIMPAN_KODE, JSON.stringify(a.slice(0, 10))); } catch (e) {}
  }
  function kartu(r) {
    return '<div class="izin-kartu"><div class="atas"><span>' + esc(r.kode) + " · " + esc(r.kegiatan) + "</span>" + badge(r.status) + "</div>" +
      "<p>" + esc(r.area) + " · " + esc(U.tglPanjang(r.tanggal)) + " · " + jam(r.jam_mulai) + "–" + jam(r.jam_selesai) + "</p>" +
      (r.catatan ? '<p class="cat">Catatan pengurus: ' + esc(r.catatan) + "</p>" : "") + "</div>";
  }
  function tampilSaya() {
    var box = $("izinSaya"), kode = kodeSaya();
    if (!box) return;
    if (!kode.length) { box.innerHTML = '<p class="form-help">Pengajuan yang Anda kirim dari perangkat ini akan muncul di sini.</p>'; return; }
    Promise.all(kode.map(function (k) { return rpc("cek_izin", { p_kode: k }).then(function (r) { return r[0]; }).catch(function () { return null; }); }))
      .then(function (rows) {
        var ada = rows.filter(Boolean);
        box.innerHTML = ada.length ? '<p class="form-help">Pengajuan dari perangkat ini:</p>' + ada.map(kartu).join("") : "";
      });
  }
  function cekKode(f) {
    var k = f.elements.kode.value.trim().toUpperCase(), box = $("izinSaya");
    if (!/^IZ-[0-9A-F]{6}$/.test(k)) { box.innerHTML = '<p class="msg err">Kode tidak dikenali. Contoh: IZ-1A2B3C</p>'; return; }
    rpc("cek_izin", { p_kode: k }).then(function (r) {
      if (!r || !r.length) { box.innerHTML = '<p class="msg err">Pengajuan dengan kode ' + esc(k) + " tidak ditemukan.</p>"; return; }
      simpanKode(k); f.reset(); tampilSaya();
    }).catch(function (e) { box.innerHTML = '<p class="msg err">' + esc(e.message) + "</p>"; });
  }

  function say(f, txt, err) {
    var m = f.querySelector(".msg");
    m.textContent = txt;
    m.className = "msg" + (err ? " err" : "");
  }

  function selesai(f, txt) { say(f, txt); f.reset(); }

  // Ambil isian formulir dan tandai kolom wajib yang masih kosong.
  function bacaForm(f) {
    var o = {}, kosong = null;
    Array.prototype.forEach.call(f.elements, function (el) {
      if (!el.name) return;
      o[el.name] = el.value.trim();
      var bad = el.required && !o[el.name];
      el.classList.toggle("bad", bad);
      if (bad && !kosong) kosong = el;
    });
    return { o: o, kosong: kosong };
  }

  function pesanIzin(o, kode) {
    return "*Pengajuan izin lokasi " + S.nama + "*" +
      (kode ? "\nKode: " + kode : "") +
      "\nNama: " + o.nama +
      "\nWA: " + o.kontak +
      "\nKegiatan: " + o.kegiatan +
      "\nArea: " + o.area +
      "\nTanggal: " + U.tglPanjang(o.tanggal) +
      "\nJam: " + jam(o.mulai) + "–" + jam(o.selesai) +
      "\nPeserta: " + o.peserta + " orang" +
      "\nKeterangan: " + (o.ket || "-") +
      (kode ? "\n\nMohon diperiksa di halaman admin." : "");
  }

  function pesanSaran(o) {
    return "*Saran untuk " + S.nama + "*\nDari: " + (o.nama || "Anonim") + "\n\n" + o.pesan;
  }

  function bukaWA(w, teks) {
    var url = "https://wa.me/" + U.waNo() + "?text=" + encodeURIComponent(teks);
    if (w) w.location.href = url;
    else window.open(url, "_blank", "noopener");
  }
});
