/* Halaman laporan keuangan. Datanya dari SITE.keuangan (content.js atau admin). Tidak perlu diedit. */
U.siap(function () {
  var S = U.S, $ = U.$, esc = U.esc;
  U.nav();
  U.foot();
  U.waButton();

  var BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  var BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var K = S.keuangan || {};
  var saldoAwal = +K.saldoAwal || 0;
  // Transaksi yang valid, diurutkan dari yang paling lama.
  var TX = (K.transaksi || [])
    .map(function (t, i) {
      return {
        tanggal: String(t.tanggal || ""),
        masuk: t.jenis != "keluar",
        kategori: t.kategori || "Lainnya",
        ket: t.ket || "",
        jumlah: Math.abs(+t.jumlah || 0),
        i: i
      };
    })
    .filter(function (t) { return /^\d{4}-\d{2}-\d{2}$/.test(t.tanggal) && t.jumlah > 0; })
    .sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : a.tanggal > b.tanggal ? 1 : a.i - b.i; });

  document.title = "Laporan Keuangan – " + S.nama;
  $("banner").setAttribute("style", U.bg(S.fotoHero, 2));
  $("keuKet").textContent = K.ket || "";
  $("keuContoh").hidden = !K.contoh;

  // 1500000 → "Rp 1.500.000"
  function rp(n) { return (n < 0 ? "−Rp " : "Rp ") + Math.round(Math.abs(n)).toLocaleString("id-ID"); }

  // 1500000 → "1,5 jt" (label sumbu grafik)
  function pendek(n) {
    var f = function (x) { return x.toLocaleString("id-ID", { maximumFractionDigits: 1 }); };
    return n >= 1e9 ? f(n / 1e9) + " M" : n >= 1e6 ? f(n / 1e6) + " jt" : n >= 1e3 ? f(n / 1e3) + " rb" : String(n);
  }

  // Batas atas grafik dibulatkan ke angka rapi: 1, 2, 2,5, 5, atau 10 × pangkat sepuluh.
  function rapi(max) {
    if (max <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(max))), r = max / p;
    return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p;
  }

  if (!TX.length) {
    $("keuIsi").innerHTML = '<div class="card"><p class="empty">Belum ada catatan keuangan yang diterbitkan.</p></div>';
    return;
  }

  // Pilihan periode
  var tahun = [];
  TX.forEach(function (t) { var y = t.tanggal.slice(0, 4); if (tahun.indexOf(y) < 0) tahun.push(y); });
  tahun.sort().reverse();
  $("fTahun").innerHTML = tahun.map(function (y) { return '<option>' + y + '</option>'; }).join("");
  $("fBulan").innerHTML = '<option value="">Semua bulan</option>' + BULAN.map(function (b, i) {
    return '<option value="' + String(i + 1).padStart(2, "0") + '">' + b + '</option>';
  }).join("");
  $("fTahun").onchange = $("fBulan").onchange = render;

  function render() {
    var y = $("fTahun").value, m = $("fBulan").value;
    var dari = y + "-" + (m || "01") + "-01", sampai = y + "-" + (m || "12") + "-31";
    var nama = m ? BULAN[+m - 1] + " " + y : "Tahun " + y;

    var awal = saldoAwal, masuk = 0, keluar = 0, periode = [];
    TX.forEach(function (t) {
      var v = t.masuk ? t.jumlah : -t.jumlah;
      if (t.tanggal < dari) awal += v;
      else if (t.tanggal <= sampai) { periode.push(t); if (t.masuk) masuk += t.jumlah; else keluar += t.jumlah; }
    });
    var akhir = awal + masuk - keluar;

    // Ringkasan
    $("tiles").innerHTML = [
      ["Saldo awal", awal, "Per 1 " + (m ? BULAN[+m - 1] : "Januari") + " " + y, ""],
      ["Pemasukan", masuk, nama, "in"],
      ["Pengeluaran", keluar, nama, "out"],
      ["Saldo akhir", akhir, (masuk - keluar >= 0 ? "Naik " : "Turun ") + rp(Math.abs(masuk - keluar)), "end"]
    ].map(function (x) {
      return '<div class="keu-tile ' + x[3] + '"><span>' + x[0] + '</span><b>' + rp(x[1]) + '</b><small>' + esc(x[2]) + '</small></div>';
    }).join("");

    grafik(y, m);
    kategori(periode);
    tabel(periode, awal, nama);
  }

  // Grafik batang per bulan dalam tahun terpilih
  function grafik(y, m) {
    var per = BLN.map(function () { return { in: 0, out: 0 }; });
    TX.forEach(function (t) { if (t.tanggal.slice(0, 4) == y) per[+t.tanggal.slice(5, 7) - 1][t.masuk ? "in" : "out"] += t.jumlah; });
    var max = rapi(Math.max.apply(null, per.map(function (p) { return Math.max(p.in, p.out); })));
    $("chartSub").textContent = "Tahun " + y + (m ? ". Klik bulan lain untuk melihat rinciannya." : ". Klik salah satu bulan untuk melihat rinciannya.");
    var grid = [1, 0.5, 0].map(function (f) { return '<div class="kc-g" style="bottom:' + f * 100 + '%"><span>' + (f ? pendek(max * f) : "0") + '</span></div>'; }).join("");
    var cols = per.map(function (p, i) {
      var mm = String(i + 1).padStart(2, "0"), dim = m && m != mm ? " dim" : "";
      function bar(k, label) {
        var v = p[k];
        return '<button type="button" class="kc-hit" data-bln="' + mm + '" data-tip="' + esc(BULAN[i] + " " + y + "\n" + label + ": " + rp(v)) + '" aria-label="' + esc(BULAN[i] + " " + y + ", " + label + " " + rp(v)) + '">' +
          '<span class="kc-bar ' + k + '" style="height:' + (v / max * 100) + '%"></span></button>';
      }
      return '<div class="kc-col' + dim + '"><div class="kc-bars">' + bar("in", "Pemasukan") + bar("out", "Pengeluaran") + '</div><span class="kc-x">' + BLN[i] + '</span></div>';
    }).join("");
    $("chart").innerHTML =
      '<div class="kc-legend"><span><i class="kc-sw in"></i>Pemasukan</span><span><i class="kc-sw out"></i>Pengeluaran</span></div>' +
      '<div class="kc"><div class="kc-plot">' + grid + '<div class="kc-cols">' + cols + '</div></div><div class="kc-tip" role="tooltip" hidden></div></div>';

    var wrap = $("chart").querySelector(".kc"), tip = wrap.querySelector(".kc-tip");
    function show(btn) {
      tip.textContent = btn.getAttribute("data-tip"); tip.hidden = false;
      var r = btn.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      var x = Math.min(Math.max(r.left + r.width / 2 - w.left, 70), w.width - 70);
      tip.style.left = x + "px";
      tip.style.top = Math.max(0, r.bottom - w.top - btn.firstChild.offsetHeight - 8) + "px";
    }
    wrap.addEventListener("mouseover", function (e) { var b = e.target.closest(".kc-hit"); if (b) show(b); });
    wrap.addEventListener("focusin", function (e) { var b = e.target.closest(".kc-hit"); if (b) show(b); });
    wrap.addEventListener("mouseleave", function () { tip.hidden = true; });
    wrap.addEventListener("focusout", function () { tip.hidden = true; });
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest(".kc-hit"); if (!b) return;
      var mm = b.getAttribute("data-bln");
      $("fBulan").value = $("fBulan").value == mm ? "" : mm;
      render();
      var again = $("chart").querySelector('.kc-hit[data-bln="' + mm + '"]'); if (again) again.focus();
    });
  }

  function kategori(periode) {
    [["katMasuk", true], ["katKeluar", false]].forEach(function (x) {
      var tot = {}, sum = 0;
      periode.forEach(function (t) { if (t.masuk == x[1]) { tot[t.kategori] = (tot[t.kategori] || 0) + t.jumlah; sum += t.jumlah; } });
      var rows = Object.keys(tot).sort(function (a, b) { return tot[b] - tot[a]; });
      $(x[0]).innerHTML = rows.length ? '<table class="keu-t"><thead><tr><th>Kategori</th><th class="n">Jumlah</th><th class="n">Porsi</th></tr></thead><tbody>' +
        rows.map(function (k) { return '<tr><td>' + esc(k) + '</td><td class="n">' + rp(tot[k]) + '</td><td class="n">' + Math.round(tot[k] / sum * 100) + '%</td></tr>'; }).join("") +
        '</tbody><tfoot><tr><td>Total</td><td class="n">' + rp(sum) + '</td><td class="n">100%</td></tr></tfoot></table>'
        : '<p class="empty">Tidak ada pada periode ini.</p>';
    });
  }

  function tabel(periode, awal, nama) {
    var s = awal, rows = periode.map(function (t) { s += t.masuk ? t.jumlah : -t.jumlah; return { t: t, saldo: s }; }).reverse();
    $("tabelSub").textContent = nama + " · " + periode.length + " transaksi, terbaru di atas.";
    $("tabel").innerHTML = rows.length ? '<table class="keu-t"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="n">Masuk</th><th class="n">Keluar</th><th class="n">Saldo</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var t = r.t;
        return '<tr><td class="nw">' + U.tglPanjang(t.tanggal) + '</td><td>' + esc(t.ket) + '</td><td>' + esc(t.kategori) + '</td>' +
          '<td class="n in">' + (t.masuk ? rp(t.jumlah) : "") + '</td><td class="n out">' + (t.masuk ? "" : rp(t.jumlah)) + '</td><td class="n">' + rp(r.saldo) + '</td></tr>';
      }).join("") + '</tbody></table>'
      : '<p class="empty">Tidak ada transaksi pada periode ini.</p>';
  }

  render();
});
