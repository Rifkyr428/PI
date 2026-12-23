import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http, pesanError } from "../../utils/api";
import { formatRupiah, TARIF_MONETISASI } from "../../utils/laporanAcuan.js";
import { asset } from "../../utils/asset.js";

const PESANAN_AWAL = [
  {
    id: 1,
    kode: "ORD-001",
    klien: "Lutfi",
    klienId: 11,
    tanggalOrder: "08 Jul 2026",
    fotoKlien: "",
    jasa: "Desain Logo",
    brief: "Logo untuk brand Tahu Jeletot, warna merah & kuning",
    hargaSatuan: 100000,
    jumlah: 1,
    status: "In Progress",
    filterKey: "Sedang dikerjakan",
    deadline: "15 Jul 2026",
    sisaHari: "7hari lagi",
    fileHasil: "",
    catatanHasil: "",
  },
  {
    id: 2,
    kode: "ORD-002",
    klien: "Reggie",
    klienId: 12,
    tanggalOrder: "15 Jul 2026",
    fotoKlien: "",
    jasa: "Desain Logo",
    brief: "Logo untuk brand Coffee, warna Coklat & Hijau",
    hargaSatuan: 100000,
    jumlah: 1,
    status: "Waiting",
    filterKey: "Menunggu",
    deadline: "23 Jul 2026",
    sisaHari: "7hari lagi",
    fileHasil: "",
    catatanHasil: "",
  },
  {
    id: 3,
    kode: "ORD-003",
    klien: "Anisa Dwi Safitri",
    klienId: 13,
    tanggalOrder: "01 Jun 2026",
    fotoKlien: asset("ellipse-3.png"),
    jasa: "Desain Logo",
    brief: "Logo untuk brand Seblak, warna oren & kuning",
    hargaSatuan: 100000,
    jumlah: 1,
    status: "Completed",
    filterKey: "Selesai",
    deadline: "08 Jun 2026",
    sisaHari: "7hari lagi",
    fileHasil: "logo_seblak_final.zip",
    catatanHasil: "File master dan aset siap pakai sudah dikirim.",
  },
  {
    id: 4,
    kode: "ORD-004",
    klien: "Windah Basudara",
    klienId: 14,
    tanggalOrder: "08 Jun 2026",
    fotoKlien: "",
    jasa: "Desain Logo",
    brief: "Logo untuk brand warnet, warna merah & hitam",
    hargaSatuan: 100000,
    jumlah: 1,
    status: "Revision",
    filterKey: "Revisi",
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
  "Terikirim",
  "Selesai",
];

function normalisasiFilterKey(statusStr) {
  const s = String(statusStr || "").toLowerCase();
  if (s.includes("wait") || s.includes("menunggu")) return "Menunggu";
  if (s.includes("progress") || s.includes("dikerjakan")) return "Sedang dikerjakan";
  if (s.includes("revis")) return "Revisi";
  if (s.includes("kirim") || s.includes("terikirim") || s.includes("sent")) return "Terikirim";
  if (s.includes("complet") || s.includes("selesai")) return "Selesai";
  return "Semua";
}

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
  const [tabAktif, setTabAktif] = useState("Semua");
  const [modalKirim, setModalKirim] = useState(null);
  const [modalStatus, setModalStatus] = useState(null);
  const [statusPilihan, setStatusPilihan] = useState("In Progress");
  const [fileUpload, setFileUpload] = useState(null);
  const [catatan, setCatatan] = useState("");
  const [mengirim, setMengirim] = useState(false);

  useEffect(() => {
    let aktif = true;
    http
      .get("/get_pesanan.php", { params: { role: "mahasiswa" } })
      .then((res) => {
        if (!aktif) return;
        const rows = res?.data?.data;
        if (Array.isArray(rows) && rows.length > 0) {
          setDaftar(
            rows.map((r, idx) => ({
              id: r.id || idx + 1,
              kode: r.kode || `ORD-00${idx + 1}`,
              klien: r.klien || "Klien UMKM",
              klienId: r.klienId || r.klien_id || idx + 10,
              tanggalOrder: r.tanggalOrder || r.tanggal_order || "08 Jul 2026",
              fotoKlien: r.fotoKlien || r.foto_klien || "",
              jasa: r.jasa || r.judul_jasa || "Desain Logo",
              brief: r.brief || "",
              hargaSatuan: Number(r.hargaSatuan || r.harga || 100000),
              jumlah: Number(r.jumlah || 1),
              status: r.status || "In Progress",
              filterKey: normalisasiFilterKey(r.status),
              deadline: r.deadline || "15 Jul 2026",
              sisaHari: r.sisaHari || r.sisa_hari || "7hari lagi",
              fileHasil: r.fileHasil || r.file_hasil || "",
              catatanHasil: r.catatanHasil || r.catatan_hasil || "",
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, []);

  const hasilFilter = useMemo(() => {
    if (tabAktif === "Semua") return daftar;
    return daftar.filter(
      (item) => (item.filterKey || normalisasiFilterKey(item.status)) === tabAktif
    );
  }, [daftar, tabAktif]);

  const simpanPerubahanStatus = async (e) => {
    e.preventDefault();
    if (!modalStatus) return;

    const statusBaru = statusPilihan;
    const filterBaru = normalisasiFilterKey(statusBaru);

    try {
      await http.post("/update_status_pesanan.php", {
        id: modalStatus.id,
        status: statusBaru,
      });
    } catch {}

    setDaftar((prev) =>
      prev.map((p) =>
        p.id === modalStatus.id
          ? { ...p, status: statusBaru, filterKey: filterBaru }
          : p
      )
    );
    setModalStatus(null);
  };

  const bukaChatKlien = (item) => {
    const payload = {
      id: item.klienId,
      kode: item.kode,
      nama: item.klien,
      jasa: item.jasa,
    };
    localStorage.setItem("mahakarya_chat_target", JSON.stringify(payload));
    if (typeof onBukaChat === "function") onBukaChat(payload);
    navigate("/mahasiswa/chat", { state: { klien: payload } });
  };

  const kirimHasilPekerjaan = async (e) => {
    e.preventDefault();
    if (!modalKirim) return;
    if (!fileUpload) {
      alert("Pilih file hasil pekerjaan terlebih dahulu (maks. 20 MB).");
      return;
    }
    if (fileUpload.size > 20 * 1024 * 1024) {
      alert("Ukuran file maksimal 20 MB.");
      return;
    }

    setMengirim(true);
    const namaFile = fileUpload.name;

    try {
      const formData = new FormData();
      formData.append("pesanan_id", modalKirim.id);
      formData.append("catatan", catatan);
      formData.append("file", fileUpload);
      await http.post("/kirim_file_pesanan.php", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    } catch (err) {
      console.warn(pesanError(err));
    } finally {
      setDaftar((prev) =>
        prev.map((p) =>
          p.id === modalKirim.id
            ? {
                ...p,
                fileHasil: namaFile,
                catatanHasil: catatan,
                status: "Completed",
                filterKey: "Selesai",
              }
            : p
        )
      );
      setFileUpload(null);
      setCatatan("");
      setModalKirim(null);
      setMengirim(false);
      alert(`File "${namaFile}" berhasil dikirim ke ${modalKirim.klien}.`);
    }
  };

  const pillStyle = (aktif) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    height: 32,
    minHeight: 32,
    maxHeight: 32,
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
    height: 28,
    minHeight: 28,
    maxHeight: 28,
    padding: "0 11px",
    borderRadius: 8,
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
    <div style={{ padding: "22px 24px 32px", background: "#f8f9fb", minHeight: "100%", display: "grid", gap: 16 }}>
      {/* Judul Halaman */}
      <div style={{ borderBottom: "1px solid #eceef2", paddingBottom: 14 }}>
        <h1 style={{ color: "#ff8f28", margin: 0, fontSize: 22, fontWeight: 700 }}>Pesanan</h1>
      </div>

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
      <div style={{ display: "grid", gap: 16 }}>
        {hasilFilter.length === 0 ? (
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
            const totalHarga = Number(item.hargaSatuan || 0) * Number(item.jumlah || 1);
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
                  {item.status}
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
                      {formatRupiah(totalHarga)}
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
                          setModalKirim(item);
                          setCatatan(item.catatanHasil || "");
                        }}
                        style={actionBtnStyle}
                      >
                        <span>📤</span>
                        <span>Kirim Hasil</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setModalStatus(item);
                          setStatusPilihan(item.status || "In Progress");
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
                          File: {item.fileHasil} • Bersih {formatRupiah(bersih)}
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
            <select
              value={statusPilihan}
              onChange={(e) => setStatusPilihan(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                fontSize: 13,
              }}
            >
              <option value="Waiting">Waiting (Menunggu)</option>
              <option value="In Progress">In Progress (Sedang dikerjakan)</option>
              <option value="Revision">Revision (Revisi)</option>
              <option value="Completed">Completed (Selesai)</option>
            </select>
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
                Simpan Status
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