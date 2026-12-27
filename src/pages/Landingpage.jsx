import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import Header from "../components/Header";
import Footer from "../components/Footer";
import SyaratModal from "../components/SyaratModal";
import OrderModal from "../components/OrderModal";
import { asset } from "../utils/asset";
import { getUser } from "../utils/auth";
import { http, pesanError, rupiah, urlFile } from "../utils/api";
import { KARTU_LISA } from "../utils/profilcontoh.js";
import "./landingpage.css";

// Ikon tab kategori (dicocokkan lewat kata kunci nama kategori)
const ikonKategori = (nama) => {
  const n = nama.toLowerCase();
  if (n.includes("desain")) return { ikon: "palette.svg", warna: "#3f49b4" };
  if (n.includes("marketing")) return { ikon: "bullhorn.svg", warna: "#ff8d28" };
  if (n.includes("foto") || n.includes("video")) return { ikon: "camera.svg", warna: "#8800ff" };
  if (n.includes("program") || n.includes("web")) return { ikon: "code.svg", warna: "#26bd47" };
  if (n.includes("ilustrasi")) return { ikon: "pen.svg", warna: "#d71d20" };
  if (n.includes("tulis") || n.includes("nulis")) return { ikon: "score-sheets.svg", warna: "#3f49b4" };
  return { ikon: null, warna: "#3f49b4" };
};

const bersihkanHtml = (h) =>
  (h || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

// Susunan kartu sesuai frame Figma "kategori-semua": urutan kategori, gambar kartu, dan foto lingkaran.
// Gambar dari assets hanya dipakai jika mahasiswa belum mengunggah foto sendiri.
const TAMPILAN = [
  { cocok: /desain/i, gambar: ["rectangle-32.png", "rectangle-31.png"], wajah: ["ellipse-9.png", "ellipse-8.png"] },
  { cocok: /marketing/i, gambar: ["rectangle-30.png"], wajah: ["ellipse-7.png"] },
  { cocok: /foto|video/i, gambar: ["rectangle-29.png"], wajah: ["ellipse-6.png"] },
  { cocok: /program|web/i, gambar: ["rectangle-28.png"], wajah: ["ellipse-5.png"] },
  { cocok: /ilustrasi/i, gambar: ["rectangle-27.png"], wajah: ["ellipse-4.png"] },
  { cocok: /nulis|tulis/i, gambar: ["rectangle-26.png"], wajah: ["ellipse-3.png"] },
];
const urutanKategori = (p) => {
  const i = TAMPILAN.findIndex((t) => t.cocok.test(p.nama_kategori || ""));
  return i < 0 ? TAMPILAN.length : i;
};
// Urut: kategori → prioritas → jasa terlama
const urutkanJasa = (daftar) =>
  [...daftar].sort(
    (a, b) =>
      urutanKategori(a) - urutanKategori(b) ||
      Number(b.is_prioritas) - Number(a.is_prioritas) ||
      Number(a.id) - Number(b.id)
  );
// Beri tiap jasa gambar & wajah bawaan; tetap sama saat tab kategori atau pencarian berubah
const beriTampilan = (daftar) => {
  const hitung = {};
  return urutkanJasa(daftar).map((p) => {
    const i = urutanKategori(p);
    const t = TAMPILAN[i] || TAMPILAN[0];
    const n = (hitung[i] = (hitung[i] ?? -1) + 1);
    return { ...p, gambarBawaan: asset(t.gambar[n % t.gambar.length]), wajahBawaan: asset(t.wajah[n % t.wajah.length]) };
  });
};

const LANGKAH = [
  ["1", "Pilih jasa", "Telusuri jasa kreatif dari mahasiswa berbakat sesuai kebutuhan usaha Anda."],
  ["2", "Pesan & jelaskan kebutuhan", "Isi detail kebutuhan, lihat estimasi waktu dan total biaya sebelum membayar."],
  ["3", "Bayar dengan aman", "Pembayaran lewat Midtrans. Dana ditahan hingga pekerjaan dinyatakan selesai."],
  ["4", "Terima hasil & beri ulasan", "Pantau pesanan, chat dengan mahasiswa, lalu beri ulasan setelah selesai."],
];

// Gambar: coba foto unggahan dulu; jika kosong atau gagal dimuat, pakai gambar dari assets
function Gambar({ unggahan, bawaan, className }) {
  const [rusak, setRusak] = useState(false);
  return (
    <img className={className} src={unggahan && !rusak ? urlFile(unggahan) : bawaan} alt="" loading="lazy" onError={() => setRusak(true)} />
  );
}

function Landingpage() {
  const navigate = useNavigate();
  const lokasi = useLocation();

  const [produk, setProduk] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [aktif, setAktif] = useState("all");
  const [cari, setCari] = useState("");
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");
  const [pilih, setPilih] = useState(null); // jasa yang sedang dipesan (pop-up pemesanan)
  // Syarat & Ketentuan dari tautan footer (pop-up setelah login diatur SyaratSetelahLogin)
  const [syarat, setSyarat] = useState(false);

  // Ambil jasa & kategori dari database
  useEffect(() => {
    Promise.all([http.get("/get_produk.php", { params: { status: "aktif" } }), http.get("/get_kategori.php")])
      .then(([p, k]) => {
        // Lisa belum punya jasa di database: tambahkan kartu contoh
        setProduk(beriTampilan(p.data.some((x) => x.penjual === "Lisa") ? p.data : [...p.data, KARTU_LISA]));
        setKategori([...k.data].reverse().map((x) => x.nama_kategori));
      })
      .catch((e) => setGalat(pesanError(e, "Gagal memuat jasa.")))
      .finally(() => setMemuat(false));
  }, []);

  // Tautan seperti /beranda#tentang menggulir ke bagian yang dituju
  useEffect(() => {
    if (!lokasi.hash) return;
    const t = setTimeout(() => document.getElementById(lokasi.hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 80);
    return () => clearTimeout(t);
  }, [lokasi.key, memuat]);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return produk.filter(
      (p) =>
        (aktif === "all" || p.nama_kategori === aktif) &&
        (!q || `${p.nama_produk} ${bersihkanHtml(p.deskripsi)} ${p.penjual || ""}`.toLowerCase().includes(q))
    );
  }, [produk, aktif, cari]);

  const pilihKategori = (k) => {
    setAktif(k);
    document.getElementById("kategori")?.scrollIntoView({ behavior: "smooth" });
  };

  // Tombol "Pesan": harus login sebagai UMKM
  const pesan = async (p) => {
    if (p.contoh) {
      Swal.fire({ icon: "info", title: "Jasa contoh", text: "Jasa ini belum ada di database, jadi belum bisa dipesan.", confirmButtonColor: "#ff8d28" });
      return;
    }
    const user = getUser();
    if (!user) {
      const r = await Swal.fire({
        icon: "info", title: "Masuk dulu ya", text: "Silakan login sebagai UMKM untuk memesan jasa.",
        showCancelButton: true, confirmButtonText: "Ke halaman login", cancelButtonText: "Nanti", confirmButtonColor: "#ff8d28",
      });
      if (r.isConfirmed) navigate("/", { state: { dari: "/beranda" } });
      return;
    }
    if (user.role !== "umkm") {
      Swal.fire({ icon: "info", title: "Khusus UMKM", text: "Hanya akun UMKM yang dapat memesan jasa.", confirmButtonColor: "#ff8d28" });
      return;
    }
    setPilih(p);
  };

  return (
    <div className="mk">
      <Header cari={cari} setCari={setCari} />

      {/* Banner iklan */}
      <section className="mk-ads">
        <img className="mk-ads__a" src={asset("iklan-1.png")} alt="" />
        <img className="mk-ads__b" src={asset("image-8.png")} alt="" />
        <div className="mk-ads__c">
          <img src={asset("iklan-2.png")} alt="" />
          <img src={asset("iklan-3.png")} alt="" />
        </div>
      </section>

      {/* Hero */}
      <section className="mk-hero">
        <h1>Temukan Talenta Kreatif<br />Mahasiswa Terbaik</h1>
        <p>Marketplace terpercaya yang menghubungkan mahasiswa berbakat dengan klien yang membutuhkan jasa kreatif berkualitas dengan harga terjangkau.</p>
        <a className="mk-btn" href="#kategori" onClick={(e) => { e.preventDefault(); pilihKategori("all"); }}>Jelajahi Jasa</a>
      </section>

      {/* Tab kategori */}
      <nav className="mk-tabs" id="kategori">
        <button className={`mk-tab mk-tab--all ${aktif === "all" ? "is-active" : ""}`} onClick={() => setAktif("all")}>Semua</button>
        {kategori.map((k) => {
          const { ikon, warna } = ikonKategori(k);
          return (
            <button key={k} className={`mk-tab ${aktif === k ? "is-active" : ""}`} onClick={() => setAktif(k)}>
              <span className="mk-tab__icon" style={{ background: warna }}>
                {ikon ? <img src={asset(ikon)} alt="" /> : k.charAt(0)}
              </span>
              {k}
            </button>
          );
        })}
      </nav>

      {/* Daftar jasa (dari database) */}
      <main className="mk-services" id="layanan">
        <h2>Semua Jasa Kreatif</h2>

        {memuat && <p className="mk-empty">Memuat jasa...</p>}
        {galat && <p className="mk-empty" style={{ color: "#c92a2a" }}>{galat}</p>}

        <div className="mk-grid">
          {tampil.map((p) => (
            <article className="mk-card" key={p.id}>
              <div className="mk-card__cover">
                <Gambar unggahan={p.foto || p.foto_portofolio} bawaan={p.gambarBawaan} />
              </div>
              {Number(p.is_prioritas) === 1 && <span className="mk-badge">Prioritas</span>}

              <div className="mk-card__body">
                {p.id_mahasiswa ? (
                  <Link className="mk-seller" to={`/penyedia/${p.id_mahasiswa}`} title="Lihat profil mahasiswa">
                    <Gambar className="mk-seller__foto" unggahan={p.foto_penjual} bawaan={p.wajahBawaan} />
                    <div><b>{p.penjual}</b><small>{p.kampus}</small></div>
                  </Link>
                ) : (
                  <div className="mk-seller">
                    <Gambar className="mk-seller__foto" bawaan={p.wajahBawaan} />
                    <div><b>Admin Mahakarya</b></div>
                  </div>
                )}
                <h3>{p.nama_produk}</h3>
                <p className="mk-desc">{bersihkanHtml(p.deskripsi)}</p>
              </div>

              <div className="mk-card__foot">
                <div className="mk-rating">
                  {Number(p.rating) > 0 ? (
                    <><img src={asset("star.svg")} alt="" /><b>{p.rating}</b><span>({p.ulasan})</span></>
                  ) : (
                    <span>Belum ada ulasan</span>
                  )}
                </div>
                <hr />
                <div className="mk-card__row">
                  <div>
                    <small>Mulai dari</small>
                    <strong>{rupiah(p.harga)}</strong>
                  </div>
                  <button onClick={() => pesan(p)}>Pesan</button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {!memuat && !galat && tampil.length === 0 && <p className="mk-empty">Belum ada jasa yang cocok.</p>}
      </main>

      {/* Tentang */}
      <section className="mk-about" id="tentang">
        <h2>Tentang Mahakarya</h2>
        <p>
          Mahakarya adalah platform marketplace untuk mahasiswa Indonesia menyalurkan jasa kreatif mereka kepada UMKM —
          dari desain logo, konten media sosial, fotografi, hingga pembuatan website — dengan harga terjangkau dan proses yang aman.
        </p>
        <div className="mk-about__steps">
          {LANGKAH.map(([no, judul, isi]) => (
            <div className="mk-about__step" key={no}>
              <span>{no}</span>
              <h4>{judul}</h4>
              <p>{isi}</p>
            </div>
          ))}
        </div>
        <div className="mk-about__cta">
          <a className="mk-btn mk-btn--sm" href="#kategori" onClick={(e) => { e.preventDefault(); pilihKategori("all"); }}>Jelajahi Jasa</a>
          <Link className="mk-btn mk-btn--sm mk-btn--line" to="/daftar-mahasiswa">Daftar sebagai Mahasiswa</Link>
        </div>
      </section>

      <Footer kategori={kategori} onBukaSyarat={() => setSyarat(true)} onPilihKategori={pilihKategori} />
      <SyaratModal buka={syarat} tutup={() => setSyarat(false)} />
      {pilih && <OrderModal jasa={pilih} onClose={() => setPilih(null)} />}
    </div>
  );
}

export default Landingpage;