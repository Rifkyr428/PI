// Pop-up "Edit Status" dan "Kirim Hasil" untuk pesanan mahasiswa (mengikuti Figma Pesanan 39 & 40)
import { useEffect, useState } from "react";
import { Check, Download, FileText, Upload, X } from "lucide-react";
import { http, pesanError, unduhFile } from "../utils/api";
import { formatRupiah, TARIF_MONETISASI } from "../utils/laporanAcuan.js";
import "./PesananModal.css";

const PILIHAN = [
  ["waiting", "Waiting"], ["in_progress", "In Progress"],
  ["revision", "Revision"], ["review", "Send"],
  ["completed", "Completed"], ["cancelled", "Cancel"],
];
const MAKS = 20 * 1024 * 1024;
const TAHAP = [["pending", "Bayar"], ["waiting", "Konfirmasi"], ["in_progress", "Diproses"], ["review", "Terkirim"], ["completed", "Selesai"]];
const LABEL_BAYAR = { settlement: "Lunas", capture: "Lunas", pending: "Menunggu pembayaran", expire: "Kedaluwarsa", cancel: "Dibatalkan", deny: "Ditolak" };

// Status yang boleh dipilih mahasiswa. Pesanan contoh bebas; pesanan asli mengikuti alur.
const boleh = (p, s) => {
  if (s === p.status) return false;
  if (p.contoh) return true;
  if (s === "in_progress") return p.status === "waiting";
  if (s === "review") return p.status === "in_progress" || p.status === "revision";
  if (s === "cancelled") return p.status === "waiting";
  return false; // Waiting, Revision, Completed diatur sistem / pembeli
};

function Bingkai({ judul, pesanan, sibuk, onTutup, children }) {
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && !sibuk && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [sibuk, onTutup]);
  return (
    <div className="pm" onMouseDown={(e) => e.target === e.currentTarget && !sibuk && onTutup()}>
      <div className="pm__kotak" role="dialog" aria-modal="true" aria-label={judul}>
        <button type="button" className="pm__x" aria-label="Tutup" disabled={sibuk} onClick={onTutup}><X size={18} /></button>
        <h3>{judul}</h3>
        <p className="pm__info">{pesanan.kode} • {pesanan.klien} • {pesanan.jasa}</p>
        {children}
      </div>
    </div>
  );
}

export function ModalStatus({ pesanan, onPilih, onTutup }) {
  const [batalkan, setBatalkan] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  const pilih = async (s) => {
    if (s === "cancelled" && !batalkan) return setBatalkan(true);
    setSibuk(true); setGalat("");
    const pesan = await onPilih(s); // string kosong = berhasil
    if (pesan) { setGalat(pesan); setSibuk(false); }
  };

  return (
    <Bingkai judul="Ubah Status Pesanan" pesanan={pesanan} sibuk={sibuk} onTutup={onTutup}>
      {batalkan ? (
        <>
          <p className="pm__tanya">Yakin ingin membatalkan pesanan ini?</p>
          <div className="pm__aksi">
            <button type="button" className="pm__btn pm__btn--merah" disabled={sibuk} onClick={() => pilih("cancelled")}>Ya, batalkan</button>
            <button type="button" className="pm__btn pm__btn--garis" disabled={sibuk} onClick={() => setBatalkan(false)}>Kembali</button>
          </div>
        </>
      ) : (
        <>
          <div className="pm__grid">
            {PILIHAN.map(([s, label]) => (
              <button key={s} type="button" disabled={sibuk || !boleh(pesanan, s)}
                className={`pm__btn ${pesanan.status === s ? "is-kini" : ""}`} onClick={() => pilih(s)}>
                {pesanan.status === s && <Check size={14} />} {label}
              </button>
            ))}
          </div>
          <p className="pm__ket">{pesanan.contoh ? "Pesanan contoh: perubahan hanya tampil di layar." : "Tombol pudar tidak tersedia pada tahap ini."}</p>
          <div className="pm__aksi pm__aksi--kanan">
            <button type="button" className="pm__btn pm__btn--garis" disabled={sibuk} onClick={onTutup}>Batal</button>
          </div>
        </>
      )}
      {galat && <p className="pm__galat" role="alert">{galat}</p>}
    </Bingkai>
  );
}

export function ModalKirim({ pesanan, onKirim, onTutup }) {
  const [file, setFile] = useState(null);
  const [catatan, setCatatan] = useState("");
  const [seret, setSeret] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  const ambil = (f) => {
    if (!f) return;
    if (f.size > MAKS) return setGalat("Ukuran file maksimal 20 MB.");
    setFile(f); setGalat("");
  };
  const kirim = async (e) => {
    e.preventDefault();
    if (!file) return setGalat("Pilih file hasil pekerjaan terlebih dahulu.");
    setSibuk(true); setGalat("");
    const pesan = await onKirim(file, catatan);
    if (pesan) { setGalat(pesan); setSibuk(false); }
  };

  return (
    <Bingkai judul="Kirim Hasil Pekerjaan" pesanan={pesanan} sibuk={sibuk} onTutup={onTutup}>
      <form onSubmit={kirim}>
        <label className={`pm__unggah ${seret ? "is-seret" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setSeret(true); }}
          onDragLeave={() => setSeret(false)}
          onDrop={(e) => { e.preventDefault(); setSeret(false); ambil(e.dataTransfer.files?.[0]); }}>
          <input type="file" accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.zip,.rar,.docx,.mp4" disabled={sibuk} onChange={(e) => ambil(e.target.files?.[0])} />
          {file ? <FileText size={28} /> : <Upload size={28} />}
          <b>{file ? file.name : "Klik untuk pilih file"}</b>
          <small>{file ? `${(file.size / 1048576).toFixed(2)} MB • klik untuk ganti` : "atau seret file ke sini: gambar, PDF, DOCX, ZIP, RAR, MP4 (maks. 20 MB)"}</small>
        </label>
        <label className="pm__label" htmlFor="pm-catatan">Tulis catatan/komentar</label>
        <textarea id="pm-catatan" rows={2} value={catatan} disabled={sibuk} onChange={(e) => setCatatan(e.target.value)} />
        {galat && <p className="pm__galat" role="alert">{galat}</p>}
        <div className="pm__aksi">
          <button type="submit" className="pm__btn" disabled={sibuk}>{sibuk ? "Mengirim..." : "Kirim Ke pembeli"}</button>
          <button type="button" className="pm__btn pm__btn--garis" disabled={sibuk} onClick={onTutup}>Batal</button>
        </div>
      </form>
    </Bingkai>
  );
}
export function ModalDetail({ pesanan: p, onTutup }) {
  const [d, setD] = useState(null);
  const [galat, setGalat] = useState("");

  // Sumber data sama dengan halaman Detail Pesanan milik UMKM
  useEffect(() => {
    if (p.contoh) return;
    http.get("/get_detail_pesanan.php", { params: { id: p.id } })
      .then((r) => setD(r.data))
      .catch((e) => setGalat(pesanError(e, "Detail pesanan gagal dimuat.")));
  }, [p.id, p.contoh]);

  const o = d?.pesanan || {};
  const file = (jenis) => (d?.file || []).filter((f) => f.jenis === jenis);
  const bayar = d?.pembayaran?.find((b) => b.status === "settlement" || b.status === "capture") || d?.pembayaran?.[0];
  const biaya = Number(o.biaya_layanan || 0);
  const harga = d ? Number(o.total) - biaya : p.harga;
  const komisi = Math.round((harga * TARIF_MONETISASI.komisiPersen) / 100);
  const status = o.status || p.status;
  const indeks = TAHAP.findIndex(([k]) => k === (status === "revision" ? "in_progress" : status));
  const unduh = async (f) => {
    try { await unduhFile(f.id, f.nama_asli); } catch (e) { setGalat(pesanError(e, "File gagal diunduh.")); }
  };
  const daftarFile = (list, kosong) =>
    list.length === 0 ? <p className="pm__brief">{kosong}</p> : list.map((f) => (
      <div className="pm__file" key={f.id}>
        <FileText size={16} /><span>{f.nama_asli}</span><small>{Math.max(1, Math.round(f.ukuran / 1024))} KB</small>
        <button type="button" onClick={() => unduh(f)}><Download size={12} /> Unduh</button>
      </div>
    ));
  const Data = ({ isi }) => <dl className="pm__detail">{isi.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || "-"}</dd></div>)}</dl>;

  return (
    <Bingkai judul="Detail Pesanan" pesanan={p} sibuk={false} onTutup={onTutup}>
      {!p.contoh && !d && !galat && <p className="pm__ket">Memuat detail pesanan...</p>}
      {galat && <p className="pm__galat" role="alert">{galat}</p>}

      {status !== "cancelled" && (
        <ol className="pm__progres">{TAHAP.map(([k, label], i) => <li key={k} className={i <= indeks ? "on" : ""}>{label}</li>)}</ol>
      )}

      <p className="pm__label">Jasa yang dipesan</p>
      <Data isi={[["Jasa", o.judul_jasa || p.jasa], ["Klien", p.klien], ["Status", p.statusLabel]]} />

      <p className="pm__label">Brief kebutuhan</p>
      <p className="pm__brief">{o.catatan || p.brief || "Klien tidak menulis brief."}</p>
      <p className="pm__label">Catatan tambahan</p>
      <p className="pm__brief">{o.catatan_tambahan || "Tidak ada catatan tambahan."}</p>

      <p className="pm__label">File referensi</p>
      {daftarFile(file("referensi"), "Tidak ada file referensi.")}
      <p className="pm__label">Hasil pekerjaan</p>
      {daftarFile(file("hasil"), p.fileHasil ? "File hasil sudah dikirim." : "Belum ada hasil yang dikirim.")}

      {(o.catatan_hasil || p.catatanHasil) && (<><p className="pm__label">Catatan pengiriman</p><p className="pm__brief">{o.catatan_hasil || p.catatanHasil}</p></>)}

      <p className="pm__label">Rincian pembayaran</p>
      <Data isi={[
        [`Harga jasa ×${o.jumlah || p.jumlah || 1}`, formatRupiah(harga)],
        ...(d ? [["Biaya layanan", formatRupiah(biaya)], ["Total dibayar klien", formatRupiah(o.total)]] : []),
        ["Status pembayaran", bayar ? LABEL_BAYAR[bayar.status] || bayar.status : d ? "Belum dibayar" : "-"],
        [`Komisi platform ${TARIF_MONETISASI.komisiPersen}%`, `- ${formatRupiah(komisi)}`],
        ["Anda terima", formatRupiah(harga - komisi)],
      ]} />

      <p className="pm__label">Informasi pesanan</p>
      <Data isi={[
        ["Tanggal pesan", p.tanggalOrder],
        ["Deadline", [p.deadline, p.sisaHari].filter(Boolean).join(" • ")],
        ["Revisi", d ? `${o.revisi_terpakai}/${o.maks_revisi}` : "-"],
      ]} />

      {p.contoh && <p className="pm__ket">Pesanan contoh: tidak punya file atau catatan tambahan.</p>}
      <div className="pm__aksi pm__aksi--kanan">
        <button type="button" className="pm__btn pm__btn--garis" onClick={onTutup}>Tutup</button>
      </div>
    </Bingkai>
  );
}