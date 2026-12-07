// Animasi ringan Rona Kosmetik: jQuery + CSS transition, tanpa library animasi.
(function () {
  "use strict";

  var html = document.documentElement;
  var kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pemilih = "[data-masuk], [data-scroll]";

  if (kurangiGerak || !html.classList.contains("animasi-aktif")) {
    html.classList.remove("animasi-aktif");
    return;
  }

  function tampilkan(el) {
    if (el && el.classList) { el.classList.add("tampak"); }
  }

  function tampilkanSemua(daftar) {
    for (var i = 0; i < daftar.length; i++) { tampilkan(daftar[i]); }
  }

  // Dipakai app.js setelah render kartu, baris keranjang, atau riwayat baru.
  window.ronaAnimasiMasuk = function (daftar) {
    if (!daftar || !daftar.length) { return; }

    // jQuery: beri animasi masuk bertingkat untuk elemen baru
    $(daftar).each(function (i) {
      var el = this;
      setTimeout(function () { tampilkan(el); }, i * 60);
    });
  };

  try {
    // Animasi JS berjalan, jadi pengaman dari <head> tidak diperlukan lagi.
    if (window.__animasiAman) { clearTimeout(window.__animasiAman); }

    if (!("IntersectionObserver" in window)) {
      // Pengaman: browser lama tetap menampilkan semua konten.
      html.classList.remove("animasi-aktif");
      return;
    }

    var pengamat = new IntersectionObserver(function (entri) {
      entri.forEach(function (e) {
        if (e.isIntersecting) {
          tampilkan(e.target);
          pengamat.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    // Elemen yang fade-in saat terlihat.
    document.querySelectorAll(pemilih).forEach(function (el) {
      pengamat.observe(el);
    });

    // Anak dari grup juga diamati satu per satu.
    document.querySelectorAll("[data-scroll-grup]").forEach(function (grup) {
      Array.prototype.forEach.call(grup.children, function (anak) {
        pengamat.observe(anak);
      });
    });

    // Pengaman tambahan: setelah 15 detik semua konten yang sudah ada ditampilkan.
    setTimeout(function () {
      tampilkanSemua(document.querySelectorAll(pemilih));
      document.querySelectorAll("[data-scroll-grup]").forEach(function (grup) {
        tampilkanSemua(grup.children);
      });
    }, 15000);
  } catch (e) {
    // Kalau animasi gagal, jangan biarkan konten tersembunyi.
    html.classList.remove("animasi-aktif");
  }
})();
