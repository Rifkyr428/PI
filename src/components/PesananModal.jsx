// Pop-up "Edit Status" dan "Kirim Hasil" untuk pesanan mahasiswa (mengikuti Figma Pesanan 39 & 40)
import { useEffect, useState } from "react";
import { Check, FileText, Upload, X } from "lucide-react";
import "./PesananModal.css";

const PILIHAN = [
  ["waiting", "Waiting"], ["in_progress", "In Progress"],
  ["revision", "Revision"], ["review", "Send"],
  ["completed", "Completed"], ["cancelled", "Cancel"],
];
const MAKS = 20 * 1024 * 1024;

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
          <input type="file" disabled={sibuk} onChange={(e) => ambil(e.target.files?.[0])} />
          {file ? <FileText size={28} /> : <Upload size={28} />}
          <b>{file ? file.name : "Klik untuk pilih file"}</b>
          <small>{file ? `${(file.size / 1048576).toFixed(2)} MB • klik untuk ganti` : "atau seret file ke sini (maks. 20 MB)"}</small>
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