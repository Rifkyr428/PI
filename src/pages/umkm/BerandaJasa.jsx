import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/mahakaryaTheme.css";
import { formatRupiah } from "../../utils/laporanAcuan.js";

function bersihkanTeks(teks = "") {
  return String(teks)
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const JASA_AWAL = [
  {
    id: 1,
    judul: "Desain Logo Untuk brand anda",
    kategori: "Desain Grafis",
    penyedia: "Rifky",
    kampus: "Universitas Logistik dan Bisnis Internasional",
    deskripsi: "Saya akan membuat logo unik & profesional untuk brand UMKM Anda lengkap dengan revisi.",
    harga: 100000,
    rating: null,
    ulasan: 0,
    prioritas: true,
    gambar: "",
  },
  {
    id: 2,
    judul: "Ilustrasi Digital Custom untuk Berbagai Kebutuhan",
    kategori: "Ilustrasi",
    penyedia: "Freya",
    kampus: "Universitas Brawijaya",
    deskripsi: "Ilustrasi digital style anime, semi realism, atau cartoon untuk gift, merch, atau branding.",
    harga: 100000,
    rating: null,
    ulasan: 0,
    prioritas: false,
    gambar: "",
  },
  {
    id: 3,
    judul: "Sistem manajemen Stok",
    kategori: "Programming",
    penyedia: "Fasha",
    kampus: "Universitas Logistik dan Bisnis Internasional",
    deskripsi: "Sistem Manajemen Stok berbasis web yang modern, responsif, dan mudah digunakan untuk membantu UMKM.",
    harga: 450000,
    rating: 5.0,
    ulasan: 1,
    prioritas: false,
    gambar: "",
  },
];

export default function UserBeranda({ daftarJasa = JASA_AWAL, kataKunci = "" }) {
  const navigate = useNavigate();
  const [gagalGambar, setGagalGambar] = useState({});

  const items = useMemo(() => {
    const q = kataKunci.trim().toLowerCase();
    if (!q) return daftarJasa;
    return daftarJasa.filter(
      (j) =>
        bersihkanTeks(j.judul).toLowerCase().includes(q) ||
        bersihkanTeks(j.kategori).toLowerCase().includes(q) ||
        bersihkanTeks(j.penyedia).toLowerCase().includes(q)
    );
  }, [daftarJasa, kataKunci]);

  return (
    <div className="mk-page">
      <div className="mk-header">
        <h1 className="mk-title">Semua Jasa Kreatif</h1>
        <span className="mk-badge-orange">{items.length} Layanan Tersedia</span>
      </div>

      <div className="row g-4">
        {items.map((item) => {
          const inisial = (item.penyedia || "M")
            .split(" ")
            .map((s) => s[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();

          const adaGambar = Boolean(item.gambar) && !gagalGambar[item.id];

          return (
            <div className="col-md-4" key={item.id}>
              <div className="mk-card h-100 overflow-hidden d-flex flex-column justify-content-between">
                <div>
                  <div style={{ position: "relative", height: "175px", background: "#ffedd5" }}>
                    {adaGambar ? (
                      <img
                        src={item.gambar}
                        alt={bersihkanTeks(item.judul)}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onError={() => setGagalGambar((prev) => ({ ...prev, [item.id]: true }))}
                      />
                    ) : (
                      <div
                        className="w-100 h-100 d-flex flex-column align-items-center justify-content-center"
                        style={{
                          background: "linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)",
                          color: "#9a3412",
                        }}
                      >
                        <div className="fw-bold fs-6">{bersihkanTeks(item.kategori)}</div>
                        <small className="opacity-75">Karya Mahasiswa Mahakarya</small>
                      </div>
                    )}
                    <span
                      style={{
                        position: "absolute",
                        top: "12px",
                        left: "12px",
                        background: "rgba(255,255,255,0.92)",
                        color: "#334155",
                        fontSize: "11px",
                        fontWeight: 600,
                        padding: "3px 10px",
                        borderRadius: "999px",
                      }}
                    >
                      {bersihkanTeks(item.kategori)}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="d-flex align-items-center justify-content-center rounded-circle fw-bold"
                          style={{
                            width: "36px",
                            height: "36px",
                            background: "#ffedd5",
                            color: "#ea580c",
                            fontSize: "13px",
                            flexShrink: 0,
                          }}
                        >
                          {inisial}
                        </div>
                        <div>
                          <div className="fw-semibold small">{bersihkanTeks(item.penyedia)}</div>
                          <div className="text-muted" style={{ fontSize: "11px" }}>
                            {bersihkanTeks(item.kampus)}
                          </div>
                        </div>
                      </div>

                      {item.prioritas && <span className="mk-badge-orange">Prioritas</span>}
                    </div>

                    <h5 className="fw-bold mb-2" style={{ fontSize: "17px" }}>
                      {bersihkanTeks(item.judul)}
                    </h5>
                    <p className="text-muted small mb-3">{bersihkanTeks(item.deskripsi)}</p>

                    <div className="pt-2 border-top small">
                      {item.rating ? (
                        <span className="fw-semibold">⭐ {Number(item.rating).toFixed(1)} ({item.ulasan})</span>
                      ) : (
                        <span className="text-muted">Belum ada ulasan</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted" style={{ fontSize: "11px" }}>Mulai dari</div>
                    <div className="fw-bold" style={{ color: "#ea580c", fontSize: "16px" }}>
                      {formatRupiah(item.harga)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mk-btn-orange"
                    onClick={() => navigate(`/jasa/${item.id}`, { state: { jasa: item } })}
                  >
                    Pesan
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
