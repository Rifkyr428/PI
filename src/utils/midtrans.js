// Pembayaran lewat Midtrans Snap.
// Server Key TIDAK ada di sini: token transaksi dibuat oleh backend (buat_pembayaran.php).
import Swal from "sweetalert2";
import { http, pesanError, rupiah } from "./api";

let janjiSnap = null;

// Muat snap.js dari Midtrans (sandbox / production) sekali saja
function muatSnap(clientKey, production) {
  if (window.snap) return Promise.resolve();
  if (janjiSnap) return janjiSnap;
  janjiSnap = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = production
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";
    s.setAttribute("data-client-key", clientKey);
    s.onload = resolve;
    s.onerror = () => { janjiSnap = null; reject(new Error("Gagal memuat Snap Midtrans.")); };
    document.body.appendChild(s);
  });
  return janjiSnap;
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NAMA_METODE = { bank_transfer: "Transfer Bank", echannel: "Mandiri Bill", gopay: "GoPay", shopeepay: "ShopeePay", qris: "QRIS", credit_card: "Kartu Kredit", bank: "Transfer Bank", ewallet: "E-Wallet" };

// Halaman "Pesanan Berhasil" (Figma: Pesanan 23 / 42)
async function tampilBerhasil(idPesanan, info, navigate) {
  let p = null;
  try { p = (await http.get("/get_pesanan.php", { params: { id: idPesanan } })).data[0]; } catch { /* tampilkan ringkas */ }
  const baris = (k, v) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #f0f0f0"><span style="color:#888">${k}</span><b style="text-align:right">${v}</b></div>`;
  const html = `<div style="font-size:12px;text-align:left;margin-top:6px">
    ${baris("ID Pesanan", esc(p?.kode || ""))}
    ${baris("Jasa", esc(p?.judul_jasa || ""))}
    ${baris("Mahasiswa", esc(p?.nama_mahasiswa || ""))}
    ${baris("Metode Pembayaran", esc(NAMA_METODE[info?.metode] || info?.metode || "-"))}
    ${baris("Total Pembayaran", `<span style="color:#ff8d28">${rupiah(p?.total)}</span>`)}
    ${baris("Tanggal Pemesanan", new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }))}
  </div>`;
  const r = await Swal.fire({
    icon: "success", title: "Pesanan Berhasil",
    html: `<p style="font-size:12px;color:#666;margin:0 0 8px">Pesanan Anda telah diterima dan sedang menunggu konfirmasi mahasiswa.</p>${html}`,
    showCancelButton: true, confirmButtonText: "Lihat Pesanan", cancelButtonText: "Tutup", confirmButtonColor: "#ff8d28",
  });
  navigate(r.isConfirmed ? "/umkm/pesanan" : "/beranda");
}

// Setelah popup Snap ditutup: tanyakan status ASLI ke backend (yang bertanya ke Midtrans),
// jangan percaya callback di browser begitu saja.
async function sesudahBayar(idPesanan, navigate, hasil) {
  let info = null;
  try {
    info = (await http.get("/cek_pembayaran.php", { params: { id_pesanan: idPesanan } })).data;
  } catch { /* abaikan, tampilkan pesan umum */ }

  const sp = info?.status_pembayaran;
  if (sp === "settlement" || sp === "capture") return tampilBerhasil(idPesanan, info, navigate);

  if (sp === "pending" && hasil !== "tutup") {
    await Swal.fire({ icon: "info", title: "Menunggu pembayaran",
      text: "Selesaikan pembayaran sesuai instruksi Midtrans. Status akan berubah setelah pembayaran diterima.",
      confirmButtonColor: "#ff8d28" });
  } else if (hasil === "error") {
    await Swal.fire({ icon: "error", title: "Pembayaran gagal", text: "Silakan coba lagi dari halaman Pesanan Saya.",
      confirmButtonColor: "#ff8d28" });
  } else {
    await Swal.fire({ icon: "info", title: "Pembayaran belum selesai",
      text: "Pesanan tersimpan dengan status Menunggu Pembayaran. Anda bisa melanjutkannya di Pesanan Saya.",
      confirmButtonColor: "#ff8d28" });
  }
  navigate("/umkm/pesanan");
}

// Mulai pembayaran untuk satu pesanan (pop-up pemesanan & tombol "Bayar Sekarang" di Pesanan Saya).
// metode (opsional): "bank" | "ewallet" → membatasi pilihan di popup Midtrans.
export async function bayarPesanan(idPesanan, navigate, metode = null) {
  let data;
  try {
    ({ data } = await http.post("/buat_pembayaran.php", { id_pesanan: idPesanan, metode }));
  } catch (e) {
    if (e.response?.status === 503) {
      await Swal.fire({
        icon: "info",
        title: "Pesanan tersimpan",
        html: "Pembayaran Midtrans belum diaktifkan di server.<br>Pesanan Anda berstatus <b>Menunggu Pembayaran</b> dan dapat dibayar nanti dari halaman <b>Pesanan Saya</b>.",
        confirmButtonColor: "#ff8d28",
      });
    } else {
      await Swal.fire({ icon: "error", title: "Tidak bisa memulai pembayaran", text: pesanError(e), confirmButtonColor: "#ff8d28" });
    }
    navigate("/umkm/pesanan");
    return;
  }

  try {
    await muatSnap(data.client_key, data.is_production);
  } catch (e) {
    await Swal.fire({ icon: "error", title: "Midtrans tidak termuat", text: e.message, confirmButtonColor: "#ff8d28" });
    navigate("/umkm/pesanan");
    return;
  }

  // Popup pembayaran Midtrans (terpisah dari pop-up pemesanan milik Mahakarya)
  window.snap.pay(data.snap_token, {
    onSuccess: () => sesudahBayar(idPesanan, navigate, "sukses"),
    onPending: () => sesudahBayar(idPesanan, navigate, "pending"),
    onError: () => sesudahBayar(idPesanan, navigate, "error"),
    onClose: () => sesudahBayar(idPesanan, navigate, "tutup"),
  });
}