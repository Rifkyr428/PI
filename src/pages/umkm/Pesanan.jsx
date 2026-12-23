// Pesanan Saya (UMKM) — data asli dari get_pesanan.php
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Clock, RefreshCw } from "lucide-react";
import { Pill } from "../../components/ui.jsx";
import { http, pesanError, rupiah, STATUS_PESANAN, urlFile } from "../../utils/api";
import { bayarPesanan } from "../../utils/midtrans";

// status pesanan → warna pil
const TIPE = { pending: "pend", waiting: "wait", in_progress: "prog", review: "sent", revision: "rev", completed: "done", cancelled: "pend" };
const LABEL_BAYAR = { settlement: "Lunas", capture: "Lunas", pending: "Menunggu pembayaran", challenge: "Ditinjau", expire: "Kedaluwarsa", cancel: "Dibatalkan", deny: "Ditolak", failure: "Gagal" };

function Pesanan() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  const muat = useCallback(() => {
    http.get("/get_pesanan.php")
      .then((r) => setData(r.data))
      .catch((e) => setGalat(pesanError(e)))
      .finally(() => setMemuat(false));
  }, []);
  useEffect(muat, [muat]);

  const ubahStatus = async (o, status, judul, teks) => {
    const k = await Swal.fire({ icon: "question", title: judul, text: teks, showCancelButton: true,
      confirmButtonText: "Ya", cancelButtonText: "Batal", confirmButtonColor: "#ff8d28" });
    if (!k.isConfirmed) return;
    try {
      await http.post("/update_status_pesanan.php", { id: o.id, status });
      muat();
    } catch (e) {
      Swal.fire({ icon: "error", title: "Gagal", text: pesanError(e), confirmButtonColor: "#ff8d28" });
    }
  };

  // Tanya status pembayaran langsung ke Midtrans (lewat backend), lalu muat ulang daftar
  const cekBayar = async (o) => {
    try {
      const r = (await http.get("/cek_pembayaran.php", { params: { id_pesanan: o.id } })).data;
      const lunas = r.status_pembayaran === "settlement" || r.status_pembayaran === "capture";
      await Swal.fire({
        icon: lunas ? "success" : "info",
        title: lunas ? "Pembayaran diterima" : "Belum ada pembayaran",
        text: lunas ? "Pesanan diteruskan ke mahasiswa." : "Status pembayaran saat ini: " + (LABEL_BAYAR[r.status_pembayaran] || "belum dibayar") + ".",
        confirmButtonColor: "#ff8d28",
      });
      muat();
    } catch (e) {
      Swal.fire({ icon: "error", title: "Gagal", text: pesanError(e), confirmButtonColor: "#ff8d28" });
    }
  };

  const detail = (o) =>
    Swal.fire({
      title: o.kode,
      html: `<div style="text-align:left;font-size:13px;line-height:1.7">
        <b>${o.judul_jasa}</b><br>
        Penyedia: ${o.nama_mahasiswa}<br>
        Status: ${STATUS_PESANAN[o.status]}<br>
        Pembayaran: ${LABEL_BAYAR[o.status_pembayaran] || "Belum ada"}${o.metode_pembayaran ? " (" + o.metode_pembayaran + ")" : ""}<br>
        Deadline: ${o.deadline || "-"}<br>
        Total: <b>${rupiah(o.total)}</b><br>
        Kebutuhan Anda: <i></i></div>`,
      didOpen: (el) => { el.querySelector("i").textContent = o.catatan || "-"; }, // textContent: aman dari HTML
      confirmButtonColor: "#ff8d28",
    });

  return (
    <div className="um-wrap" style={{ maxWidth: 840 }}>
      <div className="um-card" style={{ minHeight: 280, padding: "24px 14px" }}>
        {memuat && <p style={{ color: "#999" }}>Memuat pesanan...</p>}
        {galat && <p style={{ color: "#c92a2a" }}>{galat}</p>}
        {!memuat && !galat && data.length === 0 && (
          <p style={{ color: "#999", textAlign: "center", margin: "60px 0" }}>
            Belum ada pesanan. Pilih jasa di halaman Beranda lalu tekan tombol <b>Pesan</b>.
          </p>
        )}

        {data.map((o) => (
          <div key={o.id} style={{ background: "#f7f7f7", border: "1px solid #e5e5e5", borderRadius: 8, padding: "12px 14px", marginBottom: 14 }}>
            <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
              {o.foto_jasa ? <img src={urlFile(o.foto_jasa)} alt="" style={{ width: 54, height: 38, borderRadius: 4, objectFit: "cover" }} />
                           : <div style={{ width: 54, height: 38, borderRadius: 4, background: "#243b53" }} />}
              <div style={{ flex: 1, minWidth: 180 }}>
                <b style={{ display: "block", fontSize: 11 }}>{o.judul_jasa}</b>
                <span style={{ fontSize: 9, color: "#999" }}>{o.kode} • {o.nama_mahasiswa}{o.universitas ? " • " + o.universitas : ""}</span>
              </div>
              <Pill tipe={TIPE[o.status]}>{STATUS_PESANAN[o.status]}</Pill>
              <div style={{ textAlign: "center", fontSize: 8, color: "#999", minWidth: 54 }}>
                <Clock size={12} /><div>Deadline</div><b style={{ color: "#000" }}>{o.deadline || "-"}</b>
              </div>
              <div style={{ textAlign: "center", fontSize: 8, color: "#999", minWidth: 44 }}>
                <RefreshCw size={12} /><div>Revisi</div><b style={{ color: "#000" }}>{o.revisi_terpakai}/{o.maks_revisi}</b>
              </div>
              <div style={{ fontSize: 10 }}>Total <b style={{ color: "#ff8d28" }}>{rupiah(o.total)}</b></div>
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <button className="um-btn um-btn--line" style={{ height: 24, fontSize: 9, padding: "0 12px" }} onClick={() => navigate(`/umkm/pesanan/${o.id}`)}>Lihat Detail</button>
              <button className="um-btn um-btn--line" style={{ height: 24, fontSize: 9, padding: "0 12px" }}
                onClick={() => navigate("/umkm/chat", { state: { kepada: o.id_mahasiswa, nama: o.nama_mahasiswa, jasa: o.judul_jasa } })}>Chat</button>

              {o.status === "pending" && (
                <>
                  <button className="um-btn" style={{ height: 24, fontSize: 9, padding: "0 12px" }} onClick={() => bayarPesanan(o.id, navigate)}>Bayar Sekarang</button>
                  <button className="um-btn um-btn--line" style={{ height: 24, fontSize: 9, padding: "0 12px" }} onClick={() => cekBayar(o)}>Cek Status Pembayaran</button>
                  <button className="um-btn um-btn--danger" style={{ height: 24, fontSize: 9, padding: "0 12px" }}
                    onClick={() => ubahStatus(o, "cancelled", "Batalkan pesanan?", "Pesanan yang belum dibayar akan dibatalkan.")}>Batalkan</button>
                </>
              )}
              {o.status === "review" && (
                <>
                  {o.file_hasil && <a className="um-btn" style={{ height: 24, fontSize: 9, padding: "0 12px", textDecoration: "none" }} href={urlFile(o.file_hasil)} target="_blank" rel="noreferrer">Lihat Hasil</a>}
                  <button className="um-btn" style={{ height: 24, fontSize: 9, padding: "0 12px" }}
                    onClick={() => ubahStatus(o, "completed", "Terima hasil?", "Pesanan ditandai selesai dan dana diteruskan ke mahasiswa.")}>Terima Hasil</button>
                  <button className="um-btn um-btn--line" style={{ height: 24, fontSize: 9, padding: "0 12px" }}
                    onClick={() => ubahStatus(o, "revision", "Minta revisi?", `Sisa revisi: ${o.maks_revisi - o.revisi_terpakai}x.`)}>Minta Revisi</button>
                </>
              )}
            </div>
            {o.status_pembayaran && (
              <div style={{ fontSize: 9, color: "#888", marginTop: 8 }}>Pembayaran: {LABEL_BAYAR[o.status_pembayaran] || o.status_pembayaran}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Pesanan;