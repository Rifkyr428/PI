import { useEffect, useState } from "react";

const KUNCI = { user: "mahakarya_user", admin: "mahakarya_admin" };
export const KUNCI_SYARAT_TUNGGU = "mahakarya_syarat_tunggu";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost/backend_pi";

export const bacaSesi = (jenis) => {
  try {
    return JSON.parse(localStorage.getItem(KUNCI[jenis]));
  } catch {
    return null;
  }
};

export const simpanSesi = (jenis, data) => {
  localStorage.setItem(KUNCI[jenis], JSON.stringify(data));
  window.dispatchEvent(new Event("mahakarya-auth-change"));
};

export const hapusSesi = (jenis) => {
  localStorage.removeItem(KUNCI[jenis]);
  window.dispatchEvent(new Event("mahakarya-auth-change"));
};

export const jenisSesiSaatIni = () =>
  window.location.pathname.startsWith("/admin") ? "admin" : "user";

export function rumahPeran(peran) {
  const role = String(
    typeof peran === "object" && peran !== null ? peran.role : peran || ""
  ).toLowerCase();

  if (role === "admin") return "/admin/dashboard";
  if (role === "mahasiswa") return "/mahasiswa";
  if (role === "umkm") return "/beranda";
  return "/";
}

export function getUser() {
  const jenis = jenisSesiSaatIni();
  const sesi = bacaSesi(jenis) || bacaSesi("user") || bacaSesi("admin");
  return sesi?.user ?? null;
}

export function getAdmin() {
  const sesiAdmin = bacaSesi("admin");
  const candidate = sesiAdmin?.admin ?? sesiAdmin?.user ?? null;
  if (!candidate) return null;
  if (candidate.role && String(candidate.role).toLowerCase() !== "admin") {
    return null;
  }
  return candidate;
}

export function perbaruiUser(dataBaru) {
  const jenis = jenisSesiSaatIni();
  const targetJenis = bacaSesi(jenis) ? jenis : bacaSesi("user") ? "user" : "admin";
  const sesiLama = bacaSesi(targetJenis) || {};
  const userLama = sesiLama.user || sesiLama.admin || {};

  const patch =
    typeof dataBaru === "function" ? dataBaru(userLama) : dataBaru || {};
  const userTerbaru = { ...userLama, ...patch };

  const sesiTerbaru = {
    ...sesiLama,
    user: userTerbaru,
    ...(sesiLama.admin ? { admin: userTerbaru } : {}),
  };

  simpanSesi(targetJenis, sesiTerbaru);
  return userTerbaru;
}

// Mendukung pemanggilan:
// - login(masuk, password, "user", peran) dari Login.jsx
// - login({ masuk/email, password, role })
export async function login(masukOrPayload, passwordArg, modeOrRoleArg, peranArg) {
  let payload;
  if (typeof masukOrPayload === "object" && masukOrPayload !== null) {
    const masukVal = masukOrPayload.masuk ?? masukOrPayload.email ?? "";
    payload = {
      masuk: masukVal,
      password: masukOrPayload.password ?? "",
      ...(masukOrPayload.role ? { role: masukOrPayload.role } : {}),
    };
  } else {
    const resolvedRole =
      modeOrRoleArg === "admin"
        ? "admin"
        : peranArg || (modeOrRoleArg && modeOrRoleArg !== "user" ? modeOrRoleArg : "");
    payload = {
      masuk: masukOrPayload ?? "",
      password: passwordArg ?? "",
      ...(resolvedRole ? { role: resolvedRole } : {}),
    };
  }

  const res = await fetch(`${API_BASE}/login.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data?.status === "error" || data?.success === false) {
    const err = new Error(data?.message || data?.pesan || "Email/username atau password salah");
    err.status = res.status;
    err.data = data;
    throw err;
  }

  const userObj = data?.user;
  if (!userObj) {
    throw new Error("Data pengguna tidak ditemukan pada respons server.");
  }

  const isAdmin = String(userObj.role || payload.role || "").toLowerCase() === "admin";
  const jenis = isAdmin ? "admin" : "user";
  const sesiData = isAdmin
    ? { admin: userObj, user: userObj, token: data.token || "" }
    : { user: userObj, token: data.token || "" };

  // Tandai agar Syarat & Ketentuan muncul setelah login (bukan untuk admin)
  if (!isAdmin) localStorage.setItem(KUNCI_SYARAT_TUNGGU, "1");

  simpanSesi(jenis, sesiData);
  return userObj;
}

export function logoutUser(redirectTo = "/login") {
  hapusSesi("user");
  if (redirectTo) {
    window.location.href = redirectTo;
  }
}

export function logoutAdmin(redirectTo = "/admin/login") {
  hapusSesi("admin");
  if (redirectTo) {
    window.location.href = redirectTo;
  }
}

export function useUser() {
  const [user, setUser] = useState(() => getUser());

  useEffect(() => {
    const syncUser = () => setUser(getUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("mahakarya-auth-change", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("mahakarya-auth-change", syncUser);
    };
  }, []);

  return user;
}

export const getSessionUser = getUser;