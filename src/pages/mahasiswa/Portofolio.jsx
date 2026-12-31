import { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import { asset } from "../../utils/asset.js";
import { http, pesanError, urlFile } from "../../utils/api";
import "./Portofolio.css";
import "../../components/PesananModal.css"; // gaya pop-up yang sama dengan Pesanan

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
];

// Pop-up "Tambah Karya Baru" (mengikuti Figma)
function ModalKarya({ onSimpan, onTutup }) {
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [gambar, setGambar] = useState("");
  const [berkas, setBerkas] = useState(null);
  const [seret, setSeret] = useState(false);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);

  const ambil = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setGalat("Pilih file gambar (JPG, PNG, WEBP).");
    if (file.size > 5 * 1024 * 1024) return setGalat("Ukuran gambar maksimal 5 MB.");
    setBerkas(file);
    setGambar(URL.createObjectURL(file));
    setGalat("");
  };

  const simpan = (e) => {
    e.preventDefault();
    if (!gambar) return setGalat("Pilih gambar karya terlebih dahulu.");
    if (!judul.trim()) return setGalat("Judul wajib diisi.");
    onSimpan({ judul: judul.trim(), deskripsi: deskripsi.trim(), berkas });
  };

  return (
    <div className="pm">
      <form className="pm__kotak" role="dialog" aria-modal="true" aria-label="Tambah Karya Baru" onSubmit={simpan}>
        <button type="button" className="pm__x" aria-label="Tutup" onClick={onTutup}><X size={18} /></button>
        <h3 style={{ marginBottom: 16 }}>Tambah Karya Baru</h3>
        <label className={`pm__unggah ${seret ? "is-seret" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setSeret(true); }}
          onDragLeave={() => setSeret(false)}
          onDrop={(e) => { e.preventDefault(); setSeret(false); ambil(e.dataTransfer.files?.[0]); }}>
          <input type="file" accept="image/*" onChange={(e) => ambil(e.target.files?.[0])} />
          {gambar ? <img src={gambar} alt="Pratinjau" style={{ maxWidth: "100%", maxHeight: 140, borderRadius: 8 }} /> : <Upload size={28} />}
          <b>{gambar ? "Klik untuk ganti gambar" : "Klik untuk pilih file"}</b>
          <small>JPG, PNG, atau WEBP, maks. 5 MB</small>
        </label>
        <label className="pm__label" htmlFor="pm-judul">Judul</label>
        <textarea id="pm-judul" rows={1} maxLength={100} value={judul} onChange={(e) => setJudul(e.target.value.replace(/\n/g, ""))} />
        <label className="pm__label" htmlFor="pm-deskripsi">Deskripsi</label>
        <textarea id="pm-deskripsi" rows={2} value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} />
        {galat && <p className="pm__galat" role="alert">{galat}</p>}
        <p className="pm__ket">Judul dan gambar tersimpan di profil Anda dan terlihat oleh UMKM.</p>
        <div className="pm__aksi" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <button type="button" className="pm__btn" onClick={onTutup}>Batal</button>
          <button type="submit" className="pm__btn pm__btn--garis">Simpan</button>
        </div>
      </form>
    </div>
  );
}

export default function MahasiswaPortofolio() {
  const [items, setItems] = useState([]);
  const [bukaForm, setBukaForm] = useState(false);

  // Karya contoh hanya tampil selama akun ini belum punya karya di database
  const muat = () => http.get("/get_portofolio.php")
    .then((r) => setItems(r.data.length ? r.data : PORTOFOLIO_LIST.map((x) => ({ ...x, contoh: true }))))
    .catch((e) => alert(pesanError(e)));
  useEffect(() => { muat(); }, []);

  const simpanKarya = async (karya) => {
    const fd = new FormData();
    fd.append("judul", karya.judul);
    fd.append("gambar", karya.berkas);
    try {
      await http.post("/tambah_portofolio.php", fd);
      setBukaForm(false);
      muat();
    } catch (e) {
      alert(pesanError(e, "Karya gagal disimpan."));
    }
  };

  const hapus = async (item) => {
    if (item.contoh) return setItems((l) => l.filter((x) => x.id !== item.id));
    if (!window.confirm(`Hapus karya "${item.judul}"?`)) return;
    try {
      await http.post("/hapus_portofolio.php", { id: item.id });
      muat();
    } catch (e) {
      alert(pesanError(e));
    }
  };

  return (
    <div className="pf">
      <div className="pf__head">
        <h2>Portofolio</h2>
        <button type="button" className="pf__btn" onClick={() => setBukaForm(true)}>
          + Tambah Portofolio
        </button>
      </div>

      {bukaForm && <ModalKarya onSimpan={simpanKarya} onTutup={() => setBukaForm(false)} />}

      <div className="pf__grid">
        {items.map((item) => (
          <article className="pf__card" key={item.id}>
            {item.previewUrl || item.gambar ? (
              <img className="pf__gbr" src={item.previewUrl || urlFile(item.gambar)} alt={item.judul} />
            ) : (
              <div className="pf__gbr pf__gbr--kosong">{item.kategori}</div>
            )}
            <div className="pf__kaki">
              <span>{item.judul}</span>
              <button type="button" onClick={() => hapus(item)}>Hapus</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}