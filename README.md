# Rona Kosmetik

**Nama Mahasiswa, NIM 000000000**  
UAS Pemrograman Web 1, Universitas Pamulang Kampus Serang, Absen 11: Toko Kosmetik

Rona Kosmetik adalah website toko kosmetik statis dengan katalog skincare, makeup, parfum, dan perawatan rambut. Pengunjung dapat memfilter produk, mencari produk, menambah ke keranjang, mengisi form checkout, dan melihat riwayat pesanan. Semua data disimpan di browser memakai `localStorage`, tanpa backend dan tanpa database.

Situs yang sudah dipublikasikan: **https://westweyy.github.io/UAS/**

Teknologi: HTML5 semantik, CSS responsif, JavaScript, dan jQuery. Tanpa framework, bundler, TypeScript, atau npm.

## Fitur utama

| Fitur | File | Fungsi utama |
| --- | --- | --- |
| Katalog produk dan produk pilihan | `index.html`, `produk.html`, `js/data.js` | `initBeranda()`, `tampilkanProduk()`, `buatKartu()` |
| Filter kategori dan pencarian | `produk.html`, `js/app.js` | `buatFilterKategori()`, `terapkanPencarian()`, `initProduk()` |
| Keranjang belanja (tambah, ubah, hapus, kosongkan) | `keranjang.html`, `js/app.js` | `tambahKeKeranjang()`, `ubahJumlah()`, `hapusDariKeranjang()`, `ambilKeranjang()` |
| Ringkasan harga, diskon, dan ongkir | `keranjang.html`, `checkout.html`, `js/app.js` | `hitungTotal()`, `isiRingkasan()` |
| Checkout dengan validasi form dan kode pesanan unik | `checkout.html`, `js/app.js` | `cekNama()`, `cekEmail()`, `cekHp()`, `cekAlamat()`, `cekPembayaran()`, `buatPesanan()`, `buatKodePesanan()` |
| Riwayat pesanan dan hapus riwayat | `checkout.html`, `js/app.js` | `tampilkanRiwayat()`, `konfirmasi()` |
| Menu mobile | Semua halaman, `js/app.js` | `initMenu()`, `tutupMenu()` |
| Animasi masuk ringan | Semua halaman, `js/animasi.js` | `window.ronaAnimasiMasuk()`, `IntersectionObserver` |
| Notifikasi singkat (toast) | Semua halaman, `js/app.js` | `tampilkanToast()` |

## Pemetaan ketentuan soal ke kode

| Ketentuan | Lokasi di kode |
| --- | --- |
| Function | `formatRupiah`, `cariProduk`, `ambilKeranjang`, `tambahKeKeranjang`, `hitungTotal`, `buatPesanan`, `cekNama`, dan lainnya di `js/app.js` |
| Selection (if/else, switch) | `ambilKeranjang()` memakai `if/else` untuk membersihkan data; `initCheckout()` memakai `switch` lewat `data-halaman` di akhir `app.js`; percabangan diskon di `hitungTotal()` |
| Looping | `for` di `cariProduk()`, `hitungTotal()`, `tampilkanProduk()`; `forEach` untuk produk dan keranjang; `for...in` di `isiRingkasan()` |
| Object | Objek produk di `js/data.js`; item keranjang `{ id, jumlah }`; objek pesanan di `buatPesanan()`; objek aturan harga `BATAS_DISKON`, `PERSEN_DISKON`, `ONGKIR` |
| DOM | `buatElemen()` memakai `document.createElement`; `textContent`, `classList`, `setAttribute`, `hidden`, `appendChild` di `js/app.js` |
| EventListener | `click` pada tombol produk/filter/keranjang, `submit` pada form checkout, `blur` dan `change` untuk validasi, `keydown` untuk tombol Escape di `initMenu()` |
| jQuery | `tampilkanToast()`, `terapkanPencarian()`, `buatFilterKategori()`, delegasi `$("#filterKategori").on("click", ".filter", ...)`, debounce pencarian, `slideToggle()` menu mobile, `slideUp()` hapus item |
| Validasi form | `cekNama()`, `cekEmail()`, `cekHp()`, `cekAlamat()`, `cekPembayaran()` dengan `tampilkanErrorField()` |
| localStorage | `ambilData()`, `simpanData()`, `ambilKeranjang()`, `stokTersedia()`, `tampilkanRiwayat()`; kunci `rona_keranjang`, `rona_pesanan`, `rona_terjual` |

## Aturan bisnis

- Diskon 10% diberikan jika subtotal **Rp 300.000 atau lebih**.
- Ongkos kirim tetap **Rp 15.000** untuk setiap pesanan yang berisi produk.
- Stok produk berkurang setelah pesanan berhasil dibuat.
- Produk dengan stok 0 tidak bisa ditambahkan ke keranjang.
- Jumlah item di keranjang otomatis dikoreksi jika melebihi stok tersedia.
- Nomor HP menerima format `08xx`, `628xx`, dan `+628xx`, lalu disimpan dalam format `08xx`.
- Kode pesanan dibuat unik dari gabungan waktu dan angka acak, misalnya `RN1234567`.

## Struktur folder

```text
.
|-- index.html          beranda, kategori, produk pilihan, aturan belanja
|-- produk.html         katalog, filter kategori, pencarian
|-- keranjang.html      isi keranjang, ubah jumlah, ringkasan
|-- checkout.html       form pemesanan, ringkasan, riwayat
|-- css/
|   `-- style.css       seluruh gaya, termasuk animasi dan dialog
|-- js/
|   |-- jquery.min.js   jQuery lokal
|   |-- data.js         data produk dan aturan harga
|   |-- app.js          seluruh logika aplikasi
|   `-- animasi.js      animasi masuk ringan dengan jQuery dan CSS
|-- img/
|   |-- *.svg           ilustrasi produk (dekorasi beranda)
|   |-- *.jpg           foto produk dari Wikimedia Commons (12)
|   |-- kredit-foto.txt kredit dan lisensi foto
|   `-- favicon.svg     ikon situs
|-- .github/
|   `-- workflows/      workflow publikasi GitHub Pages
`-- README.md
```

## Cara menjalankan secara lokal

1. Unduh atau clone folder proyek.
2. Buka `index.html` langsung di browser modern (Chrome, Edge, Firefox, atau Safari).
3. Tidak perlu instalasi apa pun. jQuery tersedia lokal di `js/jquery.min.js`.
4. Font memakai Google Fonts. Jika tidak ada internet, browser memakai font sistem.

Alternatif, jalankan server statis sederhana dari folder proyek:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Cara publikasi di GitHub Pages

1. Buat repository baru di GitHub, lalu unggah semua file proyek (jangan ubah nama folder).
2. Buka **Settings** > **Pages**.
3. Pada **Source**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu satu sampai dua menit sampai tautan GitHub Pages muncul.
5. Pastikan semua nama file memakai huruf kecil/kapital yang sama karena GitHub Pages membedakan huruf besar dan kecil.

## Pengujian manual yang disarankan

Lakukan di browser desktop dan HP pada lebar 360 px, 640 px, dan 900 px.

1. Beranda: produk pilihan dan jumlah produk per kategori muncul, tidak ada bagian kosong.
2. Katalog: coba setiap filter kategori, pencarian nama, dan kombinasi filter + pencarian.
3. Keranjang: tambah produk, ubah jumlah, hapus satu item, lalu kosongkan lewat dialog.
4. Diskon: subtotal Rp 299.999 belum dapat diskon, Rp 300.000 dapat diskon 10%; ongkir Rp 15.000.
5. Checkout: submit form kosong, isi salah, lalu isi benar; pastikan kode pesanan muncul.
6. Stok: produk stok 0 tidak bisa ditambah; setelah pesanan dibuat, stok produk berkurang.
7. Riwayat: pesanan tampil, muat ulang halaman, lalu hapus riwayat lewat dialog.
8. Menu HP: buka/tutup menu, klik salah satu link, dan tekan tombol Escape.
9. Animasi: muat ulang setiap halaman; pastikan konten tetap muncul, termasuk saat mode kurangi gerak aktif.
10. JavaScript dimatikan: halaman beranda, produk, keranjang, dan checkout menampilkan pesan `noscript`.

## Keterbatasan

- Harga dan stok dihitung di browser, bukan di server, sehingga bisa diubah lewat developer tools.
- Keranjang, riwayat pesanan, dan stok terjual hanya tersimpan di `localStorage` browser yang dipakai.
- Data akan hilang jika pengguna menghapus data situs atau memakai mode privat yang membatasi penyimpanan.
- Tidak ada pembayaran, pengiriman, atau akun pengguna sungguhan; checkout hanya simulasi.
- Situs membutuhkan JavaScript. Halaman beranda, produk, keranjang, dan checkout menampilkan pesan `<noscript>` jika JavaScript dimatikan.
