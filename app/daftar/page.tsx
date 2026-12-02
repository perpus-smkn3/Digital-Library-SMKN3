"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function DaftarPage() {
  const [regType, setRegType] = useState<"INTERNAL" | "UMUM">("INTERNAL");
  const [nik, setNik] = useState("");
  const [memberCode, setMemberCode] = useState("");
  const [roleSchool, setRoleSchool] = useState("Siswa");
  const [fullName, setFullName] = useState("");
  const [className, setClassName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setResultMsg("");

    if (regType === "INTERNAL") {
      const cleanCode = memberCode.trim();
      const { error } = await supabase.from("members").insert([
        {
          NIK: nik.trim(),
          member_code: cleanCode,
          full_name: fullName.trim(),
          class_name: roleSchool === "Siswa" ? className.trim() : roleSchool,
          major: "-",
          email: email.trim(),
          phone: phone.trim() || null,
          BIRTH_DATE: birthDate || null,
          GENDER: gender || null,
          ADDRESS: address.trim() || null,
          member_type: "MEMBER_INTERNAL",
          password_hash: password,
          status: "PENDING",
        },
      ]);

      setLoading(false);
      if (error) {
        setErrorMsg("Gagal mendaftar (NIS/NIP atau NIK mungkin sudah terdaftar): " + error.message);
      } else {
        setResultMsg(
          `Pendaftaran berhasil! ID Anggota Anda: ${cleanCode}. Akun berstatus MENUNGGU VERIFIKASI Admin Perpustakaan SMKN 3 Jakarta.`
        );
      }
    } else {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const generatedCode = `U-${randomNum}`;

      const { error } = await supabase.from("members").insert([
        {
          NIK: nik.trim(),
          member_code: generatedCode,
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          BIRTH_DATE: birthDate || null,
          GENDER: gender || null,
          ADDRESS: address.trim() || null,
          member_type: "MEMBER_UMUM",
          password_hash: password,
          status: "AKTIF",
        },
      ]);

      setLoading(false);
      if (error) {
        setErrorMsg("Gagal mendaftar: " + error.message);
      } else {
        setResultMsg(`Pendaftaran berhasil! Nomor ID Anggota Anda adalah: ${generatedCode}. Silakan gunakan untuk Masuk.`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 font-sans">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border-t-4 border-amber-500">
        <div className="p-6 text-center border-b border-slate-100">
          <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500 text-[#0f172a] font-extrabold flex items-center justify-center text-xl mb-3 shadow">
            S3
          </div>
          <h1 className="text-xl font-bold text-[#0f172a]">Pendaftaran Anggota</h1>
          <p className="text-xs text-slate-500 mt-1">Digital Library SMK Negeri 3 Jakarta</p>

          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mt-4 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setRegType("INTERNAL"); setResultMsg(""); setErrorMsg(""); }}
              className={`py-2 rounded-lg transition ${regType === "INTERNAL" ? "bg-[#0f172a] text-amber-400 shadow" : "text-slate-600"}`}
            >
              Warga Sekolah
            </button>
            <button
              type="button"
              onClick={() => { setRegType("UMUM"); setResultMsg(""); setErrorMsg(""); }}
              className={`py-2 rounded-lg transition ${regType === "UMUM" ? "bg-[#0f172a] text-amber-400 shadow" : "text-slate-600"}`}
            >
              Pengunjung Umum
            </button>
          </div>
        </div>

        <form onSubmit={handleRegister} className="p-6 space-y-3.5">
          {errorMsg && <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">{errorMsg}</div>}
          {resultMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-lg font-medium space-y-2">
              <p>{resultMsg}</p>
              <a href="/login" className="inline-block bg-emerald-700 text-white px-3 py-1.5 rounded font-bold">
                Ke Halaman Masuk →
              </a>
            </div>
          )}

          {regType === "INTERNAL" && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status di Sekolah</label>
                <select value={roleSchool} onChange={(e) => setRoleSchool(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option value="Siswa">Siswa SMKN 3 Jakarta</option>
                  <option value="Guru">Guru</option>
                  <option value="Tendik">Tenaga Kependidikan (Tendik)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {roleSchool === "Siswa" ? "NIS (Sebagai ID Login)" : "NIP / NIKKI / ID Pegawai"}
                </label>
                <input required type="text" placeholder="Contoh: 219395" value={memberCode} onChange={(e) => setMemberCode(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">NIK</label>
            <input required type="text" maxLength={16} placeholder="Masukkan 16 digit NIK" value={nik} onChange={(e) => setNik(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
            <input required type="text" placeholder="Masukkan nama lengkap" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          {regType === "INTERNAL" && roleSchool === "Siswa" && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kelas</label>
              <input required type="text" placeholder="Contoh: XI AKL 1" value={className} onChange={(e) => setClassName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Email</label>
            <input required type="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Telepon / WhatsApp</label>
            <input required type="tel" placeholder="0812xxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Lahir</label>
            <input required type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Kelamin</label>
            <select required value={gender} onChange={(e) => setGender(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              <option value="">Pilih Jenis Kelamin</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Alamat</label>
            <textarea required rows={2} placeholder="Masukkan alamat lengkap" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Buat Kata Sandi</label>
            <input required type="password" minLength={6} placeholder="Minimal 6 karakter" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-[#0f172a] font-bold py-2.5 rounded-lg text-sm transition shadow">
            {loading ? "Memproses..." : regType === "INTERNAL" ? "Ajukan Pendaftaran Warga Sekolah" : "Daftar Member Umum"}
          </button>

          <div className="pt-2 flex justify-between items-center text-xs text-slate-500">
            <a href="/" className="hover:text-[#0f172a]">← Beranda</a>
            <a href="/login" className="text-amber-600 font-semibold hover:underline">Sudah punya akun? Masuk</a>
          </div>
        </form>
      </div>
    </div>
  );
}
