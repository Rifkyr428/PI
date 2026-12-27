// Halaman Mahasiswa admin: data contoh sesuai Figma "Mahasiswa Admin"
import { useEffect, useState } from "react";
import { GraduationCap, Mail, Phone, Search, X } from "lucide-react";
import foto3 from "../../assets/ellipse-3.png";
import foto4 from "../../assets/ellipse-4.png";
import foto5 from "../../assets/ellipse-5.png";
import foto6 from "../../assets/ellipse-6.png";
import foto7 from "../../assets/ellipse-7.png";
import foto8 from "../../assets/ellipse-8.png";
import foto9 from "../../assets/ellipse-9.png";
import "./User.css";
import "./Mahasiswa.css";

const ULBI = "Universitas Logistik dan Bisnis Internasional";
// [nama, foto, jasa, kampus, email, telepon, keahlian, selesai, aktif, rating]
const DATA = [
  ["Rifky", foto9, "Desain Logo Untuk Brand anda", ULBI, "rifkyr428@gmail.com", "+62-857-1082-6393", ["Design Logo", "Figma", "CorelDraw"], 45, 3, "4.9"],
  ["Ari Lasso", foto8, "Desain UI/UX", "Universitas Pendidikan Indonesia", "Ari63@gmail.com", "+62-222-3333-4444", ["Design UI/Ux", "Figma", "Wireframing"], 30, 2, "4.9"],
  ["Raisa", foto7, "Social Media Management & Content Planning", "Institut Teknologi Bandung", "raisa25@gmail.com", "+62-332-4666-7777", ["Critical Thinking", "Copywriter", "Creative"], 50, 4, "4.8"],
  ["Reza Rahardian", foto6, "Foto produk profesional untuk E-Commerce", "Universitas Indonesia", "reza24@gmail.com", "+62-111-2222-3333", ["Komposisi Foto", "Pengaturan Pencahayaan", "Pengoperasian Kamera DSLR"], 60, 3, "4.7"],
  ["Fasha", foto5, "Sistem manajemen stok", ULBI, "fasha07@gmail.com", "+62-323-4334-5445", ["Desain Database", "Perancangan REST API", "CRUD"], 25, 3, "4.5"],
  ["Freya", foto4, "Ilustrasi Digital Custom untuk Berbagai Kebutuhan", "Universitas Brawidjaya", "freya48@gmail.com", "+62-488-9999-8888", ["Ilustrasi Digital", "Custom Illustration", "Cartoon Illustration"], 50, 2, "4.9"],
  ["Lisa", foto3, "Penulisan Artikel SEO Friendly 1000 Kata", "Universitas Gadjah Mada", "lisa15@gmail.com", "+62-232-7689-2324", ["SEO Copywriting", "Copywriting", "Creative Writing"], 15, 1, "4.6"],
].map(([nama, foto, jasa, kampus, email, telepon, keahlian, selesai, aktif, rating], i) =>
  ({ id: i + 1, nama, foto, jasa, kampus, email, telepon, keahlian, selesai, aktif, rating }));

function Kontak({ m }) {
  return (
    <div className="mhs-kontak">
      <p><Mail size={14} /> {m.email}</p>
      <p><Phone size={14} /> {m.telepon}</p>
    </div>
  );
}

function Popup({ m, hapus, onHapus, onTutup }) {
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);

  return (
    <div className="usr-pop" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div className="usr-pop__kotak" role="dialog" aria-modal="true" aria-label={hapus ? "Hapus mahasiswa" : "Detail mahasiswa"}>
        <header>
          {hapus ? "Hapus Mahasiswa" : "Detail Mahasiswa"}
          <button type="button" aria-label="Tutup" onClick={onTutup}><X size={18} /></button>
        </header>
        <div className="usr-pop__isi">
          {hapus ? (
            <p>Hapus <b>{m.nama}</b> dari daftar?</p>
          ) : (
            <>
              {/* Kartu mahasiswa tiruan */}
              <figure className="ktm">
                <figcaption><GraduationCap size={16} /> {m.kampus}</figcaption>
                <div>
                  <img src={m.foto} alt="" />
                  <p><small>KARTU MAHASISWA</small><b>{m.nama}</b><span>No. DUMMY-{String(m.id).padStart(3, "0")}</span><span>{m.email}</span></p>
                </div>
                <em>DUMMY - BUKAN KARTU ASLI</em>
              </figure>
              <Kontak m={m} />
              <p className="mhs-jasa">{m.jasa}</p>
              <div className="mhs-chip">{m.keahlian.map((k) => <span key={k}>{k}</span>)}</div>
              <small className="usr-pop__ket">Data contoh. Jangan kirim pesan ke nomor ini, bisa saja milik orang lain.</small>
            </>
          )}
          <div className="usr-pop__aksi">
            <button type="button" className="usr-btn usr-btn--garis" onClick={onTutup}>{hapus ? "Batal" : "Tutup"}</button>
            {hapus ? (
              <button type="button" className="usr-btn" onClick={() => onHapus(m.id)}>Ya, hapus</button>
            ) : (
              <a className="usr-btn" href={`https://wa.me/${m.telepon.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Hubungi Mahasiswa</a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Mahasiswa() {
  const [daftar, setDaftar] = useState(DATA);
  const [cari, setCari] = useState("");
  const [buka, setBuka] = useState(null); // { m, hapus }
  const tampil = daftar.filter((m) =>
    [m.nama, m.jasa, m.kampus, m.email, ...m.keahlian].join(" ").toLowerCase().includes(cari.trim().toLowerCase())
  );

  return (
    <div className="usr">
      <h1 className="ad-title">Mahasiswa</h1>
      <p className="ad-sub">Kelola freelancer mahasiswa yang terdaftar</p>

      <div className="usr-cari">
        <label>
          <Search size={20} />
          <input type="search" aria-label="Cari mahasiswa" value={cari} onChange={(e) => setCari(e.target.value)} />
        </label>
      </div>

      <div className="usr-grid">
        {tampil.map((m) => (
          <article className="usr-kartu mhs" key={m.id}>
            <span className="mhs-rating">★ {m.rating}</span>
            <div className="mhs-kepala">
              <img src={m.foto} alt="" />
              <div>
                <h3>{m.nama} <span>● Aktif</span></h3>
                <p>{m.jasa}</p>
                <p className="mhs-kampus"><GraduationCap size={12} /> {m.kampus}</p>
              </div>
            </div>
            <div className="mhs-tengah">
              <Kontak m={m} />
              <div>
                <b>Keahlian:</b>
                <div className="mhs-chip">{m.keahlian.map((k) => <span key={k}>{k}</span>)}</div>
              </div>
            </div>
            <div className="mhs-angka">
              {[[m.selesai, "Selesai", "Project berhasil diselesaikan"], [m.aktif, "Aktif", "Project sedang dikerjakan"], [m.rating, "Rating", "Dari klien yang puas"]].map(([n, label, ket]) => (
                <p key={label}><b>{n}</b>{label}<small>{ket}</small></p>
              ))}
            </div>
            <footer>
              <button type="button" className="usr-btn usr-btn--garis" onClick={() => setBuka({ m })}>Lihat Detail</button>
              <button type="button" className="usr-btn" onClick={() => setBuka({ m, hapus: true })}>Hapus</button>
            </footer>
          </article>
        ))}
      </div>
      {tampil.length === 0 && <p>Mahasiswa tidak ditemukan.</p>}

      {buka && (
        <Popup {...buka} onTutup={() => setBuka(null)}
          onHapus={(id) => { setDaftar((l) => l.filter((x) => x.id !== id)); setBuka(null); }} />
      )}
    </div>
  );
}