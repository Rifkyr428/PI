// Pilihan metode penerimaan pembayaran mahasiswa: BANK atau E-WALLET.
// Dipakai di pendaftaran mahasiswa dan halaman Profil & Jasa.
import { Landmark, Wallet } from "lucide-react";
import "./MetodeTerimaForm.css";

export const BANK = ["BRI", "BCA", "BNI", "Mandiri", "BSI", "CIMB Niaga", "Permata", "Lainnya"];
export const EWALLET = ["GoPay", "OVO", "DANA", "ShopeePay", "LinkAja"];

export const METODE_KOSONG = {
  metode_terima: "", nama_bank: "", no_rekening: "", atas_nama: "", nama_ewallet: "", no_ewallet: "",
};

// Mengembalikan pesan error (teks) atau "" jika valid. Backend memeriksa ulang.
export function periksaMetode(m) {
  if (!m.metode_terima) return "Pilih metode penerimaan pembayaran (Bank atau E-Wallet).";
  if (m.metode_terima === "bank") {
    if (!m.nama_bank.trim()) return "Pilih bank.";
    if (!/^[0-9]{6,20}$/.test(m.no_rekening.replace(/\s/g, ""))) return "Nomor rekening harus 6–20 digit angka.";
    if (!m.atas_nama.trim()) return "Nama pemilik rekening wajib diisi.";
  } else {
    if (!m.nama_ewallet.trim()) return "Pilih e-wallet.";
    if (!/^\+?[0-9]{9,15}$/.test(m.no_ewallet.replace(/[\s-]/g, ""))) return "Nomor e-wallet tidak valid (9–15 digit).";
  }
  return "";
}

function MetodeTerimaForm({ nilai, onChange }) {
  const set = (patch) => onChange({ ...nilai, ...patch });
  const pilih = (metode) =>
    metode === "bank"
      ? set({ metode_terima: "bank", nama_ewallet: "", no_ewallet: "" })
      : set({ metode_terima: "ewallet", nama_bank: "", no_rekening: "", atas_nama: "" });

  return (
    <div className="mt">
      <p className="mt__judul">Metode penerimaan pembayaran</p>
      <p className="mt__sub">Dana pesanan yang selesai (setelah komisi platform) akan dikirim ke akun ini.</p>

      <div className="mt__opsi">
        <button type="button" className={`mt__btn ${nilai.metode_terima === "bank" ? "is-on" : ""}`} onClick={() => pilih("bank")}>
          <Landmark size={20} /><span>Bank<small>Rekening bank</small></span>
        </button>
        <button type="button" className={`mt__btn ${nilai.metode_terima === "ewallet" ? "is-on" : ""}`} onClick={() => pilih("ewallet")}>
          <Wallet size={20} /><span>E-Wallet<small>Dompet digital</small></span>
        </button>
      </div>

      {nilai.metode_terima === "bank" && (
        <div className="mt__grid">
          <select className="mt__in full" value={nilai.nama_bank} onChange={(e) => set({ nama_bank: e.target.value })}>
            <option value="">Pilih bank</option>
            {BANK.map((b) => <option key={b}>{b}</option>)}
          </select>
          <input className="mt__in" placeholder="Nomor rekening" inputMode="numeric" value={nilai.no_rekening}
            onChange={(e) => set({ no_rekening: e.target.value })} />
          <input className="mt__in" placeholder="Nama pemilik rekening" value={nilai.atas_nama}
            onChange={(e) => set({ atas_nama: e.target.value })} />
        </div>
      )}

      {nilai.metode_terima === "ewallet" && (
        <div className="mt__grid">
          <select className="mt__in" value={nilai.nama_ewallet} onChange={(e) => set({ nama_ewallet: e.target.value })}>
            <option value="">Pilih e-wallet</option>
            {EWALLET.map((b) => <option key={b}>{b}</option>)}
          </select>
          <input className="mt__in" placeholder="Nomor e-wallet (08xx...)" inputMode="tel" value={nilai.no_ewallet}
            onChange={(e) => set({ no_ewallet: e.target.value })} />
        </div>
      )}
    </div>
  );
}

export default MetodeTerimaForm;
