// Keluhan masuk dari UMKM & mahasiswa (keluhan.php)
import { useCallback, useEffect, useState } from "react";
import { http, pesanError } from "../../utils/api";
import "../KontakDukungan.css";

const LABEL = { baru: "Baru", diproses: "Diproses", selesai: "Selesai" };
const PERAN = { umkm: "UMKM", mahasiswa: "Mahasiswa" };
const waktu = (s) => new Date(String(s).replace(" ", "T")).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

function Kartu({ k, onSimpan }) {
  const [balasan, setBalasan] = useState(k.balasan || "");
  const [status, setStatus] = useState(k.status);
  const [menyimpan, setMenyimpan] = useState(false);

  const simpan = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    await onSimpan({ id: k.id, status, balasan });
    setMenyimpan(false);
  };

  return (
    <article className="kd-kartu kd-item">
      <header>
        <div><b>{k.subjek}</b><small>{k.nama_pengirim || k.nama} ({PERAN[k.role]}) · {k.email_kontak || k.email}</small><small>Akun: {k.nama} · {k.email}</small><small>{k.kategori} · {waktu(k.created_at)}</small></div>
        <span className={`kd-status kd-status--${k.status}`}>{LABEL[k.status]}</span>
      </header>
      <p>{k.pesan}</p>
      <form onSubmit={simpan} style={{ marginTop: 12 }}>
        <label>Balasan<textarea value={balasan} onChange={(e) => setBalasan(e.target.value)} maxLength={2000} /></label>
        <label>Status<select value={status} onChange={(e) => setStatus(e.target.value)}>
          {Object.entries(LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select></label>
        <button className="kd-btn" disabled={menyimpan}>{menyimpan ? "Menyimpan..." : "Simpan"}</button>
      </form>
    </article>
  );
}

export default function Keluhan() {
  const [daftar, setDaftar] = useState([]);
  const [galat, setGalat] = useState("");

  const muat = useCallback(() => http.get("/keluhan.php")
    .then((r) => { setDaftar(r.data); setGalat(""); })
    .catch((e) => setGalat(pesanError(e, "Gagal memuat keluhan."))), []);

  useEffect(() => {
    muat();
    const t = setInterval(muat, 15000);
    return () => clearInterval(t);
  }, [muat]);

  const simpan = async (data) => {
    try { await http.post("/keluhan.php", data); await muat(); }
    catch (e) { setGalat(pesanError(e, "Gagal menyimpan.")); }
  };

  return (
    <div>
      <h1 className="ad-title">Keluhan</h1>
      <p className="ad-sub" style={{ marginBottom: 20 }}>Pesan dari UMKM dan mahasiswa lewat Kontak &amp; Dukungan</p>
      {galat && <p role="alert">{galat}</p>}
      <div className="kd kd--admin">
        {daftar.map((k) => <Kartu key={k.id} k={k} onSimpan={simpan} />)}
        {!galat && daftar.length === 0 && <div className="kd-kartu">Belum ada keluhan.</div>}
      </div>
    </div>
  );
}