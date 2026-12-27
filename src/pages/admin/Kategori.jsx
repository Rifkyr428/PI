import { useEffect, useState } from "react";
// http (axios + token login) → request ke backend API, SweetAlert2 → popup notifikasi
import Swal from "sweetalert2";
import { SquarePen, Trash2, Plus } from "lucide-react";
import { http, pesanError } from "../../utils/api";

function Kategori() {
  const [data, setData] = useState([]); // data kategori dari database
  const [nama, setNama] = useState(""); // input nama kategori
  const [editId, setEditId] = useState(null); // id yang sedang diedit
  const [hapusId, setHapusId] = useState(null); // id yang akan dihapus

  const getData = () => {
    http.get("/get_kategori.php").then((res) => setData(res.data));
  };

  // Jalankan getData saat halaman pertama dibuka
  useEffect(() => {
    getData();
  }, []);

  const notif = (text) =>
    Swal.fire({ icon: "success", title: "Berhasil!", text, timer: 1500, showConfirmButton: false });

  const gagal = (err) =>
    Swal.fire({ icon: "error", title: "Gagal", text: pesanError(err) });

  const peringatanKosong = () =>
    Swal.fire({ icon: "warning", title: "Oops!", text: "Nama kategori tidak boleh kosong" });

  const handleTambah = () => {
    if (!nama.trim()) return peringatanKosong(); // validasi input kosong
    http.post("/tambah_kategori.php", { nama_kategori: nama }).then(() => {
      setNama("");
      getData();
      notif("Kategori berhasil ditambahkan");
    }).catch(gagal);
  };

  const handleEdit = (item) => {
    setNama(item.nama_kategori); // isi input dengan data lama
    setEditId(item.id);
  };

  const handleUpdate = () => {
    if (!nama.trim()) return peringatanKosong();
    http.post("/edit_kategori.php", { id: editId, nama_kategori: nama }).then(() => {
      setNama("");
      setEditId(null);
      getData();
      notif("Kategori berhasil diupdate");
    }).catch(gagal);
  };

  const handleDelete = () => {
    http.post("/hapus_kategori.php", { id: hapusId }).then(() => {
      setHapusId(null);
      getData();
      notif("Kategori berhasil dihapus");
    }).catch(gagal);
  };

  return (
    <>
      <div className="ad-head">
        <div>
          <h1 className="ad-title">Jasa Kreatif</h1>
          <p className="ad-sub">Kelola layanan yang tersedia untuk klien UMKM</p>
        </div>
        <button
          className="ad-add"
          data-bs-toggle="modal"
          data-bs-target="#modalForm"
          onClick={() => { setNama(""); setEditId(null); }}
        >
          <Plus /> Tambah Jasa Kreatif
        </button>
      </div>

      <div className="ad-card">
        <table className="ad-table">
          <thead>
            <tr><th style={{ width: 110 }}>No</th><th>Nama Kategori</th><th style={{ width: 160 }}>Aksi</th></tr>
          </thead>
          <tbody>
            {data.map((item, i) => (
              <tr key={item.id}>
                <td>{i + 1}</td>
                <td>{item.nama_kategori}</td>
                <td>
                  <button className="ad-ico ad-ico--edit" aria-label="Edit"
                    data-bs-toggle="modal" data-bs-target="#modalForm" onClick={() => handleEdit(item)}>
                    <SquarePen />
                  </button>
                  <button className="ad-ico ad-ico--del" aria-label="Hapus"
                    data-bs-toggle="modal" data-bs-target="#modalHapus" onClick={() => setHapusId(item.id)}>
                    <Trash2 />
                  </button>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr><td colSpan="3" className="ad-empty">Belum ada data</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL FORM ================= */}
      <div className="modal fade ad-modal" id="modalForm">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{editId ? "Edit" : "Tambah"} Jasa</h5>
              <button className="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                className="form-control"
                placeholder="Nama kategori"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>
            <div className="modal-footer">
              <button className="ad-btn ad-btn--fill" data-bs-dismiss="modal">Batal</button>
              <button className="ad-btn ad-btn--line" data-bs-dismiss="modal" onClick={editId ? handleUpdate : handleTambah}>
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MODAL HAPUS ================= */}
      <div className="modal fade ad-modal" id="modalHapus">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Konfirmasi Hapus</h5>
              <button className="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body" style={{ fontSize: 14 }}>Yakin ingin menghapus data ini?</div>
            <div className="modal-footer">
              <button className="ad-btn ad-btn--fill" data-bs-dismiss="modal">Batal</button>
              <button className="ad-btn ad-btn--danger" data-bs-dismiss="modal" onClick={handleDelete}>Hapus</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Kategori;