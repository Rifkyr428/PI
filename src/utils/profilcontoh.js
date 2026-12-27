// Isi profil contoh sesuai frame Figma "Profil Jefri". Hanya mengisi yang belum ada di database.
import { asset } from "./asset.js";

const bio = (teks) => teks;
const ulas = (hasil) => `Hasilnya sangat memuaskan! ${hasil} Sangat direkomendasikan!`;
// kunci, nama, jasa, kategori, harga, rating, jumlah, sejak, keahlian, email, telepon, kampus, wajah, portofolio, ulasan, bio
const P = (nama, jasa, kategori, rating, jumlah, sejak, keahlian, email, telepon, kampus, wajah, porto, ulasan, tentang, harga = 100000) =>
  ({ nama, jasa, kategori, rating, jumlah, sejak, keahlian, email, telepon, kampus, harga, bio: bio(tentang),
    wajah: asset(wajah), portofolio: porto.map(([judul, f], i) => ({ id: `c${i}`, judul, gambar: asset(f) })),
    ulasan: ulasan.map(([pemberi, untuk, komentar, waktu = "2 hari yang lalu"]) => ({ pemberi, untuk, komentar, waktu, rating: 5 })) });

const DATA = {
  rifky: P("Rifky", "Desain Logo", "Desain Grafis", "4.9", 35, "Januari 2026", ["Design Logo", "Figma", "CorelDraw"], "rifkyr428@gmail.com", "+62-857-1082-6393", "Universitas Logistik dan Bisnis Internasional", "ellipse-9.png",
    [["Logo Warung Seblak Nisa", "porto-seblak.png"], ["Logo Warnet Brando", "porto-brando.png"]],
    [["Anisa Dwi Safitri", "Desain Logo Profesional", ulas("Rifky sangat profesional dan responsif. Logo yang dibuat sesuai dengan ekspektasi bahkan melebihi.")],
     ["Windah Basudara", "Desain Logo", ulas("Rifky bekerja secara profesional, komunikatif, dan cepat merespons."), "1 hari yang lalu"]],
    "Halo! Saya seorang desainer logo dengan pengalaman 1 tahun dalam menciptakan identitas visual yang menarik dan profesional. Siap membantu mewujudkan logo yang unik, kreatif, dan sesuai dengan karakter brand Anda."),
  "ari lasso": P("Ari Lasso", "Desain Logo Menarik", "Desain Grafis", "4.9", 30, "Februari 2026", ["Design Logo", "Figma", "CorelDraw"], "Ari63@gmail.com", "+62-222-3333-4444", "Universitas Pendidikan Indonesia", "ellipse-8.png",
    [["Desain Logo Logic Coffe", "rectangle-31.png"]],
    [["Reggie", "Desain Aplikasi Logic Coffe", ulas("Ari Lasso sangat profesional dan responsif. Desainnya modern dan mudah digunakan.")]],
    "Halo! Saya seorang desainer logo yang siap membantu menciptakan identitas visual yang menarik, profesional, dan mudah diingat untuk bisnis maupun brand Anda."),
  raisa: P("Raisa", "Social Media Management & Content Planning", "Digital Marketing", "4.8", 50, "Maret 2026", ["Critical Thinking", "Copywriter", "Creative"], "raisa25@gmail.com", "+62-332-4666-7777", "Institut Teknologi Bandung", "ellipse-7.png",
    [["Content Planning", "rectangle-30.png"]],
    [["Lutfi Halimawan", "Social Media Management", ulas("Strategi dan perencanaan kontennya terstruktur dan kreatif, engagement meningkat.")]],
    "Halo! Saya Raisa, seorang Social Media Manager & Content Planner. Saya siap membantu mengembangkan kehadiran digital brand Anda lewat perencanaan konten yang terarah, kreatif, dan konsisten."),
  "reza rahardian": P("Reza Rahardian", "Foto produk profesional untuk E-Commerce", "Fotografi & Videografi", "4.7", 60, "Januari 2026", ["Komposisi Foto", "Pengaturan Pencahayaan", "Pengoperasian Kamera DSLR"], "reza24@gmail.com", "+62-111-2222-3333", "Universitas Indonesia", "ellipse-6.png",
    [["Foto Produk Sambal", "rectangle-29.png"]],
    [["Anisa Dwi Safitri", "Foto Produk", ulas("Foto produknya tajam, menarik, dan sesuai konsep yang saya inginkan.")]],
    "Halo! Saya Reza Rahardian, fotografer produk yang menghasilkan foto menarik dan profesional untuk e-commerce maupun media sosial."),
  fasha: P("Fasha", "Sistem Manajemen Stok", "Programming", "4.5", 25, "April 2026", ["Desain Database", "Perancangan REST API", "CRUD"], "fasha07@gmail.com", "+62-323-4334-5445", "Universitas Logistik dan Bisnis Internasional", "ellipse-5.png",
    [["Desain Sistem manajemen stok", "rectangle-28.png"]],
    [["Anisa Dwi Safitri", "Sistem Manajemen Stok", ulas("Sistemnya mudah digunakan dan membantu memantau stok dengan teratur."), "4 hari yang lalu"]],
    "Halo! Saya Fasha, pengembang sistem manajemen stok yang siap membantu UMKM mengelola persediaan barang dengan lebih mudah, rapi, dan efisien.", 450000),
  freya: P("Freya", "Ilustrasi digital custom untuk berbagai kebutuhan", "Ilustrasi", "4.9", 50, "Januari 2026", ["Ilustrasi Digital", "Custom Illustration", "Cartoon Illustration"], "freya48@gmail.com", "+62-488-9999-8888", "Universitas Brawijaya", "ellipse-4.png",
    [["Ilustrasi digital UMKM", "rectangle-27.png"]],
    [["Shani", "Ilustrasi Digital", ulas("Detailnya rapi, warnanya menarik, dan sesuai konsep saya.")]],
    "Halo! Saya Freya, ilustrator digital yang siap mewujudkan ide Anda menjadi karya visual untuk branding, media sosial, merchandise, maupun promosi."),
  lisa: P("Lisa", "Penulisan Artikel SEO Friendly 1000 Kata", "Penulisan", "4.6", 15, "Januari 2026", ["SEO Copywriting", "Copywriting", "Creative Writing"], "lisa15@gmail.com", "+62-232-7689-2324", "Universitas Gadjah Mada", "ellipse-3.png",
    [["Penulisan Artikel", "rectangle-26.png"]],
    [["Jennie", "Penulisan Artikel", ulas("Artikelnya berkualitas, mudah dipahami, dan kata kuncinya terasa natural.")]],
    "Halo! Saya Lisa, penulis artikel SEO yang siap meningkatkan visibilitas bisnis Anda lewat konten yang informatif dan mudah dipahami.", 120000),
};

export const cariContoh = (nama = "") => {
  const n = nama.trim().toLowerCase();
  return DATA[n === "muhammad rifky ramadhan" ? "rifky" : n] || null;
};

// Kartu beranda untuk Lisa (belum punya jasa di database)
export const KARTU_LISA = {
  id: "contoh-lisa", id_mahasiswa: "contoh-lisa", contoh: true, nama_kategori: "Penulisan", nama_produk: DATA.lisa.jasa,
  deskripsi: "Artikel berkualitas, SEO optimized, riset mendalam. Cocok untuk blog, website bisnis, dan media online.",
  penjual: "Lisa", kampus: DATA.lisa.kampus, harga: 120000, rating: "4.6", ulasan: 15,
};