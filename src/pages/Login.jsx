// Halaman pertama website. Pengguna memilih login sebagai UMKM atau Mahasiswa.
// Login diperiksa backend (login.php), lalu pengguna diarahkan sesuai perannya:
//   UMKM → /beranda · Mahasiswa → /mahasiswa
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { getUser, login, logoutUser, rumahPeran } from "../utils/auth";
import { pesanError } from "../utils/api";
import "./Login.css";

const PERAN = [
  { id: "umkm", label: "UMKM", daftar: "/daftar", teksDaftar: "Daftar gratis?" },
  { id: "mahasiswa", label: "Mahasiswa", daftar: "/daftar-mahasiswa", teksDaftar: "Daftar pembuat jasa?" },
];

function Login() {
  const navigate = useNavigate();
  const lokasi = useLocation();
  const [peran, setPeran] = useState("umkm"); // pilihan "Login sebagai"
  const [masuk, setMasuk] = useState("");
  const [password, setPassword] = useState("");
  const [galat, setGalat] = useState("");
  const [memproses, setMemproses] = useState(false);

  // Halaman login SELALU tampil lebih dulu. Jika sesi lama masih tersimpan, pengguna diberi pilihan
  // untuk melanjutkan atau keluar (tidak lagi dilempar otomatis ke landing page).
  const [sesi, setSesi] = useState(() => getUser());

  const aktif = PERAN.find((p) => p.id === peran);

  const pilihPeran = (id) => {
    setPeran(id);
    setGalat("");
  };

  const handleLogin = async (e) => {
    e.preventDefault(); // mencegah reload halaman
    setGalat("");

    // Validasi input
    if (!masuk.trim()) return setGalat("Email atau username wajib diisi.");
    if (!password) return setGalat("Password wajib diisi.");

    setMemproses(true);
    try {
      const user = await login(masuk.trim(), password, "user", peran);
      // UMKM yang tadinya mencoba memesan dikembalikan ke halaman asalnya
      const tujuan = user.role === "umkm" && lokasi.state?.dari ? lokasi.state.dari : rumahPeran(user.role);
      navigate(tujuan, { replace: true });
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
            <h1>Log-In</h1>
            <p className="lg__or">Masuk sebagai {aktif.label}</p>

            {sesi && (
              <div className="lg__sesi">
                Anda masih masuk sebagai <b>{sesi.nama}</b> ({sesi.role}).
                <span>
                  <button type="button" onClick={() => navigate(rumahPeran(sesi.role))}>Lanjutkan</button>
                  <button type="button" onClick={() => { logoutUser(); setSesi(null); }}>Keluar</button>
                </span>
              </div>
            )}

            <div className="lg__tabs" role="tablist" aria-label="Login sebagai">
              {PERAN.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={peran === p.id}
                  className={`lg__tab ${peran === p.id ? "is-active" : ""}`}
                  onClick={() => pilihPeran(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <input
              className={`lg__field ${galat && !masuk.trim() ? "is-bad" : ""}`}
              placeholder="Email atau username"
              autoComplete="username"
              value={masuk}
              onChange={(e) => setMasuk(e.target.value)}
            />
            <input
              type="password"
              className={`lg__field ${galat && !password ? "is-bad" : ""}`}
              placeholder="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {galat && <div className="lg__err" role="alert">{galat}</div>}

            <button
              type="button"
              className="lg__forgot"
              onClick={() => Swal.fire("Lupa password?", "Silakan hubungi admin Mahakarya.", "info")}
            >
              Forgot your password?
            </button>
            <button className="lg__btn" disabled={memproses}>{memproses ? "Memproses..." : "Log-In"}</button>

            <div className="lg__links">
              <div>{aktif.teksDaftar} <Link to={aktif.daftar}>Daftar</Link></div>
            </div>
          </form>

          <div className="lg__hello">
            <h2>Hello, Friend!</h2>
            <p>
              Register with your personal details to use all <br />
              of site features
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
