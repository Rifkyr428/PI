// POP-UP PEMESANAN milik Mahakarya — Figma "Buat Pesanan" (3 langkah). Bukan popup Midtrans.
//   Langkah 1  Detail Pesanan      → info jasa, jumlah (maks. 10), rincian harga
//   Langkah 2  Brief & Persyaratan → brief, file referensi (maks. 20 MB), catatan tambahan
//   Langkah 3  Pembayaran          → ringkasan, metode (E-Wallet / Transfer Bank), persetujuan
// "Bayar" menyimpan pesanan (status Menunggu Pembayaran) lalu membuka popup Midtrans Snap.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Clock, FileText, RefreshCw, ShieldCheck, ShieldAlert, Star, UploadCloud, X } from "lucide-react";
import { BIAYA_LAYANAN, MAKS_JUMLAH, http, pesanError, rupiah, urlFile } from "../utils/api";
import { bayarPesanan } from "../utils/midtrans";
import "./OrderModal.css";

const LANGKAH = ["Detail Pesanan", "Brief & Persyaratan", "Pembayaran"];
const EKSTENSI = ["jpg", "jpeg", "png", "webp", "gif", "pdf", "zip"];
const MAKS_FILE = 20 * 1024 * 1024;
const MAKS_BERKAS = 5;

const ukuran = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);

function OrderModal({ jasa, onClose }) {
  const navigate = useNavigate();
  const [langkah, setLangkah] = useState(1);
  const [jumlah, setJumlah] = useState(1);
  const [brief, setBrief] = useState("");
  const [tambahan, setTambahan] = useState("");
  const [files, setFiles] = useState([]);
  const [metode, setMetode] = useState(""); // "ewallet" | "bank"
  const [setuju, setSetuju] = useState(false);
  const [galat, setGalat] = useState("");
  const [memproses, setMemproses] = useState(false);

  const hari = Number(jasa.waktu_pengerjaan || 7);
  const revisi = jasa.maks_revisi || 3;
  const cover = jasa.foto || jasa.foto_portofolio;
  const subtotal = Number(jasa.harga) * jumlah;
  const total = subtotal + BIAYA_LAYANAN;

  // Tutup dengan Esc & kunci scroll halaman di belakang
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && !memproses && onClose();
    document.addEventListener("keydown", esc);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = lama; };
  }, [memproses, onClose]);

  const tambahFile = (e) => {
    const baru = Array.from(e.target.files);
    e.target.value = "";
    setGalat("");
    const hasil = [...files];
    for (const f of baru) {
      const ext = f.name.split(".").pop().toLowerCase();
      if (!EKSTENSI.includes(ext)) return setGalat(`Format "${f.name}" tidak didukung (PNG, JPG, PDF, ZIP).`);
      if (f.size > MAKS_FILE) return setGalat(`"${f.name}" lebih dari 20 MB.`);
      if (hasil.length >= MAKS_BERKAS) return setGalat(`Maksimal ${MAKS_BERKAS} file.`);
      hasil.push(f);
    }
    setFiles(hasil);
  };

  const berikutnya = () => {
    setGalat("");
    if (langkah === 2 && brief.trim().length < 10) return setGalat("Brief kebutuhan minimal 10 karakter.");
    setLangkah(langkah + 1);
  };

  const kirim = async () => {
    setGalat("");
    if (!metode) return setGalat("Pilih metode pembayaran.");
    if (!setuju) return setGalat("Anda harus menyetujui Syarat & Ketentuan.");

    const fd = new FormData();
    fd.append("id_produk", jasa.id);
    fd.append("jumlah", jumlah);
    fd.append("catatan", brief.trim());
    fd.append("catatan_tambahan", tambahan.trim());
    fd.append("metode", metode);
    files.forEach((f) => fd.append("referensi[]", f));

    setMemproses(true);
    let pesanan;
    try {
      // 1) Simpan pesanan ke database (status: Menunggu Pembayaran). Total dihitung ulang oleh server.
      pesanan = (await http.post("/tambah_pesanan.php", fd)).data;
    } catch (e) {
      setMemproses(false);
      return setGalat(pesanError(e, "Pesanan gagal disimpan."));
    }
    // 2) Tutup pop-up ini, lalu buka popup pembayaran Midtrans
    onClose();
    await bayarPesanan(pesanan.id, navigate, metode);
  };

  const chat = () => {
    onClose();
    navigate("/umkm/chat", { state: { kepada: jasa.id_mahasiswa, nama: jasa.penjual, jasa: jasa.nama_produk } });
  };

  const Thumb = ({ s }) => (cover
    ? <img className="om__img" src={urlFile(cover)} alt="" style={s} />
    : <div className="om__img" style={s} />);

  const Rincian = () => (
    <div className="om__sum">
      <span className="cap">Rincian Harga</span>
      <div><span>Harga Jasa ×{jumlah}</span><b>{rupiah(subtotal)}</b></div>
      <div><span>Biaya Layanan</span><b>{rupiah(BIAYA_LAYANAN)}</b></div>
      <div className="tot"><span>Total</span><b>{rupiah(total)}</b></div>
    </div>
  );

  return (
    <div className="om" role="dialog" aria-modal="true" aria-labelledby="om-judul"
      onClick={(e) => e.target === e.currentTarget && !memproses && onClose()}>
      <div className="om__box">
        <div className="om__head">
          <div className="om__top">
            <div>
              <h2 id="om-judul">Buat Pesanan</h2>
              <p>Langkah {langkah} dari 3</p>
            </div>
            <button className="om__x" onClick={onClose} disabled={memproses} aria-label="Tutup"><X size={22} /></button>
          </div>
          <div className="om__steps">
            {LANGKAH.map((nama, i) => {
              const no = i + 1;
              const kelas = no < langkah ? "is-done" : no === langkah ? "is-now" : "";
              return (
                <div key={nama} className={`om__step ${kelas}`}>
                  <span className="om__dot">{no < langkah ? <Check size={10} /> : no}</span>{nama}
                </div>
              );
            })}
          </div>
        </div>

        <div className="om__body">
          {langkah === 1 && (
            <>
              <div className="om__jasa">
                <Thumb />
                <div>
                  <div className="om__pj">{jasa.penjual}{jasa.kampus ? ` • ${jasa.kampus}` : ""}</div>
                  <h3>{jasa.nama_produk}</h3>
                  {Number(jasa.rating) > 0 && (
                    <div className="om__rate"><Star size={14} fill="#ff8d28" color="#ff8d28" />{jasa.rating} <span>({jasa.ulasan} Ulasan)</span></div>
                  )}
                </div>
              </div>

              <div className="om__info">
                <div><Clock size={18} /><br />Pengerjaan<b>{hari} Hari</b></div>
                <div><RefreshCw size={18} /><br />Revisi<b>{revisi} Kali</b></div>
                <div><ShieldCheck size={18} /><br />Garansi<b>Uang Kembali</b></div>
              </div>

              <div className="om__qty">
                <span>Jumlah</span>
                <span className="stp">
                  <button type="button" onClick={() => setJumlah(jumlah - 1)} disabled={jumlah <= 1} aria-label="Kurangi jumlah">−</button>
                  <b aria-live="polite">{jumlah}</b>
                  <button type="button" onClick={() => setJumlah(jumlah + 1)} disabled={jumlah >= MAKS_JUMLAH} aria-label="Tambah jumlah">+</button>
                </span>
                <small>maks. {MAKS_JUMLAH}</small>
              </div>

              <Rincian />
              <div className="om__note">
                <ShieldCheck size={16} />
                <span>Dana Anda aman. Pembayaran baru diteruskan ke penjual setelah pekerjaan Anda terima dan setujui.</span>
              </div>
              <button className="om__link" onClick={chat}>Ada pertanyaan? Chat Penyedia</button>
            </>
          )}

          {langkah === 2 && (
            <>
              <div className="om__note">
                <ShieldAlert size={16} />
                <span>Isi brief dengan lengkap agar penjual dapat memulai pengerjaan dengan tepat sesuai kebutuhan Anda.</span>
              </div>

              <label className="om__label" htmlFor="om-brief">Brief / Deskripsi Kebutuhan <i>*</i></label>
              <textarea id="om-brief" className="om__ta" maxLength={1000} value={brief} onChange={(e) => setBrief(e.target.value)}
                placeholder="Contoh: Logo untuk Warung Seblak Nisa, warna merah & kuning, gaya modern..." />
              <div className="om__hint"><span>Minimal 10 Karakter</span><span>{brief.length}/1000</span></div>

              <label className="om__label">Unggah File Referensi <em>(Opsional)</em></label>
              <label className="om__drop">
                <UploadCloud size={24} />
                <b>Klik Untuk Unggah File</b>
                PNG, JPG, PDF, Zip hingga 20MB
                <input type="file" hidden multiple accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.zip" onChange={tambahFile} />
              </label>
              {files.length > 0 && (
                <ul className="om__files">
                  {files.map((f, i) => (
                    <li key={f.name + i}>
                      <FileText size={14} color="#ff8d28" /><span>{f.name}</span><small>{ukuran(f.size)}</small>
                      <button type="button" aria-label={`Hapus ${f.name}`} onClick={() => setFiles(files.filter((_, x) => x !== i))}><X size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}

              <label className="om__label" htmlFor="om-tambahan">Catatan Tambahan <em>(Opsional)</em></label>
              <textarea id="om-tambahan" className="om__ta om__ta--s" maxLength={500} value={tambahan} onChange={(e) => setTambahan(e.target.value)}
                placeholder="Mis. deadline yang diinginkan, hal yang harus dihindari..." />
            </>
          )}

          {langkah === 3 && (
            <>
              <div className="om__sum" style={{ marginBottom: 6 }}>
                <span className="cap">Ringkasan Pesanan</span>
                <div className="om__jasa" style={{ margin: "4px 0 8px" }}>
                  <Thumb s={{ width: 56, height: 56 }} />
                  <div>
                    <h3 style={{ fontSize: 13, margin: "0 0 2px" }}>{jasa.nama_produk}</h3>
                    <div className="om__pj">{jasa.penjual}{jasa.kampus ? ` • ${jasa.kampus}` : ""}</div>
                  </div>
                </div>
                <div><span>Harga Jasa ×{jumlah}</span><b>{rupiah(subtotal)}</b></div>
                <div><span>Biaya Layanan</span><b>{rupiah(BIAYA_LAYANAN)}</b></div>
                <div className="tot"><span>Total</span><b>{rupiah(total)}</b></div>
              </div>

              <label className="om__label" htmlFor="om-metode">Metode Pembayaran</label>
              <select id="om-metode" className="om__sel" value={metode} onChange={(e) => setMetode(e.target.value)}>
                <option value="">Pilih Metode Pembayaran</option>
                <option value="ewallet">E-Wallet</option>
                <option value="bank">Transfer Bank</option>
              </select>

              <label className="om__cek">
                <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
                <span>Saya menyetujui Syarat &amp; Ketentuan dan Kebijakan Privasi Mahakarya, serta memahami bahwa pesanan yang sudah dibayar tidak dapat dibatalkan sepihak.</span>
              </label>
            </>
          )}

          {galat && <div className="om__err" role="alert">{galat}</div>}
        </div>

        <div className="om__foot">
          {langkah === 1 ? (
            <button className="om__btn kecil" onClick={onClose}>Batal</button>
          ) : (
            <button className="om__btn kecil" onClick={() => { setGalat(""); setLangkah(langkah - 1); }} disabled={memproses}>Kembali</button>
          )}
          {langkah === 1 && <button className="om__btn om__btn--fill" onClick={berikutnya}>Lanjut {rupiah(total)} ›</button>}
          {langkah === 2 && <button className="om__btn om__btn--fill" onClick={berikutnya}>Lanjut Ke Pembayaran ›</button>}
          {langkah === 3 && (
            <button className="om__btn om__btn--bayar" onClick={kirim} disabled={memproses || !metode || !setuju}>
              {memproses ? "Menyimpan..." : `Bayar ${rupiah(total)}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderModal;