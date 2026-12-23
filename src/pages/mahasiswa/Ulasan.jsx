import { Stars } from "../../components/ui.jsx";
import { Avatar } from "../../components/ui.jsx";
import { asset } from "../../utils/asset.js";

const ULASAN = [
  { nama: "Anisa Dwi Safitri", waktu: "3 hari yang lalu", n: 5, teks: "Hasilnya sangat memuaskan! Rifky sangat profesional dan responsif. Logo yang dibuat sesuai dengan ekspektasi bahkan melebihi. Highly recommended!", untuk: "Desain Logo", foto: asset("ellipse-3.png") },
  { nama: "Windah Basudara", waktu: "1 hari yang lalu", n: 4, teks: "Sangat puas dengan hasilnya! Rifky bekerja secara profesional, komunikatif, dan cepat merespons. Desain logo yang dihasilkan sesuai dengan kebutuhan saya, bahkan melampaui ekspektasi. Sangat direkomendasikan!", untuk: "Desain Logo", foto: "" },
];
const RATA = 4.9; // nilai rata-rata sesuai desain Figma

function Ulasan() {
  return (
    <>
      <h2 className="mh-h" style={{ fontSize: 16, marginBottom: 14 }}>Ulasan &amp; rating</h2>

      <div className="mh-card">
        <div className="mh-card__body" style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}>{RATA}</div>
            <Stars n={5} size={13} />
            <div style={{ fontSize: 8, color: "#999", marginTop: 2 }}>{ULASAN.length} Ulasan</div>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            {[5, 4, 3, 2, 1].map((b) => {
              const jml = ULASAN.filter((u) => u.n === b).length;
              return (
                <div key={b} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 8, width: 14, color: "#ff8d28" }}>{b}★</span>
                  <div style={{ flex: 1, height: 3, background: "#e5e5e5" }}>
                    <div style={{ width: `${(jml / ULASAN.length) * 100}%`, height: "100%", background: "#ff8d28" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {ULASAN.map((u) => (
        <div key={u.nama} className="mh-card" style={{ marginBottom: 10 }}>
          <div className="mh-card__body" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Avatar src={u.foto} nama={u.nama} size={34} />
            <div style={{ flex: 1, minWidth: 220 }}>
              <b style={{ fontSize: 10, fontWeight: 500 }}>{u.nama}</b>
              <div style={{ fontSize: 9, color: "#888" }}>{u.waktu}</div>
              <p style={{ fontSize: 9, margin: "6px 0 4px" }}>{u.teks}</p>
              <div style={{ fontSize: 8, color: "#aaa" }}>Untuk: {u.untuk}</div>
            </div>
            <Stars n={u.n} size={14} />
          </div>
        </div>
      ))}
    </>
  );
}

export default Ulasan;
