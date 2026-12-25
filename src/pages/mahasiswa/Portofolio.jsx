import { useState } from "react";
import { asset } from "../../utils/asset.js";
import "./Portofolio.css";

// Karya contoh (sesuai Figma)
const PORTOFOLIO_LIST = [
  {
    id: 1,
    judul: "Logo Warung Seblak Nisa",
    kategori: "Desain Grafis",
    deskripsi: "Identitas visual & kemasan pedas kekinian untuk UMKM kuliner lokal.",
    previewUrl: asset("porto-seblak.png"),
  },
  {
    id: 2,
    judul: "Logo Warnet Brando",
    kategori: "Desain Grafis",
    deskripsi: "Logo utama & banner promosi pembukaan cabang Warnet Brando.",
    previewUrl: asset("porto-brando.png"),
  },
  {
    id: 3,
    judul: "Kampanye Konten Kopi Senja",
    kategori: "Digital Marketing",
    deskripsi: "Perencanaan konten feed & reels mingguan untuk meningkatkan engagement.",
    previewUrl: "",
  },
];

const KATEGORI = ["Desain Grafis", "Digital Marketing", "Fotografi & Videografi", "Programming", "Ilustrasi", "Penulisan"];

export default function MahasiswaPortofolio() {
  const [items, setItems] = useState(PORTOFOLIO_LIST);
  const [bukaForm, setBukaForm] = useState(false);
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState(KATEGORI[0]);
  const [deskripsi, setDeskripsi] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const pilihFoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Pilih file gambar (JPG, PNG, WEBP).");
    if (file.size > 5 * 1024 * 1024) return alert("Ukuran gambar maksimal 5 MB.");
    setPreviewUrl(URL.createObjectURL(file));
  };

  const simpanKarya = (e) => {
    e.preventDefault();
    if (!judul.trim()) return;
    setItems((prev) => [...prev, { id: Date.now(), judul: judul.trim(), kategori, deskripsi: deskripsi.trim(), previewUrl }]);
    setJudul("");
    setDeskripsi("");
    setPreviewUrl("");
    setBukaForm(false);
  };

  return (
    <div className="pf">
      <div className="pf__head">
        <h2>Portofolio</h2>
        <button type="button" className="pf__btn" onClick={() => setBukaForm((v) => !v)}>
          {bukaForm ? "Tutup Form" : "+ Tambah Portofolio"}
        </button>
      </div>

      {bukaForm && (
        <form onSubmit={simpanKarya} className="pf__form">
          <input className="form-control" placeholder="Judul karya" value={judul} onChange={(e) => setJudul(e.target.value)} />
          <select className="form-select" value={kategori} onChange={(e) => setKategori(e.target.value)}>
            {KATEGORI.map((k) => <option key={k}>{k}</option>)}
          </select>
          <input type="file" accept="image/*" className="form-control" onChange={pilihFoto} />
          <input className="form-control" placeholder="Deskripsi singkat" value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} />
          {previewUrl && <img src={previewUrl} alt="Pratinjau" />}
          <small>Karya yang ditambahkan belum tersimpan ke server, jadi belum terlihat oleh UMKM.</small>
          <button type="submit" className="pf__btn">Simpan Portofolio</button>
        </form>
      )}

      <div className="pf__grid">
        {items.map((item) => (
          <article className="pf__card" key={item.id}>
            {item.previewUrl ? (
              <img className="pf__gbr" src={item.previewUrl} alt={item.judul} />
            ) : (
              <div className="pf__gbr pf__gbr--kosong">{item.kategori}</div>
            )}
            <div className="pf__kaki">
              <span>{item.judul}</span>
              <button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}>Hapus</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}