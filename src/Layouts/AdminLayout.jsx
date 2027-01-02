// Layout ADMIN (terpisah dari UMKM & Mahasiswa) — sidebar navy sesuai Figma "Jasa Kreatif Admin"
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard, ShoppingCart, Briefcase, Users, UserRound, Megaphone, Wallet, LogOut, LifeBuoy,
} from "lucide-react";
import { logoutAdmin } from "../utils/auth";
import "./Admin.css";

// Menu sesuai Figma. Item tanpa "to" = halaman belum dibuat (di luar modul).
const MENU = [
  { grup: "UTAMA", items: [
    { label: "Dashboard", icon: LayoutDashboard, to: "/admin", end: true },
    { label: "Pesanan", to: "/admin/pesanan", icon: ShoppingCart },
  ]},
  { grup: "PLATFORM", items: [
    { label: "Jasa Kreatif", icon: Briefcase, to: "/admin/kategori" },
    { label: "Mahasiswa", icon: Users, to: "/admin/mahasiswa" },
    { label: "User", icon: UserRound, to: "/admin/user" },
  ]},
  { grup: "BANTUAN", items: [
    { label: "Keluhan", to: "/admin/keluhan", icon: LifeBuoy },
  ]},
  { grup: "MONETISASI", items: [
    { label: "Iklan & Sponsor", to: "/admin/iklan-sponsor", icon: Megaphone },
    { label: "Keuangan", to: "/admin/keuangan", icon: Wallet },
  ]},
];

function AdminLayout() {
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false); // toggle sidebar di mobile

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin/login");
  };

  return (
    <div className="ad">
      <aside className={`ad-side ${showSidebar ? "is-open" : ""}`}>
        <div className="ad-brand">
          <div className="ad-brand__logo"><Briefcase size={22} /></div>
          <div>
            <b>Jasa Kreatif Admin</b>
            <small>Panel Administrasi</small>
          </div>
        </div>

        {MENU.map((g) => (
          <div key={g.grup}>
            <div className="ad-group">{g.grup}</div>
            {g.items.map((m) => {
              const Ikon = m.icon;
              return m.to ? (
                <NavLink
                  key={m.label}
                  to={m.to}
                  end={m.end}
                  onClick={() => setShowSidebar(false)}
                  className={({ isActive }) => `ad-item ${isActive ? "is-active" : ""}`}
                >
                  <Ikon /> {m.label}
                </NavLink>
              ) : (
                <span key={m.label} className="ad-item is-off" title="Belum tersedia">
                  <Ikon /> {m.label}
                </span>
              );
            })}
          </div>
        ))}

        <div className="ad-exit">
          <button className="ad-item" onClick={handleLogout}>
            <LogOut /> Keluar
          </button>
        </div>
      </aside>

      <main className="ad-main">
        <button className="ad-burger" onClick={() => setShowSidebar(!showSidebar)}>☰ Menu</button>
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;