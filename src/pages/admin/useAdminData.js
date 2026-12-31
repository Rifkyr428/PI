import { useCallback, useEffect, useState } from "react";
import { http, pesanError } from "../../utils/api";

// Data panel admin dari database. aksi() mengembalikan pesan error, atau "" jika berhasil.
export default function useAdminData() {
  const [data, setData] = useState({ pesanan: [], mahasiswa: [], umkm: [] });
  const [galat, setGalat] = useState("");

  const muat = useCallback(() => http.get("/admin_data.php")
    .then((r) => { setData(r.data); setGalat(""); })
    .catch((e) => setGalat(pesanError(e, "Gagal memuat data dari server."))), []);

  useEffect(() => {
    muat();
    const t = setInterval(muat, 15000); // aktivitas UMKM & mahasiswa masuk tanpa muat ulang
    return () => clearInterval(t);
  }, [muat]);

  const aksi = async (nama, id) => {
    try { await http.post("/admin_data.php", { aksi: nama, id }); await muat(); return ""; }
    catch (e) { return pesanError(e, "Aksi gagal."); }
  };
  return { ...data, galat, aksi };
}