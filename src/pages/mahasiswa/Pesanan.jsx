import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http, pesanError, rupiah, urlFile } from "../../utils/api";
import { formatRupiah, TARIF_MONETISASI } from "../../utils/laporanAcuan.js";
import { asset } from "../../utils/asset.js";

// Pesanan contoh: selalu tampil di bawah pesanan asli, perubahannya hanya di layar
const PESANAN_AWAL = [
  {
    id: "contoh-1",
    contoh: true,
    kode: "ORD-001",
    klien: "Lutfi",
    klienId: 11,
    tanggalOrder: "08 Jul 2026",
    fotoKlien: asset("ellipse-6.png"),
    jasa: "Desain Logo",
    brief: "Logo untuk brand Tahu Jeletot, warna merah & kuning",
    harga: 100000,
    jumlah: 1,
    status: "in_progress",
    deadline: "15 Jul 2026",
    sisaHari: "7hari lagi",
    fileHasil: "",
    catatanHasil: "",
  },
  {
    id: "contoh-2",
    contoh: true,
    kode: "ORD-002",
    klien: "Reggie",
    klienId: 12,
    tanggalOrder: "15 Jul 2026",
    fotoKlien: asset("ellipse-5.png"),
    jasa: "Desain Logo",
    brief: "Logo untuk brand Coffee, warna Coklat & Hijau",
    harga: 100000,
    jumlah: 1,
    status: "waiting",
    deadline: "23 Jul 2026",
    sisaHari: "7hari lagi",
    fileHasil: "",
    catatanHasil: "",
  },
  {
    id: "contoh-3",
    contoh: true,
    kode: "ORD-003",
    klien: "Anisa Dwi Safitri",
    klienId: 13,
    tanggalOrder: "01 Jun 2026",
    fotoKlien: asset("ellipse-4.png"),
    jasa: "Desain Logo",
    brief: "Logo untuk brand Seblak, warna oren & kuning",
    harga: 100000,
    jumlah: 1,
    status: "completed",
    deadline: "08 Jun 2026",
    sisaHari: "7hari lagi",
    fileHasil: "logo_seblak_final.zip",
    catatanHasil: "File master dan aset siap pakai sudah dikirim.",
  },
  {
    id: "contoh-4",
    contoh: true,
    kode: "ORD-004",
    klien: "Windah Basudara",
    klienId: 14,
    tanggalOrder: "08 Jun 2026",
    fotoKlien: asset("ellipse-8.png"),
    jasa: "Desain Logo",
    brief: "Logo untuk brand warnet, warna merah & hitam",
    harga: 100000,
    jumlah: 1,
    status: "revision",
    deadline: "15 Jun 2026",
    sisaHari: "7hari lagi",
    fileHasil: "",
    catatanHasil: "",
  },
];

const TAB_FILTER = [
  "Semua",
  "Menunggu",
  "Sedang dikerjakan",
  "Revisi",
  "Terkirim",
  "Selesai",
];

// Judul kartu mengikuti Figma
const JUDUL_STATUS = {
  pending: "Pending", waiting: "Waiting", in_progress: "In Progress", review: "Sent",
  revision: "Revision", completed: "Completed", cancelled: "Cancelled",
};
// Kode status dari server → tab filter
const TAB_STATUS = {
  pending: "Menunggu", waiting: "Menunggu", in_progress: "Sedang dikerjakan",
  revision: "Revisi", review: "Terkirim", completed: "Selesai",
};
const tanggal = (t) =>
  t ? new Date(String(t).replace(" ", "T")).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-";
const sisaHari = (t, status) => {
  if (!t || status === "completed" || status === "cancelled") return "";
  const n = Math.ceil((new Date(String(t).replace(" ", "T")) - Date.now()) / 86400000);
  return n > 0 ? `${n} hari lagi` : "Lewat tenggat";
};
// Baris pesanan server → bentuk yang dipakai halaman ini
const petakan = (o) => ({
  id: o.id,
  kode: o.kode,
  klien: o.nama_umkm || o.nama_pemesan || o.nama_klien || "Klien UMKM",
  klienId: o.id_umkm || o.id_pemesan || null,
  fotoKlien: urlFile(o.foto_umkm || o.foto_pemesan),
  tanggalOrder: tanggal(o.tanggal_pesan),
  jasa: o.judul_jasa,
  brief: o.catatan || "",
  harga: Number(o.total || 0) - Number(o.biaya_layanan || 0),
  status: o.status,
  deadline: tanggal(o.deadline),
  sisaHari: sisaHari(o.deadline, o.status),
  fileHasil: o.file_hasil || "",
});

function temaHeaderStatus(statusStr) {
  const s = String(statusStr || "").toLowerCase();
  if (s.includes("complet") || s.includes("selesai")) {
    return {
      headerBg: "#dcfce7",
      headerColor: "#15803d",
      borderColor: "#86efac",
    };
  }
  if (s.includes("revis")) {
    return {
      headerBg: "#fee2e2",
      headerColor: "#b91c1c",
      borderColor: "#fca5a5",
    };
  }
  return {
    headerBg: "#ffedd5",
    headerColor: "#ea580c",
    borderColor: "#fdba74",
  };
}

function AvatarKlien({ nama, foto }) {
  const [gagal, setGagal] = useState(false);
  const inisial = (nama || "K")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((b) => b[0].toUpperCase())
    .join("");

  if (foto && !gagal) {
    return (
      <img
        src={foto}
        alt={nama}
        onError={() => setGagal(true)}
        style={{
          width: 40,
          height: 40,
          minWidth: 40,
          maxWidth: 40,
          minHeight: 40,
          maxHeight: 40,
          borderRadius: "50%",
          objectFit: "cover",
          flexShrink: 0,
          border: "1px solid #e5e7eb",
          display: "block",
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: 40,
        height: 40,
        minWidth: 40,
        maxWidth: 40,
        minHeight: 40,
        maxHeight: 40,
        borderRadius: "50%",
        background: "#fff3e6",
        color: "#ea580c",
        border: "1px solid #fed7aa",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: 13,
        lineHeight: 1,
        flexShrink: 0,
        boxSizing: "border-box",
      }}
    >
      {inisial}
    </div>
  );
}

export default function MahasiswaPesanan({ onBukaChat }) {
  const navigate = useNavigate();
  const [daftar, setDaftar] = useState(PESANAN_AWAL);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");
  const [tabAktif, setTabAktif] = useState("Semua");
  const [modalKirim, setModalKirim] = useState(null);
  const [modalStatus, setModalStatus] = useState(null);
  const [fileUpload, setFileUpload] = useState(null);
  const [catatan, setCatatan] = useState("");
  const [mengirim, setMengirim] = useState(false);

  const muat = useCallback(
    () =>
      http
        .get("/get_pesanan.php", { params: { role: "mahasiswa" } })
        .then((r) => {
          const rows = Array.isArray(r.data) ? r.data : r.data?.data || [];
          setDaftar((lama) => [...rows.map(petakan), ...lama.filter((x) => x.contoh)]);
          setGalat("");
        })
        .catch((e) => setGalat(pesanError(e, "Gagal memuat pesanan.")))
        .finally(() => setMemuat(false)),
    []
  );

  // Muat saat dibuka, lalu segarkan berkala agar pesanan & revisi dari UMKM masuk
  useEffect(() => {
    muat();
    const t = setInterval(muat, 15000);
    return () => clearInterval(t);
  }, [muat]);

  const hasilFilter = useMemo(
    () => (tabAktif === "Semua" ? daftar : daftar.filter((i) => TAB_STATUS[i.status] === tabAktif)),
    [daftar, tabAktif]
  );

  const simpanPerubahanStatus = async (e) => {
    e.preventDefault();
    if (modalStatus.contoh) {
      setDaftar((l) => l.map((x) => (x.id === modalStatus.id ? { ...x, status: "in_progress" } : x)));
      return setModalStatus(null);
    }
    try {
      await http.post("/update_status_pesanan.php", { id: modalStatus.id, status: "in_progress" });
      setModalStatus(null);
      await muat();
    } catch (err) {
      alert(pesanError(err, "Status gagal diubah."));
    }
  };

  const bukaChatKlien = (item) => {
    const state = item.klienId && !item.contoh ? { kepada: item.klienId, nama: item.klien, jasa: item.jasa } : null;
    if (typeof onBukaChat === "function") onBukaChat(state);
    navigate("/mahasiswa/chat", { state });
  };

  const kirimHasilPekerjaan = async (e) => {
    e.preventDefault();
    if (!fileUpload) return alert("Pilih file hasil pekerjaan terlebih dahulu (maks. 20 MB).");
    if (fileUpload.size > 20 * 1024 * 1024) return alert("Ukuran file maksimal 20 MB.");

    if (modalKirim.contoh) {
      setDaftar((l) => l.map((x) => (x.id === modalKirim.id ? { ...x, status: "review", fileHasil: fileUpload.name } : x)));
      setFileUpload(null);
      return setModalKirim(null);
    }
    setMengirim(true);
    try {
      const formData = new FormData();
      formData.append("pesanan_id", modalKirim.id);
      formData.append("catatan", catatan);
      formData.append("file_hasil", fileUpload);
      await http.post("/kirim_file_pesanan.php", formData);
      alert(`File "${fileUpload.name}" berhasil dikirim ke ${modalKirim.klien}.`);
      setFileUpload(null);
      setCatatan("");
      setModalKirim(null);
      await muat();
    } catch (err) {
      alert(pesanError(err, "File gagal dikirim."));
    } finally {
      setMengirim(false);
    }
  };

  const pillStyle = (aktif) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    height: 30,
    minWidth: 100,
    padding: "0 14px",
    borderRadius: 999,
    border: aktif ? "1px solid #ff8f28" : "1px solid #e5e7eb",
    background: aktif ? "#ff8f28" : "#ffffff",
    color: aktif ? "#ffffff" : "#6b7280",
    fontSize: 12,
    lineHeight: 1,
    fontWeight: aktif ? 700 : 500,
    whiteSpace: "nowrap",
    flexShrink: 0,
    width: "auto",
    cursor: "pointer",
    boxSizing: "border-box",
    appearance: "none",
    WebkitAppearance: "none",
  });

  const actionBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    height: 24,
    minWidth: 92,
    padding: "0 11px",
    borderRadius: 999,
    border: "1px solid #fdba74",
    background: "#ffffff",
    color: "#ff8f28",
    fontSize: 11.5,
    lineHeight: 1,
    fontWeight: 600,
    whiteSpace: "nowrap",
    flexShrink: 0,
    width: "auto",
    cursor: "pointer",
    boxSizing: "border-box",
    appearance: "none",
    WebkitAppearance: "none",
  };

  return (
    <div style={{ padding: "18px 34px 40px", background: "#f8f9fb", minHeight: "100%", display: "grid", alignContent: "start", gap: 18 }}>
      {/* Subjudul Kelola Pesanan */}
      <div>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#111827" }}>
          kelola Pesanan
        </h2>
      </div>

      {/* Tab Filter Status */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        {TAB_FILTER.map((tab) => {
          const aktif = tabAktif === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setTabAktif(tab)}
              style={pillStyle(aktif)}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Daftar Kartu Pesanan */}
      <div style={{ display: "grid", gap: 9, marginTop: 20 }}>
        {galat && <div style={{ color: "#c92a2a", fontSize: 13 }}>{galat}</div>}
        {memuat ? (
          <div style={{ color: "#6b7280", fontSize: 13 }}>Memuat pesanan...</div>
        ) : hasilFilter.length === 0 ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #eceef2",
              borderRadius: 12,
              padding: 24,
              textAlign: "center",
              fontSize: 13,
              color: "#6b7280",
            }}
          >
            Belum ada pesanan untuk filter "{tabAktif}".
          </div>
        ) : (
          hasilFilter.map((item) => {
            const tema = temaHeaderStatus(item.status);
            const totalHarga = item.harga;
            const komisi = Math.round((totalHarga * TARIF_MONETISASI.komisiPersen) / 100);
            const bersih = totalHarga - komisi;

            return (
              <div
                key={item.id}
                style={{
                  background: "#fff",
                  border: `1px solid ${tema.borderColor}`,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                {/* Header Status Berwarna */}
                <div
                  style={{
                    background: tema.headerBg,
                    color: tema.headerColor,
                    padding: "8px 16px",
                    fontSize: 12.5,
                    fontWeight: 700,
                    borderBottom: `1px solid ${tema.borderColor}`,
                  }}
                >
                  {JUDUL_STATUS[item.status] || item.status}
                </div>

                {/* Isi Kartu */}
                <div style={{ padding: "14px 16px 16px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    {/* Profil Klien & Tanggal */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <AvatarKlien nama={item.klien} foto={item.fotoKlien} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: "#111827" }}>
                          {item.klien}
                        </div>
                        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                          {item.tanggalOrder}
                        </div>
                      </div>
                    </div>

                    {/* Nominal Harga */}
                    <div style={{ fontWeight: 700, fontSize: 14.5, color: "#ff8f28" }}>
                      {rupiah(totalHarga)}
                    </div>
                  </div>

                  {/* Judul Jasa, Brief, Deadline & Aksi */}
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: "#111827" }}>
                      {item.jasa}
                    </div>
                    {item.brief && (
                      <div style={{ fontSize: 11.5, color: "#9ca3af", marginTop: 2 }}>
                        &ldquo;{item.brief}&rdquo;
                      </div>
                    )}

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 11.5,
                        color: "#9ca3af",
                        marginTop: 6,
                      }}
                    >
                      <span>Deadline: {item.deadline}</span>
                      <span style={{ color: "#ff8f28", fontWeight: 600 }}>{item.sisaHari}</span>
                    </div>

                    {/* 3 Tombol Aksi Outlined Oranye */}
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 12 }}>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.status !== "in_progress" && item.status !== "revision")
                            return alert("Hasil hanya bisa dikirim saat pesanan In Progress atau Revision.");
                          setModalKirim(item);
                          setCatatan("");
                        }}
                        style={actionBtnStyle}
                      >
                        <span>📤</span>
                        <span>Kirim Hasil</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.status !== "waiting") return alert("Status hanya bisa diubah saat pesanan Waiting.");
                          setModalStatus(item);
                        }}
                        style={actionBtnStyle}
                      >
                        <span>✏️</span>
                        <span>Edit Status</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => bukaChatKlien(item)}
                        style={actionBtnStyle}
                      >
                        <span>💬</span>
                        <span>Chat</span>
                      </button>

                      {item.fileHasil && (
                        <span
                          style={{
                            background: "#f0fdf4",
                            color: "#15803d",
                            border: "1px solid #bbf7d0",
                            borderRadius: 8,
                            padding: "5px 10px",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        >
                          Hasil terkirim • Bersih {formatRupiah(bersih)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Edit Status */}
      {modalStatus && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 50,
          }}
        >
          <form
            onSubmit={simpanPerubahanStatus}
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 20,
              width: "100%",
              maxWidth: 400,
              border: "1px solid #eceef2",
              display: "grid",
              gap: 12,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              Ubah Status Pesanan {modalStatus.kode}
            </h3>
            <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>
              Klien: <strong>{modalStatus.klien}</strong> — {modalStatus.jasa}
            </p>
            <p style={{ margin: 0, fontSize: 13 }}>Terima pesanan ini dan ubah statusnya menjadi <b>Diproses</b>?</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setModalStatus(null)}
                style={{
                  background: "#fff",
                  color: "#374151",
                  border: "1px solid #d1d5db",
                  borderRadius: 8,
                  padding: "7px 14px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                style={{
                  background: "#ff8f28",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "7px 14px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Terima & Kerjakan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Kirim Hasil */}
      {modalKirim && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 50,
          }}
        >
          <form
            onSubmit={kirimHasilPekerjaan}
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 20,
              width: "100%",
              maxWidth: 440,
              border: "1px solid #eceef2",
              display: "grid",
              gap: 12,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              Kirim Hasil ke {modalKirim.klien} ({modalKirim.kode})
            </h3>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                File Hasil Pekerjaan (Maks. 20 MB)
              </label>
              <input
                type="file"
                onChange={(e) => setFileUpload(e.target.files?.[0] || null)}
                style={{ fontSize: 12, width: "100%" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Catatan untuk Klien
              </label>
              <input
                type="text"
                placeholder="Contoh: File master & aset sudah siap digunakan"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 13,
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setModalKirim(null)}
                style={{
                  background: "#fff",
                  color: "#374151",
                  border: "1px solid #d1d5db",
                  borderRadius: 8,
                  padding: "7px 14px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={mengirim}
                style={{
                  background: "#ff8f28",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "7px 14px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {mengirim ? "Mengirim..." : "Kirim Hasil"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}