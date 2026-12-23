// Foto profil yang bisa diklik untuk diganti. Alur: pilih file → pratinjau → Simpan / Batal.
// Disimpan ke backend (edit_profil.php); foto baru langsung tampil di semua halaman lewat useUser().
import { useRef } from "react";
import Swal from "sweetalert2";
import { Camera } from "lucide-react";
import { Avatar } from "./ui.jsx";
import { http, pesanError, urlFile } from "../utils/api";
import { perbaruiUser, useUser } from "../utils/auth";
import "./FotoProfilEditor.css";

const EKSTENSI = ["jpg", "jpeg", "png", "webp"];
const MAKS = 2 * 1024 * 1024; // 2 MB

function FotoProfilEditor({ size = 54 }) {
  const user = useUser();
  const input = useRef(null);

  const peringatan = (judul, teks) =>
    Swal.fire({ icon: "error", title: judul, text: teks, confirmButtonColor: "#ff8d28" });

  const pilih = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // supaya file yang sama bisa dipilih ulang
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();
    if (!EKSTENSI.includes(ext) || !file.type.startsWith("image/")) {
      return peringatan("Format tidak didukung", "Gunakan gambar JPG, PNG, atau WEBP.");
    }
    if (file.size > MAKS) return peringatan("File terlalu besar", "Ukuran foto maksimal 2 MB.");

    const pratinjau = URL.createObjectURL(file);
    const hasil = await Swal.fire({
      title: "Ganti foto profil?",
      text: "Pratinjau foto baru Anda:",
      imageUrl: pratinjau, imageWidth: 180, imageHeight: 180, imageAlt: "Pratinjau foto",
      customClass: { image: "foto-bulat" },
      showCancelButton: true, confirmButtonText: "Simpan", cancelButtonText: "Batal",
      confirmButtonColor: "#ff8d28",
      showLoaderOnConfirm: true,
      allowOutsideClick: () => !Swal.isLoading(),
      preConfirm: async () => {
        try {
          const fd = new FormData();
          fd.append("foto", file);
          const r = await http.post("/edit_profil.php", fd);
          perbaruiUser(r.data.user);
          return true;
        } catch (err) {
          Swal.showValidationMessage(pesanError(err));
          return false;
        }
      },
    });
    URL.revokeObjectURL(pratinjau);
    if (hasil.isConfirmed) {
      Swal.fire({ icon: "success", title: "Foto profil diperbarui", timer: 1400, showConfirmButton: false });
    }
  };

  return (
    <>
      <button type="button" className="fp" onClick={() => input.current?.click()}
        title="Ganti foto profil" aria-label="Ganti foto profil" style={{ width: size, height: size }}>
        <Avatar src={urlFile(user?.foto)} nama={user?.nama || "?"} size={size} />
        <span className="fp__cam"><Camera size={12} /></span>
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pilih} />
    </>
  );
}

export default FotoProfilEditor;
