// Iklan & Sponsor admin (Figma "Iklan & Sponsor Admin" + pop-up tambah)
import { useState } from "react";
import { Calendar, DollarSign, ImagePlus, Search, TrendingUp, Eye, Clock, X } from "lucide-react";
import { formatRupiah } from "../../utils/laporanAcuan.js";
import bri from "../../assets/image-7.png";
import bisdig from "../../assets/image-5.png";
import kanzler from "../../assets/iklan-1.png";
import seblak from "../../assets/dummy/iklan-seblak.png";
import "./Monetisasi.css";

const PAKET = { Iklan: ["Silver Ads", "Gold Ads"], Sponsor: ["Silver Sponsor", "Gold Sponsor"] };
// Total sponsor Rp7.500.000 dan iklan Rp6.370.000, sama dengan Ringkasan Keuangan November
const AWAL = [
  { id: 1, nama: "Bank BRI", kode: "BR", jenis: "Sponsor", paket: "Gold Sponsor", nilai: 6000000, mulai: "2026-11-01", akhir: "2026-11-30", gambar: bri, jangkauan: 8500, status: "Aktif" },
  { id: 2, nama: "Seblak Nisa", kode: "SN", jenis: "Iklan", paket: "Silver Ads", nilai: 1750000, mulai: "2026-11-01", akhir: "2026-11-30", gambar: seblak, jangkauan: 5400, status: "Aktif" },
  { id: 3, nama: "Bisdig", kode: "BG", jenis: "Sponsor", paket: "Silver Sponsor", nilai: 1500000, mulai: "2026-11-01", akhir: "2026-11-30", gambar: bisdig, jangkauan: 6200, status: "Aktif" },
  { id: 4, nama: "Kanzler", kode: "KZ", jenis: "Iklan", paket: "Gold Ads", nilai: 4620000, mulai: "2026-11-01", akhir: "2026-11-30", gambar: kanzler, jangkauan: 2800, status: "Aktif" },
];
const KOSONG = { nama: "", jenis: "", paket: "", nilai: "", mulai: "", akhir: "", gambar: "" };

function Form({ onSimpan, onTutup }) {
  const [f, setF] = useState(KOSONG);
  const [galat, setGalat] = useState("");
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value, ...(k === "jenis" ? { paket: "" } : {}) });
  const kirim = (e) => {
    e.preventDefault();
    if (f.akhir < f.mulai) return setGalat("Tanggal berakhir tidak boleh sebelum tanggal mulai.");
    if (!f.gambar) return setGalat("Unggah gambar terlebih dahulu.");
    onSimpan({ ...f, nama: f.nama.trim(), nilai: Number(f.nilai) });
  };
  const gambar = (e) => {
    const file = e.target.files?.[0];
    if (file?.type.startsWith("image/")) { setF({ ...f, gambar: URL.createObjectURL(file) }); setGalat(""); }
  };
  return (
    <div className="mon-pop" onKeyDown={(e) => e.key === "Escape" && onTutup()}>
      <form onSubmit={kirim} role="dialog" aria-modal="true" aria-label="Tambah Iklan/Sponsor">
        <header><h2>Tambah Iklan/Sponsor</h2><button type="button" aria-label="Tutup" onClick={onTutup}><X /></button></header>
        <label className="penuh">Nama Brand / Perusahaan<input required autoFocus pattern=".*\S.*" value={f.nama} onChange={ubah("nama")} /></label>
        <label>Jenis
          <select required value={f.jenis} onChange={ubah("jenis")}><option value="" /><option>Iklan</option><option>Sponsor</option></select>
        </label>
        <label>Paket
          <select required value={f.paket} onChange={ubah("paket")}>
            <option value="" />
            {(PAKET[f.jenis] || [...PAKET.Iklan, ...PAKET.Sponsor]).map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label className="penuh">Nilai Kontrak<input type="number" required min="1" value={f.nilai} onChange={ubah("nilai")} /></label>
        <label>Tanggal Mulai<input type="date" required value={f.mulai} onChange={ubah("mulai")} /></label>
        <label>Tanggal Berakhir<input type="date" required value={f.akhir} onChange={ubah("akhir")} /></label>
        <label className="penuh">Gambar
          <span className="mon-unggah">
            {f.gambar ? <img src={f.gambar} alt="Pratinjau" /> : <><ImagePlus /> Upload Gambar</>}
            <input type="file" accept="image/*" onChange={gambar} />
          </span>
        </label>
        {galat && <p className="penuh mon-galat" role="alert">{galat}</p>}
        <button type="submit" className="penuh mon-btn">Ajukan Iklan/Sponsor</button>
      </form>
    </div>
  );
}

export default function IklanSponsor() {
  const [daftar, setDaftar] = useState(AWAL);
  const [filter, setFilter] = useState("Semua");
  const [cari, setCari] = useState("");
  const [buka, setBuka] = useState(false);
  const [yakin, setYakin] = useState(null);
  const aktif = daftar.filter((m) => m.status === "Aktif");
  const tampil = daftar.filter((m) => (filter === "Semua" || m.jenis === filter) && m.nama.toLowerCase().includes(cari.trim().toLowerCase()));

  return (
    <div className="dash">
      <div className="ad-head">
        <div><h1 className="ad-title">Iklan &amp; Sponsor</h1><p className="ad-sub">Kelola Mitra Iklan dan Sponsor Platform</p></div>
        <button type="button" className="mon-btn" onClick={() => setBuka(true)}>+ Tambah Iklan/Sponsor</button>
      </div>
      <div className="dash-stats">
        {[[DollarSign, formatRupiah(aktif.reduce((t, m) => t + m.nilai, 0)), "Pendapatan Aktif"], [TrendingUp, aktif.length, "Iklan Aktif"],
          [Clock, daftar.length - aktif.length, "Menunggu Approval"], [Eye, `${(aktif.reduce((t, m) => t + m.jangkauan, 0) / 1000).toFixed(1)}K`, "Total Jangkauan"]].map(([I, n, l]) => (
          <div className="dash-stat" key={l}><div className="dash-stat__top"><span className="dash-stat__icon"><I size={15} /></span></div><strong>{n}</strong><small>{l}</small></div>
        ))}
      </div>
      <div className="mon-cari">
        <label><Search size={20} /><input type="search" aria-label="Cari mitra" value={cari} onChange={(e) => setCari(e.target.value)} /></label>
        {["Semua", "Iklan", "Sponsor"].map((t) => <button type="button" key={t} className={filter === t ? "on" : ""} onClick={() => setFilter(t)}>{t}</button>)}
      </div>
      <div className="mon-grid">
        {tampil.map((m) => (
          <article className="mon-mitra" key={m.id}>
            <header>
              <span>{m.kode || m.nama.slice(0, 2).toUpperCase()}</span>
              <div><b>{m.nama}</b><small>{m.paket}{m.status !== "Aktif" && " • Menunggu Approval"}</small></div>
            </header>
            <div className="mon-mitra__isi">
              <img src={m.gambar} alt={m.nama} />
              <p><small>Nilai Kontrak</small>{formatRupiah(m.nilai)}</p>
            </div>
            <footer>
              <small><Calendar size={13} /> {m.mulai} s/d {m.akhir}</small>
              <button type="button" className="mon-btn" onBlur={() => setYakin(null)}
                onClick={() => (yakin === m.id ? setDaftar((l) => l.filter((x) => x.id !== m.id)) : setYakin(m.id))}>
                {yakin === m.id ? "Yakin?" : "Hapus"}
              </button>
            </footer>
          </article>
        ))}
      </div>
      {tampil.length === 0 && <p>Mitra tidak ditemukan.</p>}
      {buka && <Form onTutup={() => setBuka(false)} onSimpan={(d) => {
        setDaftar((l) => [...l, { ...d, id: Date.now(), jangkauan: 0, status: "Menunggu" }]); setFilter("Semua"); setCari(""); setBuka(false);
      }} />}
    </div>
  );
}