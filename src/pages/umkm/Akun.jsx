// Akun Saya (UMKM) — membaca & menyimpan ke backend. Tombol Edit membuka pop-up (EditProfilModal).
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Camera } from "lucide-react";
import EditProfilModal from "../../components/EditProfilModal.jsx";
import { Avatar } from "../../components/ui.jsx";
import { logoutUser, perbaruiUser, useUser } from "../../utils/auth";
import { http, pesanError, urlFile } from "../../utils/api";

const BARIS = [
  ["username", "Username"],
  ["nama", "Nama"],
  ["email", "Email"],
  ["telepon", "Nomor Telepon"],
  ["nama_umkm", "Nama UMKM"],
];

function Akun() {
  const navigate = useNavigate();
  const user = useUser();
  const [modal, setModal] = useState(null); // jenis yang sedang diedit

  // Ambil data terbaru dari server
  useEffect(() => {
    http.get("/get_profil.php").then((r) => perbaruiUser(r.data)).catch(() => {});
  }, []);

  const tersimpan = (userBaru, pesan) => {
    if (userBaru) perbaruiUser(userBaru);
    setModal(null);
    Swal.fire({ icon: "success", title: pesan, timer: 1500, showConfirmButton: false });
  };

  const keluar = () => { logoutUser(); navigate("/"); };

  const hapus = async () => {
    const { value } = await Swal.fire({
      icon: "warning", title: "Hapus akun?", text: "Semua data akun Anda akan dihapus permanen. Masukkan password untuk konfirmasi.",
      input: "password", inputPlaceholder: "Password", showCancelButton: true,
      confirmButtonText: "Hapus", cancelButtonText: "Batal", confirmButtonColor: "#d6303b",
    });
    if (!value) return;
    try {
      await http.post("/hapus_akun.php", { password: value });
      logoutUser();
      await Swal.fire({ icon: "success", title: "Akun dihapus", timer: 1400, showConfirmButton: false });
      navigate("/");
    } catch (e) {
      Swal.fire({ icon: "error", title: "Gagal", text: pesanError(e), confirmButtonColor: "#ff8d28" });
    }
  };

  return (
    <>
      <div className="um-bar">Profil Saya</div>
      <div className="um-wrap">
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 26 }}>
          <Avatar src={urlFile(user?.foto)} nama={user?.nama || "?"} size={84} />
          <div>
            <b style={{ fontSize: 16 }}>{user?.nama}</b>
            <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>{user?.nama_umkm}</div>
            <button className="um-btn um-btn--line" style={{ height: 28, fontSize: 10, padding: "0 14px", gap: 6 }} onClick={() => setModal("avatar")}>
              <Camera size={12} /> Ubah Foto
            </button>
          </div>
        </div>

        {BARIS.map(([k, label]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20, fontSize: 11 }}>
            <span style={{ width: 150, fontWeight: 500 }}>{label}</span>
            <span style={{ flex: 1, textAlign: "right", color: "#222", wordBreak: "break-word" }}>{user?.[k]}</span>
            <button className="um-btn" style={{ height: 24, padding: "0 18px", fontSize: 9 }} onClick={() => setModal(k)}>Edit</button>
          </div>
        ))}

        <hr style={{ margin: "24px 0 18px", borderColor: "#e5e5e5" }} />
        <h3 style={{ fontSize: 15, fontWeight: 500, margin: "0 0 14px" }}>Password</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 11 }}>
          <span style={{ flex: 1 }}>Password</span>
          <button className="um-btn" style={{ height: 24, padding: "0 18px", fontSize: 9 }} onClick={() => setModal("password")}>Edit</button>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 100, flexWrap: "wrap" }}>
          <button className="um-btn um-btn--line" onClick={() => navigate("/beranda")}>Ke Beranda</button>
          <button className="um-btn um-btn--line" onClick={keluar}>Log-Out</button>
          <button className="um-btn um-btn--danger" onClick={hapus}>Hapus Akun</button>
        </div>
      </div>

      {modal && <EditProfilModal jenis={modal} user={user} onClose={() => setModal(null)} onSaved={tersimpan} />}
    </>
  );
}

export default Akun;