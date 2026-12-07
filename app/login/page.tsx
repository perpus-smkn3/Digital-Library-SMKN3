"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [roleTab, setRoleTab] = useState<"ANGGOTA" | "ADMIN">("ANGGOTA");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    if (roleTab === "ADMIN") {
      const { data, error } = await supabase
        .from("admins")
        .select("*")
        .eq("email", identifier.trim())
        .eq("password_hash", password)
        .single();

      setLoading(false);
      if (error || !data) {
        setErrorMsg("Email atau kata sandi Admin salah.");
        return;
      }
      localStorage.setItem("digilib_user", JSON.stringify({ ...data, userType: "ADMIN" }));
      router.push("/admin");
    } else {
      const cleanId = identifier.trim();
      const { data, error } = await supabase
        .from("members")
        .select("*")
        .or(`member_code.eq.${cleanId},email.eq.${cleanId}`)
        .eq("password_hash", password)
        .single();

      if (error || !data) {
        setLoading(false);
        setErrorMsg("ID Anggota / Email atau kata sandi salah.");
        return;
      }
      if (data.status === "PENDING") {
        setLoading(false);
        setErrorMsg("Akun Anda masih MENUNGGU VERIFIKASI Admin Perpustakaan SMKN 3 Jakarta.");
        return;
      }
      if (data.status === "NONAKTIF") {
        setLoading(false);
        setErrorMsg("Akun Anda dinonaktifkan. Silakan hubungi petugas perpustakaan.");
        return;
      }

      // Catat riwayat login member ke tabel member_logins
      const todayStr = new Date().toLocaleDateString("en-CA");
      await supabase.from("member_logins").insert([
        {
          member_id: data.id,
          login_date: todayStr,
        },
      ]);

      setLoading(false);
      localStorage.setItem("digilib_user", JSON.stringify({ ...data, userType: "MEMBER" }));
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 font-sans">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border-t-4 border-amber-500">
        <div className="p-6 text-center border-b border-slate-100">
          <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500 text-[#0f172a] font-extrabold flex items-center justify-center text-xl mb-3 shadow">
            S3
          </div>
          <h1 className="text-xl font-bold text-[#0f172a]">Digital Library SMKN 3 Jakarta</h1>
          <p className="text-xs text-slate-500 mt-1">Masuk untuk mengakses koleksi & ruang baca</p>
        </div>

        <div className="grid grid-cols-2 bg-slate-100 p-1 m-6 mb-0 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => { setRoleTab("ANGGOTA"); setErrorMsg(""); }}
            className={`py-2.5 rounded-lg transition ${roleTab === "ANGGOTA" ? "bg-[#0f172a] text-amber-400 shadow" : "text-slate-600"}`}
          >
            Siswa / Guru / Umum
          </button>
          <button
            type="button"
            onClick={() => { setRoleTab("ADMIN"); setErrorMsg(""); }}
            className={`py-2.5 rounded-lg transition ${roleTab === "ADMIN" ? "bg-[#0f172a] text-amber-400 shadow" : "text-slate-600"}`}
          >
            Admin Perpustakaan
          </button>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {roleTab === "ADMIN" ? "Email Admin" : "Nomor ID Anggota / NIS / NIP / Email"}
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={roleTab === "ADMIN" ? "admin@smkn3jakarta.sch.id" : "Contoh: S001 atau U-1024"}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0f172a]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0f172a]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 text-[#0f172a] font-bold py-2.5 rounded-lg text-sm transition shadow"
          >
            {loading ? "Memeriksa..." : "Masuk Sekarang"}
          </button>

          <div className="pt-2 flex justify-between items-center text-xs text-slate-500">
            <a href="/" className="hover:text-[#0f172a]">← Kembali ke Beranda</a>
            {roleTab === "ANGGOTA" && (
              <a href="/daftar" className="text-amber-600 font-semibold hover:underline">
                Daftar Anggota Baru
              </a>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
