// Ulasan & rating mahasiswa: ulasan asli dari UMKM (get_ulasan.php)
import { useEffect, useState } from "react";
import { Avatar, Stars } from "../../components/ui.jsx";
import { http, pesanError, urlFile, waktuRelatif } from "../../utils/api";

function Ulasan() {
  const [data, setData] = useState({ ringkasan: { rata: 0, jumlah: 0, distribusi: {} }, data: [] });
  const [galat, setGalat] = useState("");

  useEffect(() => {
    http.get("/get_ulasan.php")
      .then((r) => setData(r.data))
      .catch((e) => setGalat(pesanError(e, "Gagal memuat ulasan.")));
  }, []);

  const { ringkasan: r, data: daftar } = data;
  const jumlah = Number(r.jumlah) || 0;

  return (
    <>
      <h2 className="mh-h" style={{ fontSize: 16, marginBottom: 14 }}>Ulasan &amp; rating</h2>
      {galat && <p role="alert" style={{ fontSize: 12, color: "#c92a2a" }}>{galat}</p>}

      <div className="mh-card">
        <div className="mh-card__body" style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}>{jumlah ? Number(r.rata).toFixed(1) : "-"}</div>
            <Stars n={Math.round(Number(r.rata) || 0)} size={13} />
            <div style={{ fontSize: 8, color: "#999", marginTop: 2 }}>{jumlah} Ulasan</div>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            {[5, 4, 3, 2, 1].map((b) => (
              <div key={b} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 8, width: 14, color: "#ff8d28" }}>{b}★</span>
                <div style={{ flex: 1, height: 3, background: "#e5e5e5" }}>
                  <div style={{ width: `${jumlah ? ((r.distribusi?.[b] || 0) / jumlah) * 100 : 0}%`, height: "100%", background: "#ff8d28" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {daftar.length === 0 && !galat && <p style={{ fontSize: 12, color: "#888" }}>Belum ada ulasan.</p>}
      {daftar.map((u) => (
        <div key={u.id} className="mh-card" style={{ marginBottom: 10 }}>
          <div className="mh-card__body" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Avatar src={u.foto_pemberi ? urlFile(u.foto_pemberi) : ""} nama={u.nama_umkm_user} size={34} />
            <div style={{ flex: 1, minWidth: 220 }}>
              <b style={{ fontSize: 10, fontWeight: 500 }}>{u.nama_umkm_user}</b>
              <div style={{ fontSize: 9, color: "#888" }}>{waktuRelatif(u.created_at)}</div>
              <p style={{ fontSize: 9, margin: "6px 0 4px" }}>{u.komentar}</p>
              <div style={{ fontSize: 8, color: "#aaa" }}>Untuk: {u.untuk}</div>
            </div>
            <Stars n={Number(u.rating)} size={14} />
          </div>
        </div>
      ))}
    </>
  );
}

export default Ulasan;