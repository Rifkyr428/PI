import { Star } from "lucide-react";

// Avatar: foto jika ada, jika tidak tampil inisial
export function Avatar({ src, nama = "?", size = 40 }) {
  const inisial = nama.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
  const style = { width: size, height: size, borderRadius: "50%", flexShrink: 0 };
  return src ? (
    <img src={src} alt="" style={{ ...style, objectFit: "cover" }} />
  ) : (
    <span
      style={{ ...style, display: "grid", placeItems: "center", background: "#ffd9b8", color: "#c2610f",
        fontWeight: 600, fontSize: size * 0.38, fontFamily: "Poppins, sans-serif" }}
    >
      {inisial}
    </span>
  );
}

// Bintang rating (n dari 5)
export function Stars({ n = 5, size = 18 }) {
  return (
    <span style={{ display: "inline-flex", gap: 6 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={i <= n ? "#ff8d28" : "#d9d9d9"} color={i <= n ? "#ff8d28" : "#d9d9d9"} />
      ))}
    </span>
  );
}

// Pil status pesanan
export function Pill({ tipe, children }) {
  const warna = {
    prog: ["rgba(255,141,40,.3)", "#d9741a"],
    wait: ["rgba(255,141,40,.3)", "#d9741a"],
    rev: ["#ffd0d0", "#d71d20"],
    done: ["#b9f3cd", "#1a8f45"],
    sent: ["#cfe3ff", "#2a62c4"],
    pend: ["#cbd3e3", "#4b5a78"],
    cair: ["#b9f3cd", "#1a8f45"],
  }[tipe] || ["#eee", "#555"];
  return (
    <span style={{ display: "inline-block", padding: "2px 12px", borderRadius: 20, fontSize: 11,
      fontWeight: 500, background: warna[0], color: warna[1], whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}
