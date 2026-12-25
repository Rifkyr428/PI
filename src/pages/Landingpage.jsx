import { useEffect, useMemo, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import Header from "../components/Header";
import Footer from "../components/Footer";
import SyaratModal from "../components/SyaratModal";
import OrderModal from "../components/OrderModal";
import { Avatar } from "../components/ui.jsx";
import { asset } from "../utils/asset";
import { getUser } from "../utils/auth";
import { http, pesanError, rupiah, urlFile } from "../utils/api";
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

const bersihkanHtml = (h) => (h || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const KUNCI_SYARAT = "mahakarya_syarat_ok";

const LANGKAH = [
  ["1", "Pilih jasa", "Telusuri jasa kreatif dari mahasiswa berbakat sesuai kebutuhan usaha Anda."],
  ["2", "Pesan & jelaskan kebutuhan", "Isi detail kebutuhan, lihat estimasi waktu dan total biaya sebelum membayar."],
  ["3", "Bayar dengan aman", "Pembayaran lewat Midtrans. Dana ditahan hingga pekerjaan dinyatakan selesai."],
  ["4", "Terima hasil & beri ulasan", "Pantau pesanan, chat dengan mahasiswa, lalu beri ulasan setelah selesai."],
];

// Gambar bawaan dari src/assets untuk jasa yang belum punya foto
const gambarKategori = (nama, id) => {
  const n = (nama || "").toLowerCase();
  let pilihan = [];
  if (n.includes("desain")) pilihan = ["rectangle-32.png", "rectangle-31.png"];
  else if (n.includes("marketing")) pilihan = ["rectangle-30.png"];
  else if (n.includes("foto") || n.includes("video")) pilihan = ["rectangle-29.png"];
  else if (n.includes("program") || n.includes("web")) pilihan = ["rectangle-28.png"];
  else if (n.includes("ilustrasi")) pilihan = ["rectangle-27.png"];
  else if (n.includes("tulis") || n.includes("nulis")) pilihan = ["rectangle-26.png"];
  return pilihan.length ? asset(pilihan[Number(id) % pilihan.length]) : "";
};

// Gambar kartu jasa: foto jasa / portofolio → gambar kategori dari assets → placeholder
function Cover({ src, label, id }) {
  const [rusak, setRusak] = useState(false);
  const gambar = src && !rusak ? urlFile(src) : gambarKategori(label, id);
  if (!gambar) {
    return (
      <div className="mk-card__cover mk-card__cover--ph">
        <span><ImageIcon size={30} /><small>{label || "Jasa Kreatif"}</small></span>
      </div>
    );
  }
  return (
    <div className="mk-card__cover">
      <img src={gambar} alt="" loading="lazy" onError={() => setRusak(true)} />
    </div>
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
  // Syarat & Ketentuan tampil sekali saja (sampai pengguna menekan "Lanjutkan")
  const [syarat, setSyarat] = useState(() => !localStorage.getItem(KUNCI_SYARAT));

  // Ambil jasa & kategori dari database
  useEffect(() => {
    Promise.all([http.get("/get_produk.php", { params: { status: "aktif" } }), http.get("/get_kategori.php")])
      .then(([p, k]) => {
        setProduk(p.data);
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

  const tutupSyarat = () => {
    localStorage.setItem(KUNCI_SYARAT, "1");
    setSyarat(false);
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
              <Cover src={p.foto || p.foto_portofolio} label={p.nama_kategori} id={p.id} />
              {Number(p.is_prioritas) === 1 && <span className="mk-badge">Prioritas</span>}

              <div className="mk-card__body">
                {p.id_mahasiswa ? (
                  <Link className="mk-seller" to={`/penyedia/${p.id_mahasiswa}`} title="Lihat profil mahasiswa">
                    <Avatar src={urlFile(p.foto_penjual)} nama={p.penjual || "?"} size={50} />
                    <div><b>{p.penjual}</b><small>{p.kampus}</small></div>
                  </Link>
                ) : (
                  <div className="mk-seller">
                    <Avatar nama="Admin" size={50} />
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
      <SyaratModal buka={syarat} tutup={tutupSyarat} />
      {pilih && <OrderModal jasa={pilih} onClose={() => setPilih(null)} />}
    </div>
  );
}

export default Landingpage;