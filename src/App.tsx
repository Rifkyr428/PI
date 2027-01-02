/// <reference types="vite/client" />
// BrowserRouter → pembungkus routing, Routes → kumpulan route, Route → definisi URL
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'

// ===== Layout (3 sudut pandang) =====
import AdminLayout from './Layouts/AdminLayout.jsx'
import MahasiswaLayout from './Layouts/MahasiswaLayout.jsx'
import UmkmLayout from './Layouts/UmkmLayout.jsx'

// ===== Penjaga akses per peran =====
import RequireRole from './components/RequireRole.jsx'

// ===== Halaman publik =====
import Landingpage from './pages/Landingpage.jsx'
import Login from './pages/Login.jsx'
import Daftar from './pages/Daftar.jsx'
import DaftarMahasiswa from './pages/DaftarMahasiswa.jsx'

// ===== Halaman UMKM (customer) =====
import UmkmAkun from './pages/umkm/Akun.jsx'
import UmkmPesanan from './pages/umkm/Pesanan.jsx'
import UmkmNotifikasi from './pages/umkm/Notifikasi.jsx'
import UmkmChat from './pages/umkm/Chat.jsx'
import UmkmDetailPesanan from './pages/umkm/DetailPesanan.jsx'
import ProfilPenyedia from './pages/ProfilPenyedia.jsx'
import KontakDukungan from './pages/KontakDukungan.jsx'

// ===== Halaman Mahasiswa (penyedia jasa) =====
import MhDashboard from './pages/mahasiswa/Dashboard.jsx'
import MhProfilJasa from './pages/mahasiswa/ProfilJasa.jsx'
import MhPendapatan from './pages/mahasiswa/Pendapatan.jsx'
import MhPesanan from './pages/mahasiswa/Pesanan.jsx'
import MhChat from './pages/mahasiswa/Chat.jsx'
import MhUlasan from './pages/mahasiswa/Ulasan.jsx'
import MhPortofolio from './pages/mahasiswa/Portofolio.jsx'

// ===== Halaman Admin (terpisah: login & sesi sendiri) =====
import AdminLogin from './pages/admin/Login.jsx'
import AdminDashboard from './pages/admin/Dashboard.jsx'
import AdminUser from './pages/admin/User.jsx'
import AdminIklan from './pages/admin/IklanSponsor.jsx'
import AdminKeuangan from './pages/admin/Keuangan.jsx'
import AdminMahasiswa from './pages/admin/Mahasiswa.jsx'
import AdminKategori from './pages/admin/Kategori.jsx'
import AdminKeluhan from './pages/admin/Keluhan.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ---------- Publik: halaman pertama = Login ---------- */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/beranda" element={<Landingpage />} />
        <Route path="/penyedia/:id" element={<ProfilPenyedia />} />
        <Route path="/daftar" element={<Daftar />} />
        <Route path="/daftar-mahasiswa" element={<DaftarMahasiswa />} />

        {/* ---------- UMKM ---------- */}
        <Route
          path="/umkm"
          element={
            <RequireRole role="umkm">
              <UmkmLayout />
            </RequireRole>
          }
        >
          <Route index element={<UmkmAkun />} />
          <Route path="pesanan" element={<UmkmPesanan />} />
          <Route path="pesanan/:id" element={<UmkmDetailPesanan />} />
          <Route path="notifikasi" element={<UmkmNotifikasi />} />
          <Route path="chat" element={<UmkmChat />} />
          <Route path="kontak" element={<div className="um-wrap"><KontakDukungan /></div>} />
        </Route>

        {/* ---------- Mahasiswa ---------- */}
        <Route
          path="/mahasiswa"
          element={
            <RequireRole role="mahasiswa">
              <MahasiswaLayout />
            </RequireRole>
          }
        >
          <Route index element={<MhDashboard />} />
          <Route path="profil" element={<MhProfilJasa />} />
          <Route path="pendapatan" element={<MhPendapatan />} />
          <Route path="pesanan" element={<MhPesanan />} />
          <Route path="chat" element={<MhChat />} />
          <Route path="ulasan" element={<MhUlasan />} />
          <Route path="portofolio" element={<MhPortofolio />} />
          <Route path="kontak" element={<KontakDukungan />} />
        </Route>

        {/* ---------- Admin (terpisah) ---------- */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <RequireRole role="admin">
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<AdminDashboard />} />
          {["dashboard", "pesanan"].map((p) => (
            <Route key={p} path={p} element={<AdminDashboard />} />
          ))}
          <Route path="iklan-sponsor" element={<AdminIklan />} />
          <Route path="keuangan" element={<AdminKeuangan />} />
          <Route path="user" element={<AdminUser />} />
          <Route path="mahasiswa" element={<AdminMahasiswa />} />
          <Route path="kategori" element={<AdminKategori />} />
          <Route path="keluhan" element={<AdminKeluhan />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App