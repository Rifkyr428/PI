// Kartu "Metode Penerimaan Pembayaran" di Profil & Jasa: memuat & menyimpan ke backend (edit_profil.php)
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import MetodeTerimaForm, { METODE_KOSONG, periksaMetode } from "./MetodeTerimaForm.jsx";
import { http, pesanError } from "../utils/api";
import { perbaruiUser } from "../utils/auth";

const dariUser = (u) => ({
  metode_terima: u.metode_terima || "", nama_bank: u.nama_bank || "", no_rekening: u.no_rekening || "",
  atas_nama: u.atas_nama || "", nama_ewallet: u.nama_ewallet || "", no_ewallet: u.no_ewallet || "",
});

function MetodeTerimaCard() {
  const [m, setM] = useState(METODE_KOSONG);
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    http.get("/get_profil.php").then((r) => { setM(dariUser(r.data)); perbaruiUser(r.data); }).catch(() => {});
  }, []);

  const simpan = async () => {
    const pesan = periksaMetode(m);
    setGalat(pesan);
    if (pesan) return;
    setMenyimpan(true);
    try {
      const r = await http.post("/edit_profil.php", m);
      perbaruiUser(r.data.user);
      Swal.fire({ icon: "success", title: "Metode pembayaran disimpan", timer: 1400, showConfirmButton: false });
    } catch (e) {
      setGalat(pesanError(e));
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <div className="mh-card">
      <div className="mh-card__body">
        <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 4 }}>Metode Penerimaan Pembayaran</div>
        <MetodeTerimaForm nilai={m} onChange={setM} />
        {galat && <div style={{ background: "#ffe3e3", color: "#c92a2a", borderRadius: 6, padding: "6px 10px", fontSize: 10, marginBottom: 8 }}>{galat}</div>}
        <button className="mh-btn" onClick={simpan} disabled={menyimpan}>{menyimpan ? "Menyimpan..." : "Simpan Metode Pembayaran"}</button>
      </div>
    </div>
  );
}

export default MetodeTerimaCard;
