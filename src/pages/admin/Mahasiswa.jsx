// Mahasiswa admin: akun asli dari database, verifikasi langsung berlaku di akun mahasiswa
import { useState } from "react";
import useAdminData from "./useAdminData.js";
import "./User.css";
import "./Mahasiswa.css";

export default function Mahasiswa() {
  const { mahasiswa, galat, aksi } = useAdminData();
  const [cari, setCari] = useState("");
  const tampil = mahasiswa.filter((m) => `${m.nama} ${m.email} ${m.universitas}`.toLowerCase().includes(cari.trim().toLowerCase()));
  const lakukan = async (nama, m, tanya) => {
    if (tanya && !window.confirm(tanya)) return;
    const pesan = await aksi(nama, m.id);
    if (pesan) alert(pesan);
  };

  return (
    <div className="usr">
      <h1 className="ad-title">Mahasiswa</h1>
      <p className="ad-sub">Kelola freelancer mahasiswa yang terdaftar</p>
      {galat && <p role="alert">{galat}</p>}
      <div className="usr-cari"><label><input type="search" aria-label="Cari mahasiswa" placeholder="Cari mahasiswa" value={cari} onChange={(e) => setCari(e.target.value)} /></label></div>
      <div className="usr-grid">
        {tampil.map((m) => (
          <article className="usr-kartu mhs" key={m.id}>
            <span className="mhs-rating">★ {m.rating || "-"}</span>
            <div className="mhs-kepala">
              <div>
                <h3>{m.nama} <span>{m.status_verifikasi}</span></h3>
                <p>{m.jurusan_semester || "-"}</p>
                <p className="mhs-kampus">{m.universitas || "-"}</p>
              </div>
            </div>
            <div className="mhs-tengah"><div className="mhs-kontak"><p>{m.email}</p><p>{m.whatsapp || m.telepon || "-"}</p></div></div>
            <div className="mhs-angka"><p><b>{m.selesai}</b>Selesai</p><p><b>{m.aktif}</b>Aktif</p><p><b>{m.rating || "-"}</b>Rating</p></div>
            <footer>
              {m.status_verifikasi !== "terverifikasi" && <button type="button" className="usr-btn" onClick={() => lakukan("verifikasi", m)}>Verifikasi</button>}
              {m.status_verifikasi === "menunggu" && <button type="button" className="usr-btn usr-btn--garis" onClick={() => lakukan("tolak", m, `Tolak ${m.nama}?`)}>Tolak</button>}
              <button type="button" className="usr-btn usr-btn--garis" onClick={() => lakukan("hapus", m, `Hapus permanen akun ${m.nama}?`)}>Hapus</button>
            </footer>
          </article>
        ))}
      </div>
      {!galat && tampil.length === 0 && <p>Belum ada mahasiswa.</p>}
    </div>
  );
}