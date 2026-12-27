// Halaman User admin: 4 klien UMKM contoh sesuai Figma "User Admin"
import { useEffect, useState } from "react";
import { Camera, GripHorizontal, Mail, Phone, Search, Store, User as IkonUser, X } from "lucide-react";
import fotoAnisa from "../../assets/dummy/user-anisa.png";
import fotoLutfi from "../../assets/dummy/user-lutfi.png";
import fotoReggie from "../../assets/dummy/user-reggie.png";
import fotoWindah from "../../assets/dummy/user-windah.png";
import usahaAnisa from "../../assets/dummy/usaha-anisa.png";
import usahaLutfi from "../../assets/dummy/usaha-lutfi.png";
import usahaReggie from "../../assets/dummy/usaha-reggie.png";
import usahaWindah from "../../assets/dummy/usaha-windah.png";
import "./User.css";

const KLIEN = [
  { id: 1, panggilan: "Anisa", nama: "Anisa Dwi Safitri", email: "Anisa17@gmail.com", telepon: "+62 852-3359-9798", umkm: "Seblak Nisa", foto: fotoAnisa, bukti: usahaAnisa },
  { id: 2, panggilan: "Lutfi", nama: "lutfi halimawan", email: "lutfi18@gmail.com", telepon: "+62 212-3679-9998", umkm: "Tahu Jeletot", foto: fotoLutfi, bukti: usahaLutfi },
  { id: 3, panggilan: "Reggie", nama: "Reggie Prabowo Wongkar", email: "Reggie25@gmail.com", telepon: "+62 257-1046-8888", umkm: "Logic Coffe", foto: fotoReggie, bukti: usahaReggie },
  { id: 4, panggilan: "Windah", nama: "Brando Franco Windah", email: "brando20@gmail.com", telepon: "+62 201-2435-7777", umkm: "Warnet Brando", foto: fotoWindah, bukti: usahaWindah },
];

function Data({ k }) {
  return (
    <ul className="usr-data">
      {[[IkonUser, "Nama", k.nama], [Mail, "Email", k.email], [Phone, "No.Telepon", k.telepon], [Store, "UMKM", k.umkm]].map(([Ikon, label, isi]) => (
        <li key={label}>
          <i><Ikon size={13} /></i>
          <span><small>{label}:</small><b className={label === "UMKM" ? "is-umkm" : ""}>{isi}</b></span>
        </li>
      ))}
    </ul>
  );
}

function Popup({ klien: k, hapus, onHapus, onTutup }) {
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);

  return (
    <div className="usr-pop" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div className="usr-pop__kotak" role="dialog" aria-modal="true" aria-label={hapus ? "Hapus klien" : "Detail klien"}>
        <header>
          {hapus ? "Hapus Klien" : "Detail Klien"}
          <button type="button" aria-label="Tutup" onClick={onTutup}><X size={18} /></button>
        </header>
        <div className="usr-pop__isi">
          {hapus ? (
            <p>Hapus <b>{k.nama}</b> dari daftar?</p>
          ) : (
            <>
              <img className="usr-pop__bukti" src={k.bukti} alt={`Usaha ${k.umkm}`} />
              <Data k={k} />
              <small className="usr-pop__ket">Data contoh. Jangan kirim pesan ke nomor ini, bisa saja milik orang lain.</small>
            </>
          )}
          <div className="usr-pop__aksi">
            <button type="button" className="usr-btn usr-btn--garis" onClick={onTutup}>{hapus ? "Batal" : "Tutup"}</button>
            {hapus ? (
              <button type="button" className="usr-btn" onClick={() => onHapus(k.id)}>Ya, hapus</button>
            ) : (
              <a className="usr-btn" href={`https://wa.me/${k.telepon.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Hubungi Klien</a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function User() {
  const [daftar, setDaftar] = useState(KLIEN);
  const [cari, setCari] = useState("");
  const [buka, setBuka] = useState(null); // { klien, hapus }

  const tampil = daftar.filter((k) =>
    [k.panggilan, k.nama, k.email, k.telepon, k.umkm].join(" ").toLowerCase().includes(cari.trim().toLowerCase())
  );

  return (
    <div className="usr">
      <h1 className="ad-title">User</h1>
      <p className="ad-sub">Kelola data User</p>

      <div className="usr-cari">
        <label>
          <Search size={20} />
          <input type="search" aria-label="Cari user" value={cari} onChange={(e) => setCari(e.target.value)} />
        </label>
      </div>

      <div className="usr-grid">
        {tampil.map((k) => (
          <article className="usr-kartu" key={k.id}>
            <GripHorizontal className="usr-titik" size={16} />
            <div className="usr-kepala">
              <img src={k.foto} alt="" />
              <h3>{k.panggilan}</h3>
            </div>
            <div className="usr-badan">
              <div className="usr-kotak"><Data k={k} /></div>
              <div className="usr-kotak">
                <p className="usr-bukti"><Camera size={12} /> Bukti Gambar</p>
                <img src={k.bukti} alt={`Usaha ${k.umkm}`} />
              </div>
            </div>
            <footer>
              <button type="button" className="usr-btn usr-btn--garis" onClick={() => setBuka({ klien: k })}>Lihat Detail</button>
              <button type="button" className="usr-btn" onClick={() => setBuka({ klien: k, hapus: true })}>Hapus</button>
            </footer>
          </article>
        ))}
      </div>
      {tampil.length === 0 && <p>User tidak ditemukan.</p>}

      {buka && (
        <Popup {...buka} onTutup={() => setBuka(null)}
          onHapus={(id) => { setDaftar((l) => l.filter((x) => x.id !== id)); setBuka(null); }} />
      )}
    </div>
  );
}