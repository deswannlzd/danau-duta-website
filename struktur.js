/* Halaman struktur organisasi. Datanya dari SITE.struktur (content.js atau admin). Tidak perlu diedit. */
U.siap(function () {
  var S = U.S, $ = U.$, esc = U.esc;
  U.nav();
  U.foot();
  U.waButton();

  var K = S.struktur || {};
  var tingkat = (K.tingkat || []).filter(function (t) { return t.orang && t.orang.length; });

  document.title = "Struktur Organisasi – " + S.nama;
  $("banner").setAttribute("style", U.bg(S.fotoHero, 3));
  $("strKet").textContent = K.ket || "";
  $("strContoh").hidden = !K.contoh;

  if (!tingkat.length) {
    $("bagan").innerHTML = '<div class="card"><p class="empty">Susunan pengurus belum diterbitkan.</p></div>';
    return;
  }

  // "Budi Santoso" → "BS"
  function inisial(nama) {
    return String(nama || "?").trim().split(/\s+/).slice(0, 2).map(function (k) { return k.charAt(0); }).join("").toUpperCase();
  }

  function kartu(o) {
    var foto = o.foto
      ? '<span class="str-foto" style="background-image:url(\'' + esc(o.foto) + '\')" role="img" aria-label="Foto ' + esc(o.nama) + '"></span>'
      : '<span class="str-foto" aria-hidden="true">' + esc(inisial(o.nama)) + '</span>';
    return '<li class="str-org">' + foto + '<b>' + esc(o.nama) + '</b><span>' + esc(o.jabatan) + '</span></li>';
  }

  $("bagan").innerHTML = tingkat.map(function (t, i) {
    return '<div class="str-tk' + (i == 0 ? ' pertama' : '') + '">' +
      (t.judul ? '<h2 class="str-h">' + esc(t.judul) + '</h2>' : '') +
      '<ul class="str-row">' + t.orang.map(kartu).join("") + '</ul></div>';
  }).join("");
});
