// Popup notifikasi di bawah ikon lonceng (Header). Data asli dari get_notifikasi.php.
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http, pesanError, waktuRelatif } from "../utils/api";
import "./NotifPopup.css";

// Tujuan tombol "Lihat Detail" sesuai jenis notifikasi & peran
const tujuan = (n, role) => {
  if (role === "mahasiswa") return n.tipe === "chat" ? "/mahasiswa/chat" : n.id_pesanan ? "/mahasiswa/pesanan" : "/mahasiswa";
  if (n.tipe === "chat") return "/umkm/chat";
  if (n.id_pesanan) return `/umkm/pesanan/${n.id_pesanan}`;
  return "/umkm/notifikasi";
};

function NotifPopup({ role, onClose, onBerubah }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [galat, setGalat] = useState("");

  const muat = useCallback(() => {
    http.get("/get_notifikasi.php")
      .then((r) => { setData(r.data.data.slice(0, 8)); onBerubah?.(r.data.belum_dibaca); })
      .catch((e) => setGalat(pesanError(e)));
  }, [onBerubah]);
  useEffect(() => { muat(); }, [muat]);

  const lihat = async (n) => {
    if (!Number(n.sudah_dibaca)) await http.post("/tandai_dibaca.php", { id: n.id }).catch(() => {});
    onClose();
    navigate(tujuan(n, role));
  };
  const tandaiSemua = async () => {
    await http.post("/tandai_dibaca.php", {}).catch(() => {});
    muat();
  };

  return (
    <div className="np" role="dialog" aria-label="Notifikasi">
      <div className="np__head">
        <b>Notifikasi</b>
        <button onClick={tandaiSemua}>Tandai semua dibaca</button>
      </div>
      <div className="np__list">
        {galat && <div className="np__kosong" style={{ color: "#c92a2a" }}>{galat}</div>}
        {!galat && data === null && <div className="np__kosong">Memuat...</div>}
        {data && data.length === 0 && <div className="np__kosong">Belum ada notifikasi.</div>}
        {data && data.map((n) => (
          <div key={n.id} className={`np__item ${Number(n.sudah_dibaca) ? "" : "baru"}`}>
            <b>{n.judul}</b>
            {n.isi && <p>{n.isi}</p>}
            <div><small>{waktuRelatif(n.waktu)}</small><button onClick={() => lihat(n)}>Lihat Detail</button></div>
          </div>
        ))}
      </div>
      {role === "umkm" && (
        <div className="np__foot"><button onClick={() => { onClose(); navigate("/umkm/notifikasi"); }}>Lihat semua notifikasi</button></div>
      )}
    </div>
  );
}

export default NotifPopup;