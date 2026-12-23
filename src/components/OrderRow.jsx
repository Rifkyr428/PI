import { Clock, RefreshCw } from "lucide-react";
import { Pill } from "./ui.jsx";

// Satu baris pesanan UMKM (dipakai di halaman Pesanan & Notifikasi)
function OrderRow({ o, titik = false }) {
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, background: "#f7f7f7", border: "1px solid #e5e5e5", borderRadius: 6, padding: "8px 12px", marginBottom: 14, flexWrap: "wrap" }}>
      <div style={{ width: 46, height: 30, borderRadius: 3, background: o.warna, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 170 }}>
        <b style={{ display: "block", fontSize: 9, fontWeight: 600 }}>{o.judul}</b>
        <span style={{ fontSize: 8, color: "#bbb" }}>{o.penjual}</span>
      </div>
      <Pill tipe={o.status === "Completed" ? "done" : "prog"}>{o.status}</Pill>
      <div style={{ textAlign: "center", fontSize: 7, color: "#aaa", minWidth: 50 }}>
        <Clock size={11} /><div>Pengerjaan</div><b style={{ color: "#000", fontSize: 8 }}>{o.hari}</b>
      </div>
      <div style={{ textAlign: "center", fontSize: 7, color: "#aaa", minWidth: 40 }}>
        <RefreshCw size={11} /><div>Revisi</div><b style={{ color: "#000", fontSize: 8 }}>{o.revisi}</b>
      </div>
      <button className="um-btn" style={{ height: 22, padding: "0 12px", fontSize: 8 }}>Lihat Detail</button>
      <span style={{ fontSize: 8 }}>Total <b style={{ color: "#ff8d28", marginLeft: 6 }}>{o.total}</b></span>
      {titik && <i style={{ position: "absolute", right: 6, top: 6, width: 7, height: 7, borderRadius: "50%", background: "#ff8d28" }} />}
    </div>
  );
}

export default OrderRow;
