// Pop-up detail untuk halaman admin (dipakai Mahasiswa dan User)
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function DetailModal({ judul, onTutup, children, aksi }) {
  const kotak = useRef(null);
  const tutup = useRef(onTutup);
  tutup.current = onTutup;

  useEffect(() => {
    kotak.current?.focus();
    const tekan = (e) => e.key === "Escape" && tutup.current();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, []);

  return (
    <div className="adm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div className="adm-modal" role="dialog" aria-modal="true" aria-label={judul} tabIndex={-1} ref={kotak}>
        <div className="adm-modal__head">
          <h2>{judul}</h2>
          <button type="button" className="adm-x" onClick={onTutup} aria-label="Tutup"><X size={18} /></button>
        </div>
        <div className="adm-modal__body">{children}</div>
        {aksi && <div className="adm-modal__foot">{aksi}</div>}
      </div>
    </div>
  );
}

export const Baris = ({ label, nilai }) => (
  <div className="adm-row">
    <dt>{label}</dt>
    <dd>{nilai === 0 || nilai ? nilai : <i>Belum diisi</i>}</dd>
  </div>
);

// "0857-1082 6393" / "+62 857..." → link WhatsApp
export const linkWa = (nomor, nama) => {
  let n = String(nomor || "").replace(/\D/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  if (n.length < 10) return "";
  return `https://wa.me/${n}?text=${encodeURIComponent(`Halo ${nama}, saya admin Mahakarya.`)}`;
};