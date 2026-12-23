// Login ADMIN — halaman TERPISAH di alamat /admin/login (tidak ditautkan dari login UMKM/Mahasiswa).
// Diperiksa backend; hanya akun ber-role "admin" yang lolos.
// Akun admin dibuat lewat terminal:  php buat_admin.php "Nama" email password
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getAdmin, login } from "../../utils/auth";
import { pesanError } from "../../utils/api";
import "../Login.css";

function AdminLogin() {
  const navigate = useNavigate();
  const [masuk, setMasuk] = useState("");
  const [password, setPassword] = useState("");
  const [galat, setGalat] = useState("");
  const [memproses, setMemproses] = useState(false);

  if (getAdmin()) return <Navigate to="/admin" replace />;

  const handleLogin = async (e) => {
    e.preventDefault();
    setGalat("");
    if (!masuk.trim() || !password) return setGalat("Email dan password wajib diisi.");

    setMemproses(true);
    try {
      await login(masuk.trim(), password, "admin");
      navigate("/admin", { replace: true });
    } catch (err) {
      setGalat(pesanError(err, "Login gagal."));
    } finally {
      setMemproses(false);
    }
  };

  return (
    <div className="lg">
      <div>
        <div className="lg__card">
          <form className="lg__form" onSubmit={handleLogin} noValidate>
            <h1>Log- In</h1>
            <p className="lg__or">Panel Admin Mahakarya</p>

            <input className="lg__field" placeholder="Email admin" autoComplete="username" value={masuk} onChange={(e) => setMasuk(e.target.value)} />
            <input type="password" className="lg__field" placeholder="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />

            {galat && <div className="lg__err" role="alert">{galat}</div>}

            <button className="lg__btn" disabled={memproses}>{memproses ? "Memproses..." : "Log-in"}</button>
          </form>

          <div className="lg__hello">
            <h2>Hello, Admin!</h2>
            <p>Kelola jasa, pengguna, pesanan, dan pembayaran Mahakarya.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
