// User admin: akun UMKM asli dari database
import { useState } from "react";
import { urlFile } from "../../utils/api";
import useAdminData from "./useAdminData.js";
import "./User.css";

export default function User() {
  const { umkm, galat, aksi } = useAdminData();
  const [cari, setCari] = useState("");
  const tampil = umkm.filter((k) => `${k.nama} ${k.email} ${k.nama_umkm}`.toLowerCase().includes(cari.trim().toLowerCase()));
  const hapus = async (k) => {
    if (!window.confirm(`Hapus permanen akun ${k.nama}?`)) return;
    const pesan = await aksi("hapus", k.id);
    if (pesan) alert(pesan);
  };

  return (
    <div className="usr">
      <h1 className="ad-title">User</h1>
      <p className="ad-sub">Kelola data User</p>
      {galat && <p role="alert">{galat}</p>}
      <div className="usr-cari"><label><input type="search" aria-label="Cari user" placeholder="Cari user" value={cari} onChange={(e) => setCari(e.target.value)} /></label></div>
      <div className="usr-grid">
        {tampil.map((k) => (
          <article className="usr-kartu" key={k.id}>
            <div className="usr-kepala"><h3>{k.nama}</h3></div>
            <div className="usr-badan">
              <div className="usr-kotak">
                <ul className="usr-data">
                  {[["Email", k.email], ["No.Telepon", k.telepon], ["Nama Toko", k.nama_umkm], ["Jumlah pesanan", k.pesanan]].map(([l, v]) => (
                    <li key={l}><span><small>{l}:</small><b>{v ?? "-"}</b></span></li>
                  ))}
                </ul>
              </div>
              <div className="usr-kotak">
                <p className="usr-bukti">Gambar Toko</p>
                {k.foto_toko ? <img src={urlFile(k.foto_toko)} alt={`Toko ${k.nama_umkm}`} /> : <small>Belum ada gambar</small>}
              </div>
            </div>
            <footer><button type="button" className="usr-btn" onClick={() => hapus(k)}>Hapus</button></footer>
          </article>
        ))}
      </div>
      {!galat && tampil.length === 0 && <p>Belum ada user.</p>}
    </div>
  );
}