// Data acuan tunggal sesuai Laporan Proyek Integrasi I Mahakarya (Bab III & IV)
// Digunakan agar angka pendapatan, pengeluaran, komisi, biaya layanan, prioritas, iklan & sponsor konsisten di seluruh layar.

export const TARIF_MONETISASI = {
  komisiPersen: 10,
  biayaLayananPerTransaksi: 5000,
  iklanKecilPerHari: 50000,
  iklanBesarPerMinggu: 500000,
  prioritasPerBulan: 35000,
  sponsorPlatinumPerBulan: 1500000,
  sponsorGoldPerBulan: 3000000,
};

export const RINGKASAN_RAB = {
  modalAwal: 16500000,
  operasionalBulanan: 8330000,
  paybackPeriodBulan: 3.57,
  paybackPeriodLabel: "3,57 Bulan (sekitar 3 bulan 17 hari)",
  bepBulanKe: 4,
  totalLabaBersih12Bulan: 124185000,
};

export const RAB_MODAL_AWAL = [
  { no: 1, kegiatanUtama: "Riset & Analisis Kebutuhan", kegiatan: "Penyebaran Kuesioner Online", barangJasa: "Google Form", kuantitas: 2, satuan: "Hari", hargaSatuan: 0, jumlah: 0, pj: "Anisa Dwi Safitri" },
  { no: 2, kegiatanUtama: "Riset & Analisis Kebutuhan", kegiatan: "Pembuatan Wireframe dan Mockup", barangJasa: "Figma Profesional", kuantitas: 2, satuan: "Bulan", hargaSatuan: 260000, jumlah: 520000, pj: "Anisa Dwi Safitri" },
  { no: 3, kegiatanUtama: "Pengembangan Platform", kegiatan: "Database Developer", barangJasa: "Arsitektur Database dan Sistem", kuantitas: 1, satuan: "Paket", hargaSatuan: 1600000, jumlah: 1600000, pj: "Muhammad Rifky Ramadhan" },
  { no: 4, kegiatanUtama: "Pengembangan Platform", kegiatan: "Frontend", barangJasa: "Frontend Development", kuantitas: 1, satuan: "Paket", hargaSatuan: 2500000, jumlah: 2500000, pj: "Muhammad Rifky Ramadhan" },
  { no: 5, kegiatanUtama: "Pengembangan Platform", kegiatan: "Backend", barangJasa: "Backend Development", kuantitas: 1, satuan: "Paket", hargaSatuan: 1400000, jumlah: 1400000, pj: "Muhammad Rifky Ramadhan" },
  { no: 6, kegiatanUtama: "Testing dan Debbuging", kegiatan: "Testing dan Debbuging", barangJasa: "Jasa Pengujian dan Perbaikan Sistem", kuantitas: 1, satuan: "Paket", hargaSatuan: 650000, jumlah: 650000, pj: "Muhammad Rifky Ramadhan" },
  { no: 7, kegiatanUtama: "Operasional Bulanan", kegiatan: "Penyediaan Layanan Website", barangJasa: "Domain, Hosting, dan SSL", kuantitas: 1, satuan: "Paket", hargaSatuan: 1500000, jumlah: 1500000, pj: "Anisa Dwi Safitri" },
  { no: 8, kegiatanUtama: "Operasional Bulanan", kegiatan: "Biaya Iklan Digital", barangJasa: "Instagram Ads", kuantitas: 1, satuan: "Paket", hargaSatuan: 600000, jumlah: 600000, pj: "Muhammad Rifky Ramadhan" },
  { no: 9, kegiatanUtama: "Operasional Bulanan", kegiatan: "Biaya Iklan Digital", barangJasa: "TikTok Ads", kuantitas: 1, satuan: "Paket", hargaSatuan: 900000, jumlah: 900000, pj: "Anisa Dwi Safitri" },
  { no: 10, kegiatanUtama: "Operasional Bulanan", kegiatan: "Desain Poster Digital", barangJasa: "Canva Pro", kuantitas: 1, satuan: "Bulan", hargaSatuan: 95000, jumlah: 95000, pj: "Anisa Dwi Safitri" },
  { no: 11, kegiatanUtama: "Operasional Bulanan", kegiatan: "Pembuatan Video Promosi", barangJasa: "CapCut Pro", kuantitas: 1, satuan: "Bulan", hargaSatuan: 35000, jumlah: 35000, pj: "Anisa Dwi Safitri" },
  { no: 12, kegiatanUtama: "Operasional Bulanan", kegiatan: "Gaji Admin", barangJasa: "2 Tenaga Kerja (@Rp3.000.000)", kuantitas: 2, satuan: "Tenaga Kerja", hargaSatuan: 3000000, jumlah: 6000000, pj: "Anisa Dwi Safitri" },
  { no: 13, kegiatanUtama: "Operasional Bulanan", kegiatan: "Maintenance Website", barangJasa: "Pengembangan dan Operasional", kuantitas: 1, satuan: "Bulan", hargaSatuan: 400000, jumlah: 400000, pj: "Muhammad Rifky Ramadhan" },
  { no: 14, kegiatanUtama: "Belanja ATK dan Penunjang", kegiatan: "Pembelian Bahan Pakai Habis", barangJasa: "Paket Data (2 Paket)", kuantitas: 2, satuan: "Paket", hargaSatuan: 150000, jumlah: 300000, pj: "Muhammad Rifky Ramadhan" },
];

export const OPERASIONAL_BULANAN = [
  { kegiatan: "Biaya Iklan Digital", item: "Instagram Ads", jumlah: 600000, pj: "Muhammad Rifky Ramadhan" },
  { kegiatan: "Biaya Iklan Digital", item: "TikTok Ads", jumlah: 900000, pj: "Anisa Dwi Safitri" },
  { kegiatan: "Desain Poster Digital", item: "Canva Pro", jumlah: 95000, pj: "Anisa Dwi Safitri" },
  { kegiatan: "Pembuatan Video Promosi", item: "CapCut Pro", jumlah: 35000, pj: "Anisa Dwi Safitri" },
  { kegiatan: "Gaji Admin", item: "2 Tenaga Kerja", jumlah: 6000000, pj: "Anisa Dwi Safitri" },
  { kegiatan: "Maintenance Website", item: "Pengembangan dan Operasional", jumlah: 400000, pj: "Muhammad Rifky Ramadhan" },
  { kegiatan: "Belanja ATK dan Penunjang", item: "Paket Data (2 Paket)", jumlah: 300000, pj: "Muhammad Rifky Ramadhan" },
];

export const PROYEKSI_BULANAN = [
  { bulan: "Jan", transaksi: 180, komisi: 3600000, biayaLayanan: 900000, prioritas: 350000, iklan: 4225000, sponsor: 1500000, totalPendapatan: 10575000, biayaOperasional: 8330000, labaBersih: 2245000, akumulasiLaba: 2245000 },
  { bulan: "Feb", transaksi: 195, komisi: 3900000, biayaLayanan: 975000, prioritas: 525000, iklan: 4680000, sponsor: 3000000, totalPendapatan: 13080000, biayaOperasional: 8330000, labaBersih: 4750000, akumulasiLaba: 6995000 },
  { bulan: "Mar", transaksi: 190, komisi: 3800000, biayaLayanan: 950000, prioritas: 455000, iklan: 4550000, sponsor: 3000000, totalPendapatan: 12755000, biayaOperasional: 8330000, labaBersih: 4425000, akumulasiLaba: 11420000 },
  { bulan: "Apr", transaksi: 215, komisi: 4300000, biayaLayanan: 1075000, prioritas: 700000, iklan: 5200000, sponsor: 6000000, totalPendapatan: 17275000, biayaOperasional: 8330000, labaBersih: 8945000, akumulasiLaba: 20365000 },
  { bulan: "Mei", transaksi: 210, komisi: 4200000, biayaLayanan: 1050000, prioritas: 875000, iklan: 5525000, sponsor: 6000000, totalPendapatan: 17650000, biayaOperasional: 8330000, labaBersih: 9320000, akumulasiLaba: 29685000 },
  { bulan: "Jun", transaksi: 240, komisi: 4800000, biayaLayanan: 1200000, prioritas: 1050000, iklan: 5850000, sponsor: 7500000, totalPendapatan: 20205000, biayaOperasional: 8330000, labaBersih: 11875000, akumulasiLaba: 41560000 },
  { bulan: "Jul", transaksi: 255, komisi: 5100000, biayaLayanan: 1275000, prioritas: 1225000, iklan: 5980000, sponsor: 7500000, totalPendapatan: 21015000, biayaOperasional: 8330000, labaBersih: 12685000, akumulasiLaba: 54245000 },
  { bulan: "Agu", transaksi: 275, komisi: 5500000, biayaLayanan: 1375000, prioritas: 1400000, iklan: 6110000, sponsor: 6000000, totalPendapatan: 20060000, biayaOperasional: 8330000, labaBersih: 11730000, akumulasiLaba: 65975000 },
  { bulan: "Sep", transaksi: 270, komisi: 5400000, biayaLayanan: 1350000, prioritas: 1330000, iklan: 6045000, sponsor: 7500000, totalPendapatan: 21690000, biayaOperasional: 8330000, labaBersih: 13360000, akumulasiLaba: 79335000 },
  { bulan: "Okt", transaksi: 295, komisi: 5900000, biayaLayanan: 1475000, prioritas: 1575000, iklan: 6240000, sponsor: 7500000, totalPendapatan: 22430000, biayaOperasional: 8330000, labaBersih: 14100000, akumulasiLaba: 93435000 },
  { bulan: "Nov", transaksi: 310, komisi: 6200000, biayaLayanan: 1550000, prioritas: 1680000, iklan: 6370000, sponsor: 7500000, totalPendapatan: 23235000, biayaOperasional: 8330000, labaBersih: 14905000, akumulasiLaba: 108340000 },
  { bulan: "Des", transaksi: 330, komisi: 6600000, biayaLayanan: 1650000, prioritas: 1925000, iklan: 6500000, sponsor: 7500000, totalPendapatan: 24175000, biayaOperasional: 8330000, labaBersih: 15845000, akumulasiLaba: 124185000 },
];

export const IKLAN_SPONSOR_AWAL = [
  { id: "SPN-01", nama: "Bank BRI", tipe: "Sponsor", paket: "Platinum Sponsor", tarifLabel: "Rp1.500.000/bulan", nilaiKontrak: 1500000, jangkauan: "8.500", status: "Aktif", periode: "2026-01-01 s/d 2026-12-31" },
  { id: "SPN-02", nama: "Sponsor Gold Utama", tipe: "Sponsor", paket: "Gold Sponsor", tarifLabel: "Rp3.000.000/bulan", nilaiKontrak: 3000000, jangkauan: "6.200", status: "Aktif", periode: "2026-04-01 s/d 2026-12-31" },
  { id: "IKL-01", nama: "Banner Homepage Besar", tipe: "Iklan", paket: "Iklan Besar (Mingguan)", tarifLabel: "Rp500.000/minggu", nilaiKontrak: 2000000, jangkauan: "5.400", status: "Aktif", periode: "2026-11-01 s/d 2026-11-30" },
  { id: "IKL-02", nama: "Banner Homepage Kecil", tipe: "Iklan", paket: "Iklan Kecil (Harian)", tarifLabel: "Rp50.000/hari", nilaiKontrak: 1500000, jangkauan: "2.800", status: "Menunggu Approval", periode: "2026-11-01 s/d 2026-11-30" },
];

export function formatRupiah(angka) {
  const num = Number(angka) || 0;
  return "Rp" + num.toLocaleString("id-ID");
}
