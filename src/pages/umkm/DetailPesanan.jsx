// Detail Pesanan (UMKM) — halaman terpisah dari tombol "Lihat Detail". Data asli dari get_detail_pesanan.php.
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, Download, FileText, MessageCircle } from "lucide-react";
import { Pill } from "../../components/ui.jsx";
import { http, pesanError, rupiah, STATUS_PESANAN, unduhFile, urlFile } from "../../utils/api";
import { bayarPesanan } from "../../utils/midtrans";
import "./DetailPesanan.css";

const TAHAP = [["pending", "Menunggu Pembayaran"], ["waiting", "Menunggu Konfirmasi"], ["in_progress", "Diproses"], ["review", "Terkirim"], ["completed", "Selesai"]];
const TIPE = { pending: "pend", waiting: "wait", in_progress: "prog", review: "sent", revision: "rev", completed: "done", cancelled: "pend" };
const LABEL_BAYAR = { settlement: "Lunas", capture: "Lunas", pending: "Menunggu pembayaran", challenge: "Ditinjau", expire: "Kedaluwarsa", cancel: "Dibatalkan", deny: "Ditolak", failure: "Gagal" };
const ukuran = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);
const tanggal = (s) => (s ? new Date(String(s).replace(" ", "T")).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-");

function FormUlasan({ idPesanan, onSelesai }) {
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState("");
  const [galat, setGalat] = useState("");
  const kirim = async (e) => {
    e.preventDefault();
    try {
      await http.post("/tambah_ulsanan.php", { id_pesanan: idPesanan, rating, komentar });
      onSelesai();
    } catch (err) {
      setGalat(err.response?.data?.message || "Ulasan gagal dikirim.");
    }
  };
  return (
    <form onSubmit={kirim}>
      <div>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} aria-label={`${n} bintang`} onClick={() => setRating(n)}
            style={{ border: 0, background: "none", fontSize: 24, cursor: "pointer", color: n <= rating ? "#ff8d28" : "#d1d5db" }}>★</button>
        ))}
      </div>
      <textarea value={komentar} onChange={(e) => setKomentar(e.target.value)} rows={3} maxLength={500} placeholder="Tulis ulasan Anda"
        style={{ width: "100%", padding: 10, border: "1px solid #ddd", borderRadius: 8, margin: "6px 0" }} />
      {galat && <p role="alert" style={{ color: "#c92a2a", fontSize: 12 }}>{galat}</p>}
      <button type="submit" className="dp__btn dp__btn--fill">Kirim Ulasan</button>
    </form>
  );
}

function DetailPesanan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [d, setD] = useState(null);
  const [galat, setGalat] = useState("");

  const muat = useCallback(() => {
    http.get("/get_detail_pesanan.php", { params: { id } })
      .then((r) => setD(r.data))
      .catch((e) => setGalat(pesanError(e)));
  }, [id]);
  useEffect(muat, [muat]);

  const gagal = (e) => Swal.fire({ icon: "error", title: "Gagal", text: pesanError(e), confirmButtonColor: "#ff8d28" });

  const ubahStatus = async (status, judul, teks) => {
    const k = await Swal.fire({ icon: "question", title: judul, text: teks, showCancelButton: true,
      confirmButtonText: "Ya", cancelButtonText: "Batal", confirmButtonColor: "#ff8d28" });
    if (!k.isConfirmed) return;
    try { await http.post("/update_status_pesanan.php", { id: d.pesanan.id, status }); muat(); } catch (e) { gagal(e); }
  };

  const cekBayar = async () => {
    try {
      await http.get("/cek_pembayaran.php", { params: { id_pesanan: d.pesanan.id } });
      muat();
      Swal.fire({ icon: "info", title: "Status diperbarui", timer: 1200, showConfirmButton: false });
    } catch (e) { gagal(e); }
  };

  const unduh = async (f) => { try { await unduhFile(f.id, f.nama_asli); } catch (e) { gagal(e); } };

  if (galat) return <div className="dp"><Link className="dp__back" to="/umkm/pesanan"><ArrowLeft size={14} /> Kembali</Link><div className="dp__alert">{galat}</div></div>;
  if (!d) return <div className="dp"><p className="dp__kosong">Memuat detail pesanan...</p></div>;

  const o = d.pesanan;
  const indeks = TAHAP.findIndex(([k]) => k === (o.status === "revision" ? "in_progress" : o.status));
  const bayar = d.pembayaran.find((b) => b.status === "settlement" || b.status === "capture") || d.pembayaran[0];
  const referensi = d.file.filter((f) => f.jenis === "referensi");
  const hasil = d.file.filter((f) => f.jenis === "hasil");

  return (
    <div className="dp">
      <Link className="dp__back" to="/umkm/pesanan"><ArrowLeft size={14} /> Kembali ke Pesanan Saya</Link>
      <div className="dp__title">
        <h1>Detail Pesanan {o.kode}</h1>
        <Pill tipe={TIPE[o.status]}>{STATUS_PESANAN[o.status]}</Pill>
      </div>

      <div className="dp__card">
        <h3>Progres Pesanan</h3>
        <div className="dp__steps">
          {TAHAP.map(([k, label], i) => (
            <div key={k} className={`dp__st ${i < indeks ? "done" : i === indeks ? "now" : ""}`}>
              <i>{i < indeks ? "✓" : i + 1}</i>{label}
            </div>
          ))}
        </div>
        {o.status === "revision" && <div className="dp__alert" style={{ background: "#fff0e0", color: "#b25c0a" }}>Anda meminta revisi ({o.revisi_terpakai}/{o.maks_revisi}). Mahasiswa sedang memperbaiki hasil.</div>}
        {o.status === "cancelled" && <div className="dp__alert">Pesanan ini dibatalkan.</div>}
      </div>

      <div className="dp__grid">
        <div>
          <div className="dp__card">
            <h3>Jasa yang Dipesan</h3>
            <div className="dp__jasa">
              <div className="gbr">{o.foto_jasa && <img src={urlFile(o.foto_jasa)} alt="" />}</div>
              <div>
                <h4>{o.judul_jasa}</h4>
                <Link to={`/penyedia/${o.id_mahasiswa}`}>{o.nama_mahasiswa}</Link>
                <small>{o.universitas}{o.nama_kategori ? ` • ${o.nama_kategori}` : ""}</small>
              </div>
            </div>
          </div>

          <div className="dp__card">
            <h3>Brief Kebutuhan</h3>
            <p className="dp__teks">{o.catatan}</p>
            {o.catatan_tambahan && (<><h3 style={{ marginTop: 16 }}>Catatan Tambahan</h3><p className="dp__teks">{o.catatan_tambahan}</p></>)}
          </div>

          <div className="dp__card">
            <h3>File Referensi</h3>
            {referensi.length === 0 && <p className="dp__kosong">Tidak ada file referensi.</p>}
            {referensi.map((f) => (
              <div className="dp__file" key={f.id}>
                <FileText size={16} color="#ff8d28" /><span>{f.nama_asli}</span><small>{ukuran(f.ukuran)}</small>
                <button className="dp__btn dp__btn--sm" onClick={() => unduh(f)}><Download size={12} /> Unduh</button>
              </div>
            ))}
          </div>

          <div className="dp__card">
            <h3>Hasil Pekerjaan</h3>
            {o.catatan_hasil && <p className="dp__teks">Catatan mahasiswa: {o.catatan_hasil}</p>}
            {hasil.length === 0 && !o.file_hasil && <p className="dp__kosong">Belum ada hasil yang dikirim mahasiswa.</p>}
            {o.file_hasil && hasil.length === 0 && (
              <div className="dp__file">
                <FileText size={16} color="#26bd47" /><span>File hasil</span>
                <a className="dp__btn dp__btn--sm" href={urlFile(o.file_hasil)} target="_blank" rel="noreferrer"><Download size={12} /> Buka</a>
              </div>
            )}
            {hasil.map((f) => (
              <div className="dp__file" key={f.id}>
                <FileText size={16} color="#26bd47" /><span>{f.nama_asli}</span><small>{ukuran(f.ukuran)}</small>
                <button className="dp__btn dp__btn--sm" onClick={() => unduh(f)}><Download size={12} /> Unduh</button>
              </div>
            ))}
          </div>
        </div>

        <div>
          {o.status === "completed" && (
            <div className="dp__card">
              <h3>Ulasan</h3>
              {d.ulasan
                ? <p className="dp__teks">{"★".repeat(d.ulasan.rating)} {d.ulasan.komentar}</p>
                : <FormUlasan idPesanan={o.id} onSelesai={muat} />}
            </div>
          )}
          <div className="dp__card">
            <h3>Rincian Pembayaran</h3>
            <div className="dp__row"><span>Harga Jasa ×{o.jumlah}</span><b>{rupiah(o.total - o.biaya_layanan)}</b></div>
            <div className="dp__row"><span>Biaya Layanan</span><b>{rupiah(o.biaya_layanan)}</b></div>
            <div className="dp__row tot"><span>Total</span><b>{rupiah(o.total)}</b></div>
            <div className="dp__row" style={{ marginTop: 10 }}><span>Status pembayaran</span><b>{bayar ? LABEL_BAYAR[bayar.status] || bayar.status : "Belum dibayar"}</b></div>
            {bayar?.payment_type && <div className="dp__row"><span>Metode</span><b>{bayar.payment_type}</b></div>}
            {bayar?.dibayar_at && <div className="dp__row"><span>Dibayar</span><b>{tanggal(bayar.dibayar_at)}</b></div>}
          </div>

          <div className="dp__card">
            <h3>Informasi Pesanan</h3>
            <div className="dp__row"><span>Tanggal pesan</span><b>{tanggal(o.tanggal_pesan)}</b></div>
            <div className="dp__row"><span>Deadline</span><b>{tanggal(o.deadline)}</b></div>
            <div className="dp__row"><span>Revisi</span><b>{o.revisi_terpakai}/{o.maks_revisi}</b></div>
          </div>

          <div className="dp__card">
            <div className="dp__aksi">
              {o.status === "pending" && (
                <>
                  <button className="dp__btn dp__btn--fill" onClick={() => bayarPesanan(o.id, navigate)}>Bayar Sekarang</button>
                  <button className="dp__btn" onClick={cekBayar}>Cek Status Pembayaran</button>
                  <button className="dp__btn dp__btn--merah" onClick={() => ubahStatus("cancelled", "Batalkan pesanan?", "Pesanan yang belum dibayar akan dibatalkan.")}>Batalkan Pesanan</button>
                </>
              )}
              {o.status === "review" && (
                <>
                  <button className="dp__btn dp__btn--fill" onClick={() => ubahStatus("completed", "Terima hasil?", "Pesanan ditandai selesai dan dana diteruskan ke mahasiswa.")}>Terima Hasil</button>
                  <button className="dp__btn" onClick={() => ubahStatus("revision", "Minta revisi?", `Sisa revisi: ${o.maks_revisi - o.revisi_terpakai}x.`)}>Minta Revisi</button>
                </>
              )}
              <button className="dp__btn" onClick={() => navigate("/umkm/chat", { state: { kepada: o.id_mahasiswa, nama: o.nama_mahasiswa, jasa: o.judul_jasa } })}>
                <MessageCircle size={14} /> Chat Mahasiswa
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetailPesanan;