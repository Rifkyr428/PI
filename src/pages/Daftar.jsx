// Pendaftaran akun UMKM (customer) → register_umkm.php
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { http, pesanError } from "../utils/api";
import "./Login.css";

function Daftar() {
  const navigate = useNavigate();
  const [f, setF] = useState({ nama: "", nama_umkm: "", email: "", telepon: "", password: "", konfirmasi_password: "" });
  const [toko, setToko] = useState(null); // foto toko (opsional)
  const [galat, setGalat] = useState("");
  const [memproses, setMemproses] = useState(false);
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const periksa = () => {
    if (!f.nama.trim()) return "Nama lengkap wajib diisi.";
    if (!f.nama_umkm.trim()) return "Nama toko wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return "Format email tidak valid.";
    if (!/^\+?[0-9\s-]{9,20}$/.test(f.telepon.trim())) return "Nomor telepon tidak valid (9–20 digit).";
    if (f.password.length < 8) return "Password minimal 8 karakter.";
    if (f.password !== f.konfirmasi_password) return "Konfirmasi password tidak cocok.";
    if (toko && toko.size > 5 * 1024 * 1024) return "Ukuran foto toko maksimal 5 MB.";
    return "";
  };

  const handleDaftar = async (e) => {
    e.preventDefault();
    const pesan = periksa();
    setGalat(pesan);
    if (pesan) return;

    setMemproses(true);
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      if (toko) fd.append("foto_toko", toko);
      await http.post("/register_umkm.php", fd);
      await Swal.fire({ icon: "success", title: "Berhasil!", text: "Akun UMKM berhasil dibuat. Silakan login.", confirmButtonColor: "#f9a824" });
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
          <h1 style={{ fontSize: 26 }}>Daftar UMKM</h1>
          <p className="lg__or">daftar untuk memesan jasa kreatif</p>

          <div className="lg__grid">
            <input className="lg__field lg__full" placeholder="Nama lengkap" value={f.nama} onChange={ubah("nama")} />
            <input className="lg__field lg__full" placeholder="Nama toko" value={f.nama_umkm} onChange={ubah("nama_umkm")} />
            <input className="lg__field lg__full" placeholder="Email" value={f.email} onChange={ubah("email")} autoComplete="email" />
            <input className="lg__field lg__full" placeholder="Nomor telepon" value={f.telepon} onChange={ubah("telepon")} />
            <input type="password" className="lg__field" placeholder="Password (min. 8)" value={f.password} onChange={ubah("password")} autoComplete="new-password" />
            <input type="password" className="lg__field" placeholder="Konfirmasi password" value={f.konfirmasi_password} onChange={ubah("konfirmasi_password")} autoComplete="new-password" />
            <label className="lg__file lg__full">
              <span>Foto toko (opsional, jpg / png / webp, maks. 5 MB)</span>
              <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setToko(e.target.files[0] || null)} />
            </label>
          </div>

          {galat && <div className="lg__err" role="alert" style={{ margin: "4px 0 8px" }}>{galat}</div>}

          <button className="lg__btn" disabled={memproses}>{memproses ? "Memproses..." : "Daftar"}</button>
          <div className="lg__links">Sudah punya akun? <Link to="/">Log-In</Link></div>
        </form>

        <div className="lg__hello" style={{ left: 0, right: "auto", borderRadius: "30px 150px 150px 30px" }}>
          <h2>Welcome Back!</h2>
          <p>Enter your personal details to use all of site features</p>
        </div>
      </div>
    </div>
  );
}

export default Daftar;