import axios from "axios";
import { bacaSesi, hapusSesi, jenisSesiSaatIni } from "./session";

// URL backend PHP = nama folder backend di xampp/htdocs.
// Bisa diubah lewat file .env (VITE_API_URL). Jika .env tidak ada, dipakai http://localhost/backend_pi
export const API = import.meta.env.VITE_API_URL || "http://localhost/backend_pi";

export const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
export const urlFile = (path) => (path ? `${API}/${path}` : "");

// Label status pesanan (sesuai alur di backend)
export const STATUS_PESANAN = {
  pending: "Menunggu Pembayaran",
  waiting: "Menunggu Konfirmasi",
  in_progress: "Diproses",
  review: "Terkirim",
  revision: "Revisi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

// Klien API: otomatis menyertakan token login ke setiap request
export const http = axios.create({ baseURL: API });

http.interceptors.request.use((cfg) => {
  const sesi = bacaSesi(jenisSesiSaatIni());
  if (sesi?.token) cfg.headers.Authorization = `Bearer ${sesi.token}`;
  return cfg;
});

// Token ditolak server (kedaluwarsa / diblokir) → hapus sesi & kembali ke login
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const jenis = jenisSesiSaatIni();
      if (bacaSesi(jenis)) {
        hapusSesi(jenis);
        window.location.href = jenis === "admin" ? "/admin/login" : "/";
      }
    }
    return Promise.reject(err);
  }
);

// Ambil pesan error yang enak dibaca dari error axios
export const pesanError = (err, cadangan = "Terjadi kesalahan, coba lagi.") => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.request && !err?.response)
    return "Tidak dapat terhubung ke server. Pastikan XAMPP (Apache & MySQL) sudah menyala.";
  return err?.message || cadangan;
};

// Biaya layanan per pesanan (sama dengan BIAYA_LAYANAN di backend/helper.php; backend yang menentukan nilai sebenarnya)
export const BIAYA_LAYANAN = 5000;
export const MAKS_JUMLAH = 10;

// "2026-10-27 09:12:00" → "5 menit lalu" / "Kemarin" / "27 Okt"
export const waktuRelatif = (s) => {
  if (!s) return "";
  const d = new Date(String(s).replace(" ", "T"));
  const menit = Math.floor((Date.now() - d.getTime()) / 60000);
  if (menit < 1) return "Baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  if (menit < 1440) return `${Math.floor(menit / 60)} jam lalu`;
  if (menit < 2880) return "Kemarin";
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
};

// Unduh file pesanan lewat backend (butuh login; backend memeriksa hak akses)
export async function unduhFile(id, nama) {
  try {
    const r = await http.get("/unduh_file.php", { params: { id }, responseType: "blob" });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement("a");
    a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (e) {
    if (e.response?.data instanceof Blob) {
      try { e.response.data = JSON.parse(await e.response.data.text()); } catch { /* biarkan */ }
    }
    throw e;
  }
}
// Kompatibilitas ekspor agar file yang mengimpor `api` atau `default` tetap jalan
export const api = http;
export default http;