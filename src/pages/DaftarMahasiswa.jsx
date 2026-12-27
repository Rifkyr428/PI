// Pendaftaran MAHASISWA (penyedia jasa) → register_mahasiswa.php.
// Akun baru berstatus "menunggu verifikasi" sampai disetujui admin.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { http, pesanError } from "../utils/api";
import MetodeTerimaForm, { METODE_KOSONG, periksaMetode } from "../components/MetodeTerimaForm.jsx";
import "./Login.css";

const KOSONG = {
  nama: "", email: "", telepon: "", kontak_publik: "", universitas: "", jurusan_semester: "",
  password: "", konfirmasi_password: "",
};

function DaftarMahasiswa() {
  const navigate = useNavigate();
  const [f, setF] = useState(KOSONG);
  const [kartu, setKartu] = useState(null);
  const [metode, setMetode] = useState(METODE_KOSONG); // metode penerimaan pembayaran (Bank / E-Wallet)
  const [setuju, setSetuju] = useState(false);
  const [galat, setGalat] = useState("");
  const [memproses, setMemproses] = useState(false);
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Validasi di browser (backend memeriksa ulang)
  const periksa = () => {
    if (!f.nama.trim()) return "Nama lengkap wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return "Format email tidak valid.";
    if (!/^\+?[0-9\s-]{9,20}$/.test(f.telepon.trim())) return "Nomor telepon tidak valid (9–20 digit).";
    const k = f.kontak_publik.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k) && !/^\+?[0-9\s-]{9,20}$/.test(k)) return "Isi kontak publik dengan nomor telepon atau email yang valid.";
    if (!f.universitas.trim()) return "Universitas wajib diisi.";
    if (!f.jurusan_semester.trim()) return "Jurusan & semester wajib diisi.";
    if (f.password.length < 8) return "Password minimal 8 karakter.";
    if (f.password !== f.konfirmasi_password) return "Konfirmasi password tidak cocok.";
    if (!kartu) return "Foto kartu mahasiswa wajib diunggah.";
    const pm = periksaMetode(metode);
    if (pm) return pm;
    if (!setuju) return "Anda harus menyetujui Syarat & Ketentuan.";
    return "";
  };

  const handleDaftar = async (e) => {
    e.preventDefault();
    const pesan = periksa();
    setGalat(pesan);
    if (pesan) return;

    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v.trim ? v.trim() : v));
    fd.append("foto_kartu", kartu);
    // Nomor telepon sebagai kontak publik disimpan server sebagai WhatsApp
    if (!f.kontak_publik.includes("@")) fd.append("whatsapp", f.kontak_publik.trim());
    Object.entries(metode).forEach(([k, v]) => fd.append(k, v));

    setMemproses(true);
    try {
      await http.post("/register_mahasiswa.php", fd);
      await Swal.fire({
        icon: "success",
        title: "Pendaftaran berhasil!",
        text: "Akun Anda menunggu verifikasi admin. Anda sudah bisa login.",
        confirmButtonColor: "#f9a824",
      });
      navigate("/");
    } catch (err) {
      setGalat(pesanError(err, "Pendaftaran gagal."));
    } finally {
      setMemproses(false);
    }
  };

  return (
    <div className="lg">
      <div className="lg__card lg__card--daftar">
        <form className="lg__form lg__form--tight" style={{ marginLeft: "auto" }} onSubmit={handleDaftar} noValidate>
          <h1 style={{ fontSize: 26 }}>Daftar Mahasiswa</h1>
          <p className="lg__or">daftar sebagai penyedia jasa kreatif</p>

          <div className="lg__grid">
            <input className="lg__field lg__full" placeholder="Nama lengkap" value={f.nama} onChange={ubah("nama")} />
            <input className="lg__field lg__full" placeholder="Email" value={f.email} onChange={ubah("email")} autoComplete="email" />
            <input className="lg__field lg__full" placeholder="Nomor telepon" value={f.telepon} onChange={ubah("telepon")} />
            <input className="lg__field lg__full" aria-label="Kontak publik" placeholder="Kontak publik: No. HP atau email untuk dihubungi UMKM" value={f.kontak_publik} onChange={ubah("kontak_publik")} />
            <input className="lg__field lg__full" placeholder="Universitas" value={f.universitas} onChange={ubah("universitas")} />
            <input className="lg__field lg__full" placeholder="Jurusan & semester, mis. Bisnis Digital Semester 4" value={f.jurusan_semester} onChange={ubah("jurusan_semester")} />
            <input type="password" className="lg__field" placeholder="Password (min. 8)" value={f.password} onChange={ubah("password")} autoComplete="new-password" />
            <input type="password" className="lg__field" placeholder="Konfirmasi password" value={f.konfirmasi_password} onChange={ubah("konfirmasi_password")} autoComplete="new-password" />
            <label className="lg__file lg__full">
              <span>Foto kartu mahasiswa (jpg / png, maks. 5 MB)</span>
              <input type="file" accept="image/*" onChange={(e) => setKartu(e.target.files[0] || null)} />
            </label>
          </div>

          <MetodeTerimaForm nilai={metode} onChange={setMetode} />

          <label className="lg__cek">
            <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
            <span>Saya menyetujui Syarat &amp; Ketentuan Mahakarya, termasuk komisi platform 10% dari setiap pesanan selesai.</span>
          </label>

          {galat && <div className="lg__err" role="alert" style={{ margin: "4px 0 8px" }}>{galat}</div>}

          <button className="lg__btn" disabled={memproses}>{memproses ? "Memproses..." : "Daftar"}</button>
          <div className="lg__links">Sudah punya akun? <Link to="/">Log-In</Link></div>
        </form>

        <div className="lg__hello" style={{ left: 0, right: "auto", borderRadius: "30px 150px 150px 30px" }}>
          <h2>Welcome!</h2>
          <p>Tunjukkan karya kreatifmu dan dapatkan pesanan dari UMKM di seluruh Indonesia.</p>
        </div>
      </div>
    </div>
  );
}

export default DaftarMahasiswa;