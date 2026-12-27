// Keuangan admin (Figma "Keuangan Admin"), data dari Ringkasan Keuangan November
import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, DollarSign, Percent, TrendingDown, Wallet } from "lucide-react";
import { OPERASIONAL_BULANAN, PROYEKSI_BULANAN, formatRupiah } from "../../utils/laporanAcuan.js";
import "./Monetisasi.css";

const nov = PROYEKSI_BULANAN.find((b) => b.bulan === "Nov");
const MASUK = [["Sponsor", nov.sponsor], ["Iklan", nov.iklan], ["Komisi", nov.komisi], ["Biaya Layanan", nov.biayaLayanan], ["Prioritas", nov.prioritas]];
const KELUAR = OPERASIONAL_BULANAN.map((o) => [o.item, o.jumlah, o.kegiatan]);
const TRANSAKSI = [
  ...MASUK.map(([n, v]) => ({ nama: `Pemasukan ${n}`, tag: n, nilai: v, masuk: true })),
  ...KELUAR.map(([n, v, k]) => ({ nama: `${k} - ${n}`, tag: k, nilai: v, masuk: false })),
];

function Rincian({ judul, Ikon, data, total, selisih = 0 }) {
  return (
    <div className="mon-kotak">
      <h3><Ikon size={16} /> {judul}</h3>
      {data.map(([n, v]) => (
        <div className="mon-baris" key={n}>
          <p><span>{n}</span><b>{formatRupiah(v)}</b></p>
          <i style={{ width: `${(v / total) * 100}%` }} />
        </div>
      ))}
      {selisih !== 0 && <p className="mon-selisih"><span>Selisih pada data laporan</span><b>-{formatRupiah(Math.abs(selisih))}</b></p>}
      <p className="mon-total"><span>Total</span><b>{formatRupiah(total)}</b></p>
    </div>
  );
}

export default function Keuangan() {
  const [filter, setFilter] = useState("Semua Transaksi");
  const [pesan, setPesan] = useState(false);
  const tren = PROYEKSI_BULANAN.slice(5, 11);
  const maks = 24000000;
  const selisih = nov.totalPendapatan - MASUK.reduce((t, [, v]) => t + v, 0);

  return (
    <div className="dash">
      <h1 className="ad-title">Keuangan</h1>
      <p className="ad-sub">Catatan Pemasukan &amp; Pengeluaran Platform (November 2026)</p>
      <div className="dash-stats mon-atas">
        {[[DollarSign, "Total Pendapatan", formatRupiah(nov.totalPendapatan), "#1a9e48"], [TrendingDown, "Total Pengeluaran", formatRupiah(nov.biayaOperasional), "#d6333f"],
          [Wallet, "Laba bersih", formatRupiah(nov.labaBersih), "#ff8d28"], [Percent, "Margin Keuntungan", `${((nov.labaBersih / nov.totalPendapatan) * 100).toFixed(2).replace(".", ",")}%`, "#ff8d28"]].map(([I, l, n, w]) => (
          <div className="dash-stat" key={l}><div className="dash-stat__top"><span className="dash-stat__icon"><I size={15} /></span></div><small>{l}</small><strong style={{ color: w }}>{n}</strong></div>
        ))}
      </div>

      <div className="dash-panel dash-panel--wide mon-tren">
        <h3>Tren Keuangan Bulanan</h3>
        <div className="chart">
          <div className="chart__y">{[0, 6, 12, 18, 24].map((v) => <span key={v}>{v}jt</span>)}</div>
          <div className="chart__plot">
            {tren.map((b) => (
              <div className="chart__col" key={b.bulan} tabIndex={0}>
                <div className="chart__bar" style={{ height: `${(b.totalPendapatan / maks) * 100}%` }} data-tip={formatRupiah(b.totalPendapatan)} />
                <span className="chart__x">{b.bulan}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mon-kotak">
        <div className="mon-tab">
          {["Semua Transaksi", "Pemasukan", "Pengeluaran"].map((t) => <button type="button" key={t} className={filter === t ? "on" : ""} onClick={() => setFilter(t)}>{t}</button>)}
        </div>
        {TRANSAKSI.filter((t) => filter === "Semua Transaksi" || t.masuk === (filter === "Pemasukan")).map((t) => (
          <div className={`mon-trx ${t.masuk ? "masuk" : "keluar"}`} key={t.nama}>
            <span>{t.masuk ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}</span>
            <div>{t.nama}<small>{t.tag}</small></div>
            <b>{t.masuk ? "+" : "-"} {formatRupiah(t.nilai)}</b>
          </div>
        ))}
      </div>

      <div className="mon-grid">
        <Rincian judul="Rincian Pemasukan" Ikon={ArrowUpRight} data={MASUK} total={nov.totalPendapatan} selisih={selisih} />
        <Rincian judul="Struktur Biaya (Cost Structure)" Ikon={ArrowDownRight} data={KELUAR} total={nov.biayaOperasional} />
      </div>

      <div className="mon-saldo">
        <div>Saldo Siap Dicairkan<strong>{formatRupiah(nov.labaBersih)}</strong><small>Minimum Penarikan Rp50.000</small></div>
        <button type="button" onClick={() => setPesan(true)}>Tarik Dana</button>
        {pesan && <p role="status">Penarikan dana belum tersambung ke bank. Tidak ada uang yang dipindahkan.</p>}
      </div>

      <details className="mon-kotak">
        <summary>Proyeksi Jan–Des</summary>
        <div className="mon-gulir">
          <table>
            <thead><tr>{["Bulan", "Transaksi", "Komisi", "Layanan", "Prioritas", "Iklan", "Sponsor", "Pendapatan", "Operasional", "Laba Bersih"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {PROYEKSI_BULANAN.map((b) => (
                <tr key={b.bulan}>
                  <td>{b.bulan}</td><td>{b.transaksi}</td>
                  {[b.komisi, b.biayaLayanan, b.prioritas, b.iklan, b.sponsor, b.totalPendapatan, b.biayaOperasional, b.labaBersih].map((v, i) => <td key={i}>{formatRupiah(v)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}