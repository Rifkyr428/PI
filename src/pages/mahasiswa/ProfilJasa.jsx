import { useState } from "react";
import Swal from "sweetalert2";
import { ImagePlus, Save, BadgeCheck, Palette, Megaphone, Code, Camera, FileText, Pen } from "lucide-react";
import { getUser } from "../../utils/auth";
import { Avatar } from "../../components/ui.jsx";
import { asset } from "../../utils/asset";
import { rupiah } from "../../utils/api";
import FotoProfilEditor from "../../components/FotoProfilEditor.jsx";
import MetodeTerimaCard from "../../components/MetodeTerimaCard.jsx";

const KATEGORI = [
  ["Desain Grafis", Palette], ["Digital Marketing", Megaphone], ["Programming", Code],
  ["Fotografi & Videografi", Camera], ["Penulisan", FileText], ["Ilustrasi", Pen],
];
const KEY = "mahakarya_profil_jasa";

const awal = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch { /* abaikan */ }
  return {
    nama: "Muhammad Rifky Ramadhan", universitas: "Universitas Logistik dan Bisnis Internasional",
    jurusan: "Bisnis Digital Semester 4", wa: "085710826393",
    bio: "Halo! Saya seorang desainer logo dengan pengalaman 1 tahun dalam menciptakan identitas visual yang menarik dan profesional. Siap membantu mewujudkan logo yang unik, kreatif, dan sesuai dengan karakter brand Anda.",
    judul: "Desain Logo Untuk Brand anda", kategori: "Desain Grafis",
    deskripsi: "Saya akan membuat logo unik dan profesional sesuai dengan identitas brand Anda.",
    harga: 100000, waktu: "7 Hari", revisi: "3x",
  };
};

const Field = ({ label, children }) => (
  <label style={{ display: "block", marginBottom: 14 }}>
    <span style={{ display: "block", fontSize: 10, marginBottom: 4 }}>{label}</span>
    {children}
  </label>
);
const input = { width: "100%", height: 28, border: "1px solid #ccc", borderRadius: 8, padding: "0 12px", fontSize: 10, outline: 0, background: "#fff" };

function ProfilJasa() {
  const user = getUser();
  const [f, setF] = useState(awal);
  const [kartu, setKartu] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const bersih = Math.round(Number(f.harga || 0) * 0.9);

  const simpan = () => {
    localStorage.setItem(KEY, JSON.stringify(f));
    Swal.fire({ icon: "success", title: "Berhasil!", text: "Perubahan disimpan", timer: 1500, showConfirmButton: false });
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <h2 className="mh-h" style={{ fontSize: 15, marginBottom: 12 }}>Profil &amp; Pengaturan Jasa</h2>

      <div className="mh-card">
        <div className="mh-card__body">
          <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 10 }}>Foto Profil</div>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <FotoProfilEditor size={54} />
            <div>
              <b style={{ fontSize: 11, fontWeight: 500 }}>{user?.nama}</b>
              <div style={{ fontSize: 8, color: "#999" }}>{f.jurusan} · {f.universitas}</div>
              <div style={{ fontSize: 8, color: "#ff8d28", display: "flex", alignItems: "center", gap: 3 }}><BadgeCheck size={10} /> Mahasiswa Terverifikasi</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mh-card">
        <div className="mh-card__body">
          <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 12 }}>Informasi Pribadi</div>
          <Field label="Nama Lengkap"><input style={input} value={f.nama} onChange={set("nama")} /></Field>
          <Field label="Universitas"><input style={input} value={f.universitas} onChange={set("universitas")} /></Field>
          <Field label="Jurusan & semester"><input style={input} value={f.jurusan} onChange={set("jurusan")} /></Field>
          <Field label="Nomor WhatsApp"><input style={input} value={f.wa} onChange={set("wa")} /></Field>
          <Field label="Upload Foto Kartu Mahasiswa Anda">
            <div style={{ position: "relative", height: 70, background: "#d9d9d9", borderRadius: 6, display: "grid", placeItems: "center", overflow: "hidden", cursor: "pointer" }}>
              {kartu ? <img src={kartu} alt="" style={{ height: "100%" }} /> : (
                <div style={{ textAlign: "center", fontSize: 10, fontWeight: 600, color: "#666" }}><ImagePlus size={16} /><br />Upload Gambar</div>
              )}
              <input type="file" accept="image/*" style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                onChange={(e) => e.target.files[0] && setKartu(URL.createObjectURL(e.target.files[0]))} />
            </div>
          </Field>
          <Field label="Bio Singkat">
            <textarea style={{ ...input, height: 56, padding: 8, resize: "none" }} value={f.bio} onChange={set("bio")} />
          </Field>
        </div>
      </div>

      <div className="mh-card">
        <div className="mh-card__body">
          <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 12 }}>Pengaturan Jasa</div>
          <Field label="Judul Jasa"><input style={input} value={f.judul} onChange={set("judul")} /></Field>

          <div style={{ fontSize: 10, marginBottom: 6 }}>Kategori Jasa</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10, marginBottom: 14 }}>
            {KATEGORI.map(([nama, Ikon]) => (
              <button key={nama} type="button" onClick={() => setF({ ...f, kategori: nama })}
                style={{ height: 26, borderRadius: 14, border: `1px solid ${f.kategori === nama ? "#ff8d28" : "#bbb"}`,
                  background: f.kategori === nama ? "#fff0e0" : "#fff", fontSize: 9, fontWeight: 500, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Ikon size={12} /> {nama}
              </button>
            ))}
          </div>

          <Field label="Deskripsi Jasa">
            <textarea style={{ ...input, height: 56, padding: 8, resize: "none" }} value={f.deskripsi} onChange={set("deskripsi")} />
          </Field>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            <Field label="Harga (Rp)"><input type="number" style={input} value={f.harga} onChange={set("harga")} /></Field>
            <Field label="Waktu (Hari)">
              <select style={input} value={f.waktu} onChange={set("waktu")}>{["3 Hari", "5 Hari", "7 Hari", "14 Hari"].map((x) => <option key={x}>{x}</option>)}</select>
            </Field>
            <Field label="Revisi">
              <select style={input} value={f.revisi} onChange={set("revisi")}>{["1x", "2x", "3x", "Unlimited"].map((x) => <option key={x}>{x}</option>)}</select>
            </Field>
          </div>

          <div style={{ background: "#dff7e6", border: "1px solid #b7ecc6", borderRadius: 6, padding: "6px 10px", display: "flex", justifyContent: "space-between", fontSize: 8, color: "#1a8f45" }}>
            <span>Pendapatan bersih (setelah komisi 10%)</span><b>{rupiah(bersih)}</b>
          </div>
        </div>
      </div>

      <MetodeTerimaCard />

      <button className="mh-btn" onClick={simpan}><Save size={12} /> Simpan Perubahan</button>
    </div>
  );
}

export default ProfilJasa;
