import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Briefcase, DollarSign, Search, ShoppingCart, Users } from "lucide-react";
import useAdminData from "./useAdminData.js";
import PembayaranModal from "./PembayaranModal.jsx";
import {
  formatRupiah,
  IKLAN_SPONSOR_AWAL,
  OPERASIONAL_BULANAN,
  PROYEKSI_BULANAN,
  RAB_MODAL_AWAL,
  RINGKASAN_RAB,
  TARIF_MONETISASI,
} from "../../utils/laporanAcuan.js";


const MAHASISWA_LIST = [
  { id: 1, nama: "Muhammad Rifky Ramadhan", nim: "183240016", prodi: "S1 Bisnis Digital", keahlian: "Web, UI/UX & Database", rating: 4.9, proyek: 18, terverifikasi: true },
  { id: 2, nama: "Anisa Dwi Safitri", nim: "183240017", prodi: "S1 Bisnis Digital", keahlian: "Desain Grafis & Branding", rating: 4.9, proyek: 15, terverifikasi: true },
  { id: 3, nama: "Freya Amelia", nim: "183240042", prodi: "S1 Bisnis Digital", keahlian: "Ilustrasi Digital", rating: 4.8, proyek: 11, terverifikasi: false },
];

const USER_UMKM_LIST = [
  { id: 1, nama: "Anisa Dwi Safitri", usaha: "matchanisa / Seblak Nisa", email: "anisadwisafitri353@gmail.com", telepon: "0852-3359-9788", pesanan: 6, status: "Aktif" },
  { id: 2, nama: "Budi Santoso", usaha: "Warnet Brando", email: "warnet.brando@gmail.com", telepon: "0812-2044-8891", pesanan: 4, status: "Aktif" },
  { id: 3, nama: "Siti Rahma", usaha: "Kopi Senja Bandung", email: "kopisenja.bdg@gmail.com", telepon: "0813-9811-2204", pesanan: 3, status: "Aktif" },
];

const JASA_KREATIF_LIST = [
  { id: "JK-01", judul: "Desain Logo Untuk brand anda", kategori: "Desain Grafis", penyedia: "Rifky", harga: 100000, prioritas: true, status: "Aktif" },
  { id: "JK-02", judul: "Ilustrasi Digital Custom untuk Berbagai Kebutuhan", kategori: "Ilustrasi", penyedia: "Freya", harga: 100000, prioritas: false, status: "Aktif" },
  { id: "JK-03", judul: "Sistem manajemen Stok", kategori: "Programming", penyedia: "Fasha", harga: 450000, prioritas: false, status: "Aktif" },
];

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

function tentukanTabDariPath(pathname) {
  const p = pathname.toLowerCase();
  if (p.includes("pesanan")) return "pesanan";
  if (p.includes("jasa")) return "jasa-kreatif";
  if (p.includes("produk")) return "produk";
  if (p.includes("mahasiswa")) return "mahasiswa";
  if (p.includes("user")) return "user";
  if (p.includes("iklan") || p.includes("sponsor")) return "iklan-sponsor";
  if (p.includes("keuangan") || p.includes("rab")) return "keuangan";
  return "dashboard";
}

export default function AdminDashboard() {
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => tentukanTabDariPath(location.pathname));
  const [bulanAktif, setBulanAktif] = useState("Nov");
  const server = useAdminData();
  const pesanan = server.pesanan.map((p) => ({
    dbId: p.id, id: `ORD-${String(p.id).padStart(3, "0")}`, klien: p.klien, mahasiswa: p.mahasiswa, jasa: p.judul_jasa,
    status: LABEL[p.status], kode: p.status, dana: p.dana, harga: Number(p.total) - Number(p.biaya_layanan), layanan: Number(p.biaya_layanan),
    metode: p.metode_pembayaran || "-", rekening: p.metode_terima === "ewallet" ? p.no_ewallet : p.no_rekening,
    dikonfirmasi: p.dana === "cair",
  }));
  const [cari, setCari] = useState("");
  const [bayar, setBayar] = useState(null); // id pesanan yang dibuka di pop-up
  const [, setMahasiswa] = useState(MAHASISWA_LIST);
  const mahasiswa = server.mahasiswa.map((m) => ({ ...m, terverifikasi: m.status_verifikasi === "terverifikasi" }));
  const [users, setUsers] = useState(USER_UMKM_LIST);
  const [mitraList, setMitraList] = useState(IKLAN_SPONSOR_AWAL);
  const [filterMitra, setFilterMitra] = useState("Semua");
  const [formMitra, setFormMitra] = useState({
    nama: "",
    tipe: "Sponsor",
    paket: "Platinum Sponsor",
    nilaiKontrak: 1500000,
    jangkauan: "5.000",
    status: "Aktif",
  });

  useEffect(() => {
    setActiveTab(tentukanTabDariPath(location.pathname));
  }, [location.pathname]);

  const dataBulan = useMemo(
    () => PROYEKSI_BULANAN.find((item) => item.bulan === bulanAktif) || PROYEKSI_BULANAN[10],
    [bulanAktif]
  );

  const pengeluaranBulan = RINGKASAN_RAB.operasionalBulanan;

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

  const mitraTersaring = useMemo(() => {
    if (filterMitra === "Semua") return mitraList;
    return mitraList.filter((m) => m.tipe === filterMitra);
  }, [mitraList, filterMitra]);

  const tambahMitra = (e) => {
    e.preventDefault();
    if (!formMitra.nama.trim()) return;
    const itemBaru = {
      id: (formMitra.tipe === "Sponsor" ? "SPN-" : "IKL-") + String(mitraList.length + 1).padStart(2, "0"),
      nama: formMitra.nama.trim(),
      tipe: formMitra.tipe,
      paket: formMitra.paket,
      tarifLabel: `${formatRupiah(formMitra.nilaiKontrak)}/periode`,
      nilaiKontrak: Number(formMitra.nilaiKontrak) || 0,
      jangkauan: formMitra.jangkauan || "1.000",
      status: formMitra.status,
      periode: "2026-11-01 s/d 2026-12-31",
    };
    setMitraList((prev) => [itemBaru, ...prev]);
    setFormMitra({ nama: "", tipe: "Sponsor", paket: "Platinum Sponsor", nilaiKontrak: 1500000, jangkauan: "5.000", status: "Aktif" });
  };

  const navItems = [
    { key: "dashboard", label: "Dashboard" },
    { key: "pesanan", label: "Pesanan" },
    { key: "jasa-kreatif", label: "Jasa Kreatif" },
    { key: "produk", label: "Produk" },
    { key: "mahasiswa", label: "Mahasiswa" },
    { key: "user", label: "User" },
    { key: "iklan-sponsor", label: "Iklan & Sponsor" },
    { key: "keuangan", label: "Keuangan" },
  ];

  return (
    <div className="dash">
      <div className="ad-head">
        <div>
          <h1 className="ad-title">{navItems.find((n) => n.key === activeTab)?.label}</h1>
          <p className="ad-sub">{activeTab === "dashboard" ? "Ringkasan aktivitas dan performa platform" : activeTab === "pesanan" ? "Kelola dan pantau semua pesanan dari klien UMKM" : "Panel administrasi Mahakarya"}</p>
        </div>
        {activeTab === "iklan-sponsor" && (
          <label className="dash-bulan">
            Bulan Proyeksi
            <select value={bulanAktif} onChange={(e) => setBulanAktif(e.target.value)}>
              {PROYEKSI_BULANAN.map((b) => <option key={b.bulan} value={b.bulan}>{b.bulan} 2026 ({b.transaksi} trx)</option>)}
            </select>
          </label>
        )}
      </div>

      {activeTab === "dashboard" && (
        <>
          <div className="dash-stats">
            {[
              [DollarSign, "Total Pendapatan", formatRupiah(dataBulan.totalPendapatan), persenNaik],
              [ShoppingCart, "Pesanan Aktif", pesanan.filter((p) => p.status !== "Selesai").length, `${pesanan.filter((p) => p.status === "Menunggu").length} menunggu`],
              [Users, "Total Mahasiswa", mahasiswa.length, `${mahasiswa.filter((m) => m.terverifikasi).length} terverifikasi`],
              [Briefcase, "Jasa Tersedia", JASA_KREATIF_LIST.length, `${new Set(JASA_KREATIF_LIST.map((j) => j.kategori)).size} kategori`],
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

      {(activeTab === "jasa-kreatif" || activeTab === "produk") && (
        <div className="ad-card p-4">
          <h5 className="mb-3 fw-bold">{activeTab === "jasa-kreatif" ? "Kelola Jasa Kreatif" : "Kelola Produk & Layanan Prioritas"}</h5>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Kode</th>
                  <th>Judul Jasa</th>
                  <th>Kategori</th>
                  <th>Mahasiswa</th>
                  <th>Tarif</th>
                  <th>Prioritas</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {JASA_KREATIF_LIST.map((j) => (
                  <tr key={j.id}>
                    <td><strong>{j.id}</strong></td>
                    <td>{j.judul}</td>
                    <td>{j.kategori}</td>
                    <td>{j.penyedia}</td>
                    <td><strong>{formatRupiah(j.harga)}</strong></td>
                    <td>{j.prioritas ? <span className="mk-badge-orange">Prioritas</span> : <span className="text-muted">Standar</span>}</td>
                    <td><span className="badge bg-success">{j.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "mahasiswa" && (
        <div className="ad-card p-4">
          <h5 className="mb-3 fw-bold">Kelola Mahasiswa (Penyedia Jasa Kreatif)</h5>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Nama</th>
                  <th>NIM</th>
                  <th>Program Studi</th>
                  <th>Keahlian</th>
                  <th>Rating</th>
                  <th>Proyek</th>
                  <th>Verifikasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {mahasiswa.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.nama}</strong></td>
                    <td>{m.nim}</td>
                    <td>{m.prodi}</td>
                    <td>{m.keahlian}</td>
                    <td>⭐ {m.rating}</td>
                    <td>{m.proyek}</td>
                    <td>
                      {m.terverifikasi ? (
                        <span className="badge bg-success">Terverifikasi</span>
                      ) : (
                        <span className="badge bg-secondary">Menunggu</span>
                      )}
                    </td>
                    <td>
                      {!m.terverifikasi && (
                        <button
                          type="button"
                          className="mk-btn-orange"
                          onClick={() => setMahasiswa((prev) => prev.map((x) => (x.id === m.id ? { ...x, terverifikasi: true } : x)))}
                        >
                          Verifikasi
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "user" && (
        <div className="ad-card p-4">
          <h5 className="mb-3 fw-bold">Kelola User (Akun UMKM)</h5>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Nama</th>
                  <th>Nama UMKM</th>
                  <th>Email</th>
                  <th>No. Telepon</th>
                  <th>Pesanan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.nama}</strong></td>
                    <td>{u.usaha}</td>
                    <td>{u.email}</td>
                    <td>{u.telepon}</td>
                    <td>{u.pesanan}</td>
                    <td><span className="badge bg-success">{u.status}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setUsers((prev) => prev.filter((x) => x.id !== u.id))}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "iklan-sponsor" && (
        <div className="ad-card p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h5 className="mb-1 fw-bold">Kelola Iklan & Sponsor</h5>
              <p className="mk-subtitle">
                Proyeksi {dataBulan.bulan}: Iklan <strong>{formatRupiah(dataBulan.iklan)}</strong> + Sponsor <strong>{formatRupiah(dataBulan.sponsor)}</strong> • Tarif Iklan Kecil {formatRupiah(TARIF_MONETISASI.iklanKecilPerHari)}/hari, Iklan Besar {formatRupiah(TARIF_MONETISASI.iklanBesarPerMinggu)}/minggu
              </p>
            </div>
            <div className="d-flex gap-2">
              {["Semua", "Sponsor", "Iklan"].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={filterMitra === t ? "mk-btn-orange" : "mk-btn-outline"}
                  onClick={() => setFilterMitra(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={tambahMitra} className="row g-2 p-3 mb-4 rounded-3" style={{ background: "#fff7ed", border: "1px solid #fed7aa" }}>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Nama Sponsor / Kampanye Iklan"
                value={formMitra.nama}
                onChange={(e) => setFormMitra({ ...formMitra, nama: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={formMitra.tipe}
                onChange={(e) => setFormMitra({ ...formMitra, tipe: e.target.value })}
              >
                <option value="Sponsor">Sponsor</option>
                <option value="Iklan">Iklan</option>
              </select>
            </div>
            <div className="col-md-3">
              <select
                className="form-select form-select-sm"
                value={formMitra.paket}
                onChange={(e) => setFormMitra({ ...formMitra, paket: e.target.value })}
              >
                <option value="Platinum Sponsor">Platinum Sponsor (Rp1.500.000/bln)</option>
                <option value="Gold Sponsor">Gold Sponsor (Rp3.000.000/bln)</option>
                <option value="Iklan Besar (Mingguan)">Iklan Besar (Rp500.000/minggu)</option>
                <option value="Iklan Kecil (Harian)">Iklan Kecil (Rp50.000/hari)</option>
              </select>
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control form-control-sm"
                placeholder="Nilai Kontrak"
                value={formMitra.nilaiKontrak}
                onChange={(e) => setFormMitra({ ...formMitra, nilaiKontrak: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="mk-btn-orange w-100">+ Tambah</button>
            </div>
          </form>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Nama</th>
                  <th>Tipe</th>
                  <th>Paket</th>
                  <th>Nilai</th>
                  <th>Jangkauan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {mitraTersaring.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.id}</strong></td>
                    <td>{m.nama}</td>
                    <td>{m.tipe}</td>
                    <td>{m.paket}</td>
                    <td><strong>{formatRupiah(m.nilaiKontrak)}</strong></td>
                    <td>{m.jangkauan}</td>
                    <td><span className={`badge ${m.status === "Aktif" ? "bg-success" : "bg-warning text-dark"}`}>{m.status}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setMitraList((prev) => prev.filter((x) => x.id !== m.id))}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "keuangan" && (
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="ad-card p-4 h-100">
              <h5 className="mb-3 fw-bold">RAB Modal Awal ({formatRupiah(RINGKASAN_RAB.modalAwal)})</h5>
              <div className="table-responsive">
                <table className="table table-sm table-striped align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Kegiatan</th>
                      <th>Barang / Jasa</th>
                      <th>Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RAB_MODAL_AWAL.map((row) => (
                      <tr key={row.no}>
                        <td>{row.kegiatan}</td>
                        <td>{row.barangJasa}</td>
                        <td><strong>{formatRupiah(row.jumlah)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="ad-card p-4 h-100">
              <h5 className="mb-3 fw-bold">Biaya Operasional Bulanan ({formatRupiah(pengeluaranBulan)})</h5>
              <div className="table-responsive">
                <table className="table table-sm table-striped align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Kegiatan</th>
                      <th>Item</th>
                      <th>Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {OPERASIONAL_BULANAN.map((op, idx) => (
                      <tr key={idx}>
                        <td>{op.kegiatan}</td>
                        <td>{op.item}</td>
                        <td><strong>{formatRupiah(op.jumlah)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="alert mt-3 mb-0 small" style={{ background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412" }}>
                <strong>Payback Period & BEP:</strong> Modal awal {formatRupiah(RINGKASAN_RAB.modalAwal)} kembali pada bulan ke-{RINGKASAN_RAB.bepBulanKe} ({RINGKASAN_RAB.paybackPeriodLabel}).
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}