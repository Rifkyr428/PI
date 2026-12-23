import Swal from "sweetalert2";
import { getUser } from "./auth";

// Hanya UMKM yang sudah login yang boleh memesan. Mengembalikan true jika boleh.
export async function bolehMemesan(navigate, kembaliKe) {
  const user = getUser();
  if (!user) {
    const r = await Swal.fire({
      icon: "info", title: "Masuk dulu ya", text: "Silakan login sebagai UMKM untuk memesan jasa.",
      showCancelButton: true, confirmButtonText: "Ke halaman login", cancelButtonText: "Nanti", confirmButtonColor: "#ff8d28",
    });
    if (r.isConfirmed) navigate("/", { state: { dari: kembaliKe } });
    return false;
  }
  if (user.role !== "umkm") {
    Swal.fire({ icon: "info", title: "Khusus UMKM", text: "Hanya akun UMKM yang dapat memesan jasa.", confirmButtonColor: "#ff8d28" });
    return false;
  }
  return true;
}