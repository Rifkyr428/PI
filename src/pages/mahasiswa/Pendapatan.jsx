// Pendapatan mahasiswa: transaksi asli dari database (get_transaksi.php)
import { useEffect, useState } from "react";
import { Wallet, Clock, Percent, AlertCircle } from "lucide-react";
import { Pill } from "../../components/ui.jsx";
import { http, pesanError, rupiah } from "../../utils/api";

function Pendapatan() {
  const [data, setData] = useState({ ringkasan: {}, data: [] });
  const [galat, setGalat] = useState("");

  useEffect(() => {
    const muat = () => http.get("/get_transaksi.php")
      .then((r) => { setData(r.data); setGalat(""); })
      .catch((e) => setGalat(pesanError(e, "Gagal memuat pendapatan.")));
    muat();
    const t = setInterval(muat, 30000);
    return () => clearInterval(t);
  }, []);

  const r = data.ringkasan || {};
  const menunggu = data.data.filter((x) => x.status === "menunggu").length;
  const stats = [
    { ikon: Wallet, warna: "#26bd47", nilai: rupiah(r.pendapatan_bersih), label: "Pendapatan Bersih", cat: "Setelah Komisi 10%" },
    { ikon: Clock, warna: "#ff8d28", nilai: rupiah(r.menunggu_cair), label: "Menunggu Cair", cat: `${menunggu} Pesanan` },
    { ikon: Percent, warna: "#8a8a8a", nilai: rupiah(r.biaya_platform), label: "Biaya Platform", cat: "Komisi (10%)" },
  ];

  return (
    <>
      <h2 className="mh-h" style={{ fontSize: 16, marginBottom: 14 }}>Pendapatan</h2>
      {galat && <p role="alert" style={{ fontSize: 12, color: "#c92a2a" }}>{galat}</p>}

      <div className="mh-stats" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))" }}>
        {stats.map((s) => {
          const Ikon = s.ikon;
          return (
            <div className="mh-stat" key={s.label}>
              <div className="mh-stat__ico" style={{ background: s.warna }}><Ikon /></div>
              <strong>{s.nilai}</strong>
              <span>{s.label}</span>
              <small style={{ color: "#555" }}>{s.cat}</small>
            </div>
          );
        })}
      </div>

      <div style={{ background: "#ffe3c9", border: "1px solid #ffc08a", borderRadius: 8, padding: "8px 14px", fontSize: 9, color: "#8a4a10", display: "flex", gap: 8, alignItems: "center", marginBottom: 20 }}>
        <AlertCircle size={13} />
        <span><b>Kebijakan komisi:</b> Mahakarya memungut komisi <b>10%</b> dari setiap pesanan yang berhasil diselesaikan. Dana dicairkan ke rekening Anda dalam <b>2 hari kerja</b> setelah pesanan dinyatakan selesai.</span>
      </div>

      <div className="mh-card">
        <div className="mh-card__head" style={{ fontSize: 13 }}>Riwayat Transaksi</div>
        <div className="mh-scroll">
          <table className="mh-table">
            <thead>
              <tr><th>Tanggal</th><th>ID Pesanan</th><th>Deskripsi</th><th>Bruto</th><th>Komisi</th><th>Bersih</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.data.map((x) => (
                <tr key={x.id}>
                  <td>{new Date(x.tanggal).toLocaleDateString("id-ID")}</td><td>{x.kode}</td><td>{x.judul_jasa}</td>
                  <td>{rupiah(x.bruto)}</td>
                  <td className="minus">-{rupiah(x.komisi)}</td>
                  <td className="plus">{rupiah(x.bersih)}</td>
                  <td><Pill tipe={x.status === "cair" ? "cair" : "wait"}>{x.status === "cair" ? "Cair" : "Menunggu"}</Pill></td>
                </tr>
              ))}
              {data.data.length === 0 && <tr><td colSpan={7}>Belum ada transaksi.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default Pendapatan;