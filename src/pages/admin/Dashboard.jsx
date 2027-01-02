import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Briefcase, DollarSign, Search, ShoppingCart, Users } from "lucide-react";
import useAdminData from "./useAdminData.js";
import PembayaranModal from "./PembayaranModal.jsx";
import { formatRupiah, PROYEKSI_BULANAN } from "../../utils/laporanAcuan.js";
import { http } from "../../utils/api";


const LABEL = { pending: "Belum Dibayar", waiting: "Menunggu", in_progress: "Sedang Dikerjakan", review: "Terkirim", revision: "Revisi", completed: "Selesai", cancelled: "Batal" };
const PIL = { "Sedang Dikerjakan": "pill--prog", Selesai: "pill--done", Menunggu: "pill--pend" };

function Grafik({ judul, data, label, langkah, kecil }) {
  const tertinggi = Math.max(0, ...data.map((d) => d[1]));
  const maks = Math.max(1, Math.ceil((kecil ? tertinggi + 1 : tertinggi) / langkah)) * langkah; // grafik kecil diberi ruang di atas
  const sumbu = Array.from({ length: maks / langkah + 1 }, (_, i) => i * langkah);
  return (
    <div className={`dash-panel ${kecil ? "dash-panel--sm" : "dash-panel--wide"}`}>
      <h3>{judul}</h3>
      <div className="chart">
        <div className="chart__y">{sumbu.map((v) => <span key={v}>{label(v)}</span>)}</div>
        <div className="chart__plot">
          {sumbu.slice(1).map((v) => <span key={v} className="chart__grid" style={{ bottom: `${(v / maks) * 100}%` }} />)}
          {data.map(([nama, nilai]) => (
            <div className="chart__col" key={nama} tabIndex={0} aria-label={`${nama}: ${kecil ? `${nilai} pesanan` : formatRupiah(nilai)}`}>
              <div className="chart__bar" style={{ height: `${(nilai / maks) * 100}%` }} data-tip={kecil ? `${nilai} pesanan` : formatRupiah(nilai)} />
              <span className="chart__x">{nama}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const location = useLocation();

  const activeTab = location.pathname.includes("pesanan") ? "pesanan" : "dashboard";
  const bulanAktif = "Nov"; // bulan acuan laporan
  const server = useAdminData();
  const pesanan = server.pesanan.map((p) => ({
    dbId: p.id, id: `ORD-${String(p.id).padStart(3, "0")}`, klien: p.klien, mahasiswa: p.mahasiswa, jasa: p.judul_jasa,
    status: LABEL[p.status], kode: p.status, dana: p.dana, harga: Number(p.total) - Number(p.biaya_layanan), layanan: Number(p.biaya_layanan),
    metode: p.metode_pembayaran || "-", rekening: p.metode_terima === "ewallet" ? p.no_ewallet : p.no_rekening,
    dikonfirmasi: p.dana === "cair",
  }));
  const [cari, setCari] = useState("");
  const [bayar, setBayar] = useState(null); // id pesanan yang dibuka di pop-up
  const [jasa, setJasa] = useState([]); // jasa aktif dari database
  useEffect(() => {
    http.get("/get_produk.php", { params: { status: "aktif" } }).then((r) => setJasa(r.data)).catch(() => {});
  }, []);
  const mahasiswa = server.mahasiswa.map((m) => ({ ...m, terverifikasi: m.status_verifikasi === "terverifikasi" }));

  const dataBulan = useMemo(
    () => PROYEKSI_BULANAN.find((item) => item.bulan === bulanAktif) || PROYEKSI_BULANAN[10],
    [bulanAktif]
  );

  // 6 bulan sampai bulan terpilih (paling awal Jan–Jun)
  const indeks = PROYEKSI_BULANAN.indexOf(dataBulan);
  const akhir = Math.max(indeks, 5);
  const tren = PROYEKSI_BULANAN.slice(akhir - 5, akhir + 1).map((b) => [b.bulan, b.totalPendapatan]);
  const lalu = PROYEKSI_BULANAN[indeks - 1];
  const naik = lalu ? ((dataBulan.totalPendapatan - lalu.totalPendapatan) / lalu.totalPendapatan) * 100 : 0;
  const persenNaik = lalu ? `${naik >= 0 ? "+" : ""}${naik.toFixed(1)}%` : "";
  // Dihitung dari daftar pesanan
  const populer = Object.entries(pesanan.reduce((h, p) => ({ ...h, [p.jasa]: (h[p.jasa] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const pesananTampil = pesanan.filter((p) =>
    [p.id, p.klien, p.jasa, p.mahasiswa, p.status].join(" ").toLowerCase().includes(cari.trim().toLowerCase())
  );

  return (
    <div className="dash">
      <div className="ad-head">
        <div>
          <h1 className="ad-title">{activeTab === "pesanan" ? "Pesanan" : "Dashboard"}</h1>
          <p className="ad-sub">{activeTab === "pesanan" ? "Kelola dan pantau semua pesanan dari klien UMKM" : "Ringkasan aktivitas dan performa platform"}</p>
        </div>
      </div>

      {activeTab === "dashboard" && (
        <>
          <div className="dash-stats">
            {[
              [DollarSign, "Total Pendapatan", formatRupiah(dataBulan.totalPendapatan), persenNaik],
              [ShoppingCart, "Pesanan Aktif", pesanan.filter((p) => p.kode !== "completed" && p.kode !== "cancelled").length, `${pesanan.filter((p) => p.status === "Menunggu").length} menunggu`],
              [Users, "Total Mahasiswa", mahasiswa.length, `${mahasiswa.filter((m) => m.terverifikasi).length} terverifikasi`],
              [Briefcase, "Jasa Tersedia", jasa.length, `${new Set(jasa.map((j) => j.id_kategori)).size} kategori`],
            ].map(([Ikon, label, nilai, ket]) => (
              <div className="dash-stat" key={label}>
                <div className="dash-stat__top">
                  <span className="dash-stat__icon"><Ikon size={15} /></span>
                  <span className="dash-stat__note">{ket}</span>
                </div>
                <small>{label}</small>
                <strong>{nilai}</strong>
              </div>
            ))}
          </div>

          <div className="dash-kolom">
            <Grafik judul="Tren Keuangan Bulanan" data={tren} label={(v) => `${v / 1000000}jt`} langkah={6000000} />
            <Grafik judul="Jasa Populer" data={populer} label={(v) => v} langkah={1} kecil />
          </div>

          <div className="dash-orders">
            <table>
              <thead>
                <tr><th>ID Pesanan</th><th>Klien</th><th>Jasa</th><th>Mahasiswa</th><th>Status</th><th>Nilai</th><th>Transfer</th></tr>
              </thead>
              <tbody>
                {pesanan.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td><td>{p.klien}</td><td>{p.jasa}</td><td>{p.mahasiswa}</td>
                    <td><span className={`pill ${PIL[p.status] || "pill--rev"}`}>{p.status}</span></td>
                    <td>{formatRupiah(p.harga + p.layanan)}</td>
                    <td style={{ color: p.metode === "GoPay" ? "#1a8f45" : p.metode.includes("BRI") ? "#3b3bb5" : "#000" }}>{p.metode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === "pesanan" && (
        <>
          <div className="psn-cari">
            <label>
              <Search size={20} />
              <input type="search" aria-label="Cari pesanan" value={cari} onChange={(e) => setCari(e.target.value)} />
            </label>
          </div>

          <div className="dash-orders psn-tabel">
            <table>
              <thead>
                <tr><th>ID Pesanan</th><th>Klien</th><th>Jasa</th><th>Mahasiswa</th><th>Status</th><th>Nilai</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {pesananTampil.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td><td>{p.klien}</td><td>{p.jasa}</td><td>{p.mahasiswa}</td>
                    <td><span className={`pill ${PIL[p.status] || "pill--rev"}`}>{p.status}</span></td>
                    <td>{formatRupiah(p.harga + p.layanan)}</td>
                    <td>
                      {p.kode === "pending" ? (
                        <button type="button" className="psn-btn" onClick={async () => {
                          if (!window.confirm(`Sudah menerima pembayaran ${p.id} sebesar ${formatRupiah(p.harga + p.layanan)}?`)) return;
                          const pesan = await server.aksi("bayar", p.dbId);
                          if (pesan) alert(pesan);
                        }}>Konfirmasi Bayar</button>
                      ) : p.dana ? (
                        <button type="button" className={`psn-btn ${p.dikonfirmasi ? "is-ok" : ""}`} onClick={() => setBayar(p.id)}>
                          {p.dikonfirmasi ? "Dikonfirmasi" : "Konfirmasi"}
                        </button>
                      ) : "-"}
                    </td>
                  </tr>
                ))}
                {pesananTampil.length === 0 && <tr><td colSpan={7}>Pesanan tidak ditemukan.</td></tr>}
              </tbody>
            </table>
          </div>

          {server.galat && <p role="alert">{server.galat}</p>}
          {bayar && (
            <PembayaranModal
              pesanan={pesanan.find((p) => p.id === bayar)}
              onKonfirmasi={() => server.aksi("cair", pesanan.find((p) => p.id === bayar).dbId)}
              onTutup={() => setBayar(null)}
            />
          )}
        </>
      )}

    </div>
  );
}