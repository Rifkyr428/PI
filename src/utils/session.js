// Penyimpanan sesi login di browser: { token, user }.
// Ada dua sesi terpisah: "user" (UMKM / Mahasiswa) dan "admin".
// CATATAN: ini hanya tempat menyimpan token. Hak akses SEBENARNYA diperiksa backend setiap request.
const KUNCI = { user: "mahakarya_user", admin: "mahakarya_admin" };

export const bacaSesi = (jenis) => {
  try { return JSON.parse(localStorage.getItem(KUNCI[jenis])); } catch { return null; }
};
export const simpanSesi = (jenis, data) => localStorage.setItem(KUNCI[jenis], JSON.stringify(data));
export const hapusSesi = (jenis) => localStorage.removeItem(KUNCI[jenis]);

// Halaman /admin/* memakai sesi admin, halaman lain memakai sesi user
export const jenisSesiSaatIni = () =>
  window.location.pathname.startsWith("/admin") ? "admin" : "user";