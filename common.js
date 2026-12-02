/* Fungsi bersama untuk semua halaman (beranda, area, keuangan, admin). Tidak perlu diedit. */
var U = (function () {
  var S = window.SITE;
  var BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  var GRAD = ["#3f8f5f,#0f5c63", "#e39b2d,#b3542c", "#2f8a83,#0b3a3c", "#7a6bb0,#2f4a7a", "#d0607a,#7a2f4a", "#5a9b3a,#2f5a2a"];

  // Isian yang disimpan admin di bagian "Info umum", dan bagian yang berupa daftar.
  var UMUM = ["nama", "lembaga", "slogan", "alamat", "waTampil", "waNomor", "email", "sosial", "fotoHero", "beranda", "angka", "tentang", "aturan", "lokasi", "petaUrl"];
  var DAFTAR = ["area", "agenda", "pengumuman", "galeri"];

  // Halaman selain beranda menautkan menu ke index.html#...
  var home = /(area|keuangan|struktur)\.html/.test(location.pathname) ? "index.html" : "";

  /* ---------- alat bantu ---------- */
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Latar foto, atau gradasi warna bila foto belum ada.
  function bg(foto, i) {
    return foto
      ? "background-image:url('" + esc(foto) + "')"
      : "background-image:linear-gradient(150deg," + GRAD[i % GRAD.length] + ")";
  }

  // Tanggal hari ini dalam format TAHUN-BULAN-HARI.
  function today() {
    var n = new Date();
    return n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0");
  }

  function tgl(d) {
    var p = String(d).split("-");
    return { d: +p[2] || "?", m: BLN[+p[1] - 1] || "", y: p[0] };
  }

  function tglPanjang(d) { var x = tgl(d); return x.d + " " + x.m + " " + x.y; }
  function waNo() { return String(S.waNomor || "").replace(/\D/g, ""); }
  function areaUrl(a) { return "area.html?id=" + encodeURIComponent(a.id); }

  /* ---------- isi dari database ----------
     Ambil isi terbaru dari Supabase (diisi pengurus lewat admin.html), lalu jalankan cb.
     Bila belum disambungkan, gagal, atau lebih dari 6 detik, website memakai isi content.js. */
  function siap(cb) {
    var C = window.DUMAS_CONFIG || {}, done = false;
    function go() { if (!done) { done = true; cb(); } }
    if (!C.supabaseUrl || !C.supabaseKey || !window.fetch) return go();

    var ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); go(); }, 6000);
    var url = C.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/konten?select=kunci,data";

    fetch(url, { headers: { apikey: C.supabaseKey }, cache: "no-store", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (rows) { if (!done) rows.forEach(gabung); })
      .catch(function (e) { console.warn("Konten online tidak termuat, memakai content.js.", e); })
      .then(function () { clearTimeout(t); go(); });
  }

  function gabung(row) {
    var d = row.data;
    if (row.kunci == "umum" && d) UMUM.forEach(function (k) { if (d[k] !== undefined) S[k] = d[k]; });
    else if (DAFTAR.indexOf(row.kunci) >= 0 && Array.isArray(d)) S[row.kunci] = d;
    else if ((row.kunci == "keuangan" || row.kunci == "struktur") && d) S[row.kunci] = d;
  }

  /* ---------- menu atas ---------- */
  function nav() {
    $("brand").textContent = S.nama;
    $("brand").href = home + "#beranda";

    var sub = '<li><a href="' + home + '#denah">Peta kawasan</a></li>' +
      S.area.map(function (a) { return '<li><a href="' + areaUrl(a) + '">' + esc(a.nama) + '</a></li>'; }).join("");
    $("menu").innerHTML =
      '<li><a href="' + home + '#tentang">Tentang</a></li>' +
      '<li><a href="struktur.html">Struktur</a></li>' +
      '<li class="has-sub"><a href="' + home + '#area">Area</a><ul class="sub">' + sub + '</ul></li>' +
      '<li><a href="' + home + '#agenda">Agenda</a></li>' +
      '<li><a href="' + home + '#galeri">Galeri</a></li>' +
      '<li><a href="' + home + '#info">Info</a></li>' +
      '<li><a href="keuangan.html">Keuangan</a></li>' +
      '<li><a href="' + home + '#lokasi">Lokasi</a></li>' +
      '<li><a class="cta" href="' + home + '#izin">Ajukan Izin</a></li>';

    // Latar menu jadi gelap setelah halaman digulir atau menu HP dibuka.
    var navEl = $("nav"), menu = $("menu"), burger = $("burger");
    function onScroll() { navEl.classList.toggle("solid", window.scrollY > 40 || menu.classList.contains("open")); }
    function tutup() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); onScroll(); }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    burger.addEventListener("click", function () {
      burger.setAttribute("aria-expanded", menu.classList.toggle("open"));
      onScroll();
    });
    menu.addEventListener("click", function (e) { if (e.target.tagName == "A") tutup(); });
  }

  /* ---------- bagian bawah ---------- */
  function foot() {
    var sosial = S.sosial.map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.nama) + '</a>';
    }).join("");
    var linkArea = S.area.map(function (a) { return '<a href="' + areaUrl(a) + '">' + esc(a.nama) + '</a>'; }).join("");
    var jam = S.area.map(function (a) {
      return '<p><b>' + esc(a.nama) + '</b><br>' + esc(a.hari || "Setiap hari") + ' · ' + esc(a.jam) + '</p>';
    }).join("");

    $("foot").innerHTML = '<div class="g">' +
      '<div><h4>' + esc(S.nama) + '</h4><p>' + esc(S.slogan) + '</p><div class="soc">' + sosial + '</div></div>' +
      '<div><h4>Jelajahi</h4><a href="' + home + '#tentang">Tentang</a><a href="struktur.html">Struktur organisasi</a>' + linkArea +
        '<a href="' + home + '#agenda">Agenda</a><a href="keuangan.html">Laporan keuangan</a><a href="' + home + '#lokasi">Lokasi</a></div>' +
      '<div><h4>Jam buka</h4>' + jam + '</div>' +
      '<div><h4>Kontak</h4><p>' + esc(S.alamat) + '</p><p>WA: ' + esc(S.waTampil) + '</p><p>' + esc(S.email) + '</p></div>' +
      '</div><div class="c">© ' + new Date().getFullYear() + ' ' + esc(S.lembaga) + '. Semua hak dilindungi. · <a class="adm" href="admin.html">Masuk pengurus</a></div>';
  }

  /* ---------- tombol WhatsApp melayang ---------- */
  var IKON_WA = '<svg viewBox="0 0 24 24" width="28" height="28" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .1-1.2c0-.2-.2-.2-.4-.3z"/></svg>';

  function waButton() {
    if (!waNo()) return;
    var w = document.createElement("a");
    w.className = "wa";
    w.href = "https://wa.me/" + waNo();
    w.target = "_blank";
    w.rel = "noopener";
    w.setAttribute("aria-label", "Chat WhatsApp pengurus");
    w.innerHTML = IKON_WA;
    document.body.appendChild(w);
  }

  /* ---------- lihat foto penuh ----------
     root: elemen berisi tombol [data-lb="urutan"]; list: [{foto, judul}].
     Geser / panah kiri-kanan untuk pindah foto, Esc atau klik area gelap untuk menutup. */
  function lightbox(root, list) {
    if (!root || !list.length) return;
    var lb = $("lb") || buatLightbox();
    if (!lb.showModal) return;

    var img = lb.querySelector("img"), cap = lb.querySelector("figcaption");
    var cur = 0, banyak = list.length > 1, x0 = null;
    lb.querySelector(".lb-prev").hidden = lb.querySelector(".lb-next").hidden = !banyak;

    function tampil(k) {
      cur = (k + list.length) % list.length;
      var g = list[cur];
      img.src = g.foto;
      img.alt = g.judul || "Foto";
      cap.innerHTML = esc(g.judul) + (banyak ? '<small>' + (cur + 1) + ' / ' + list.length + '</small>' : '');
    }

    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lb]");
      if (!b) return;
      tampil(+b.getAttribute("data-lb"));
      lb.showModal();
    });
    lb.querySelector(".lb-x").onclick = function () { lb.close(); };
    lb.querySelector(".lb-prev").onclick = function () { tampil(cur - 1); };
    lb.querySelector(".lb-next").onclick = function () { tampil(cur + 1); };
    lb.onclick = function (e) { if (e.target === lb || e.target.classList.contains("lb-fig")) lb.close(); };
    lb.onkeydown = function (e) {
      if (!banyak) return;
      if (e.key == "ArrowLeft") { e.preventDefault(); tampil(cur - 1); }
      if (e.key == "ArrowRight") { e.preventDefault(); tampil(cur + 1); }
    };
    lb.ontouchstart = function (e) { x0 = e.touches[0].clientX; };
    lb.ontouchend = function (e) {
      if (x0 == null || !banyak) return;
      var dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) tampil(cur + (dx < 0 ? 1 : -1));
    };
    lb.onclose = function () { img.removeAttribute("src"); };
  }

  function buatLightbox() {
    var lb = document.createElement("dialog");
    lb.className = "lb";
    lb.id = "lb";
    lb.setAttribute("aria-label", "Foto");
    lb.innerHTML = '<figure class="lb-fig"><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lb-btn lb-x" aria-label="Tutup">✕</button>' +
      '<button type="button" class="lb-btn lb-nav lb-prev" aria-label="Foto sebelumnya">‹</button>' +
      '<button type="button" class="lb-btn lb-nav lb-next" aria-label="Foto berikutnya">›</button>';
    document.body.appendChild(lb);
    return lb;
  }

  return {
    S: S, UMUM: UMUM, siap: siap,
    $: $, esc: esc, bg: bg, today: today, tgl: tgl, tglPanjang: tglPanjang, waNo: waNo, areaUrl: areaUrl,
    nav: nav, foot: foot, waButton: waButton, lightbox: lightbox
  };
})();
