import { useEffect, useState } from "react";
import { bacaSesi, logoutUser } from "../../utils/auth";
import { Wallet, TrendingUp, Users, Briefcase } from "lucide-react";
import { STATUS_PESANAN, waktuRelatif } from "../../utils/api";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost/backend_pi";
const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const kartu = { background: "#fff", border: "1px solid #eceef2", borderRadius: 14, padding: 16 };

function BintangOranye({ jumlah = 5 }) {
  const total = Math.max(0, Math.min(5, Number(jumlah || 5)));
  return (
    <span style={{ color: "#ff8f28", fontSize: 24, letterSpacing: 8, marginRight: "clamp(0px, 10vw, 140px)", lineHeight: 1 }} aria-label={`${total} dari 5 bintang`}>
      {"★".repeat(total)}
      {"☆".repeat(5 - total)}
    </span>
  );
}

function AvatarPengulas({ nama, foto }) {
  const [gagalFoto, setGagalFoto] = useState(false);
  const inisial = (nama || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((bagian) => bagian[0].toUpperCase())
    .join("");

  if (foto && !gagalFoto) {
    return (
      <img
        src={foto}
        alt={nama}
        onError={() => setGagalFoto(true)}
        style={{
          width: 60,
          height: 60,
          borderRadius: "50%",
          objectFit: "cover",
          flexShrink: 0,
          border: "1px solid #e5e7eb",
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: 60,
        height: 60,
        borderRadius: "50%",
        background: "#fff3e6",
        color: "#ea580c",
        border: "1px solid #fed7aa",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: 14,
        flexShrink: 0,
      }}
    >
      {inisial}
    </div>
  );
}

export default function DashboardMahasiswa() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const sesi = bacaSesi("user");
    const token = sesi?.token;
    if (!token) return logoutUser();

    let batal = false;
    const muat = () =>
      fetch(`${API_BASE}/dashboar_mahasiswa.php`, { headers: { Authorization: `Bearer ${token}` } })
        .then(async (res) => {
          if (res.status === 401) return logoutUser();
          const json = await res.json();
          if (!res.ok) throw new Error(json.message || "Gagal memuat dashboard");
          if (batal) return;
          setError("");
          const r = json.ringkasan || {};
          const sisa = (n) => (n === null || n === undefined ? "" : Number(n) < 0 ? "Lewat" : `${n}h Lagi`);
          setData({
            nama_user: sesi.user?.nama || "",
            ringkasan: {
              ...r,
              pesanan_aktif_badge: Number(r.sedang_berjalan) > 0 ? `${r.sedang_berjalan} Sedang Berjalan` : "",
            },
            visibilitas: { aktif: !!json.memenuhi_syarat_prioritas, harga_label: rupiah(json.harga_prioritas), periode: "/bulan" },
            pesanan_aktif: (json.pesanan_aktif || []).map((p) => ({
              ...p, klien: p.klien || "Klien UMKM", status: STATUS_PESANAN[p.status] || p.status, sisa_hari: sisa(p.sisa_hari),
            })),
            ulasan_terbaru: (json.ulasan_terbaru || []).map((u) => ({ ...u, waktu: waktuRelatif(u.created_at) })),
          });
        })
        .catch((err) => {
          if (batal) return;
          setError(err.message || "Gagal memuat dashboard");
        });
    muat();
    const t = setInterval(muat, 30000); // pesanan & ulasan baru dari UMKM ikut masuk
    return () => { batal = true; clearInterval(t); };
  }, []);

  if (!data) return <p style={{ padding: 24 }}>{error || "Memuat ringkasan performa..."}</p>;

  const { nama_user, ringkasan: r, visibilitas: v, pesanan_aktif, ulasan_terbaru } = data;

  const badgeStatusStyle = (status) => {
    const s = String(status || "").toLowerCase();
    if (s.includes("complet") || s.includes("selesai")) {
      return {
        background: "#dcfce7",
        color: "#15803d",
        border: "1px solid #bbf7d0",
      };
    }
    return {
      background: "#ffedd5",
      color: "#ea580c",
      border: "1px solid #fed7aa",
    };
  };

  return (
    <div style={{ padding: "22px 20px 40px 34px", background: "#f8f9fb", minHeight: "100%", display: "grid", alignContent: "start", gap: 20 }}>
      {error && <div style={{ fontSize: 12, color: "#9a3412" }}>Data terbaru belum bisa dimuat dari server.</div>}

      {/* Sapaan Pengguna */}
      <div>
        <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#111827" }}>
          Selamat Datang, {nama_user}!
        </h2>
        <p style={{ margin: "3px 0 0", fontSize: 12.5, color: "#6b7280" }}>
          Berikut ringkasan performa jasa anda
        </p>
      </div>

      {/* Banner Promo Oranye */}
      <div
        style={{
          background: "linear-gradient(90deg, #ff7a00 0%, #ff981a 100%)",
          borderRadius: 14,
          padding: "16px 20px",
          color: "#fff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 14,
          boxShadow: "0 4px 12px rgba(255, 138, 24, 0.2)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "rgba(255, 255, 255, 0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 17,
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            ⚡
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.3 }}>
              Tingkatkan Visibilitas Jasa Anda!
            </div>
            <div style={{ fontSize: 12, opacity: 0.95, marginTop: 2 }}>
              {Number(r.jumlah_ulasan) > 0
                ? `Rating ${Number(r.rating_rata).toFixed(1)}${v.aktif ? " ✓ — Anda memenuhi syarat Jasa Prioritas" : ""}`
                : "Belum ada ulasan. Selesaikan pesanan untuk mendapatkan rating."}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              <span
                style={{
                  background: "rgba(255, 255, 255, 0.24)",
                  color: "#fff",
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "3px 10px",
                  borderRadius: 999,
                }}
              >
                Tampil Teratas
              </span>
              <span
                style={{
                  background: "rgba(255, 255, 255, 0.24)",
                  color: "#fff",
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "3px 10px",
                  borderRadius: 999,
                }}
              >
                Badge Prioritas
              </span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.2 }}>{v.harga_label}</div>
          <div style={{ fontSize: 11.5, opacity: 0.9 }}>{v.periode}</div>
        </div>
      </div>

      {/* 4 Kartu Statistik */}
      <div style={{ display: "grid", gap: 30, gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
        {/* 1. Pendapatan Bersih */}
        <div style={{ ...kartu, display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 160 }}>
          <div className="mh-stat__ico" style={{ background: "#22b14c", marginBottom: 0 }}><Wallet /></div>
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>
              {rupiah(r.pendapatan_bersih)}
            </div>
            <div style={{ fontSize: 12, color: "#4b5563", marginTop: 2 }}>Pendapatan Bersih</div>
            <div style={{ fontSize: 10.5, color: "#9ca3af", marginTop: 2 }}>Setelah Komisi 10%</div>
          </div>
        </div>

        {/* 2. Pesanan Aktif */}
        <div style={{ ...kartu, display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 160 }}>
          <div className="mh-stat__ico" style={{ background: "#ff8f28", marginBottom: 0 }}><TrendingUp /></div>
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>{r.pesanan_aktif}</div>
            <div style={{ fontSize: 12, color: "#4b5563", marginTop: 2 }}>Pesanan Aktif</div>
            <div style={{ fontSize: 10.5, color: "#ea580c", fontWeight: 600, marginTop: 2 }}>
              {r.pesanan_aktif_badge || ""}
            </div>
          </div>
        </div>

        {/* 3. Pesanan Selesai */}
        <div style={{ ...kartu, display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 160 }}>
          <div className="mh-stat__ico" style={{ background: "#ff8f28", marginBottom: 0 }}><Users /></div>
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>{r.pesanan_selesai}</div>
            <div style={{ fontSize: 12, color: "#4b5563", marginTop: 2 }}>Pesanan Selesai</div>
          </div>
        </div>

        {/* 4. Rating Rata-Rata */}
        <div style={{ ...kartu, display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 160 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="mh-stat__ico" style={{ background: "#ff8f28", marginBottom: 0 }}><Briefcase /></div>
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>
              {Number(r.rating_rata || 0).toFixed(1)}
            </div>
            <div style={{ fontSize: 12, color: "#4b5563", marginTop: 2 }}>Rating Rata-Rata</div>
            <div style={{ fontSize: 11, color: "#ff8f28", marginTop: 3 }}>
              ★ <span style={{ color: "#6b7280" }}>{r.jumlah_ulasan} Ulasan</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Pesanan Aktif */}
      <div style={{ ...kartu, padding: 0, overflow: "hidden", minHeight: 330, marginTop: 10, boxShadow: "0 3px 5px rgba(0,0,0,.18)" }}>
        <div style={{ padding: "14px 20px", borderBottom: "1px solid #eceef2" }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#111827" }}>Pesanan Aktif</h3>
        </div>
        <div style={{ padding: "8px 20px 14px" }}>
          {pesanan_aktif.length === 0 && (
            <p style={{ margin: "10px 0", fontSize: 13, color: "#6b7280" }}>Belum ada pesanan aktif.</p>
          )}
          {pesanan_aktif.map((p, idx) => (
            <div
              key={p.id || p.kode || idx}
              style={{
                display: "grid",
                gridTemplateColumns: "95px minmax(140px, 1.2fr) minmax(110px, 1fr) 110px 85px",
                alignItems: "center",
                gap: 12,
                padding: "7px 0",
                borderBottom: idx < pesanan_aktif.length - 1 ? "1px solid #f1f3f5" : "none",
                fontSize: 13,
              }}
            >
              <span style={{ fontWeight: 700, color: "#111827" }}>{p.kode}</span>
              <span style={{ color: "#374151" }}>{p.klien}</span>
              <span style={{ color: "#6b7280" }}>{p.judul_jasa}</span>
              <div>
                <span
                  style={{
                    ...badgeStatusStyle(p.status),
                    padding: "3px 10px",
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 600,
                    display: "inline-block",
                  }}
                >
                  {p.status}
                </span>
              </div>
              <span style={{ textAlign: "right", color: "#6b7280", fontSize: 12 }}>{p.sisa_hari}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Card Ulasan Terbaru */}
      <div style={{ ...kartu, padding: 0, overflow: "hidden", minHeight: 440, boxShadow: "0 3px 5px rgba(0,0,0,.18)" }}>
        <div style={{ padding: "14px 20px", borderBottom: "1px solid #eceef2" }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#111827" }}>Ulasan Terbaru</h3>
        </div>
        <div style={{ padding: "6px 20px 10px" }}>
          {ulasan_terbaru.length === 0 && (
            <p style={{ margin: "10px 0", fontSize: 13, color: "#6b7280" }}>Belum ada ulasan.</p>
          )}
          {ulasan_terbaru.map((u, i) => (
            <div
              key={u.id || i}
              style={{
                padding: "14px 0",
                borderBottom: i < ulasan_terbaru.length - 1 ? "1px solid #f1f3f5" : "none",
                display: "flex",
                gap: 14,
                alignItems: "flex-start",
              }}
            >
              <AvatarPengulas nama={u.pemberi} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: "#111827" }}>{u.pemberi}</div>
                    <div style={{ fontSize: 11.5, color: "#9ca3af", marginTop: 1 }}>{u.waktu || "Baru saja"}</div>
                  </div>
                  <BintangOranye jumlah={u.rating} />
                </div>
                <p style={{ margin: "8px 0 6px", fontSize: 13, color: "#374151", lineHeight: 1.55 }}>
                  {u.komentar}
                </p>
                <div style={{ fontSize: 11.5, color: "#9ca3af" }}>
                  Untuk: <span style={{ color: "#6b7280", fontWeight: 500 }}>{u.untuk}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}