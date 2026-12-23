import { Wallet, Clock, Percent, AlertCircle } from "lucide-react";
import { Pill } from "../../components/ui.jsx";

const RIWAYAT = [
  ["01-06-2026", "ORD-001", "Desain Logo Seblak Nisa", "Cair"],
  ["08-06-2026", "ORD-002", "Desain Logo Warnet Paket", "Cair"],
  ["15-06-2026", "ORD-003", "Desain Logo Bakso Juara", "Cair"],
  ["23-06-2026", "ORD-004", "Desain Logo Es Teller 88", "Cair"],
  ["01-07-2026", "ORD-005", "Desain Logo Gejrek Aveka", "Cair"],
  ["08-07-2026", "ORD-006", "Desain Logo Tahu Jeletot 14", "Menunggu"],
  ["15-07-2026", "ORD-007", "Desain Logo Logic Caffe", "Menunggu"],
];

function Pendapatan() {
  const stats = [
    { ikon: Wallet, warna: "#26bd47", nilai: "Rp 450.000", label: "Pendapatan Bersih", cat: "Setelah Komisi 10%" },
    { ikon: Clock, warna: "#ff8d28", nilai: "Rp 180.000", label: "Menunggu Cair", cat: "2 Pesanan Aktif" },
    { ikon: Percent, warna: "#8a8a8a", nilai: "Rp 70.000", label: "Biaya Platform", cat: "Komisi (10%)" },
  ];

  return (
    <>
      <h2 className="mh-h" style={{ fontSize: 16, marginBottom: 14 }}>Pendapatan</h2>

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
              {RIWAYAT.map((r) => (
                <tr key={r[1]}>
                  <td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td>
                  <td>Rp 100.000</td>
                  <td className="minus">-Rp 10.000</td>
                  <td className="plus">Rp 90.000</td>
                  <td><Pill tipe={r[3] === "Cair" ? "cair" : "wait"}>{r[3]}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default Pendapatan;
