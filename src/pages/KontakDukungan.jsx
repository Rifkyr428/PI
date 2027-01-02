// Kontak & Dukungan untuk UMKM dan mahasiswa: kirim keluhan ke admin dan baca balasannya
import { useCallback, useEffect, useState } from "react";
import { http, pesanError } from "../utils/api";
import "./KontakDukungan.css";

const KATEGORI = ["Pesanan", "Pembayaran", "Akun", "Teknis", "Lainnya"];
const LABEL = { baru: "Menunggu", diproses: "Diproses", selesai: "Selesai" };
const KOSONG = { kategori: "Pesanan", subjek: "", pesan: "" };
const waktu = (s) => new Date(String(s).replace(" ", "T")).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default function KontakDukungan() {
  const [daftar, setDaftar] = useState([]);
  const [f, setF] = useState(KOSONG);
  const [info, setInfo] = useState({ teks: "", galat: false });
  const [mengirim, setMengirim] = useState(false);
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
    if (!f.subjek.trim()) return setInfo({ teks: "Subjek wajib diisi.", galat: true });
    if (f.pesan.trim().length < 10) return setInfo({ teks: "Pesan minimal 10 karakter.", galat: true });
    setMengirim(true);
    try {
      await http.post("/keluhan.php", f);
      setF(KOSONG);
      setInfo({ teks: "Pesan terkirim. Balasan admin akan muncul di bawah.", galat: false });
      await muat();
    } catch (err) {
      setInfo({ teks: pesanError(err, "Pesan gagal dikirim."), galat: true });
    }
    setMengirim(false);
  };

  return (
    <div className="kd">
      <h2>Kontak &amp; Dukungan</h2>

      <div className="kd-kartu">
        <h3>Hubungi Kami</h3>
        <div className="kd-kontak">
          <a href="mailto:Mahakaryaku@gmail.com">Mahakaryaku@gmail.com</a>
          <a href="https://wa.me/628889999222" target="_blank" rel="noreferrer">WhatsApp +62-888-9999-2222</a>
        </div>
      </div>

      <form className="kd-kartu" onSubmit={kirim} noValidate>
        <h3>Kirim Keluhan atau Pertanyaan</h3>
        <label>Kategori<select value={f.kategori} onChange={ubah("kategori")}>{KATEGORI.map((k) => <option key={k}>{k}</option>)}</select></label>
        <label>Subjek<input value={f.subjek} onChange={ubah("subjek")} maxLength={120} /></label>
        <label>Pesan<textarea value={f.pesan} onChange={ubah("pesan")} maxLength={2000} /></label>
        {info.teks && <p className={`kd-pesan ${info.galat ? "is-galat" : ""}`} role="status">{info.teks}</p>}
        <button className="kd-btn" disabled={mengirim}>{mengirim ? "Mengirim..." : "Kirim"}</button>
      </form>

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