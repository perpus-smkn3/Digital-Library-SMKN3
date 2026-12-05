"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function MemberDashboard() {
  const router = useRouter();
  const [member, setMember] = useState<any>(null);
  const [books, setBooks] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [activeBook, setActiveBook] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const lastAct = useRef<number>(0);

  useEffect(() => {
    const saved = localStorage.getItem("digilib_user");
    if (!saved) { router.push("/login"); return; }
    const user = JSON.parse(saved);
    if (user.userType !== "MEMBER") { router.push("/login"); return; }
    setMember(user);
    loadData(user);
  }, [router]);

  const isAllowedForClass = (book: any, user: any) => {
    const rawTarget = (book.target_classes || "").trim();
    if (!rawTarget) return true;
    const userClass = (user.class_name || "").trim().toLowerCase();
    if (!userClass) return false;
    const targets = rawTarget
      .split(",")
      .map((t: string) => t.trim().toLowerCase())
      .filter(Boolean);
    return targets.some((t: string) => userClass === t || userClass.includes(t));
  };

  const loadData = async (u: any) => {
    let q = supabase.from("books").select("*, categories(name), book_files(storage_path)").order("created_at", { ascending: false });
    q = u.member_type === "MEMBER_UMUM" ? q.eq("access_level", "PUBLIC") : q.in("access_level", ["PUBLIC", "INTERNAL"]);
    const [bRes, hRes] = await Promise.all([
      q,
      supabase.from("reading_sessions").select("*, books(title)").eq("member_id", u.id).order("started_at", { ascending: false }),
    ]);
    if (bRes.data) {
      const filtered = bRes.data.filter((b: any) => isAllowedForClass(b, u));
      setBooks(filtered);
    }
    if (hRes.data) setHistory(hRes.data);
  };

  useEffect(() => {
    if (!activeBook) return;
    const act = () => { lastAct.current = Date.now(); if (paused && !document.hidden) setPaused(false); };
    const vis = () => { if (document.hidden) setPaused(true); else act(); };
    window.addEventListener("mousemove", act);
    window.addEventListener("keydown", act);
    window.addEventListener("scroll", act);
    document.addEventListener("visibilitychange", vis);
    const t = setInterval(() => {
      if (document.hidden || Date.now() - lastAct.current > 60000) setPaused(true);
      else { setPaused(false); setSeconds((s) => s + 1); }
    }, 1000);
    return () => {
      window.removeEventListener("mousemove", act);
      window.removeEventListener("keydown", act);
      window.removeEventListener("scroll", act);
      document.removeEventListener("visibilitychange", vis);
      clearInterval(t);
    };
  }, [activeBook, paused]);

  useEffect(() => {
    if (!sessionId || seconds === 0 || seconds % 10 !== 0) return;
    supabase.from("reading_sessions").update({ active_duration_seconds: seconds, status: paused ? "JEDA" : "SEDANG_MEMBACA" }).eq("id", sessionId).then();
  }, [seconds, sessionId, paused]);

  const startRead = async (book: any) => {
    setSeconds(0);
    setPaused(false);
    lastAct.current = Date.now();
    setActiveBook(book);
    const { data } = await supabase
      .from("reading_sessions")
      .insert([{ member_id: member.id, book_id: book.id, status: "SEDANG_MEMBACA" }])
      .select()
      .single();
    if (data) {
      setSessionId(data.id);
    }
  };

  const stopRead = async () => {
    if (sessionId) {
      await supabase.from("reading_sessions").update({ active_duration_seconds: seconds, ended_at: new Date().toISOString(), status: "SELESAI" }).eq("id", sessionId);
    }
    setActiveBook(null);
    setSessionId(null);
    loadData(member);
  };

  if (!member) return null;
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-[#0f172a] text-white border-b-4 border-amber-500 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-base">Ruang Baca Digital SMKN 3 Jakarta</h1>
          <p className="text-xs text-amber-400">{member.full_name} • ID: {member.member_code} ({member.class_name || "Member Umum"})</p>
        </div>
        <button onClick={() => { localStorage.removeItem("digilib_user"); router.push("/login"); }} className="bg-red-600 px-3 py-1.5 rounded text-xs font-bold">
          Keluar
        </button>
      </header>

      {activeBook ? (
        <main className="max-w-5xl mx-auto p-6 space-y-4">
          <div className="bg-[#0f172a] text-white p-4 rounded-xl flex flex-wrap justify-between items-center gap-3">
            <div>
              <p className="text-xs text-amber-400 font-bold">{paused ? "JEDA OTOMATIS (Tidak Aktif)" : "SEDANG MEMBACA AKTIF"}</p>
              <h2 className="font-bold text-sm">{activeBook.title}</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-slate-800 px-4 py-2 rounded-lg text-center">
                <p className="text-[10px] text-slate-400">Durasi Terhitung</p>
                <p className="font-mono font-bold text-amber-400 text-sm">{Math.floor(seconds / 60)}m {seconds % 60}d</p>
              </div>
              <button onClick={stopRead} className="bg-emerald-500 hover:bg-emerald-400 text-[#0f172a] font-bold px-4 py-2 rounded-lg text-xs">
                Selesai Membaca
              </button>
            </div>
          </div>
          <div className="bg-white rounded-xl border shadow overflow-hidden h-[72vh]" onContextMenu={(e) => e.preventDefault()}>
            <iframe
              src={`${activeBook.book_files?.[0]?.storage_path || "https://w3.org"}#toolbar=0&navpanes=0`}
              className="w-full h-full"
              title={activeBook.title}
            />
          </div>
        </main>
      ) : (
        <main className="max-w-6xl mx-auto p-6 space-y-8">
          <section>
            <h2 className="font-bold text-lg text-[#0f172a] mb-4">Koleksi Bacaan Tersedia Untuk Anda ({books.length})</h2>
            {books.length === 0 ? (
              <p className="text-xs text-slate-500 bg-white p-6 rounded-xl border">Belum ada bacaan yang tersedia untuk kelas Anda.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {books.map((b) => (
                  <div key={b.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition">
                    <div>
                      <div className="relative h-52 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 flex items-center justify-center overflow-hidden">
                        {b.cover_url ? (
                          <img src={b.cover_url} alt={b.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="p-4 text-center text-white">
                            <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                              S3
                            </div>
                            <p className="text-xs font-bold line-clamp-3 text-slate-100">{b.title}</p>
                          </div>
                        )}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-slate-800 bg-white/90 backdrop-blur px-2 py-0.5 rounded shadow-sm">
                            DDC {b.ddc_number || "-"}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${b.access_level === "PUBLIC" ? "bg-emerald-500 text-white" : "bg-blue-600 text-white"}`}>
                            {b.access_level}
                          </span>
                        </div>
                        {b.target_classes && (
                          <div className="absolute bottom-2 left-2 right-2">
                            <span className="inline-block text-[10px] font-bold bg-amber-400 text-[#0f172a] px-2 py-0.5 rounded shadow">
                              Khusus: {b.target_classes}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <h3 className="font-bold text-[#0f172a] text-sm mb-1 line-clamp-2">{b.title}</h3>
                        <p className="text-xs text-slate-500 mb-2 line-clamp-2">{b.author}</p>
                        <p className="text-[11px] font-semibold text-amber-700">{b.categories?.name || "Umum"}</p>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60">
                      <button onClick={() => startRead(b)} className="w-full bg-amber-400 hover:bg-amber-500 text-[#0f172a] font-bold py-2 rounded-lg text-xs transition">
                        Mulai Membaca
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border overflow-x-auto">
            <div className="p-4 border-b"><h2 className="font-bold text-sm">Riwayat & Durasi Membaca Saya</h2></div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b"><tr><th className="p-3">Judul Bacaan</th><th className="p-3">Tanggal</th><th className="p-3">Durasi Aktif</th><th className="p-3">Status</th></tr></thead>
              <tbody className="divide-y">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="p-3 font-bold">{h.books?.title}</td>
                    <td className="p-3">{h.read_date}</td>
                    <td className="p-3 font-bold text-emerald-700">{Math.floor((h.active_duration_seconds || 0) / 60)}m {(h.active_duration_seconds || 0) % 60}d</td>
                    <td className="p-3">{h.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>
      )}
    </div>
  );
}
