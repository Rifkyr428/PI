// Mengambil gambar dari src/assets lewat nama file, contoh: asset("logo-website.png")
// Jika file belum diunduh (lihat download-assets.sh), hasilnya string kosong dan halaman tetap jalan.
const files = import.meta.glob("../assets/**/*.{png,jpg,jpeg,webp,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export const asset = (nama) => files[`../assets/${nama}`] || "";
