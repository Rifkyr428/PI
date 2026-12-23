import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  formatRupiah,
  IKLAN_SPONSOR_AWAL,
  OPERASIONAL_BULANAN,
  PROYEKSI_BULANAN,
  RAB_MODAL_AWAL,
  RINGKASAN_RAB,
  TARIF_MONETISASI,
} from "../../utils/laporanAcuan.js";

const PESANAN_ADMIN = [
  { id: "ORD-001", klien: "Warung Seblak Nisa", jasa: "Desain Logo Untuk Brand Anda", mahasiswa: "Muhammad Rifky Ramadhan", status: "Sedang Dikerjakan", harga: 100000, layanan: 5000, metode: "QRIS" },
  { id: "ORD-002", klien: "Warnet Brando", jasa: "Desain Logo & Banner Promo", mahasiswa: "Anisa Dwi Safitri", status: "Selesai", harga: 100000, layanan: 5000, metode: "Transfer BRI" },
  { id: "ORD-003", klien: "Kopi Senja Bandung", jasa: "Social Media Management", mahasiswa: "Raisa Putri", status: "Menunggu", harga: 200000, layanan: 5000, metode: "GoPay" },
];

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
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(() => tentukanTabDariPath(location.pathname));
  const [bulanAktif, setBulanAktif] = useState("Nov");
  const [pesanan, setPesanan] = useState(PESANAN_ADMIN);
  const [mahasiswa, setMahasiswa] = useState(MAHASISWA_LIST);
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

  const pilihTab = (tabKey) => {
    setActiveTab(tabKey);
    const routeMap = {
      dashboard: "/admin/dashboard",
      pesanan: "/admin/pesanan",
      "jasa-kreatif": "/admin/jasa-kreatif",
      produk: "/admin/produk",
      mahasiswa: "/admin/mahasiswa",
      user: "/admin/user",
      "iklan-sponsor": "/admin/iklan-sponsor",
      keuangan: "/admin/keuangan",
    };
    const targetRoute = routeMap[tabKey];
    if (targetRoute && location.pathname !== targetRoute && location.pathname.startsWith("/admin")) {
      navigate(targetRoute, { replace: false });
    }
  };

  const dataBulan = useMemo(
    () => PROYEKSI_BULANAN.find((item) => item.bulan === bulanAktif) || PROYEKSI_BULANAN[10],
    [bulanAktif]
  );

  const pengeluaranBulan = RINGKASAN_RAB.operasionalBulanan;
  const labaBersihBulan = dataBulan.totalPendapatan - pengeluaranBulan;
  const marginPersen = ((labaBersihBulan / dataBulan.totalPendapatan) * 100).toFixed(2);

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
    <div className="mk-page">
      <div className="mk-header">
        <div>
          <h1 className="mk-title">Dashboard Admin Mahakarya</h1>
          <p className="mk-subtitle">
            Kontrol penuh platform, pengguna, iklan & sponsor, serta keuangan & RAB • BEP: <strong>{RINGKASAN_RAB.paybackPeriodLabel}</strong>
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted fw-semibold">Bulan Proyeksi:</span>
          <select
            className="form-select form-select-sm"
            style={{ width: "155px", borderRadius: "10px" }}
            value={bulanAktif}
            onChange={(e) => setBulanAktif(e.target.value)}
          >
            {PROYEKSI_BULANAN.map((b) => (
              <option key={b.bulan} value={b.bulan}>
                {b.bulan} 2026 ({b.transaksi} trx)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tab navigasi internal agar selalu dapat dibuka baik lewat URL maupun klik tab */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            className={activeTab === item.key ? "mk-btn-orange" : "mk-btn-outline"}
            onClick={() => pilihTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Kartu KPI Utama (Selaras dengan Keuangan & RAB) */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="mk-card p-3 h-100">
            <div className="small text-muted">Total Pendapatan ({dataBulan.bulan})</div>
            <div className="fs-4 fw-bold text-success mt-1">{formatRupiah(dataBulan.totalPendapatan)}</div>
            <div className="small text-muted mt-1">
              Komisi {TARIF_MONETISASI.komisiPersen}%: {formatRupiah(dataBulan.komisi)} • Layanan: {formatRupiah(dataBulan.biayaLayanan)}
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="mk-card p-3 h-100">
            <div className="small text-muted">Pengeluaran Operasional / Bulan</div>
            <div className="fs-4 fw-bold text-danger mt-1">{formatRupiah(pengeluaranBulan)}</div>
            <div className="small text-muted mt-1">Modal Awal RAB: {formatRupiah(RINGKASAN_RAB.modalAwal)}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="mk-card p-3 h-100">
            <div className="small text-muted">Laba Bersih ({dataBulan.bulan})</div>
            <div className="fs-4 fw-bold" style={{ color: "#ea580c" }}>{formatRupiah(labaBersihBulan)}</div>
            <div className="small text-muted mt-1">Margin: {marginPersen}% • Akumulasi: {formatRupiah(dataBulan.akumulasiLaba)}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="mk-card p-3 h-100">
            <div className="small text-muted">Iklan Homepage + Sponsor</div>
            <div className="fs-4 fw-bold text-primary mt-1">{formatRupiah(dataBulan.iklan + dataBulan.sponsor)}</div>
            <div className="small text-muted mt-1">
              Iklan: {formatRupiah(dataBulan.iklan)} • Sponsor: {formatRupiah(dataBulan.sponsor)}
            </div>
          </div>
        </div>
      </div>

      {activeTab === "dashboard" && (
        <div className="mk-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0 fw-bold">Proyeksi Pendapatan, Operasional & Laba Bersih (Jan–Des)</h5>
            <span className="mk-badge-orange">Total Laba 12 Bln: {formatRupiah(RINGKASAN_RAB.totalLabaBersih12Bulan)}</span>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Bulan</th>
                  <th>Transaksi</th>
                  <th>Komisi (10%)</th>
                  <th>Layanan (Rp5rb)</th>
                  <th>Prioritas</th>
                  <th>Iklan</th>
                  <th>Sponsor</th>
                  <th>Pendapatan</th>
                  <th>Operasional</th>
                  <th>Laba Bersih</th>
                </tr>
              </thead>
              <tbody>
                {PROYEKSI_BULANAN.map((r) => (
                  <tr key={r.bulan} className={r.bulan === bulanAktif ? "table-warning" : ""}>
                    <td><strong>{r.bulan}</strong></td>
                    <td>{r.transaksi}</td>
                    <td>{formatRupiah(r.komisi)}</td>
                    <td>{formatRupiah(r.biayaLayanan)}</td>
                    <td>{formatRupiah(r.prioritas)}</td>
                    <td>{formatRupiah(r.iklan)}</td>
                    <td>{formatRupiah(r.sponsor)}</td>
                    <td><strong>{formatRupiah(r.totalPendapatan)}</strong></td>
                    <td>{formatRupiah(r.biayaOperasional)}</td>
                    <td className="text-success fw-bold">{formatRupiah(r.labaBersih)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "pesanan" && (
        <div className="mk-card p-4">
          <h5 className="mb-3 fw-bold">Monitoring Pesanan Platform</h5>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>UMKM Klien</th>
                  <th>Jasa Kreatif</th>
                  <th>Mahasiswa</th>
                  <th>Harga Jasa</th>
                  <th>Komisi (10%)</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pesanan.map((p) => {
                  const komisi = Math.round((p.harga * TARIF_MONETISASI.komisiPersen) / 100);
                  return (
                    <tr key={p.id}>
                      <td><strong>{p.id}</strong></td>
                      <td>{p.klien}</td>
                      <td>{p.jasa}</td>
                      <td>{p.mahasiswa}</td>
                      <td>{formatRupiah(p.harga)}</td>
                      <td className="text-success fw-semibold">{formatRupiah(komisi)}</td>
                      <td><span className="mk-badge-orange">{p.status}</span></td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => setPesanan((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: "Selesai" } : x)))}
                        >
                          Selesaikan
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === "jasa-kreatif" || activeTab === "produk") && (
        <div className="mk-card p-4">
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
        <div className="mk-card p-4">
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
        <div className="mk-card p-4">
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
        <div className="mk-card p-4">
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
            <div className="mk-card p-4 h-100">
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
            <div className="mk-card p-4 h-100">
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
