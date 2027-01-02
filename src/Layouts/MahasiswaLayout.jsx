// Layout MAHASISWA (penyedia jasa) — sidebar navy sesuai Figma "Dashboard Mahasiswa"
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, UserRound, Wallet, Package, MessageCircle, Star, Image as ImageIcon, LogOut, BadgeCheck, LifeBuoy,
} from "lucide-react";
import { asset } from "../utils/asset";
import { useUser, logoutUser, perbaruiUser } from "../utils/auth";
import { http, urlFile } from "../utils/api";
import { Avatar } from "../components/ui.jsx";
import "./Mahasiswa.css";

const MENU = [
  { to: "/mahasiswa", end: true, label: "Dashboard", title: "Dashboard", icon: LayoutDashboard },
  { to: "/mahasiswa/profil", label: "Profil & Jasa", title: "Profil & Jasa", icon: UserRound },
  { to: "/mahasiswa/pendapatan", label: "Pendapatan", title: "Pendapatan", icon: Wallet },
  { to: "/mahasiswa/pesanan", label: "Pesanan", title: "Pesanan", icon: Package },
  { to: "/mahasiswa/chat", label: "Chat", title: "Chat", icon: MessageCircle },
  { to: "/mahasiswa/ulasan", label: "Ulasan & Rating", title: "Ulasan & rating", icon: Star },
  { to: "/mahasiswa/portofolio", label: "Portofolio", title: "Portofolio", icon: ImageIcon },
  { to: "/mahasiswa/kontak", label: "Kontak & Dukungan", title: "Kontak & Dukungan", icon: LifeBuoy },
];

function MahasiswaLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useUser(); // ikut berubah saat foto/profil diperbarui
  const [showSidebar, setShowSidebar] = useState(false);

  // Ambil profil terbaru, supaya status verifikasi dari admin langsung terlihat
  useEffect(() => {
    http.get("/get_profil.php").then((r) => perbaruiUser(r.data)).catch(() => {});
  }, [pathname]);

  const aktif = MENU.find((m) => m.to === pathname) || MENU[0];

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <div className="mh">
      <aside className={`mh-side ${showSidebar ? "is-open" : ""}`}>
        <div className="mh-brand">
          <img src={asset("logo-website.png")} alt="" />
          <div>
            <b>Mahakarya</b>
            <small>Dashboard Mahasiswa</small>
          </div>
        </div>

        <div className="mh-user">
          <Avatar src={user?.foto ? urlFile(user.foto) : ""} nama={user?.nama || "?"} size={32} />
          <div>
            <b>{user?.nama}</b>
            <small><BadgeCheck size={11} /> {user?.status_verifikasi === "terverifikasi" ? "Terverifikasi" : "Menunggu verifikasi"}</small>
          </div>
        </div>

        {MENU.map((m) => {
          const Ikon = m.icon;
          return (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              onClick={() => setShowSidebar(false)}
              className={({ isActive }) => `mh-item ${isActive ? "is-active" : ""}`}
            >
              <Ikon /> {m.label}
            </NavLink>
          );
        })}

        <div className="mh-exit">
          <button className="mh-item" onClick={handleLogout}>
            <LogOut /> Keluar Dashboard
          </button>
        </div>
      </aside>

      <div className="mh-main">
        <div className="mh-top">
          <button className="mh-burger" onClick={() => setShowSidebar(!showSidebar)}>☰</button>
          <h1>{aktif.title}</h1>
        </div>
        <div className="mh-body">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default MahasiswaLayout;