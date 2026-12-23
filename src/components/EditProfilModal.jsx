// Pop-up edit profil UMKM. Satu komponen untuk semua jenis: username, nama, nama UMKM, email,
// nomor telepon, password, dan avatar. Disimpan ke backend (edit_profil.php / ganti_password.php).
import { useEffect, useState } from "react";
import { AtSign, Building2, Camera, Eye, EyeOff, KeyRound, Mail, Phone, UploadCloud, User, X } from "lucide-react";
import { Avatar } from "./ui.jsx";
import { http, pesanError, urlFile } from "../utils/api";
import "./EditProfilModal.css";

// jenis → tampilan & aturan validasi
const FIELD = {
  username: { judul: "Ubah Username", label: "Username", ikon: AtSign, type: "text", hint: "3–30 karakter: huruf, angka, titik, atau garis bawah.",
    cek: (v) => (/^[A-Za-z0-9_.]{3,30}$/.test(v) ? "" : "Username 3–30 karakter (huruf, angka, titik, garis bawah).") },
  nama: { judul: "Ubah Nama", label: "Nama lengkap", ikon: User, type: "text", hint: "Nama yang tampil di pesanan dan chat.",
    cek: (v) => (v.length >= 2 ? "" : "Nama minimal 2 karakter.") },
  nama_umkm: { judul: "Ubah Nama UMKM", label: "Nama UMKM", ikon: Building2, type: "text", hint: "Nama usaha Anda, ditampilkan kepada mahasiswa penyedia jasa.",
    cek: (v) => (v.length >= 2 ? "" : "Nama UMKM minimal 2 karakter.") },
  email: { judul: "Ubah Email", label: "Alamat email", ikon: Mail, type: "email", hint: "Email dipakai untuk login dan notifikasi.",
    cek: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Format email tidak valid.") },
  telepon: { judul: "Ubah Nomor Telepon", label: "Nomor telepon", ikon: Phone, type: "tel", hint: "Gunakan nomor aktif, mis. 0812xxxxxxxx atau +62812xxxxxxxx.",
    cek: (v) => (/^\+?[0-9\s-]{9,20}$/.test(v) ? "" : "Nomor telepon tidak valid (9–20 digit).") },
};
const EKSTENSI = ["jpg", "jpeg", "png", "webp"];
const MAKS_FOTO = 2 * 1024 * 1024;

function Sandi({ label, nilai, ubah, autoFocus }) {
  const [lihat, setLihat] = useState(false);
  return (
    <div className="ep__field">
      <label className="ep__label">{label}</label>
      <input className="ep__in" type={lihat ? "text" : "password"} value={nilai} onChange={(e) => ubah(e.target.value)} autoFocus={autoFocus} autoComplete="off" />
      <button type="button" className="ep__mata" onClick={() => setLihat(!lihat)} aria-label={lihat ? "Sembunyikan" : "Tampilkan"}>
        {lihat ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function EditProfilModal({ jenis, user, onClose, onSaved }) {
  const f = FIELD[jenis];
  const [nilai, setNilai] = useState(f ? user?.[jenis] || "" : "");
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [ulang, setUlang] = useState("");
  const [berkas, setBerkas] = useState(null);
  const [pratinjau, setPratinjau] = useState("");
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && !menyimpan && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [menyimpan, onClose]);
  useEffect(() => () => { if (pratinjau) URL.revokeObjectURL(pratinjau); }, [pratinjau]);

  const pilihFoto = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (!EKSTENSI.includes(ext) || !file.type.startsWith("image/")) return setGalat("Gunakan gambar JPG, PNG, atau WEBP.");
    if (file.size > MAKS_FOTO) return setGalat("Ukuran foto maksimal 2 MB.");
    setGalat("");
    setBerkas(file);
    setPratinjau(URL.createObjectURL(file));
  };

  const simpan = async (e) => {
    e.preventDefault();
    setGalat("");
    try {
      if (jenis === "password") {
        if (!lama) return setGalat("Password lama wajib diisi.");
        if (baru.length < 8) return setGalat("Password baru minimal 8 karakter.");
        if (baru === lama) return setGalat("Password baru harus berbeda dari password lama.");
        if (baru !== ulang) return setGalat("Konfirmasi password tidak cocok.");
        setMenyimpan(true);
        await http.post("/ganti_password.php", { password_lama: lama, password_baru: baru });
        onSaved(null, "Password berhasil diubah");
      } else if (jenis === "avatar") {
        if (!berkas) return setGalat("Pilih foto terlebih dahulu.");
        setMenyimpan(true);
        const fd = new FormData();
        fd.append("foto", berkas);
        const r = await http.post("/edit_profil.php", fd);
        onSaved(r.data.user, "Foto profil diperbarui");
      } else {
        const v = nilai.trim();
        const pesan = f.cek(v);
        if (pesan) return setGalat(pesan);
        if (v === (user?.[jenis] || "")) return onClose();
        setMenyimpan(true);
        const r = await http.post("/edit_profil.php", { [jenis]: v });
        onSaved(r.data.user, `${f.label} berhasil diperbarui`);
      }
    } catch (err) {
      setGalat(pesanError(err));
      setMenyimpan(false);
    }
  };

  const judul = jenis === "password" ? "Ubah Password" : jenis === "avatar" ? "Ubah Foto Profil" : f.judul;
  const Ikon = jenis === "password" ? KeyRound : jenis === "avatar" ? Camera : f.ikon;

  return (
    <div className="ep" role="dialog" aria-modal="true" aria-labelledby="ep-judul" onClick={(e) => e.target === e.currentTarget && !menyimpan && onClose()}>
      <form className="ep__box" onSubmit={simpan} noValidate>
        <div className="ep__head">
          <span className="ep__ico"><Ikon size={18} /></span>
          <h2 id="ep-judul">{judul}</h2>
          <button type="button" className="ep__x" onClick={onClose} disabled={menyimpan} aria-label="Tutup"><X size={20} /></button>
        </div>

        <div className="ep__body">
          {f && (
            <div className="ep__field">
              <label className="ep__label" htmlFor="ep-in">{f.label}</label>
              <input id="ep-in" className={`ep__in ${galat ? "is-bad" : ""}`} type={f.type} value={nilai} autoFocus
                onChange={(e) => setNilai(e.target.value)} maxLength={150} />
              <p className="ep__hint" style={{ marginTop: 6 }}>{f.hint}</p>
            </div>
          )}

          {jenis === "password" && (
            <>
              <Sandi label="Password lama" nilai={lama} ubah={setLama} autoFocus />
              <Sandi label="Password baru" nilai={baru} ubah={setBaru} />
              <p className="ep__hint">Minimal 8 karakter.</p>
              <Sandi label="Konfirmasi password baru" nilai={ulang} ubah={setUlang} />
            </>
          )}

          {jenis === "avatar" && (
            <div className="ep__avatar">
              <div className="lingkar">
                {pratinjau ? <img src={pratinjau} alt="Pratinjau" /> : <Avatar src={urlFile(user?.foto)} nama={user?.nama || "?"} size={130} />}
              </div>
              <label>
                <UploadCloud size={14} /> {berkas ? "Pilih foto lain" : "Pilih foto"}
                <input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={pilihFoto} />
              </label>
              <p className="ep__hint" style={{ margin: 0 }}>{berkas ? `${berkas.name}` : "JPG, PNG, atau WEBP — maksimal 2 MB."}</p>
            </div>
          )}

          {galat && <div className="ep__err" role="alert">{galat}</div>}
        </div>

        <div className="ep__foot">
          <button type="button" className="ep__btn" onClick={onClose} disabled={menyimpan}>Batal</button>
          <button className="ep__btn ep__btn--fill" disabled={menyimpan}>{menyimpan ? "Menyimpan..." : "Simpan"}</button>
        </div>
      </form>
    </div>
  );
}

export default EditProfilModal;