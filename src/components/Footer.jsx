import { Link } from "react-router-dom";
import { asset } from "../utils/asset";

// Footer: semua tautan berfungsi.
// - Kategori   → memfilter jasa di halaman utama
// - Tentang    → bagian "Tentang Mahakarya"
// - Kontak     → buka email / WhatsApp
// - Sosial media → ganti URL di bawah dengan akun resmi Mahakarya
const INSTAGRAM_URL = "https://www.instagram.com/";
const TIKTOK_URL = "https://www.tiktok.com/";

function Footer({ kategori, onBukaSyarat, onPilihKategori }) {
  return (
    <>
      <section className="mk-sponsor">
        <h3>Our Media Partner</h3>
        <div className="mk-sponsor__row">
          <div className="mk-sponsor__card mk-sponsor__main">
            <img src={asset("image-7.png")} alt="Bank BRI" />
          </div>
          <div className="mk-sponsor__card"><img src={asset("image-6.png")} alt="Pos Indonesia" /></div>
          <div className="mk-sponsor__card"><img src={asset("image-4.png")} alt="ULBI" /></div>
          <div className="mk-sponsor__card"><img src={asset("image-5.png")} alt="Bisnis Digital" /></div>
        </div>
      </section>

      <footer className="mk-footer">
        <div className="mk-footer__cols">
          <div>
            <h4 className="mk-footer__brand">Mahakarya</h4>
            <p>Platform marketplace untuk mahasiswa indonesia menyalurkan jasa kreatif mereka</p>
            <div className="mk-footer__social">
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram"><img src={asset("instagram.svg")} alt="" /></a>
              <a href={TIKTOK_URL} target="_blank" rel="noreferrer" aria-label="TikTok"><img src={asset("tiktok.svg")} alt="" /></a>
            </div>
          </div>

          <div>
            <h4>Kategori</h4>
            {kategori.map((k) => (
              <a key={k} href="#kategori" onClick={(e) => { e.preventDefault(); onPilihKategori(k); }}>{k}</a>
            ))}
          </div>

          <div>
            <h4>Tentang</h4>
            <a href="#" onClick={(e) => { e.preventDefault(); onBukaSyarat(); }}>Syarat &amp; Ketentuan</a>
            <Link to="/beranda#tentang">Tentang Kami</Link>
          </div>

          <div>
            <h4>Hubungi Kami</h4>
            <a href="mailto:Mahakaryaku@gmail.com">Email: Mahakaryaku@gmail.com</a>
            <a href="https://wa.me/628889999222" target="_blank" rel="noreferrer">WhatsApp: +62-888-9999-2222</a>
          </div>
        </div>

        <hr />
        <p className="mk-footer__copy"><b>©</b> 2026 Mahakarya. All rights reserved.</p>
      </footer>
    </>
  );
}

export default Footer;
