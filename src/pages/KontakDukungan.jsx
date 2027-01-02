// Kontak & Dukungan untuk UMKM dan mahasiswa: kirim keluhan ke admin dan baca balasannya
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Clock, Mail } from "lucide-react";
import { http, pesanError } from "../utils/api";
import { getUser } from "../utils/auth";
import "./KontakDukungan.css";

const KATEGORI = ["Pembeli", "Penjual", "Lainnya"];
const LABEL = { baru: "Menunggu", diproses: "Diproses", selesai: "Selesai" };
const EMAIL_CS = "Mahakaryaku@gmail.com";
const FAQ = [
  ["Bagaimana cara memesan jasa?", "Login sebagai UMKM, pilih jasa di Beranda, klik Pesan, lalu isi kebutuhan Anda."],
  ["Kapan pesanan sampai ke mahasiswa?", "Setelah pembayaran dikonfirmasi. Sebelum itu statusnya Menunggu Pembayaran."],
  ["Berapa komisi platform?", "Mahakarya memungut 10% dari setiap pesanan yang selesai."],
  ["Kapan dana mahasiswa dicairkan?", "Dalam 2 hari kerja setelah pesanan dinyatakan selesai."],
  ["Mengapa akun mahasiswa belum terverifikasi?", "Admin perlu memeriksa data pendaftaran dan kartu mahasiswa terlebih dahulu."],
];
// Nama, email, dan kategori diisi dari akun yang login; tetap bisa diubah
const isianAwal = () => {
  const u = getUser();
  return { kategori: u?.role === "mahasiswa" ? "Penjual" : "Pembeli", nama: u?.nama || "", email: u?.email || "", subjek: "", pesan: "" };
};
const waktu = (s) => new Date(String(s).replace(" ", "T")).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default function KontakDukungan() {
  const [daftar, setDaftar] = useState([]);
  const [f, setF] = useState(isianAwal);
  const [info, setInfo] = useState({ teks: "", galat: false });
  const [mengirim, setMengirim] = useState(false);
  const [faq, setFaq] = useState(false);
  const bagianFaq = useRef(null);
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const muat = useCallback(() => http.get("/keluhan.php")
    .then((r) => setDaftar(r.data))
    .catch((e) => setInfo({ teks: pesanError(e, "Gagal memuat riwayat."), galat: true })), []);

  useEffect(() => {
    muat();
    const t = setInterval(muat, 15000); // balasan admin masuk tanpa muat ulang
    return () => clearInterval(t);
  }, [muat]);

  const kirim = async (e) => {
    e.preventDefault();
    if (!f.nama.trim()) return setInfo({ teks: "Nama lengkap wajib diisi.", galat: true });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setInfo({ teks: "Format email tidak valid.", galat: true });
    if (!f.subjek.trim()) return setInfo({ teks: "Subjek wajib diisi.", galat: true });
    if (f.pesan.trim().length < 10) return setInfo({ teks: "Pesan minimal 10 karakter.", galat: true });
    setMengirim(true);
    try {
      await http.post("/keluhan.php", f);
      setF(isianAwal());
      setInfo({ teks: "Pesan terkirim. Balasan admin akan muncul di bawah.", galat: false });
      await muat();
    } catch (err) {
      setInfo({ teks: pesanError(err, "Pesan gagal dikirim."), galat: true });
    }
    setMengirim(false);
  };

  const bukaFaq = () => {
    setFaq(true);
    setTimeout(() => bagianFaq.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  return (
    <div className="kd kd--kontak">
      <div className="kd-dua">
        <form className="kd-kartu kd-form" onSubmit={kirim} noValidate>
          <h2>Kirim Pesan</h2>
          <div className="kd-pilihan" role="radiogroup" aria-label="Kategori Pesan">
            <span>Kategori Pesan</span>
            {KATEGORI.map((k) => (
              <label key={k}><input type="radio" name="kategori" value={k} checked={f.kategori === k} onChange={ubah("kategori")} />{k}</label>
            ))}
          </div>
          <div className="kd-baris">
            <label>Nama Lengkap<input value={f.nama} onChange={ubah("nama")} maxLength={100} placeholder="Masukkan nama" autoComplete="name" /></label>
            <label>Email<input type="email" value={f.email} onChange={ubah("email")} maxLength={150} placeholder="Alamat email Anda" autoComplete="email" /></label>
          </div>
          <label>Subjek<input value={f.subjek} onChange={ubah("subjek")} maxLength={120} placeholder="Tuliskan perihal keperluan Anda" /></label>
          <label>Pesan<textarea value={f.pesan} onChange={ubah("pesan")} maxLength={2000} placeholder="Tuliskan detail pertanyaan atau dukungan yang Anda butuhkan..." /></label>
          {info.teks && <p className={`kd-pesan ${info.galat ? "is-galat" : ""}`} role="status">{info.teks}</p>}
          <button className="kd-btn kd-btn--kirim" disabled={mengirim}>{mengirim ? "Mengirim..." : <>Kirim Pesan <ArrowRight size={15} /></>}</button>
        </form>

        <aside className="kd-info">
          <h3>Info Kontak &amp; Dukungan</h3>
          <div className="kd-info__item">
            <Mail size={18} />
            <div><b>Email Layanan Pelanggan</b><a href={`mailto:${EMAIL_CS}`}>{EMAIL_CS}</a></div>
          </div>
          <div className="kd-info__item">
            <Clock size={18} />
            <div><b>Jam Operasional</b><span>Senin - Minggu, 09.00 - 20.00 WIB</span></div>
          </div>
          <hr />
          <button type="button" className="kd-tautan" onClick={bukaFaq}>Pusat Bantuan &amp; FAQ</button>
        </aside>
      </div>

      {faq && (
        <section className="kd-kartu kd-faq" ref={bagianFaq}>
          <h3>Pusat Bantuan &amp; FAQ</h3>
          {FAQ.map(([t, j]) => <details key={t}><summary>{t}</summary><p>{j}</p></details>)}
        </section>
      )}

      <h2>Riwayat</h2>
      {daftar.length === 0 && <p style={{ margin: 0, fontSize: 12, color: "#888" }}>Belum ada pesan yang dikirim.</p>}
      {daftar.map((k) => (
        <article className="kd-kartu kd-item" key={k.id}>
          <header>
            <div><b>{k.subjek}</b><small>{k.kategori} · {waktu(k.created_at)}</small></div>
            <span className={`kd-status kd-status--${k.status}`}>{LABEL[k.status]}</span>
          </header>
          <p>{k.pesan}</p>
          {k.balasan && <div className="kd-balasan"><small>Balasan admin</small><p>{k.balasan}</p></div>}
        </article>
      ))}
    </div>
  );
}