import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { API } from "../utils/api";
import { bacaSesi, simpanSesi, hapusSesi } from "../utils/session";

// Penjaga halaman. Peran dicek ke BACKEND (get_profil.php), bukan hanya dari localStorage,
// jadi mengubah isi localStorage tidak memberi akses. Semua endpoint admin tetap dilindungi
// lagi di server (user_login(['admin'])).
function RequireRole({ role, children }) {
  const jenis = role === "admin" ? "admin" : "user";
  const sesi = bacaSesi(jenis);
  const [ok, setOk] = useState(null); // null = sedang diperiksa

  useEffect(() => {
    if (!sesi?.token) { setOk(false); return; }
    axios
      .get(`${API}/get_profil.php`, { headers: { Authorization: `Bearer ${sesi.token}` } })
      .then((r) => {
        if (r.data.role === role) { simpanSesi(jenis, { token: sesi.token, user: r.data }); setOk(true); }
        else { hapusSesi(jenis); setOk(false); }
      })
      .catch((err) => {
        if (err.response) { hapusSesi(jenis); setOk(false); }   // 401/403 → tolak
        else setOk(sesi.user?.role === role);                    // server mati → tampilkan, tapi data tetap dijaga backend
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  if (!sesi?.token || sesi.user?.role !== role || ok === false) {
    return <Navigate to={role === "admin" ? "/admin/login" : "/"} replace />;
  }
  if (ok === null) return <div style={{ padding: 40, fontFamily: "Poppins, sans-serif" }}>Memeriksa akses...</div>;
  return children;
}

export default RequireRole;
