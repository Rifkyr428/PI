// Profil penyedia jasa untuk UMKM (Figma "Profil Jefri"). Seluruh isi dari database.
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, BadgeCheck, Clock, GraduationCap, Mail, MessageCircle, Phone, Star, Trophy, Briefcase } from "lucide-react";
import Header from "../components/Header";
import OrderModal from "../components/OrderModal";
import { Avatar, Stars } from "../components/ui.jsx";
import { http, pesanError, rupiah, urlFile } from "../utils/api";
import { bolehMemesan } from "../utils/pesan";
import { asset } from "../utils/asset";
import "./ProfilFigma.css";

const bersih = (h) => (h || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const SAMPUL = [["desain", "rectangle-32.png"], ["marketing", "rectangle-30.png"], ["foto", "rectangle-29.png"], ["program", "rectangle-28.png"], ["ilustrasi", "rectangle-27.png"], ["nulis", "rectangle-26.png"]];
const sampul = (k = "") => asset((SAMPUL.find(([c]) => k.toLowerCase().includes(c)) || SAMPUL[0])[1]);

function Gambar({ file, bawaan }) {
  const [rusak, setRusak] = useState(false);
  return <img src={file && !rusak ? urlFile(file) : bawaan} alt="" onError={() => setRusak(true)} />;
}

function ProfilPenyedia() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [d, setD] = useState(null);
  const [galat, setGalat] = useState("");
  const [tab, setTab] = useState("jasa");
  const [pilih, setPilih] = useState(null);

  useEffect(() => {
    setD(null); setGalat(""); setTab("jasa"); window.scrollTo(0, 0);
    http.get("/get_penyedia.php", { params: { id } })
      .then((r) => setD(r.data))
      .catch((e) => setGalat(pesanError(e, "Profil tidak dapat dimuat.")));
  }, [id]);

  const pesan = async (j) => {
    if (await bolehMemesan(navigate, `/penyedia/${id}`)) setPilih(j);
  };
  const chat = async () => {
    if (await bolehMemesan(navigate, `/penyedia/${id}`, "chat dengan mahasiswa")) navigate("/umkm/chat", { state: { kepada: d.profil.id, nama: d.profil.nama } });
  };

  const p = d?.profil || {};
  const s = d?.statistik || {};
  const jumlah = Number(s.ulasan) || 0;
  const rating = Number(s.rating) > 0 ? s.rating : "-";
  const keahlian = d?.keahlian || [];
  const telepon = p.whatsapp;
  const email = p.email_publik;
  const porto = d?.portofolio || [];
  const ulasan = d?.ulasan || [];
  const foto = p.foto ? urlFile(p.foto) : "";

  return (
    <div className="pf2">
      <Header />
      <div className="pf2__banner" />
      <main className="pf2__wrap">
        <button type="button" className="pf2__back" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/beranda"))}><ArrowLeft size={13} /> Kembali</button>
        {galat && <div className="pf2__kartu">{galat}</div>}
        {!galat && !d && <div className="pf2__kartu">Memuat profil...</div>}
        {d && (
          <>
            <section className="pf2__kartu pf2__atas">
              <div className="pf2__foto"><Avatar src={foto} nama={p.nama} size={110} /></div>
              <div className="pf2__info">
                <h1>{p.nama} {p.status_verifikasi === "terverifikasi" && <BadgeCheck size={18} aria-label="Terverifikasi" />}</h1>
                <p className="pf2__jasa">{d.jasa[0]?.nama_produk}</p>
                <p className="pf2__redup"><GraduationCap size={14} /> {[p.jurusan_semester, p.universitas].filter(Boolean).join(" • ")}</p>
                <p className="pf2__bio">{p.bio || "Mahasiswa ini belum menulis bio."}</p>
                <div className="pf2__stat">
                  <p><Star size={16} /><b>{rating}</b><span>{jumlah} Ulasan</span></p>
                  <p><Briefcase size={16} /><b>{Number(s.pesanan_selesai) || 0}</b><span>Pesanan</span></p>
                  <p><Clock size={16} /><b>{d.jasa.length}</b><span>Jasa aktif</span></p>
                  <p><Trophy size={16} /><b>{new Date(String(p.created_at || Date.now()).replace(" ", "T")).getFullYear()}</b><span>Bergabung</span></p>
                </div>
                <h2>Keahlian</h2>
                <div className="pf2__chip">{keahlian.map((k) => <span key={k}>{k}</span>)}</div>
                <div className="pf2__kontak">
                  {email && <a href={`mailto:${email}`}><Mail size={15} /> {email}</a>}
                  {telepon && <a href={`https://wa.me/${telepon.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noreferrer"><Phone size={15} /> {telepon}</a>}
                  <button type="button" onClick={chat}><MessageCircle size={14} /> Chat</button>
                </div>
              </div>
            </section>

            <section className="pf2__kartu">
              <div className="pf2__tab" role="tablist">
                {[["jasa", "Jasa"], ["porto", "Portofolio"], ["ulasan", "Ulasan"]].map(([k, l]) => (
                  <button type="button" key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
                ))}
              </div>
              {tab === "jasa" && (
                <div className="pf2__grid">
                  {d.jasa.map((j) => (
                    <article className="pf2__item" key={j.id}>
                      <div className="pf2__cover"><Gambar file={j.foto || j.foto_portofolio} bawaan={sampul(j.nama_kategori)} /></div>
                      <div className="pf2__isi">
                        <div className="pf2__penjual"><Avatar src={foto} nama={p.nama} size={44} /><div><b>{p.nama}</b><small>{p.universitas}</small></div></div>
                        <h3>{j.nama_produk}</h3>
                        <p>{bersih(j.deskripsi)}</p>
                        <div className="pf2__bawah"><span><small>Mulai dari</small><b>{rupiah(j.harga)}</b></span><button type="button" onClick={() => pesan(j)}>Pesan</button></div>
                      </div>
                    </article>
                  ))}
                  {d.jasa.length === 0 && <p className="pf2__redup">Belum memiliki jasa aktif.</p>}
                </div>
              )}
              {tab === "porto" && (
                <div className="pf2__grid pf2__grid--porto">
                  {porto.map((x) => (
                    <figure key={x.id}><Gambar file={x.gambar} bawaan={sampul(d.jasa[0]?.nama_kategori)} /><figcaption>{x.judul}</figcaption></figure>
                  ))}
                  {porto.length === 0 && <p className="pf2__redup">Belum ada portofolio.</p>}
                </div>
              )}
              {tab === "ulasan" && (
                <div>
                  {ulasan.map((u, i) => (
                    <div className="pf2__ulasan" key={i}>
                      <header><Avatar src={u.foto_pemberi ? urlFile(u.foto_pemberi) : ""} nama={u.pemberi} size={40} /><div><b>{u.pemberi}</b><small>{new Date(String(u.created_at).replace(" ", "T")).toLocaleDateString("id-ID")}</small></div><Stars n={Number(u.rating)} size={15} /></header>
                      <p>{u.komentar}</p><em>Untuk: {u.untuk}</em>
                    </div>
                  ))}
                  {ulasan.length === 0 && <p className="pf2__redup">Belum ada ulasan.</p>}
                </div>
              )}
            </section>
          </>
        )}
      </main>
      {pilih && <OrderModal jasa={pilih} onClose={() => setPilih(null)} />}
    </div>
  );
}

export default ProfilPenyedia;