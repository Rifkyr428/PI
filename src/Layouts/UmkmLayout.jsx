import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import SyaratModal from "../components/SyaratModal.jsx";
import { getUser } from "../utils/auth.js";

export default function UmkmLayout() {
  const user = getUser();
  const [bukaSyarat, setBukaSyarat] = useState(false);

  useEffect(() => {
    const uid = user?.id || user?.email || "guest";
    const key = `mahakarya_syarat_umkm_${uid}`;
    if (!localStorage.getItem(key)) {
      setBukaSyarat(true);
    }
  }, [user?.id, user?.email]);

  const setujuiSyarat = () => {
    const uid = user?.id || user?.email || "guest";
    localStorage.setItem(`mahakarya_syarat_umkm_${uid}`, "disetujui");
    setBukaSyarat(false);
  };

  return (
    <div className="umkm-layout-shell">
      <SyaratModal
        isOpen={bukaSyarat}
        open={bukaSyarat}
        show={bukaSyarat}
        onClose={setujuiSyarat}
        onAgree={setujuiSyarat}
        onConfirm={setujuiSyarat}
      />
      <Outlet />
    </div>
  );
}