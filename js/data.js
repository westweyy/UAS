// data produk Rona Kosmetik
var produk = [
  { id: 1,  nama: "Gentle Foam Cleanser",    kategori: "Skincare", harga: 65000,  stok: 25, warna: "#e9d8d2", gambar: "img/gentle-foam-cleanser.svg",    unggulan: true,  deskripsi: "Sabun cuci muka berbusa lembut, 100 ml." },
  { id: 2,  nama: "Hydra Glow Serum",        kategori: "Skincare", harga: 120000, stok: 18, warna: "#d5e2dd", gambar: "img/hydra-glow-serum.svg",        unggulan: true,  deskripsi: "Serum hyaluronic acid untuk kulit kering, 30 ml." },
  { id: 3,  nama: "Daily Sunscreen SPF 50",  kategori: "Skincare", harga: 89000,  stok: 30, warna: "#f1e3b5", gambar: "img/daily-sunscreen.svg",         unggulan: false, deskripsi: "Tabir surya tanpa bekas putih, 50 ml." },
  { id: 4,  nama: "Night Repair Cream",      kategori: "Skincare", harga: 135000, stok: 0,  warna: "#cfd6e8", gambar: "img/night-repair-cream.svg",      unggulan: false, deskripsi: "Krim malam untuk kulit yang terasa kasar, 40 g." },
  { id: 5,  nama: "Velvet Matte Lipstick",   kategori: "Makeup",   harga: 75000,  stok: 40, warna: "#efc6cc", gambar: "img/velvet-matte-lipstick.svg",   unggulan: true,  deskripsi: "Lipstik matte warna merah bata, 3,5 g." },
  { id: 6,  nama: "Cushion Natural Finish",  kategori: "Makeup",   harga: 145000, stok: 15, warna: "#f0d3c4", gambar: "img/cushion-natural.svg",         unggulan: false, deskripsi: "Cushion hasil akhir natural dengan SPF 35." },
  { id: 7,  nama: "Volume Mascara",          kategori: "Makeup",   harga: 59000,  stok: 22, warna: "#ddd9d2", gambar: "img/volume-mascara.svg",          unggulan: false, deskripsi: "Maskara hitam tahan air untuk bulu mata tebal." },
  { id: 8,  nama: "Blush On Peach",          kategori: "Makeup",   harga: 68000,  stok: 12, warna: "#f4cdb8", gambar: "img/blush-on-peach.svg",          unggulan: false, deskripsi: "Perona pipi warna peach, tekstur halus." },
  { id: 9,  nama: "Eau de Rose 50 ml",       kategori: "Parfum",   harga: 210000, stok: 10, warna: "#e9c3b8", gambar: "img/eau-de-rose.svg",             unggulan: true,  deskripsi: "Parfum aroma mawar dan musk, 50 ml." },
  { id: 10, nama: "Vanilla Body Mist",       kategori: "Parfum",   harga: 79000,  stok: 28, warna: "#e7d6ea", gambar: "img/vanilla-body-mist.svg",       unggulan: false, deskripsi: "Body mist aroma vanila untuk harian, 100 ml." },
  { id: 11, nama: "Argan Hair Oil",          kategori: "Rambut",   harga: 95000,  stok: 16, warna: "#d9dfc9", gambar: "img/argan-hair-oil.svg",          unggulan: false, deskripsi: "Minyak argan untuk rambut kusut, 50 ml." },
  { id: 12, nama: "Keratin Shampoo",         kategori: "Rambut",   harga: 72000,  stok: 20, warna: "#cde0e6", gambar: "img/keratin-shampoo.svg",         unggulan: false, deskripsi: "Sampo keratin untuk rambut kering, 250 ml." }
];

var daftarKategori = ["Semua", "Skincare", "Makeup", "Parfum", "Rambut"];

// aturan harga
var BATAS_DISKON = 300000;
var PERSEN_DISKON = 10;
var ONGKIR = 15000;
