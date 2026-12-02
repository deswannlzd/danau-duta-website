/* Halaman detail area (area.html?id=...). Isinya diambil dari content.js / admin. Tidak perlu diedit. */
U.siap(function () {
  var S = U.S, $ = U.$, esc = U.esc, bg = U.bg;
  var POLA = ["m-a", "m-b", "m-c", "m-d"]; // tata letak mosaik 3–5 foto, berganti tiap bagian

  U.nav();
  U.foot();
  U.waButton();

  var id = new URLSearchParams(location.search).get("id");
  var idx = 0;
  S.area.forEach(function (x, i) { if (x.id == id) idx = i; });
  var a = S.area[idx];
  if (!a) { location.replace("index.html#area"); return; }

  // Semua foto bisa diklik untuk dilihat penuh: foto utama dulu, lalu foto tiap bagian.
  var fotoList = [];

  judul();
  fotoUtama();
  bagian();
  U.lightbox(document.querySelector("main"), fotoList);
  fotoTidakTerpotong();
  areaLain();

  function judul() {
    document.title = a.nama + " – " + S.nama;
    $("crumb").textContent = a.nama;
    $("judul").textContent = a.nama;
    $("sub").textContent = a.sub || (S.nama + " " + a.nama);
    $("isi").textContent = a.isi || a.ket;
    $("meta").innerHTML = '<span class="chip">' + esc(a.hari || "Setiap hari") + ' · ' + esc(a.jam) + '</span>' +
      (a.fasilitas ? '<span class="chip">' + esc(a.fasilitas) + '</span>' : '');
    $("banner").setAttribute("style", bg(S.fotoHero, idx));
  }

  function tombolFoto(foto, judul) {
    fotoList.push({ foto: foto, judul: judul });
    return '<button type="button" class="lb-open" data-lb="' + (fotoList.length - 1) + '" aria-label="Lihat foto: ' + esc(judul) + '"></button>';
  }

  function fotoUtama() {
    $("fotoUtama").setAttribute("style", bg(a.foto, idx));
    $("fotoUtama").innerHTML = a.foto ? tombolFoto(a.foto, a.nama) : '<span>Foto utama ' + esc(a.nama) + '</span>';
  }

  // Tiap bagian: judul, teks, dan 1–5 foto. Tata letak menyesuaikan jumlah foto.
  function bagian() {
    $("bagian").innerHTML = (a.bagian || []).map(function (b, i) {
      var foto = b.foto && b.foto.length ? b.foto : [""];
      var pola = foto.length == 1 ? "m-1" : foto.length == 2 ? "m-2" : POLA[i % POLA.length];
      var kotak = foto.map(function (f, j) {
        return '<figure style="' + bg(f, idx + i + j + 1) + '"' + (f ? ' data-foto="' + esc(f) + '"' : '') + '>' +
          (f ? tombolFoto(f, b.judul) : '<span>Foto ' + (j + 1) + '</span>') + '</figure>';
      }).join("");
      return '<section class="wrap sec ad-sec"><div class="ad-sec-h"><h2>' + esc(b.judul) + '</h2>' +
        (b.teks ? '<p class="body muted">' + esc(b.teks) + '</p>' : '') + '</div>' +
        '<div class="mosaic ' + pola + '">' + kotak + '</div></section>';
    }).join("");
  }

  // Bagian berisi 2 foto: kotak mengikuti bentuk asli foto supaya tidak terpotong.
  function fotoTidakTerpotong() {
    Array.prototype.forEach.call(document.querySelectorAll(".m-2 figure[data-foto]"), function (fig) {
      var im = new Image();
      im.onload = function () {
        if (im.naturalWidth && im.naturalHeight) fig.style.aspectRatio = im.naturalWidth + " / " + im.naturalHeight;
      };
      im.src = fig.getAttribute("data-foto");
    });
  }

  function areaLain() {
    $("lain").innerHTML = S.area.filter(function (x) { return x !== a; }).map(function (x) {
      return '<a class="area" href="' + U.areaUrl(x) + '"><div class="ph" style="' + bg(x.foto, S.area.indexOf(x)) + '"></div>' +
        '<div class="bd"><h3>' + esc(x.nama) + '</h3><p>' + esc(x.ket) + '</p><span class="more">Lihat area →</span></div></a>';
    }).join("");
  }
});
