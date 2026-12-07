// Rona Kosmetik - logika utama aplikasi (UAS Pemrograman Web 1)
// Seluruh kode dibungkus IIFE agar tidak mencemari window.
(function () {
  "use strict";

  var KEY_KERANJANG = "rona_keranjang";
  var KEY_PESANAN = "rona_pesanan";
  var KEY_TERJUAL = "rona_terjual";

  var kategoriAktif = "Semua";
  var timerToast = null;
  var timerCari = null;
  var aksiDialog = null;
  var dialogEl = null;
  var dialogSiap = false;
  var tombolMenu = null;
  var menu = null;

  function formatRupiah(angka) {
    return "Rp " + String(Math.round(angka)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function ambilData(key, kosong) {
    try {
      var mentah = localStorage.getItem(key);
      if (!mentah) { return kosong; }
      return JSON.parse(mentah);
    } catch (e) {
      return kosong;
    }
  }

  // Simpan data. localStorage bisa gagal (mode privat atau kuota penuh).
  function simpanData(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      tampilkanToast("Penyimpanan browser tidak tersedia atau penuh.");
      return false;
    }
  }

  function buatElemen(tag, kelas, teks) {
    var el = document.createElement(tag);
    if (kelas) { el.className = kelas; }
    if (teks !== undefined) { el.textContent = teks; }
    return el;
  }

  function cariProduk(id) {
    // Bandingkan sebagai string supaya id dari localStorage tetap cocok.
    for (var i = 0; i < produk.length; i++) {
      if (String(produk[i].id) === String(id)) { return produk[i]; }
    }
    return null;
  }

  // stok awal dikurangi barang yang sudah terjual lewat checkout
  function stokTersedia(p) {
    if (!p) { return 0; }
    var terjual = ambilData(KEY_TERJUAL, {});
    if (!terjual || typeof terjual !== "object") { terjual = {}; }
    return Math.max(0, p.stok - (terjual[p.id] || 0));
  }

  // jQuery: pesan singkat di pojok layar (elemen toast selalu ada di DOM)
  function tampilkanToast(pesan) {
    var $toast = $("#toast");
    if (!$toast.length) { return; }
    $toast.text(pesan).addClass("tampil");
    if (timerToast) { clearTimeout(timerToast); }
    timerToast = setTimeout(function () {
      $toast.removeClass("tampil");
    }, 2400);
  }

  // Memuat keranjang dari localStorage dan membersihkan data yang tidak valid.
  // Item yang jumlahnya melebihi stok otomatis dikoreksi dan diberi toast.
  function ambilKeranjang() {
    var mentah = ambilData(KEY_KERANJANG, []);
    if (!Array.isArray(mentah)) { mentah = []; }

    var bersih = [];
    var berubah = false;
    var dikoreksi = false;

    for (var i = 0; i < mentah.length; i++) {
      var item = mentah[i];
      if (!item || typeof item !== "object") { berubah = true; continue; }

      var p = cariProduk(item.id);
      if (!p) { berubah = true; continue; }

      var jumlah = item.jumlah;
      // Jumlah harus bilangan bulat lebih dari 0.
      if (typeof jumlah !== "number" || !isFinite(jumlah) ||
          Math.floor(jumlah) !== jumlah || jumlah <= 0) {
        berubah = true;
        continue;
      }

      var maks = stokTersedia(p);
      if (maks <= 0) {
        berubah = true;
        dikoreksi = true;
        continue;
      }
      if (jumlah > maks) {
        jumlah = maks;
        berubah = true;
        dikoreksi = true;
      }

      bersih.push({ id: p.id, jumlah: jumlah });
    }

    // Simpan hasil pembersihan. Toast koreksi hanya muncul bila penyimpanan berhasil.
    if (berubah && simpanData(KEY_KERANJANG, bersih) && dikoreksi) {
      tampilkanToast("Jumlah beberapa produk disesuaikan dengan stok tersedia.");
    }

    bersih.dikoreksi = dikoreksi;
    bersih.berubah = berubah;
    return bersih;
  }

  function updateJumlahKeranjang() {
    var keranjang = ambilKeranjang();
    var jumlah = 0;
    for (var i = 0; i < keranjang.length; i++) {
      jumlah += keranjang[i].jumlah;
    }
    var el = document.getElementById("jumlahKeranjang");
    if (el) { el.textContent = jumlah; }
  }

  /* keranjang */

  function tambahKeKeranjang(id) {
    var p = cariProduk(id);
    if (!p) {
      tampilkanToast("Produk tidak ditemukan.");
      return;
    }

    var keranjang = ambilKeranjang();
    var ada = null;

    for (var i = 0; i < keranjang.length; i++) {
      if (String(keranjang[i].id) === String(id)) { ada = keranjang[i]; }
    }

    var sisa = stokTersedia(p);
    if (sisa <= 0) {
      tampilkanToast(p.nama + " sudah habis.");
      return;
    }

    if (ada) {
      if (ada.jumlah >= sisa) {
        tampilkanToast("Stok " + p.nama + " tinggal " + sisa + ".");
        return;
      }
      ada.jumlah++;
    } else {
      keranjang.push({ id: p.id, jumlah: 1 });
    }

    if (!simpanData(KEY_KERANJANG, keranjang)) { return; }
    updateJumlahKeranjang();
    tampilkanToast(p.nama + " masuk keranjang.");
  }

  function ubahJumlah(id, selisih) {
    var keranjang = ambilKeranjang();
    var p = cariProduk(id);
    if (!p) {
      tampilkanToast("Produk tidak ditemukan.");
      return;
    }

    for (var i = 0; i < keranjang.length; i++) {
      if (String(keranjang[i].id) !== String(id)) { continue; }

      var baru = keranjang[i].jumlah + selisih;
      if (baru < 1) {
        keranjang.splice(i, 1);
      } else if (baru > stokTersedia(p)) {
        tampilkanToast("Stok " + p.nama + " tinggal " + stokTersedia(p) + ".");
        return;
      } else {
        keranjang[i].jumlah = baru;
      }
      break;
    }

    if (!simpanData(KEY_KERANJANG, keranjang)) { return; }
    updateJumlahKeranjang();
    tampilkanKeranjang();
  }

  function hapusDariKeranjang(id, elemen) {
    function hapusSekarang() {
      var sisa = ambilKeranjang().filter(function (item) {
        return String(item.id) !== String(id);
      });
      if (!simpanData(KEY_KERANJANG, sisa)) {
        tampilkanKeranjang();
        return;
      }
      updateJumlahKeranjang();
      tampilkanKeranjang();
      tampilkanToast("Produk dihapus dari keranjang.");
    }

    if (elemen) {
      // jQuery: animasi slideUp dulu, lalu render ulang keranjang
      $(elemen).stop(true, true).slideUp(220, hapusSekarang);
    } else {
      hapusSekarang();
    }
  }

  function hitungTotal() {
    var keranjang = ambilKeranjang();
    var subtotal = 0;
    var diskon = 0;
    var ongkir = 0;

    for (var i = 0; i < keranjang.length; i++) {
      var p = cariProduk(keranjang[i].id);
      if (!p) { continue; }
      subtotal += p.harga * keranjang[i].jumlah;
    }

    if (subtotal >= BATAS_DISKON) {
      diskon = subtotal * PERSEN_DISKON / 100;
    }
    if (subtotal > 0) {
      ongkir = ONGKIR;
    }

    return { subtotal: subtotal, diskon: diskon, ongkir: ongkir, total: subtotal - diskon + ongkir };
  }

  function isiRingkasan() {
    var h = hitungTotal();
    var isi = {
      ringSubtotal: formatRupiah(h.subtotal),
      ringDiskon: "-" + formatRupiah(h.diskon),
      ringOngkir: formatRupiah(h.ongkir),
      ringTotal: formatRupiah(h.total)
    };
    for (var id in isi) {
      if (Object.prototype.hasOwnProperty.call(isi, id)) {
        var el = document.getElementById(id);
        if (el) { el.textContent = isi[id]; }
      }
    }
  }

  // Panggil animasi dari js/animasi.js setelah render elemen baru.
  function animasiMasuk(daftar) {
    if (window.ronaAnimasiMasuk) { window.ronaAnimasiMasuk(daftar); }
  }

  /* kartu produk, dipakai di beranda dan katalog */

  function buatKartu(p) {
    var sisa = stokTersedia(p);
    var kartu = buatElemen("article", "kartu");
    kartu.setAttribute("data-nama", p.nama.toLowerCase());
    kartu.setAttribute("data-id", p.id);

    var foto = buatElemen("div", "kartu-foto");
    foto.style.background = p.warna;
    var img = buatElemen("img");
    img.src = p.gambar;
    img.alt = p.nama;
    img.loading = "lazy";
    img.width = 200;
    img.height = 300;
    foto.appendChild(img);
    kartu.appendChild(foto);

    var isi = buatElemen("div", "kartu-isi");
    isi.appendChild(buatElemen("h3", "", p.nama));
    isi.appendChild(buatElemen("p", "kartu-kategori", p.kategori));
    isi.appendChild(buatElemen("p", "kartu-desk", p.deskripsi));

    var baris = buatElemen("div", "kartu-baris");
    baris.appendChild(buatElemen("span", "harga", formatRupiah(p.harga)));
    var info = buatElemen("span", sisa > 0 ? "stok" : "stok habis", sisa > 0 ? "Stok " + sisa : "Habis");
    baris.appendChild(info);
    isi.appendChild(baris);

    var tombol = buatElemen("button", "tombol", sisa > 0 ? "Tambah ke keranjang" : "Stok habis");
    tombol.type = "button";
    if (sisa > 0) {
      tombol.addEventListener("click", function () {
        tambahKeKeranjang(p.id);
      });
    } else {
      tombol.disabled = true;
    }
    isi.appendChild(tombol);

    kartu.appendChild(isi);
    return kartu;
  }

  /* beranda */

  function initBeranda() {
    var wadah = document.getElementById("produkUnggulan");
    produk.forEach(function (p) {
      if (p.unggulan) { wadah.appendChild(buatKartu(p)); }
    });
    animasiMasuk(wadah.children);

    // jumlah produk per kategori
    document.querySelectorAll("[data-kategori]").forEach(function (el) {
      var nama = el.getAttribute("data-kategori");
      var n = 0;
      produk.forEach(function (p) {
        if (p.kategori === nama) { n++; }
      });
      el.textContent = n + " produk";
    });
  }

  /* katalog */

  function tampilkanProduk() {
    var wadah = document.getElementById("daftarProduk");
    wadah.innerHTML = "";

    for (var i = 0; i < produk.length; i++) {
      var p = produk[i];
      if (kategoriAktif === "Semua" || p.kategori === kategoriAktif) {
        wadah.appendChild(buatKartu(p));
      }
    }

    animasiMasuk(wadah.children);
    terapkanPencarian();
  }

  // jQuery: sembunyikan kartu yang namanya tidak cocok dengan kata kunci
  function terapkanPencarian() {
    var kata = $("#cari").val().toLowerCase().trim();
    var $kartu = $("#daftarProduk .kartu");

    $kartu.each(function () {
      var cocok = $(this).attr("data-nama").indexOf(kata) !== -1;
      $(this).toggle(cocok);
    });

    var terlihat = $kartu.filter(":visible").length;
    $("#pesanKosong").prop("hidden", terlihat !== 0);
    $("#jumlahProduk").text(terlihat + " produk");
  }

  function buatFilterKategori() {
    // jQuery: bangun tombol filter dan pasang aria-pressed sesuai status aktif
    var $wadah = $("#filterKategori");
    $wadah.empty();

    daftarKategori.forEach(function (nama) {
      var $tombol = $('<button type="button" class="filter"></button>')
        .text(nama)
        .attr("aria-pressed", nama === kategoriAktif ? "true" : "false");
      if (nama === kategoriAktif) { $tombol.addClass("aktif"); }
      $wadah.append($tombol);
    });
  }

  function initProduk() {
    var dariUrl = new URLSearchParams(window.location.search).get("kategori");
    if (dariUrl && daftarKategori.indexOf(dariUrl) !== -1) {
      kategoriAktif = dariUrl;
    }

    buatFilterKategori();
    tampilkanProduk();

    // jQuery: delegasi klik filter + addClass/removeClass
    $("#filterKategori").on("click", ".filter", function () {
      kategoriAktif = $(this).text();
      $("#filterKategori .filter").removeClass("aktif").attr("aria-pressed", "false");
      $(this).addClass("aktif").attr("aria-pressed", "true");
      tampilkanProduk();
    });

    // jQuery: debounce pencarian 200 ms
    $("#cari").on("input", function () {
      if (timerCari) { clearTimeout(timerCari); }
      timerCari = setTimeout(terapkanPencarian, 200);
    });
  }

  /* halaman keranjang */

  function tampilkanKeranjang() {
    var daftar = document.getElementById("daftarKeranjang");
    var keranjang = ambilKeranjang();
    var kosong = document.getElementById("keranjangKosong");
    var panel = document.getElementById("panelKeranjang");

    daftar.innerHTML = "";
    kosong.hidden = keranjang.length > 0;
    panel.hidden = keranjang.length === 0;

    if (keranjang.length === 0) {
      isiRingkasan();
      return;
    }

    keranjang.forEach(function (item) {
      var p = cariProduk(item.id);
      if (!p) { return; }

      var baris = buatElemen("div", "baris");
      baris.setAttribute("data-id", p.id);

      var foto = buatElemen("div", "baris-foto");
      foto.style.background = p.warna;
      var img = buatElemen("img");
      img.src = p.gambar;
      img.alt = "";
      img.width = 200;
      img.height = 300;
      foto.appendChild(img);
      baris.appendChild(foto);

      var nama = buatElemen("div", "baris-nama");
      nama.appendChild(buatElemen("strong", "", p.nama));
      nama.appendChild(buatElemen("span", "", formatRupiah(p.harga)));
      baris.appendChild(nama);

      var atur = buatElemen("div", "atur-jumlah");
      var kurang = buatElemen("button", "", "-");
      kurang.type = "button";
      kurang.setAttribute("aria-label", "Kurangi jumlah " + p.nama);
      kurang.addEventListener("click", function () { ubahJumlah(p.id, -1); });
      var tambah = buatElemen("button", "", "+");
      tambah.type = "button";
      tambah.setAttribute("aria-label", "Tambah jumlah " + p.nama);
      tambah.addEventListener("click", function () { ubahJumlah(p.id, 1); });
      atur.appendChild(kurang);
      atur.appendChild(buatElemen("span", "", item.jumlah));
      atur.appendChild(tambah);
      baris.appendChild(atur);

      baris.appendChild(buatElemen("div", "baris-total", formatRupiah(p.harga * item.jumlah)));

      var hapus = buatElemen("button", "hapus", "Hapus");
      hapus.type = "button";
      hapus.addEventListener("click", function () { hapusDariKeranjang(p.id, baris); });
      baris.appendChild(hapus);

      daftar.appendChild(baris);
    });

    animasiMasuk(daftar.children);
    isiRingkasan();
  }

  // Dialog konfirmasi pengganti confirm() bawaan browser.
  function siapkanDialog() {
    if (dialogSiap) { return true; }
    dialogEl = document.getElementById("dialogKonfirmasi");
    if (!dialogEl || typeof dialogEl.showModal !== "function") { return false; }

    document.getElementById("dialogBatal").addEventListener("click", function () {
      dialogEl.close();
    });

    document.getElementById("dialogYa").addEventListener("click", function () {
      var aksi = aksiDialog;
      aksiDialog = null;
      dialogEl.close();
      if (aksi) { aksi(); }
    });

    dialogEl.addEventListener("close", function () {
      aksiDialog = null;
    });

    dialogSiap = true;
    return true;
  }

  function konfirmasi(judul, pesan, aksi) {
    if (!siapkanDialog()) {
      aksi();
      return;
    }
    document.getElementById("dialogJudul").textContent = judul;
    document.getElementById("dialogPesan").textContent = pesan;
    aksiDialog = aksi;
    dialogEl.showModal();
  }

  function initKeranjang() {
    tampilkanKeranjang();

    document.getElementById("kosongkan").addEventListener("click", function () {
      konfirmasi(
        "Kosongkan keranjang",
        "Semua produk di keranjang akan dihapus. Lanjutkan?",
        function () {
          if (!simpanData(KEY_KERANJANG, [])) { return; }
          updateJumlahKeranjang();
          tampilkanKeranjang();
          tampilkanToast("Keranjang dikosongkan.");
        }
      );
    });
  }

  /* checkout dan validasi */

  function setError(idField, pesan) {
    var kolom = document.getElementById(idField);
    var error = document.getElementById("err-" + idField);
    if (!kolom || !error) { return pesan === ""; }

    error.textContent = pesan;
    kolom.classList.toggle("salah", pesan !== "");

    if (pesan !== "") {
      kolom.setAttribute("aria-invalid", "true");
      kolom.setAttribute("aria-describedby", error.id);
    } else {
      kolom.removeAttribute("aria-invalid");
      kolom.removeAttribute("aria-describedby");
    }
    return pesan === "";
  }

  function cekNama() {
    var nilai = document.getElementById("nama").value.trim();
    if (nilai === "") { return setError("nama", "Isi nama lengkap Anda."); }
    if (nilai.length < 3) { return setError("nama", "Nama minimal 3 huruf."); }
    // Huruf Unicode (termasuk huruf beraksen) serta spasi, titik, apostrof, dan strip.
    if (!/^[\p{L} .'-]+$/u.test(nilai)) {
      return setError("nama", "Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau strip.");
    }
    return setError("nama", "");
  }

  function cekEmail() {
    var nilai = document.getElementById("email").value.trim();
    if (nilai === "") { return setError("email", "Isi alamat email Anda."); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai)) {
      return setError("email", "Format email belum benar. Contoh: nama@email.com");
    }
    return setError("email", "");
  }

  // Ubah 628xx atau +628xx menjadi 08xx.
  function normalisasiHp(nilai) {
    var bersih = nilai.replace(/[\s\-().]/g, "");
    if (bersih.indexOf("+62") === 0) {
      return "0" + bersih.slice(3);
    }
    if (bersih.indexOf("62") === 0) {
      return "0" + bersih.slice(2);
    }
    return bersih;
  }

  function cekHp() {
    var input = document.getElementById("hp");
    var asli = input.value.trim();
    if (asli === "") { return setError("hp", "Isi nomor HP Anda."); }

    var nilai = normalisasiHp(asli);
    if (!/^[0-9]+$/.test(nilai)) {
      return setError("hp", "Nomor HP hanya boleh berisi angka.");
    }
    if (nilai.indexOf("08") !== 0) {
      return setError("hp", "Nomor HP harus diawali 08, 628, atau +628.");
    }
    if (nilai.length < 10 || nilai.length > 13) {
      return setError("hp", "Nomor HP harus 10 sampai 13 digit.");
    }

    input.value = nilai;
    return setError("hp", "");
  }

  function cekAlamat() {
    var nilai = document.getElementById("alamat").value.trim();
    if (nilai === "") { return setError("alamat", "Isi alamat pengiriman."); }
    if (nilai.length < 10) {
      return setError("alamat", "Alamat minimal 10 karakter. Tulis jalan, nomor, dan kota.");
    }
    return setError("alamat", "");
  }

  function cekPembayaran() {
    if (document.getElementById("pembayaran").value === "") {
      return setError("pembayaran", "Pilih salah satu metode pembayaran.");
    }
    return setError("pembayaran", "");
  }

  function tampilkanRingkasanCheckout() {
    var daftar = document.getElementById("daftarRingkas");
    daftar.innerHTML = "";

    var keranjang = ambilKeranjang();
    for (var i = 0; i < keranjang.length; i++) {
      var p = cariProduk(keranjang[i].id);
      if (!p) { continue; }
      var li = buatElemen("li");
      li.appendChild(buatElemen("span", "", p.nama + " x" + keranjang[i].jumlah));
      li.appendChild(buatElemen("span", "", formatRupiah(p.harga * keranjang[i].jumlah)));
      daftar.appendChild(li);
    }

    isiRingkasan();
  }

  function tampilkanRiwayat() {
    var pesanan = ambilData(KEY_PESANAN, []);
    if (!Array.isArray(pesanan)) { pesanan = []; }

    var wadah = document.getElementById("daftarRiwayat");
    wadah.innerHTML = "";

    document.getElementById("riwayatKosong").hidden = pesanan.length > 0;
    document.getElementById("hapusRiwayat").hidden = pesanan.length === 0;

    // pesanan terbaru di atas
    for (var i = pesanan.length - 1; i >= 0; i--) {
      var ps = pesanan[i];
      var kartu = buatElemen("article", "riwayat-item");

      var kepala = buatElemen("div", "riwayat-kepala");
      kepala.appendChild(buatElemen("strong", "", ps.kode));
      kepala.appendChild(buatElemen("span", "", ps.tanggal));
      kartu.appendChild(kepala);

      kartu.appendChild(buatElemen("p", "", ps.nama + ", bayar dengan " + ps.pembayaran));

      var ul = buatElemen("ul", "riwayat-barang");
      var barang = Array.isArray(ps.barang) ? ps.barang : [];
      barang.forEach(function (b) {
        ul.appendChild(buatElemen("li", "", b.nama + " x" + b.jumlah));
      });
      kartu.appendChild(ul);

      kartu.appendChild(buatElemen("p", "riwayat-total", "Total " + formatRupiah(ps.total)));
      wadah.appendChild(kartu);
    }

    animasiMasuk(wadah.children);
  }

  function kodeSudahAda(semua, kode) {
    for (var i = 0; i < semua.length; i++) {
      if (semua[i] && semua[i].kode === kode) { return true; }
    }
    return false;
  }

  // Kode unik: RN + 4 digit terakhir waktu + 3 angka acak.
  function buatKodePesanan(semua) {
    var kode = "";
    var percobaan = 0;
    do {
      kode = "RN" + String(Date.now()).slice(-4) + String(Math.floor(Math.random() * 900) + 100);
      percobaan++;
    } while (kodeSudahAda(semua, kode) && percobaan < 50);
    return kode;
  }

  function buatPesanan(semua) {
    var h = hitungTotal();
    var keranjang = ambilKeranjang();
    var barang = [];

    for (var i = 0; i < keranjang.length; i++) {
      var p = cariProduk(keranjang[i].id);
      if (!p) { continue; }
      barang.push({ id: p.id, nama: p.nama, jumlah: keranjang[i].jumlah, harga: p.harga });
    }

    return {
      kode: buatKodePesanan(semua),
      tanggal: new Date().toLocaleString("id-ID"),
      nama: document.getElementById("nama").value.trim(),
      email: document.getElementById("email").value.trim(),
      hp: normalisasiHp(document.getElementById("hp").value.trim()),
      alamat: document.getElementById("alamat").value.trim(),
      pembayaran: document.getElementById("pembayaran").value,
      barang: barang,
      total: h.total
    };
  }

  function kurangiStok(barang) {
    var terjual = ambilData(KEY_TERJUAL, {});
    if (!terjual || typeof terjual !== "object") { terjual = {}; }
    barang.forEach(function (b) {
      terjual[b.id] = (terjual[b.id] || 0) + b.jumlah;
    });
    return simpanData(KEY_TERJUAL, terjual);
  }

  function initCheckout() {
    var form = document.getElementById("formPesan");
    var keranjangAwal = ambilKeranjang();

    if (keranjangAwal.length === 0) {
      document.getElementById("checkoutKosong").hidden = false;
      document.getElementById("areaCheckout").hidden = true;
    } else {
      tampilkanRingkasanCheckout();
    }

    document.getElementById("nama").addEventListener("blur", cekNama);
    document.getElementById("email").addEventListener("blur", cekEmail);
    document.getElementById("hp").addEventListener("blur", cekHp);
    document.getElementById("alamat").addEventListener("blur", cekAlamat);
    document.getElementById("pembayaran").addEventListener("change", cekPembayaran);

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Cek ulang stok tepat sebelum pesanan dibuat.
      var keranjang = ambilKeranjang();
      if (keranjang.length === 0) {
        tampilkanToast("Keranjang masih kosong.");
        return;
      }
      if (keranjang.berubah) {
        tampilkanToast("Stok berubah. Keranjang sudah disesuaikan, silakan cek ulang.");
        setTimeout(function () { window.location.href = "keranjang.html"; }, 1200);
        return;
      }

      // jalankan semua cek supaya semua pesan error muncul sekaligus
      var hasil = [cekNama(), cekEmail(), cekHp(), cekAlamat(), cekPembayaran()];
      if (hasil.indexOf(false) !== -1) {
        tampilkanToast("Beberapa isian belum benar. Cek pesan merah di form.");
        return;
      }

      var semua = ambilData(KEY_PESANAN, []);
      if (!Array.isArray(semua)) { semua = []; }

      var pesanan = buatPesanan(semua);
      semua.push(pesanan);

      if (!simpanData(KEY_PESANAN, semua)) { return; }
      var stokTersimpan = kurangiStok(pesanan.barang);
      var keranjangBersih = simpanData(KEY_KERANJANG, []);
      updateJumlahKeranjang();

      // bersihkan semua pesan error dan tanda salah di form
      ["nama", "email", "hp", "alamat", "pembayaran"].forEach(function (id) {
        setError(id, "");
      });
      form.reset();

      document.getElementById("areaCheckout").hidden = true;
      var sukses = document.getElementById("sukses");
      sukses.hidden = false;
      document.getElementById("kodeSukses").textContent = pesanan.kode;
      tampilkanRiwayat();
      if (keranjangBersih && stokTersimpan) {
        tampilkanToast("Pesanan " + pesanan.kode + " berhasil dibuat.");
      }

      // geser halus ke kotak sukses
      if (sukses.scrollIntoView) {
        sukses.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    document.getElementById("hapusRiwayat").addEventListener("click", function () {
      konfirmasi(
        "Hapus riwayat pesanan",
        "Semua riwayat pesanan akan dihapus permanen dari browser ini. Lanjutkan?",
        function () {
          if (!simpanData(KEY_PESANAN, [])) { return; }
          tampilkanRiwayat();
          tampilkanToast("Riwayat pesanan dihapus.");
        }
      );
    });

    tampilkanRiwayat();
  }

  /* menu HP */

  function tutupMenu() {
    if (!menu || !tombolMenu) { return; }
    if (window.matchMedia("(min-width: 641px)").matches) { return; }
    if ($(menu).is(":visible")) {
      // jQuery: tutup menu mobile
      $(menu).stop(true, true).slideUp(160);
      tombolMenu.setAttribute("aria-expanded", "false");
    }
  }

  function initMenu() {
    tombolMenu = document.getElementById("tombolMenu");
    menu = document.getElementById("menu");
    if (!tombolMenu || !menu) { return; }

    // jQuery: buka/tutup menu mobile dengan slideToggle
    $(tombolMenu).on("click", function () {
      $(menu).stop(true, true).slideToggle(180, function () {
        var buka = $(menu).is(":visible");
        tombolMenu.setAttribute("aria-expanded", buka ? "true" : "false");
      });
    });

    // jQuery: menu ditutup saat salah satu link diklik
    $(menu).on("click", "a", function () {
      tutupMenu();
    });

    // Saat layar kembali lebar, hapus gaya inline dari slideToggle.
    $(window).on("resize", function () {
      if (window.matchMedia("(min-width: 641px)").matches) {
        $(menu).removeAttr("style");
        tombolMenu.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" || e.key === "Esc") {
        tutupMenu();
      }
    });
  }

  /* awal halaman */

  document.addEventListener("DOMContentLoaded", function () {
    var halaman = document.body.getAttribute("data-halaman");

    initMenu();
    updateJumlahKeranjang();

    switch (halaman) {
      case "beranda":
        initBeranda();
        break;
      case "produk":
        initProduk();
        break;
      case "keranjang":
        initKeranjang();
        break;
      case "checkout":
        initCheckout();
        break;
    }
  });
})();
