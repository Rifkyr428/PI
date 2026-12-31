// CHAT UMKM ↔ Mahasiswa. Semua pesan DISIMPAN di database (kirim_pesan.php) dan diambil lagi lewat
// get_percakapan.php / get_pesan.php, jadi tetap ada setelah refresh atau login ulang.
// Pesan baru diambil otomatis tiap 4 detik (polling, belum WebSocket).
// Bisa dibuka dengan navigate("/umkm/chat", { state: { kepada: <id mahasiswa>, nama, jasa } }) untuk memulai percakapan baru.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, MessageCircle, Paperclip, Send } from "lucide-react";
import { Avatar } from "./ui.jsx";
import { http, pesanError, urlFile, waktuRelatif } from "../utils/api";
import { useUser } from "../utils/auth";
import { asset } from "../utils/asset";
import "./ChatBox.css";

// Kontak & pesan contoh (hanya tampil di layar, tidak dikirim ke server). id negatif = contoh.
const KONTAK_DEMO = [
  {
    id: -1,
    contoh: true,
    foto_contoh: asset("ellipse-6.png"),
    id_lawan: 101,
    nama_lawan: "Lutfi",
    judul_jasa: "Tahu Jeletot",
    online: true,
    belum_dibaca: 1,
    foto_lawan: "",
    pesan_terakhir: "Oke kak ditunggu ya hasilnya 🙏",
    waktu_terakhir: "09.37",
  },
  {
    id: -2,
    contoh: true,
    foto_contoh: asset("ellipse-5.png"),
    id_lawan: 102,
    nama_lawan: "Reggie",
    judul_jasa: "Logic Coffe",
    online: true,
    belum_dibaca: 0,
    foto_lawan: "",
    pesan_terakhir: "Halo kak, untuk logo Logic Coffe...",
    waktu_terakhir: "10.10",
  },
  {
    id: -3,
    contoh: true,
    foto_contoh: asset("ellipse-4.png"),
    id_lawan: 103,
    nama_lawan: "Anisa Dwi Safitri",
    judul_jasa: "Seblak Nisa",
    online: false,
    belum_dibaca: 0,
    foto_lawan: "",
    pesan_terakhir: "Kak, desain logo Seblak Nisa sudah cocok!",
    waktu_terakhir: "Kemarin",
  },
  {
    id: -4,
    contoh: true,
    foto_contoh: asset("ellipse-8.png"),
    id_lawan: 104,
    nama_lawan: "Windah",
    judul_jasa: "Warnet Brando",
    online: false,
    belum_dibaca: 0,
    foto_lawan: "",
    pesan_terakhir: "Halo kak, logo Warnet Brando sudah sesuai.",
    waktu_terakhir: "Kemarin",
  },
];

const PESAN_DEMO = {
  [-1]: [
    {
      id: 1001,
      dari: "lawan",
      isi: "Halo kak! Saya sudah pesan desain logo ya 😊",
      waktu: "09.30",
      lampiran: "",
    },
    {
      id: 1002,
      dari: "saya",
      isi: "Halo kak! Siap, terima kasih sudah memesan. Boleh saya tahu referensi logo yang disukai?",
      waktu: "09.32",
      lampiran: "",
    },
    {
      id: 1003,
      dari: "lawan",
      isi: 'Saya suka yang simple dan elegan, warna merah & kuning, untuk brand Tahu Jeletot nama nya "Tahu Jeletot 14"',
      waktu: "09.35",
      lampiran: "",
    },
    {
      id: 1004,
      dari: "saya",
      isi: "Siap kak! Merah & kuning cocok banget. Saya akan buat 3 konsep dulu ya, estimasi besok saya kirim draft pertama 🎨",
      waktu: "09.36",
      lampiran: "",
    },
    {
      id: 1005,
      dari: "lawan",
      isi: "Oke kak ditunggu ya hasilnya 🙏",
      waktu: "09.37",
      lampiran: "",
    },
  ],
  [-2]: [
    {
      id: 2001,
      dari: "lawan",
      isi: "Halo kak, untuk logo Logic Coffe apakah bisa sekalian mock up cup?",
      waktu: "10.10",
      lampiran: "",
    },
  ],
  [-3]: [
    {
      id: 3001,
      dari: "lawan",
      isi: "Kak, desain logo Seblak Nisa sudah cocok banget, terima kasih ya!",
      waktu: "Kemarin",
      lampiran: "",
    },
  ],
  [-4]: [
    {
      id: 4001,
      dari: "lawan",
      isi: "Halo kak, logo Warnet Brando sudah sesuai konsep merah hitamnya.",
      waktu: "Kemarin",
      lampiran: "",
    },
  ],
};

function formatJam(s) {
  if (!s) return "";
  if (/^\d{2}\.\d{2}$/.test(String(s).trim())) return String(s).trim();
  const d = new Date(String(s).replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return String(s);
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(":", ".");
}

function formatWaktuDaftar(s) {
  if (!s) return "";
  if (/^\d{2}\.\d{2}$/.test(String(s).trim()) || String(s).toLowerCase() === "kemarin") {
    return String(s);
  }
  return waktuRelatif(s);
}

function ChatBox() {
  const user = useUser();
  const lokasi = useLocation();
  const awal = lokasi.state?.kepada
    ? {
        id_lawan: Number(lokasi.state.kepada),
        nama_lawan: lokasi.state.nama || "Penyedia jasa",
        judul_jasa: lokasi.state.jasa || "",
      }
    : null;

  const [daftar, setDaftar] = useState([]);
  const [draft, setDraft] = useState(awal);
  const [aktif, setAktif] = useState(null);
  const [pesanMap, setPesanMap] = useState(PESAN_DEMO);
  const [teks, setTeks] = useState("");
  const [lampiran, setLampiran] = useState(null);
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(true);
  const [mengirim, setMengirim] = useState(false);
  const [diRuang, setDiRuang] = useState(!!awal);
  const akhir = useRef(null);
  const fileInputRef = useRef(null);

  const muatDaftar = useCallback(async () => {
    try {
      const r = await http.get("/get_percakapan.php");
      const rows = Array.isArray(r.data) ? r.data : r.data?.data;
      if (Array.isArray(rows)) {
        const normal = rows.map((x, idx) => ({
          ...x,
          id: Number(x.id || idx + 1),
          id_lawan: Number(x.id_lawan || x.lawan_id || 0),
          nama_lawan: x.nama_lawan || x.nama || "Klien",
          judul_jasa: x.judul_jasa || x.brand || "Percakapan",
          belum_dibaca: Number(x.belum_dibaca || x.unread || 0),
        }));
        // Kontak contoh hanya tampil selama akun ini belum punya percakapan
        setDaftar(normal.length ? normal : KONTAK_DEMO);
        return normal;
      }
      return [];
    } catch (e) {
      setGalat(pesanError(e));
      return null;
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muatDaftar().then((d) => {
      if (!d) return;
      if (awal) {
        const ada = d.find((x) => Number(x.id_lawan) === awal.id_lawan);
        if (ada) {
          setAktif(Number(ada.id));
          setDraft(null);
        }
      } else {
        setAktif(Number(d.length ? d[0].id : -1));
      }
    });
    const t = setInterval(muatDaftar, 8000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!aktif || aktif < 0) return;
    let batal = false;
    const ambil = async () => {
      try {
        const r = await http.get("/get_pesan.php", { params: { id_percakapan: aktif } });
        const rows = Array.isArray(r.data) ? r.data : r.data?.data;
        if (!batal && Array.isArray(rows)) {
          setPesanMap((prev) => ({ ...prev, [aktif]: rows }));
          setGalat("");
        }
      } catch (e) {
        if (!batal && !pesanMap[aktif]?.length) {
          setGalat(pesanError(e));
        }
      }
    };
    ambil();
    const t = setInterval(ambil, 4000);
    return () => {
      batal = true;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aktif]);

  const pesan = aktif ? pesanMap[aktif] || [] : [];

  useEffect(() => {
    akhir.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [pesan.length, aktif]);

  const buka = (id) => {
    const idNum = Number(id);
    setDraft(null);
    setAktif(idNum);
    setDiRuang(true);
    setDaftar((l) =>
      l.map((x) => (Number(x.id) === idNum ? { ...x, belum_dibaca: 0 } : x))
    );
  };

  const pilihFile = (e) => {
    const f = e.target.files?.[0] || null;
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      setGalat("Ukuran lampiran maksimal 5 MB.");
      return;
    }
    setLampiran(f);
  };

  const kirim = async (e) => {
    e.preventDefault();
    const isi = teks.trim();
    const namaFile = lampiran ? lampiran.name : "";
    if ((!isi && !namaFile) || mengirim || (!aktif && !draft)) return;

    setMengirim(true);
    setGalat("");
    const isiKirim = isi || `Mengirim lampiran: ${namaFile}`;

    // Kontak contoh: pesan hanya ditambahkan di layar
    if (aktif < 0) {
      setPesanMap((prev) => ({
        ...prev,
        [aktif]: [...(prev[aktif] || []), { id: Date.now(), dari: "saya", isi: isiKirim, waktu: formatJam(new Date().toISOString()), lampiran: namaFile }],
      }));
      setTeks("");
      setLampiran(null);
      setMengirim(false);
      return;
    }

    try {
      const body = aktif
        ? { id_percakapan: aktif, isi: isiKirim, lampiran: namaFile }
        : { id_penerima: draft.id_lawan, isi: isiKirim, lampiran: namaFile };
      const fd = new FormData();
      Object.entries(body).forEach(([k, v]) => k !== "lampiran" && fd.append(k, v));
      if (lampiran) fd.append("lampiran", lampiran); // isi file ikut terkirim
      const r = await http.post("/kirim_pesan.php", fd);
      setTeks("");
      setLampiran(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      const baru = await muatDaftar();
      const id = Number(
        r.data?.id_percakapan || aktif || baru?.find((x) => x.id_lawan === draft?.id_lawan)?.id || 0
      );
      if (!id) return;
      setDraft(null);
      setAktif(id);

      const p = await http.get("/get_pesan.php", { params: { id_percakapan: id } });
      const rows = Array.isArray(p.data) ? p.data : p.data?.data;
      if (Array.isArray(rows)) setPesanMap((prev) => ({ ...prev, [id]: rows }));
    } catch (err) {
      // Gagal: teks tetap di kotak agar bisa dikirim ulang
      setGalat(pesanError(err, "Pesan gagal dikirim."));
    } finally {
      setMengirim(false);
    }
  };

  const percakapan = daftar.find((x) => Number(x.id) === Number(aktif));
  const lawan = percakapan || draft;
  const profilUrl = user?.role === "umkm" && lawan && !lawan.contoh ? `/penyedia/${lawan.id_lawan}` : null;
  const statusOnline = (x) => (x?.online === undefined ? "" : Number(x.online) ? "Online" : "Offline");

  return (
    <div
      className={`cb ${diRuang ? "is-room" : ""}`}
      style={{
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      {/* Panel Kiri: Daftar Pesan */}
      <div className="cb__list" style={{ borderRight: "1px solid #e5e7eb", background: "#ffffff" }}>
        <div
          className="cb__title"
          style={{
            padding: "13px 16px",
            borderBottom: "1px solid #eceef2",
            fontSize: 13.5,
            fontWeight: 700,
            color: "#111827",
          }}
        >
          Pesan
        </div>
        <div className="cb__scroll">
          {memuat && daftar.length === 0 && <div className="cb__kosong">Memuat percakapan...</div>}
          {!memuat && !draft && daftar.length === 0 && (
            <div className="cb__kosong">
              <MessageCircle size={28} />
              <br />
              Belum ada percakapan.
              <br />
              {user?.role === "umkm"
                ? "Mulai dari tombol “Chat Penyedia” pada jasa atau profil mahasiswa."
                : "Pesan dari UMKM akan muncul di sini."}
            </div>
          )}
          {draft && (
            <button
              type="button"
              className={`cb__item ${!aktif ? "is-active" : ""}`}
              onClick={() => {
                setAktif(null);
                setDiRuang(true);
              }}
              style={{
                background: !aktif ? "#fff3e6" : "#ffffff",
                borderBottom: "1px solid #f3f4f6",
              }}
            >
              <Avatar nama={draft.nama_lawan} size={38} />
              <div className="tx">
                <b style={{ fontSize: 12.5, color: "#111827" }}>{draft.nama_lawan}</b>
                <span style={{ fontSize: 10.5, color: "#6b7280" }}>
                  {draft.judul_jasa || "Percakapan baru"}
                </span>
              </div>
            </button>
          )}
          {daftar.map((x) => {
            const dipilih = Number(x.id) === Number(aktif);
            return (
              <button
                key={x.id}
                type="button"
                className={`cb__item ${dipilih ? "is-active" : ""}`}
                onClick={() => buka(x.id)}
                style={{
                  background: dipilih ? "#fff3e6" : "#ffffff",
                  borderBottom: "1px solid #f3f4f6",
                  padding: "12px 14px",
                }}
              >
                <Avatar src={x.foto_contoh || urlFile(x.foto_lawan)} nama={x.nama_lawan} size={38} />
                <div className="tx">
                  <b style={{ fontSize: 12.5, color: "#111827" }}>{x.nama_lawan}</b>
                  <span style={{ fontSize: 10.5, color: "#6b7280" }}>
                    {x.judul_jasa || "Percakapan"}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: statusOnline(x) === "Online" ? "#16a34a" : "#9ca3af",
                    }}
                  >
                    {statusOnline(x)}
                  </span>
                </div>
                <div style={{ textAlign: "right", display: "grid", gap: 4, justifyItems: "end" }}>
                  {x.waktu_terakhir && (
                    <small style={{ fontSize: 9.5, color: "#9ca3af" }}>
                      {formatWaktuDaftar(x.waktu_terakhir)}
                    </small>
                  )}
                  {Number(x.belum_dibaca) > 0 && (
                    <div
                      className="cb__badge"
                      style={{
                        width: 18,
                        height: 18,
                        minWidth: 18,
                        borderRadius: "50%",
                        background: "#ff8f28",
                        color: "#ffffff",
                        fontSize: 10.5,
                        fontWeight: 700,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        lineHeight: 1,
                      }}
                    >
                      {x.belum_dibaca}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel Kanan: Ruang Chat */}
      <div className="cb__room" style={{ background: "#ffffff" }}>
        {lawan ? (
          <>
            <div
              className="cb__head"
              style={{
                padding: "11px 18px",
                borderBottom: "1px solid #eceef2",
                background: "#ffffff",
              }}
            >
              <button
                type="button"
                className="cb__back"
                onClick={() => setDiRuang(false)}
                aria-label="Kembali ke daftar"
              >
                <ArrowLeft size={20} />
              </button>
              <Avatar src={lawan.foto_contoh || urlFile(lawan.foto_lawan)} nama={lawan.nama_lawan} size={36} />
              <div className="tx">
                {profilUrl ? (
                  <Link to={profilUrl}>
                    <b style={{ fontSize: 13, color: "#111827" }}>{lawan.nama_lawan}</b>
                  </Link>
                ) : (
                  <b style={{ fontSize: 13, color: "#111827" }}>{lawan.nama_lawan}</b>
                )}
                <span style={{ fontSize: 10.5, color: "#6b7280" }}>
                  {lawan.judul_jasa || "Percakapan"}
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: statusOnline(lawan) === "Online" ? "#16a34a" : "#9ca3af",
                  }}
                >
                  {statusOnline(lawan)}
                </span>
              </div>
            </div>

            <div
              className="cb__msgs"
              style={{
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                background: "#ffffff",
              }}
            >
              {pesan.length === 0 && (
                <div className="cb__kosong">
                  Belum ada pesan. Tulis pesan pertama Anda di bawah.
                </div>
              )}
              {pesan.map((p) => {
                const saya = p.dari ? p.dari === "saya" : p.pengirim === user?.role || Number(p.id_pengirim) === Number(user?.id);
                const isiPesan = p.isi ?? p.teks ?? p.pesan ?? "";
                const waktuPesan = formatJam(p.waktu ?? p.jam ?? "");
                return (
                  <div
                    key={p.id}
                    style={{
                      alignSelf: saya ? "flex-end" : "flex-start",
                      maxWidth: "70%",
                      background: saya ? "#ff8f28" : "#ffffff",
                      color: saya ? "#ffffff" : "#374151",
                      border: saya ? "none" : "1px solid #e5e7eb",
                      borderRadius: 10,
                      padding: "9px 13px 7px",
                      boxShadow: saya ? "0 2px 6px rgba(255, 143, 40, 0.18)" : "none",
                    }}
                  >
                    <div style={{ fontSize: 12, lineHeight: 1.45 }}>{isiPesan}</div>
                    {p.lampiran && (
                      <div style={{ marginTop: 5, fontSize: 10.5, fontWeight: 600, opacity: 0.92 }}>
                        📎{" "}
                        {p.lampiran.startsWith("upload/")
                          ? <a href={urlFile(p.lampiran)} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>{p.lampiran.split("/").pop().replace(/^\d+_[0-9a-f]+_/, "")}</a>
                          : p.lampiran}
                      </div>
                    )}
                    {waktuPesan && (
                      <div
                        style={{
                          fontSize: 9.5,
                          marginTop: 4,
                          opacity: saya ? 0.88 : 0.65,
                          textAlign: saya ? "right" : "left",
                        }}
                      >
                        {waktuPesan}
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={akhir} />
            </div>

            {lampiran && (
              <div
                style={{
                  padding: "6px 18px",
                  background: "#fff7ed",
                  borderTop: "1px solid #fed7aa",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: 11.5,
                  color: "#9a3412",
                }}
              >
                <span>
                  Lampiran: <strong>{lampiran.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLampiran(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#ea580c",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  Batal
                </button>
              </div>
            )}

            {galat && (
              <div className="cb__err" role="alert">
                {galat}
              </div>
            )}

            <form
              className="cb__form"
              onSubmit={kirim}
              style={{
                padding: "10px 16px",
                borderTop: "1px solid #eceef2",
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: "#ffffff",
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.zip"
                onChange={pilihFile}
                style={{ display: "none" }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Lampirkan file"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#6b7280",
                  padding: "4px 6px",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  width: "auto",
                  height: "auto",
                }}
              >
                <Paperclip size={16} />
              </button>

              <input
                value={teks}
                onChange={(e) => setTeks(e.target.value)}
                placeholder=""
                maxLength={2000}
                aria-label="Tulis pesan"
                style={{
                  flex: 1,
                  height: 36,
                  padding: "0 16px",
                  borderRadius: 999,
                  border: "1px solid #e5e7eb",
                  background: "#f9fafb",
                  fontSize: 12.5,
                  color: "#111827",
                }}
              />

              <button
                type="submit"
                disabled={(!teks.trim() && !lampiran) || mengirim}
                aria-label="Kirim"
                style={{
                  width: 34,
                  height: 34,
                  minWidth: 34,
                  minHeight: 34,
                  borderRadius: "50%",
                  border: "none",
                  background: "#ff8f28",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                  padding: 0,
                }}
              >
                <Send size={15} />
              </button>
            </form>
          </>
        ) : (
          <div className="cb__kosong">Pilih percakapan di sebelah kiri.</div>
        )}
      </div>
    </div>
  );
}

export default ChatBox;