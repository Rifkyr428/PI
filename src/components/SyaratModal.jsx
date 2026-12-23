import { useEffect, useState } from "react";

// Pop-up Syarat & Ketentuan — tombol "Lanjutkan" aktif setelah checkbox dicentang
function SyaratModal({ buka, tutup }) {
  const [setuju, setSetuju] = useState(false);

  useEffect(() => {
    if (buka) setSetuju(false);
    document.body.style.overflow = buka ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [buka]);

  if (!buka) return null;

  return (
    <div className="mk-modal" role="dialog" aria-modal="true">
      <div className="mk-modal__box">
        <div className="mk-modal__body">
          <h2>Syarat &amp; Ketentuan</h2>
          <p>Selamat datang di Mahakarya. Dengan mengakses, mendaftar, atau menggunakan layanan pada platform ini, Anda dianggap telah membaca, memahami, dan menyetujui seluruh syarat dan ketentuan yang berlaku.</p>
          <ol>
            <li>Pengguna wajib memberikan informasi yang benar, lengkap, dan dapat dipertanggungjawabkan saat melakukan pendaftaran akun.</li>
            <li>Setiap pengguna bertanggung jawab atas keamanan akun, termasuk menjaga kerahasiaan kata sandi dan aktivitas yang dilakukan melalui akun tersebut.</li>
            <li>Mahasiswa sebagai penyedia jasa wajib memberikan layanan sesuai dengan deskripsi, kualitas, dan waktu penyelesaian yang telah disepakati bersama klien.</li>
            <li>UMKM sebagai pengguna jasa wajib memberikan informasi proyek secara jelas serta melakukan pembayaran melalui sistem yang tersedia di Mahakarya.</li>
            <li>Seluruh transaksi dilakukan melalui sistem pembayaran Mahakarya. Dana akan disimpan sementara menggunakan sistem escrow hingga pekerjaan dinyatakan selesai oleh kedua belah pihak.</li>
            <li>Mahakarya mengenakan biaya layanan (komisi) sebesar 10% dari nilai transaksi yang berhasil diselesaikan.</li>
            <li>Pengguna dilarang melakukan transaksi di luar platform dengan tujuan menghindari biaya layanan atau melanggar kebijakan yang berlaku.</li>
            <li>Setiap karya yang diunggah sebagai portofolio harus merupakan hasil karya sendiri atau telah memperoleh izin dari pemilik hak cipta.</li>
            <li>Pengguna dilarang mengunggah konten yang mengandung unsur pelanggaran hukum, hak cipta, ujaran kebencian, pornografi, penipuan, maupun aktivitas yang dapat merugikan pengguna lain.</li>
            <li>Setelah proyek selesai, kedua belah pihak dapat memberikan penilaian dan ulasan secara jujur sesuai pengalaman selama bekerja sama.</li>
            <li>Mahakarya berhak menangguhkan atau menghapus akun yang terbukti melakukan pelanggaran terhadap syarat dan ketentuan yang berlaku.</li>
            <li>Mahakarya berhak mengubah, menambah, atau memperbarui syarat dan ketentuan sewaktu-waktu. Perubahan akan diumumkan melalui website dan berlaku sejak dipublikasikan.</li>
            <li>Dengan menggunakan layanan Mahakarya, Anda menyatakan telah memahami dan menyetujui seluruh syarat dan ketentuan yang berlaku pada platform ini.</li>
          </ol>
        </div>

        <label className="mk-modal__agree">
          <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
          <span>Saya menyetujui Syarat &amp; Ketentuan dan Kebijakan Privasi Mahakarya, serta memahami bahwa pesanan yang sudah dibayar tidak dapat dibatalkan sepihak.</span>
        </label>

        <div className="mk-modal__cta">
          <button disabled={!setuju} onClick={tutup}>Lanjutkan</button>
        </div>
      </div>
    </div>
  );
}

export default SyaratModal;
