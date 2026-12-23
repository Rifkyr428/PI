import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, UserRound } from "lucide-react";
import NotifPopup from "./NotifPopup.jsx";
import { asset } from "../utils/asset";
import { getUser } from "../utils/auth";
import { http } from "../utils/api";

// Header (halaman utama & area UMKM): logo, menu, pencarian, notifikasi, profil.
// Lonceng membuka popup notifikasi. Belum login → tombol "Masuk".
function Header({ cari = "", setCari }) {
  const user = getUser();
  const tujuanProfil = user ? (user.role === "mahasiswa" ? "/mahasiswa" : "/umkm") : "/";
  const [buka, setBuka] = useState(false);
  const [belum, setBelum] = useState(0);
  const kotak = useRef(null);

  // Jumlah notifikasi belum dibaca (diperbarui tiap 30 detik)
  useEffect(() => {
    if (!user) return;
    let batal = false;
    const ambil = () => http.get("/get_notifikasi.php").then((r) => !batal && setBelum(r.data.belum_dibaca)).catch(() => {});
    ambil();
    const t = setInterval(ambil, 30000);
    return () => { batal = true; clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Tutup popup saat klik di luar atau tekan Esc
  useEffect(() => {
    if (!buka) return;
    const luar = (e) => kotak.current && !kotak.current.contains(e.target) && setBuka(false);
    const esc = (e) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", luar); document.removeEventListener("keydown", esc); };
  }, [buka]);

  return (
    <header className="mk-nav">
      <div className="mk-nav__inner">
        <Link className="mk-nav__brand" to="/beranda">
          <img src={asset("logo-website.png")} alt="" />
          <span>Mahakarya</span>
        </Link>

        <nav className="mk-nav__links">
          <Link to="/beranda">Beranda</Link>
          <Link to="/beranda#kategori">Kategori</Link>
          <Link to="/beranda#tentang">Tentang</Link>
        </nav>

        <label className="mk-search">
          <img src={asset("search.png")} alt="" />
          <input
            type="search"
            placeholder="Cari jasa kerja...."
            value={cari}
            onChange={(e) => setCari && setCari(e.target.value)}
          />
        </label>

        <div className="mk-nav__actions">
          {user ? (
            <>
              <div className="mk-notif" ref={kotak}>
                <button className="mk-icon-btn" onClick={() => setBuka(!buka)} aria-label="Notifikasi" aria-expanded={buka}>
                  <Bell size={20} />
                  {belum > 0 && <span className="mk-notif__badge">{belum > 9 ? "9+" : belum}</span>}
                </button>
                {buka && <NotifPopup role={user.role} onClose={() => setBuka(false)} onBerubah={setBelum} />}
              </div>
              <Link className="mk-icon-btn" to={tujuanProfil} aria-label="Profil"><UserRound size={20} /></Link>
            </>
          ) : (
            <Link className="mk-masuk" to="/">Masuk</Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;