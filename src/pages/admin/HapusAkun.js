// Konfirmasi lalu hapus akun (dipakai halaman Mahasiswa dan User)
import Swal from "sweetalert2";
import { http, pesanError } from "../../utils/api";

export async function hapusAkun(akun) {
  const jawab = await Swal.fire({
    icon: "warning",
    title: `Hapus ${akun.nama}?`,
    text: "Akun yang dihapus tidak bisa dikembalikan.",
    showCancelButton: true,
    confirmButtonText: "Ya, hapus",
    cancelButtonText: "Batal",
    confirmButtonColor: "#d71d20",
  });
  if (!jawab.isConfirmed) return false;
  try {
    await http.post("/hapus_user.php", { id_user: akun.id });
    return true;
  } catch (e) {
    const pesan = e.response?.status === 404 && !e.response?.data?.message
      ? "File hapus_user.php belum ada di folder backend."
      : pesanError(e);
    await Swal.fire({ icon: "error", title: "Tidak bisa dihapus", text: pesan, confirmButtonColor: "#ff8d28" });
    return false;
  }
}