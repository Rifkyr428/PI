// Profil Mahasiswa (penyedia jasa) untuk dilihat UMKM — mengacu pada Figma "Profil Jefri":
// kartu profil + tab Jasa / Portofolio / Ulasan. Semua data asli dari get_penyedia.php.
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, MessageCircle, Star } from "lucide-react";
import Header from "../components/Header";
import OrderModal from "../components/OrderModal";
import CoverJasa from "../components/CoverJasa";
import { Avatar, Stars } from "../components/ui.jsx";
import { http, pesanError, rupiah, urlFile } from "../utils/api";
import { bolehMemesan } from "../utils/pesan";
import "./ProfilPenyedia.css";

const bersihkanHtml = (h) => (h || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const tanggal = (s) => new Date(String(s).replace(" ", "T")).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

function ProfilPenyedia() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [d, setD] = useState(null);
  const [galat, setGalat] = useState("");
  const [tab, setTab] = useState("jasa");
  const [pilih, setPilih] = useState(null); // jasa yang sedang dipesan

  useEffect(() => {
    setD(null); setGalat(""); setTab("jasa");
    http.get("/get_penyedia.php", { params: { id } })
      .then((r) => setD(r.data))
      .catch((e) => setGalat(pesanError(e, "Profil tidak dapat dimuat.")));
    window.scrollTo(0, 0);
  }, [id]);

  const pesan = async (j) => { if (await bolehMemesan(navigate, `/penyedia/${id}`)) setPilih(j); };
  const chat = async () => {
    if (await bolehMemesan(navigate, `/penyedia/${id}`, "chat dengan mahasiswa")) {
      navigate("/umkm/chat", { state: { kepada: d.profil.id, nama: d.profil.nama } });
    }
  };

  const kembali = () => (window.history.length > 1 ? navigate(-1) : navigate("/beranda"));

  return (
    <div className="pp">
      <Header />
      <div className="pp__banner" />
      <div className="pp__wrap">
        <button className="pp__back" onClick={kembali}><ArrowLeft size={13} /> Kembali</button>

        {galat && <div className="pp__card"><p className="pp__kosong">{galat}</p></div>}
        {!galat && !d && <div className="pp__card"><p className="pp__kosong">Memuat profil...</p></div>}

        {d && (
          <>
            <div className="pp__card">
              <div className="pp__top">
                <div className="pp__foto"><Avatar src={urlFile(d.profil.foto)} nama={d.profil.nama} size={92} /></div>
                <div className="pp__info">
                  <h1 className="pp__nama">
                    {d.profil.nama}
                    {d.profil.status_verifikasi === "terverifikasi" && <BadgeCheck size={18} aria-label="Terverifikasi" />}
                  </h1>
                  <p className="pp__sub">{[d.profil.jurusan_semester, d.profil.universitas].filter(Boolean).join(" • ")}</p>
                  <p className="pp__bio">{d.profil.bio || "Mahasiswa ini belum menulis bio."}</p>
                </div>
                <button className="pp__chat" onClick={chat}><MessageCircle size={14} /> Chat</button>
              </div>

              <div className="pp__stat">
                <div><b>{Number(d.statistik.rating) > 0 ? <><Star size={13} fill="#ff8d28" color="#ff8d28" /> {d.statistik.rating}</> : "-"}</b><span>Rating</span></div>
                <div><b>{d.statistik.ulasan}</b><span>Ulasan</span></div>
                <div><b>{d.statistik.pesanan_selesai}</b><span>Pesanan Selesai</span></div>
                <div><b>{new Date(String(d.profil.created_at).replace(" ", "T")).getFullYear()}</b><span>Bergabung</span></div>
              </div>

              <div className="pp__ahli">
                Keahlian:
                {d.keahlian.length === 0 && <span style={{ color: "#aaa", fontWeight: 400 }}>-</span>}
                {d.keahlian.map((k) => <span className="pp__tag" key={k}>{k}</span>)}
              </div>
            </div>

            <div className="pp__tabs" role="tablist">
              {[["jasa", `Jasa (${d.jasa.length})`], ["portofolio", `Portofolio (${d.portofolio.length})`], ["ulasan", `Ulasan (${d.ulasan.length})`]].map(([k, label]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={`pp__tab ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{label}</button>
              ))}
            </div>

            {tab === "jasa" && (
              d.jasa.length === 0 ? <p className="pp__kosong">Mahasiswa ini belum memiliki jasa aktif.</p> : (
                <div className="pp__grid">
                  {d.jasa.map((j) => (
                    <article className="pp__item" key={j.id}>
                      <div style={{ position: "relative" }}>
                        <CoverJasa src={j.foto || j.foto_portofolio} label={j.nama_kategori} />
                        {Number(j.is_prioritas) === 1 && <span className="pp__prio">Prioritas</span>}
                      </div>
                      <div className="pp__isi">
                        <h4>{j.nama_produk}</h4>
                        <p>{bersihkanHtml(j.deskripsi)}</p>
                        <div className="pp__bawah"><b>{rupiah(j.harga)}</b><button onClick={() => pesan(j)}>Pesan</button></div>
                      </div>
                    </article>
                  ))}
                </div>
              )
            )}

            {tab === "portofolio" && (
              d.portofolio.length === 0 ? <p className="pp__kosong">Belum ada portofolio.</p> : (
                <div className="pp__grid">
                  {d.portofolio.map((p) => (
                    <article className="pp__item" key={p.id}>
                      <CoverJasa src={p.gambar} label={p.judul} />
                      <div className="pp__isi"><h4>{p.judul}</h4></div>
                    </article>
                  ))}
                </div>
              )
            )}

            {tab === "ulasan" && (
              d.ulasan.length === 0 ? <p className="pp__kosong">Belum ada ulasan.</p> : (
                d.ulasan.map((u, i) => (
                  <div className="pp__ul" key={i}>
                    <header>
                      <Avatar src={urlFile(u.foto_pemberi)} nama={u.pemberi} size={36} />
                      <div className="tx"><b>{u.pemberi}</b><small>{tanggal(u.created_at)}</small></div>
                      <Stars n={Number(u.rating)} size={14} />
                    </header>
                    {u.komentar && <p>{u.komentar}</p>}
                    <em>Untuk: {u.untuk}</em>
                  </div>
                ))
              )
            )}
          </>
        )}
      </div>
      {pilih && <OrderModal jasa={pilih} onClose={() => setPilih(null)} />}
    </div>
  );
}

export default ProfilPenyedia;