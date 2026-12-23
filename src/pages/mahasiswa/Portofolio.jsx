import { useState } from "react";
import "../../Layouts/Mahasiswa.css";

const PORTOFOLIO_LIST = [
  {
    id: 1,
    judul: "Logo Warung Seblak Nisa",
    kategori: "Desain Grafis",
    deskripsi: "Identitas visual & kemasan pedas kekinian untuk UMKM kuliner lokal.",
    fileName: "seblak-nisa.png",
    previewUrl: "",
  },
  {
    id: 2,
    judul: "Logo Warnet Brando",
    kategori: "Desain Grafis",
    deskripsi: "Logo utama & banner promosi pembukaan cabang Warnet Brando.",
    fileName: "brando-warnet.png",
    previewUrl: "",
  },
  {
    id: 3,
    judul: "Kampanye Konten Kopi Senja",
    kategori: "Digital Marketing",
    deskripsi: "Perencanaan konten feed & reels mingguan untuk meningkatkan engagement.",
    fileName: "kopi-senja.jpg",
    previewUrl: "",
  },
];

export default function MahasiswaPortofolio() {
  const [items, setItems] = useState(PORTOFOLIO_LIST);
  const [bukaForm, setBukaForm] = useState(false);
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("Desain Grafis");
  const [deskripsi, setDeskripsi] = useState("");
  const [fileFoto, setFileFoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const pilihFoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Pilih file gambar (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 5 MB.");
      return;
    }
    setFileFoto(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const simpanKarya = (e) => {
    e.preventDefault();
    if (!judul.trim()) return;
    setItems((prev) => [
      {
        id: Date.now(),
        judul: judul.trim(),
        kategori,
        deskripsi: deskripsi.trim() || "Karya portofolio mahasiswa untuk kebutuhan UMKM.",
        fileName: fileFoto ? fileFoto.name : "karya-mahakarya.png",
        previewUrl,
      },
      ...prev,
    ]);
    setJudul("");
    setDeskripsi("");
    setFileFoto(null);
    setPreviewUrl("");
    setBukaForm(false);
  };

  return (
    <div className="mk-page">
      <div className="mk-header">
        <div>
          <h1 className="mk-title">Portofolio</h1>
          <p className="mk-subtitle">Tampilkan karya terbaik Anda agar semakin dipercaya klien UMKM.</p>
        </div>
        <button type="button" className="mk-btn-orange" onClick={() => setBukaForm((v) => !v)}>
          {bukaForm ? "Tutup Form" : "+ Tambah Portofolio"}
        </button>
      </div>

      {bukaForm && (
        <form onSubmit={simpanKarya} className="mk-card p-4 mb-4">
          <h5 className="fw-bold mb-3">Tambah Karya Portofolio</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Judul Karya</label>
              <input
                type="text"
                className="form-control"
                placeholder="Contoh: Desain Packaging Kopi Susu"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Kategori</label>
              <select className="form-select" value={kategori} onChange={(e) => setKategori(e.target.value)}>
                <option value="Desain Grafis">Desain Grafis</option>
                <option value="Digital Marketing">Digital Marketing</option>
                <option value="Fotografi & Videografi">Fotografi & Videografi</option>
                <option value="Programming">Programming</option>
                <option value="Ilustrasi">Ilustrasi</option>
                <option value="Penulisan">Penulisan</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Upload Foto Karya (Maks. 5 MB)</label>
              <input type="file" accept="image/*" className="form-control" onChange={pilihFoto} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Deskripsi</label>
              <input
                type="text"
                className="form-control"
                placeholder="Deskripsi singkat hasil karya..."
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
              />
            </div>
            {previewUrl && (
              <div className="col-12">
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{ maxHeight: "180px", borderRadius: "12px", objectFit: "cover", border: "1px solid #e2e8f0" }}
                />
              </div>
            )}
            <div className="col-12">
              <button type="submit" className="mk-btn-orange">Simpan Portofolio</button>
            </div>
          </div>
        </form>
      )}

      <div className="row g-4">
        {items.map((item) => (
          <div className="col-md-4" key={item.id}>
            <div className="mk-card h-100 overflow-hidden d-flex flex-column justify-content-between">
              <div>
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.judul}
                    style={{ width: "100%", height: "180px", objectFit: "cover" }}
                  />
                ) : (
                  <div
                    className="d-flex flex-column align-items-center justify-content-center p-3 text-center"
                    style={{
                      height: "180px",
                      background: "linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)",
                      color: "#9a3412",
                    }}
                  >
                    <span className="mk-badge-orange mb-2">{item.kategori}</span>
                    <div className="fw-bold">{item.judul}</div>
                  </div>
                )}
                <div className="p-4">
                  <span className="mk-badge-orange">{item.kategori}</span>
                  <h5 className="fw-bold mt-2 mb-1">{item.judul}</h5>
                  <p className="text-muted small mb-0">{item.deskripsi}</p>
                </div>
              </div>
              <div className="px-4 py-3 border-top d-flex justify-content-between align-items-center bg-light">
                <small className="text-muted">{item.fileName}</small>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger rounded-pill px-3"
                  onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
