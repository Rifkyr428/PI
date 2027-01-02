import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Bell, LifeBuoy, MessageCircle, Package, UserRound } from "lucide-react";
import Header from "../components/Header.jsx";
import SyaratModal from "../components/SyaratModal.jsx";
import { Avatar } from "../components/ui.jsx";
import { urlFile } from "../utils/api.js";
import { useUser } from "../utils/auth.js";
import "../pages/landingpage.css"; // gaya header (.mk-nav)
import "./Umkm.css";               // gaya area UMKM (.um-*)

const MENU = [
  { to: "/umkm", end: true, label: "Profil Saya", icon: UserRound },
  { to: "/umkm/pesanan", label: "Pesanan Saya", icon: Package },
  { to: "/umkm/notifikasi", label: "Notifikasi", icon: Bell },
  { to: "/umkm/chat", label: "Chat", icon: MessageCircle },
  { to: "/umkm/kontak", label: "Kontak & Dukungan", icon: LifeBuoy },
];

export default function UmkmLayout() {
  const user = useUser(); // ikut berubah saat foto/profil diperbarui
  const [bukaSyarat, setBukaSyarat] = useState(false);

  useEffect(() => {
    const uid = user?.id || user?.email || "guest";
    const key = `mahakarya_syarat_umkm_${uid}`;
    if (!localStorage.getItem(key)) {
      setBukaSyarat(true);
    }
  }, [user?.id, user?.email]);

  const setujuiSyarat = () => {
    const uid = user?.id || user?.email || "guest";
    localStorage.setItem(`mahakarya_syarat_umkm_${uid}`, "disetujui");
    setBukaSyarat(false);
  };

  return (
    <div className="umkm-layout-shell">
      <SyaratModal
        isOpen={bukaSyarat}
        open={bukaSyarat}
        show={bukaSyarat}
        onClose={setujuiSyarat}
        onAgree={setujuiSyarat}
        onConfirm={setujuiSyarat}
      />
      <Header />
      <div className="um">
        <aside className="um-side">
          <div className="um-user">
            <Avatar src={user?.foto ? urlFile(user.foto) : ""} nama={user?.nama || "?"} size={32} />
            <b>{user?.nama}</b>
          </div>
          <nav>
            {MENU.map(({ to, end, label, icon: Ikon }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `um-item ${isActive ? "is-active" : ""}`}>
                <Ikon /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="um-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}