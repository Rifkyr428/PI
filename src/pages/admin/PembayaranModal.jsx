// Pop-up "Konfirmasi Pembayaran" (Figma Frame 75 & 76)
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { formatRupiah, TARIF_MONETISASI } from "../../utils/laporanAcuan.js";

export default function PembayaranModal({ pesanan: p, onKonfirmasi, onTutup }) {
  const [selesai, setSelesai] = useState(Boolean(p.dikonfirmasi));
  const komisi = Math.round((p.harga * TARIF_MONETISASI.komisiPersen) / 100);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);

  return (
    <div className="bayar" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div className="bayar__kotak" role="dialog" aria-modal="true" aria-label={`Konfirmasi Pembayaran ${p.id}`}>
        <header>Konfirmasi Pembayaran<br />{p.id}</header>
        <div className="bayar__isi">
          {selesai ? (
            <div className="bayar__sukses" role="status">
              <span><Check size={44} strokeWidth={3} /></span>
              <b>Pembayaran Dikonfirmasi!</b>
            </div>
          ) : (
            <>
              <dl>
                <dt>Pelanggan</dt><dd>{p.klien}</dd>
                <dt>Metode Pembayaran</dt><dd>{p.metode}</dd>
                <dt>Mahasiswa</dt><dd>{p.mahasiswa}</dd>
                <dt>Metode Pembayaran</dt><dd>Transfer Bank</dd>
                <dt>No. Rekening Mahasiswa</dt><dd>{p.rekening || "Belum diisi"}</dd>
              </dl>
              <h4>Pembagian Dana</h4>
            </>
          )}
          <div className="bayar__rincian">
            <p className="bayar__judul">Rincian Harga</p>
            <p><span>Harga Jasa &nbsp; ×1</span><span>{formatRupiah(p.harga)}</span></p>
            <p><span>Biaya Layanan</span><span>{formatRupiah(p.layanan)}</span></p>
            <p><span>Biaya Komisi {TARIF_MONETISASI.komisiPersen}%</span><span>{formatRupiah(komisi)}</span></p>
            <p className="bayar__total"><span>Total Transfer</span><b>{formatRupiah(p.harga - komisi)}</b></p>
          </div>
          <small className="bayar__ket">Transfer dulu secara manual, lalu konfirmasi. Sistem hanya mencatatnya.</small>
          <div className="bayar__aksi">
            {selesai ? (
              <button type="button" className="penuh" onClick={onTutup}>Selesai</button>
            ) : (
              <>
                <button type="button" className="garis" onClick={onTutup}>Batal</button>
                <button type="button" onClick={async () => { const pesan = await onKonfirmasi(); if (pesan) alert(pesan); else setSelesai(true); }}>Konfirmasi</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}