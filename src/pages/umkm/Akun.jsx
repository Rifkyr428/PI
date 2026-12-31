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
  ["nama_umkm", "Nama Toko"],
];

function Akun() {
  const navigate = useNavigate();
  const user = useUser();
  const [modal, setModal] = useState(null); // jenis yang sedang diedit

  // Ambil data terbaru dari server
  useEffect(() => {
    http.get("/get_profil.php").then((r) => perbaruiUser(r.data)).catch(() => {});
  }, []);

  const unggahToko = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return Swal.fire({ icon: "error", title: "Ukuran gambar maksimal 5 MB" });
    const fd = new FormData();
    fd.append("foto_toko", file);
    try {
      const r = await http.post("/edit_profil.php", fd);
      perbaruiUser(r.data.user);
      Swal.fire({ icon: "success", title: "Gambar toko disimpan", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal", text: pesanError(err) });
    }
  };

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

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 11, flexWrap: "wrap" }}>
          <span style={{ width: 150, fontWeight: 500 }}>Gambar Toko</span>
          <span style={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
            {user?.foto_toko
              ? <img src={urlFile(user.foto_toko)} alt="Toko" style={{ width: 180, height: 110, objectFit: "cover", borderRadius: 8 }} />
              : <span style={{ color: "#888" }}>Belum ada gambar</span>}
          </span>
          <label className="um-btn" style={{ height: 24, padding: "0 18px", fontSize: 9, display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            Edit
            <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={unggahToko} hidden />
          </label>
        </div>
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