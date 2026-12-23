import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { urlFile } from "../utils/api";

// Gambar jasa / portofolio. Jika kosong atau gagal dimuat → placeholder oranye yang rapi.
function CoverJasa({ src, label, className = "mk-card__cover" }) {
  const [rusak, setRusak] = useState(false);
  if (!src || rusak) {
    return (
      <div className={`${className} mk-card__cover--ph`}>
        <span><ImageIcon size={28} /><small>{label || "Jasa Kreatif"}</small></span>
      </div>
    );
  }
  return (
    <div className={className}>
      <img src={urlFile(src)} alt="" loading="lazy" onError={() => setRusak(true)} />
    </div>
  );
}

export default CoverJasa;