// Pop-up Syarat & Ketentuan yang muncul setelah UMKM / Mahasiswa berhasil login.
// Tetap tampil (juga setelah halaman dimuat ulang) sampai pengguna mencentang lalu menekan "Lanjutkan".
import { useState } from "react";
import SyaratModal from "./SyaratModal.jsx";
import { KUNCI_SYARAT_TUNGGU, useUser } from "../utils/auth.js";
import "../pages/landingpage.css"; // gaya pop-up (.mk-modal)

function SyaratSetelahLogin() {
  const user = useUser(); // ikut berubah saat login / logout
  const [, segarkan] = useState(0);
  const buka = Boolean(user) && user.role !== "admin" && localStorage.getItem(KUNCI_SYARAT_TUNGGU) === "1";

  const setuju = () => {
    localStorage.removeItem(KUNCI_SYARAT_TUNGGU);
    segarkan((n) => n + 1);
  };

  return <SyaratModal buka={buka} tutup={setuju} />;
}

export default SyaratSetelahLogin;