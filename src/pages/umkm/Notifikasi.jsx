// Notifikasi UMKM — data asli dari get_notifikasi.php
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http, pesanError } from "../../utils/api";

const waktu = (s) => new Date(s.replace(" ", "T")).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Notifikasi() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  const muat = useCallback(() => {
    http.get("/get_notifikasi.php")
      .then((r) => setData(r.data.data))
      .catch((e) => setGalat(pesanError(e)))
      .finally(() => setMemuat(false));
  }, []);
  useEffect(muat, [muat]);

  const tandaiSemua = () => http.post("/tandai_dibaca.php", {}).then(muat).catch((e) => setGalat(pesanError(e)));

  const buka = async (n) => {
    if (!Number(n.sudah_dibaca)) await http.post("/tandai_dibaca.php", { id: n.id }).catch(() => {});
    if (n.tipe === "pesanan" || n.tipe === "ulasan") navigate("/umkm/pesanan");
    else if (n.tipe === "chat") navigate("/umkm/chat");
    else muat();
  };

  return (
    <div className="um-wrap" style={{ maxWidth: 800 }}>
      <div className="um-card" style={{ minHeight: 280, padding: "22px 12px 14px" }}>
        {memuat && <p style={{ color: "#999" }}>Memuat notifikasi...</p>}
        {galat && <p style={{ color: "#c92a2a" }}>{galat}</p>}
        {!memuat && !galat && data.length === 0 && <p style={{ color: "#999", textAlign: "center", margin: "60px 0" }}>Belum ada notifikasi.</p>}

        {data.map((n) => (
          <button key={n.id} onClick={() => buka(n)}
            style={{ position: "relative", display: "block", width: "100%", textAlign: "left", background: Number(n.sudah_dibaca) ? "#fff" : "#f7f7f7",
              border: "1px solid #e5e5e5", borderRadius: 6, padding: "10px 14px", marginBottom: 12, cursor: "pointer" }}>
            <b style={{ display: "block", fontSize: 10, fontWeight: 600 }}>{n.judul}</b>
            <span style={{ fontSize: 9, color: "#999" }}>{n.isi}</span>
            <span style={{ display: "block", fontSize: 8, color: "#bbb", marginTop: 2 }}>{waktu(n.waktu)}</span>
            {!Number(n.sudah_dibaca) && <i style={{ position: "absolute", right: 8, top: 8, width: 7, height: 7, borderRadius: "50%", background: "#ff8d28" }} />}
          </button>
        ))}

        {data.length > 0 && (
          <div style={{ textAlign: "right", marginTop: 20 }}>
            <button onClick={tandaiSemua} style={{ border: 0, background: "none", color: "#ff8d28", fontSize: 9, fontWeight: 500, cursor: "pointer" }}>
              Tandai telah dibaca
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifikasi;
