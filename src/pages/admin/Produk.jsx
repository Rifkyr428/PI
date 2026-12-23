// ================= IMPORT =================
import { useEffect, useState, lazy, Suspense } from "react"; // hook React
import axios from "axios"; // request API
import Swal from "sweetalert2"; // alert popup

// lazy load editor biar ringan
const ReactQuill = lazy(() => import("react-quill-new"));
import "react-quill-new/dist/quill.snow.css";
import { SquarePen, Trash2, Plus } from "lucide-react";
import { API } from "../../utils/api";

// ================= COMPONENT =================
function Produk() {
  // ================= STATE =================
  const [showEditor, setShowEditor] = useState(false); // kontrol editor
  const [data, setData] = useState([]); // data produk
  const [kategori, setKategori] = useState([]); // data kategori

  // input form
  const [idKategori, setIdKategori] = useState("");
  const [namaProduk, setNamaProduk] = useState("");
  const [harga, setHarga] = useState("");
  const [stok, setStok] = useState("");
  const [fileFoto, setFileFoto] = useState(null);
  const [preview, setPreview] = useState(""); // preview gambar
  const [deskripsi, setDeskripsi] = useState("");

  const [editId, setEditId] = useState(null); // mode edit
  const [hapusId, setHapusId] = useState(null); // id hapus

  // ================= GET DATA =================
  const getData = () => {
    axios.get(`${API}/get_produk.php`).then((res) => setData(res.data));
  };

  const getKategori = () => {
    axios.get(`${API}/get_kategori.php`).then((res) => setKategori(res.data));
  };

  // ================= USE EFFECT =================
  useEffect(() => {
    getData();
    getKategori();

    // ambil modal bootstrap
    const modal = document.getElementById("modalForm");

    // saat modal dibuka → tampilkan editor
    const handleShow = () => setShowEditor(true);

    // saat modal ditutup → reset editor
    const handleHide = () => {
      setShowEditor(false);
      setDeskripsi("");
    };

    if (modal) {
      modal.addEventListener("shown.bs.modal", handleShow);
      modal.addEventListener("hidden.bs.modal", handleHide);
    }

    // cleanup
    return () => {
      if (modal) {
        modal.removeEventListener("shown.bs.modal", handleShow);
        modal.removeEventListener("hidden.bs.modal", handleHide);
      }
    };
  }, []);

  // ================= RESET =================
  const resetForm = () => {
    setEditId(null);
    setIdKategori("");
    setNamaProduk("");
    setHarga("");
    setStok("");
    setFileFoto(null);
    setPreview("");
    setDeskripsi("");
  };

  // ================= FILE =================
  const handleFile = (e) => {
    const file = e.target.files[0];
    setFileFoto(file);

    if (file) {
      setPreview(URL.createObjectURL(file)); // preview gambar
    }
  };

  // ================= VALIDASI =================
  const validasi = () => {
    if (!namaProduk || !harga || !stok || !idKategori) {
      Swal.fire("Oops!", "Semua field wajib diisi!", "warning");
      return false;
    }
    return true;
  };

  // ================= TAMBAH =================
  const handleTambah = () => {
    if (!validasi()) return;

    if (!fileFoto) {
      Swal.fire("Oops!", "Foto wajib diupload!", "warning");
      return;
    }

    const formData = new FormData();
    formData.append("id_kategori", idKategori);
    formData.append("nama_produk", namaProduk);
    formData.append("harga", harga);
    formData.append("stok", stok);
    formData.append("foto", fileFoto);
    formData.append("deskripsi", deskripsi);

    axios.post(`${API}/tambah_produk.php`, formData).then(() => {
      resetForm();
      getData();
      Swal.fire("Berhasil!", "Produk ditambahkan", "success");
    });
  };

  // ================= EDIT =================
  const handleEdit = (item) => {
    setEditId(item.id);
    setIdKategori(item.id_kategori);
    setNamaProduk(item.nama_produk);
    setHarga(item.harga);
    setStok(item.stok);
    setFileFoto(null);
    setDeskripsi(item.deskripsi || "");

    // tampilkan gambar lama
    setPreview(`${API}/${item.foto}`);

    // refresh editor
    setShowEditor(false);
    setTimeout(() => setShowEditor(true), 50);
  };

  // ================= UPDATE =================
  const handleUpdate = () => {
    if (!validasi()) return;

    const formData = new FormData();
    formData.append("id", editId);
    formData.append("id_kategori", idKategori);
    formData.append("nama_produk", namaProduk);
    formData.append("harga", harga);
    formData.append("stok", stok);
    formData.append("deskripsi", deskripsi);

    if (fileFoto) {
      formData.append("foto", fileFoto);
    }

    axios.post(`${API}/edit_produk.php`, formData).then(() => {
      resetForm();
      getData();
      Swal.fire("Berhasil!", "Produk diupdate", "success");
    });
  };

  // ================= DELETE =================
  const handleDelete = () => {
    axios.post(`${API}/hapus_produk.php`, { id: hapusId }).then(() => {
      setHapusId(null);
      getData();
      Swal.fire("Berhasil!", "Produk dihapus", "success");
    });
  };

  // ================= UI =================
  return (
    <>
      {/* HEADER */}
      <div className="ad-head">
        <div>
          <h1 className="ad-title">Produk</h1>
          <p className="ad-sub">Kelola produk jasa kreatif beserta foto dan deskripsinya</p>
        </div>

        {/* tombol buka modal tambah */}
        <button
          className="ad-add"
          data-bs-toggle="modal"
          data-bs-target="#modalForm"
          onClick={() => {
            resetForm();
            setShowEditor(false);
          }}
        >
          <Plus /> Tambah Produk
        </button>
      </div>

      {/* ================= TABEL ================= */}
      <div className="ad-card">
        <table className="ad-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Foto</th>
              <th>Nama</th>
              <th>Kategori</th>
              <th>Harga</th>
              <th>Stok</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item, i) => (
              <tr key={item.id}>
                <td>{i + 1}</td>
                <td><img className="ad-thumb" src={`${API}/${item.foto}`} alt="" /></td>
                <td>{item.nama_produk}</td>
                <td>{item.nama_kategori}</td>
                <td>{Number(item.harga).toLocaleString("id-ID")}</td>
                <td>{item.stok}</td>

                {/* tombol aksi */}
                <td style={{ whiteSpace: "nowrap" }}>
                  <button
                    className="ad-ico ad-ico--edit"
                    aria-label="Edit"
                    data-bs-toggle="modal"
                    data-bs-target="#modalForm"
                    onClick={() => handleEdit(item)}
                  >
                    <SquarePen />
                  </button>
                  <button
                    className="ad-ico ad-ico--del"
                    aria-label="Hapus"
                    data-bs-toggle="modal"
                    data-bs-target="#modalHapus"
                    onClick={() => setHapusId(item.id)}
                  >
                    <Trash2 />
                  </button>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr><td colSpan="7" className="ad-empty">Belum ada data</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL FORM ================= */}
      <div className="modal fade ad-modal" id="modalForm">
        <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{editId ? "Edit" : "Tambah"} Produk</h5>
              <button className="btn-close" data-bs-dismiss="modal"></button>
            </div>

            <div className="modal-body">
              {/* dropdown kategori */}
              <select className="form-select mb-2" value={idKategori} onChange={(e) => setIdKategori(e.target.value)}>
                <option value="">Pilih Kategori</option>
                {kategori.map((k) => (
                  <option key={k.id} value={k.id}>{k.nama_kategori}</option>
                ))}
              </select>

              <input className="form-control mb-2" placeholder="Nama Produk" value={namaProduk} onChange={(e) => setNamaProduk(e.target.value)} />
              <input type="number" className="form-control mb-2" placeholder="Harga" value={harga} onChange={(e) => setHarga(e.target.value)} />
              <input type="number" className="form-control mb-2" placeholder="Stok" value={stok} onChange={(e) => setStok(e.target.value)} />

              {/* upload file + preview */}
              <input type="file" accept="image/*" className="form-control mb-2" onChange={handleFile} />
              {preview && <img src={preview} width="100" className="mb-2" alt="" />}

              {/* EDITOR TEXT */}
              {showEditor && (
                <Suspense fallback={<p>Loading...</p>}>
                  <ReactQuill key={editId || "new"} theme="snow" value={deskripsi} onChange={setDeskripsi} />
                </Suspense>
              )}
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

      {/* ================= MODAL DELETE ================= */}
      <div className="modal fade ad-modal" id="modalHapus">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body" style={{ fontSize: 14 }}>Yakin hapus produk?</div>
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

export default Produk;
