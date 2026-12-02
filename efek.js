/* =========================================================
   Efek animasi website Danau Duta (lihat efek.css)
   Pengaturan:
   - intro        : tampilkan intro pembuka di beranda (sekali per kunjungan)
   - videoBanner  : alamat video latar banner beranda, misalnya "video/banner.mp4".
                    Kosongkan ("") untuk memakai foto banner biasa.
   ========================================================= */
var EFEK = {
  intro: true,
  videoBanner: ""
};

(function () {
  var root = document.documentElement;
  var hemat = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hemat || !("IntersectionObserver" in window)) return;
  root.classList.add("fx");

  var beranda = !!document.getElementById("beranda");

  // ---------- Intro pembuka ----------
  function intro(selesai) {
    var sudah = false;
    try { sudah = sessionStorage.getItem("fx-intro") === "1"; } catch (e) {}
    if (!beranda || !EFEK.intro || sudah) return selesai();
    try { sessionStorage.setItem("fx-intro", "1"); } catch (e) {}

    var nama = (document.title || "Danau Duta").split("–")[0].trim() || "Danau Duta";
    var huruf = nama.split("").map(function (h, i) {
      return '<span style="--i:' + i + '">' + (h === " " ? "&nbsp;" : h.replace(/</g, "&lt;")) + "</span>";
    }).join("");
    var el = document.createElement("div");
    el.className = "fx-intro";
    el.setAttribute("role", "presentation");
    el.innerHTML =
      '<svg class="fx-intro-ombak" viewBox="0 0 2880 200" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M0 100 C360 40 720 160 1440 100 S2520 40 2880 100 V200 H0Z"/>' +
        '<path d="M0 140 C480 90 960 190 1440 140 S2400 90 2880 140 V200 H0Z"/></svg>' +
      '<div class="fx-intro-in">' +
        '<p class="fx-intro-sub">Pokdarwis Dumas</p>' +
        '<p class="fx-intro-judul" aria-label="' + nama + '">' + huruf + "</p>" +
        '<svg class="fx-intro-garis" viewBox="0 0 340 24" aria-hidden="true"><path d="M4 12 C60 0 110 24 170 12 S280 0 336 12"/></svg>' +
      "</div>" +
      '<div class="fx-intro-lewati">Ketuk untuk masuk</div>';
    root.classList.add("fx-intro-aktif");
    document.body.appendChild(el);

    var ditutup = false;
    function tutup() {
      if (ditutup) return;
      ditutup = true;
      el.classList.add("selesai");
      root.classList.remove("fx-intro-aktif");
      selesai();
      setTimeout(function () { el.remove(); }, 900);
    }
    el.addEventListener("click", tutup);
    setTimeout(tutup, 2300);
  }

  // ---------- Muncul saat di-scroll ----------
  var POLA = [
    ["#tentang .pic", "rv-kiri"], ["#tentang h2,#tentang .eyebrow,#tentang .body", ""], [".value", ""],
    [".stat", "rv-zoom"], ["a.area", ""], [".sec>.eyebrow,.sec>h2,.sec h2", ""],
    ["#agendaList .ev", ""], ["#newsList .news", ""], ["#aturanList li", "rv-kiri"],
    [".gal figure", "rv-zoom"], ["#lokasi .map,#lokasi iframe,#lokasi .info", ""],
    [".mosaic figure", "rv-zoom"], [".bagian h2,.bagian h3,.bagian p", ""], ["#bagian section", ""],
    ["#tiles>*", "rv-zoom"], [".kc-col,.card,.panel", ""], [".str-tk", ""], [".str-o,.str-row>*", "rv-zoom"],
    [".denah,.denah-list li", ""], [".form,form.izin,form.saran", ""], [".foot .wrap>*", ""]
  ];
  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  function pasang() {
    POLA.forEach(function (p) {
      var els;
      try { els = document.querySelectorAll(p[0]); } catch (e) { return; }
      var urut = 0, induk = null;
      els.forEach(function (el) {
        if (el.classList.contains("rv") || el.closest(".hero,.nav,.fx-intro,.lb")) return;
        if (el.parentElement !== induk) { induk = el.parentElement; urut = 0; }
        el.classList.add("rv");
        if (p[1]) el.classList.add(p[1]);
        el.style.setProperty("--rv", Math.min(urut++, 6));
        io.observe(el);
      });
    });
  }

  // Konten website dimuat dari database setelah halaman terbuka,
  // jadi elemen baru dipasangi efek setiap kali muncul.
  var tunda = null;
  new MutationObserver(function () {
    clearTimeout(tunda);
    tunda = setTimeout(function () { pasang(); hitung(); }, 60);
  }).observe(document.body, { childList: true, subtree: true });

  // ---------- Angka sekilas berhitung ----------
  function hitung() {
    document.querySelectorAll(".stat b:not([data-fx])").forEach(function (b) {
      b.setAttribute("data-fx", "1");
      // Hanya angka bulat seperti "120", "1.500" atau "300+"; jam dan rentang tidak dihitung.
      var m = /^()(\d{1,3}(?:\.\d{3})+|\d+)(\+?)$/.exec(b.textContent.trim());
      if (!m) return;
      var target = parseInt(m[2].replace(/\./g, ""), 10);
      if (!target || target < 5) return;
      var mulai = null, dur = 1200;
      var obs = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        obs.disconnect();
        requestAnimationFrame(function langkah(t) {
          if (!mulai) mulai = t;
          var k = Math.min(1, (t - mulai) / dur), n = Math.round(target * (1 - Math.pow(1 - k, 3)));
          b.textContent = m[1] + n.toLocaleString("id-ID") + m[3];
          if (k < 1) requestAnimationFrame(langkah);
        });
      });
      obs.observe(b);
    });
  }

  // ---------- Parallax banner ----------
  var latar = document.querySelector(".hero-bg,.banner-bg");
  if (latar) {
    var jalan = false;
    var gerak = function () {
      jalan = false;
      var y = window.scrollY || 0;
      if (y < window.innerHeight * 1.2) latar.style.setProperty("--fx-y", (y * 0.3).toFixed(1) + "px");
    };
    window.addEventListener("scroll", function () {
      if (!jalan) { jalan = true; requestAnimationFrame(gerak); }
    }, { passive: true });
  }

  // ---------- Video latar banner ----------
  function video() {
    if (!beranda || !EFEK.videoBanner) return;
    var bg = document.getElementById("heroBg");
    if (!bg || bg.querySelector("video")) return;
    var v = document.createElement("video");
    v.className = "fx-video";
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.preload = "metadata";
    v.src = EFEK.videoBanner;
    v.addEventListener("canplay", function () { v.classList.add("siap"); bg.classList.add("fx-ada-video"); });
    v.addEventListener("error", function () { v.remove(); });
    bg.appendChild(v);
    var p = v.play && v.play();
    if (p && p.catch) p.catch(function () {});
  }

  // ---------- Transisi antarhalaman ----------
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    var url;
    try { url = new URL(a.href, location.href); } catch (x) { return; }
    if (url.origin !== location.origin || /admin\.html$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // tautan di halaman yang sama
    e.preventDefault();
    document.body.classList.add("fx-keluar");
    setTimeout(function () { location.href = url.href; }, 200);
  });
  window.addEventListener("pageshow", function () { document.body && document.body.classList.remove("fx-keluar"); });

  // ---------- Mulai ----------
  function siap() {
    pasang(); hitung(); video();
    intro(function () { root.classList.add("fx-mulai"); });
    setTimeout(function () { root.classList.add("fx-mulai"); }, 4000); // pengaman
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", siap);
  else siap();
})();
