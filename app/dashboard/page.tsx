"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function MemberDashboard() {
  const router = useRouter();
  const [member, setMember] = useState<any>(null);
  const [books, setBooks] = useState<any[]>([]);
  const [physicalBooks, setPhysicalBooks] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [activeBook, setActiveBook] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const lastAct = useRef<number>(0);

  const [activeTab, setActiveTab] = useState<"DIGITAL" | "FISIK">("DIGITAL");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");
  const [currentPage, setCurrentPage] = useState(1);

  const [physSearch, setPhysSearch] = useState("");
  const [physPage, setPhysPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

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
    return targets.some((t: string) => userClass.includes(t) || t.includes(userClass));
  };

  const loadData = async (u: any) => {
    let q = supabase
      .from("books")
      .select("*, categories(name), book_files(storage_path)")
      .order("created_at", { ascending: false });
    q = u.member_type === "MEMBER_UMUM"
      ? q.eq("access_level", "PUBLIC")
      : q.in("access_level", ["PUBLIC", "INTERNAL"]);

    const [bRes, pRes, hRes] = await Promise.all([
      q,
      supabase
        .from("physical_books")
        .select("*, categories(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("reading_sessions")
        .select("*, books(title)")
        .eq("member_id", u.id)
        .order("started_at", { ascending: false }),
    ]);

    if (bRes.data) {
      const allowed = bRes.data.filter((b: any) => isAllowedForClass(b, u));
      setBooks(allowed);
    }
    if (pRes.data) setPhysicalBooks(pRes.data);
    if (hRes.data) setHistory(hRes.data);
  };

  useEffect(() => {
    if (!activeBook) return;
    const act = () => {
      lastAct.current = Date.now();
      if (paused && !document.hidden) setPaused(false);
    };
    const vis = () => {
      if (document.hidden) setPaused(true);
      else act();
    };
    window.addEventListener("mousemove", act);
    window.addEventListener("keydown", act);
    window.addEventListener("scroll", act);
    document.addEventListener("visibilitychange", vis);
    const t = setInterval(() => {
      if (document.hidden || Date.now() - lastAct.current > 60000) setPaused(true);
      else {
        setPaused(false);
        setSeconds((s) => s + 1);
      }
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
    supabase
      .from("reading_sessions")
      .update({
        active_duration_seconds: seconds,
        status: paused ? "JEDA" : "SEDANG_MEMBACA",
      })
      .eq("id", sessionId)
      .then();
  }, [seconds, sessionId, paused]);

  const startRead = async (book: any) => {
    setSeconds(0);
    setPaused(false);
    lastAct.current = Date.now();
    setActiveBook(book);
    setSessionId(null);

    const { data } = await supabase
      .from("reading_sessions")
      .insert([{ member_id: member.id, book_id: book.id, status: "SEDANG_MEMBACA" }])
      .select()
      .single();
    if (data) setSessionId(data.id);
  };

  const stopRead = async () => {
    if (sessionId) {
      await supabase
        .from("reading_sessions")
        .update({
          active_duration_seconds: seconds,
          ended_at: new Date().toISOString(),
          status: "SELESAI",
        })
        .eq("id", sessionId);
    }
    setActiveBook(null);
    setSessionId(null);
    loadData(member);
  };

  if (!member) return null;

  const specialClassBooks = books.filter((b) => (b.target_classes || "").trim().length > 0);
  const categoryList = Array.from(
    new Set(books.map((b) => b.categories?.name || "Umum"))
  ).sort();

  const filteredBooks = books.filter((b) => {
    const catName = b.categories?.name || "Umum";
    const matchCategory = selectedCategory === "SEMUA" || catName === selectedCategory;
    const keyword = search.trim().toLowerCase();
    const matchSearch =
      !keyword ||
      (b.title || "").toLowerCase().includes(keyword) ||
      (b.author || "").toLowerCase().includes(keyword) ||
      (b.ddc_number || "").toLowerCase().includes(keyword) ||
      catName.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBooks = filteredBooks.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const filteredPhysicalBooks = physicalBooks.filter((pb) => {
    const keyword = physSearch.trim().toLowerCase();
    if (!keyword) return true;
    return (
      (pb.title || "").toLowerCase().includes(keyword) ||
      (pb.author || "").toLowerCase().includes(keyword) ||
      (pb.ddc_number || "").toLowerCase().includes(keyword) ||
      (pb.shelf_location || "").toLowerCase().includes(keyword) ||
      (pb.categories?.name || "").toLowerCase().includes(keyword)
    );
  });

  const totalPhysPages = Math.max(1, Math.ceil(filteredPhysicalBooks.length / ITEMS_PER_PAGE));
  const safePhysPage = Math.min(physPage, totalPhysPages);
  const paginatedPhysicalBooks = filteredPhysicalBooks.slice(
    (safePhysPage - 1) * ITEMS_PER_PAGE,
    safePhysPage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-[#0f172a] text-white border-b-4 border-amber-500 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-base">Ruang Baca Digital SMKN 3 Jakarta</h1>
          <p className="text-xs text-amber-400">
            {member.full_name} • ID: {member.member_code} ({member.class_name || "Member Umum"})
          </p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem("digilib_user");
            router.push("/login");
          }}
          className="bg-red-600 hover:bg-red-500 px-3 py-1.5 rounded text-xs font-bold transition"
        >
          Keluar
        </button>
      </header>

      {activeBook ? (
        <main className="max-w-5xl mx-auto p-6 space-y-4">
          <div className="bg-[#0f172a] text-white p-4 rounded-xl flex flex-wrap justify-between items-center gap-3">
            <div>
              <p className="text-xs text-amber-400 font-bold">
                {paused ? "JEDA OTOMATIS (Tidak Aktif)" : "SEDANG MEMBACA AKTIF"}
              </p>
              <h2 className="font-bold text-sm">{activeBook.title}</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-slate-800 px-4 py-2 rounded-lg text-center">
                <p className="text-[10px] text-slate-400">Durasi Terhitung</p>
                <p className="font-mono font-bold text-amber-400 text-sm">
                  {Math.floor(seconds / 60)}m {seconds % 60}d
                </p>
              </div>
              <button
                onClick={stopRead}
                className="bg-emerald-500 hover:bg-emerald-400 text-[#0f172a] font-bold px-4 py-2 rounded-lg text-xs transition"
              >
                Selesai Membaca
              </button>
            </div>
          </div>
          <div
            className="bg-white rounded-xl border shadow overflow-hidden h-[72vh]"
            onContextMenu={(e) => e.preventDefault()}
          >
            <iframe
              src={`${activeBook.book_files?.[0]?.storage_path || "https://w3.org"}#toolbar=0&navpanes=0`}
              className="w-full h-full"
              title={activeBook.title}
            />
          </div>
        </main>
      ) : (
        <main className="max-w-6xl mx-auto p-6 space-y-8">
          {/* Tab Pilihan Koleksi Digital vs Buku Fisik (Rak) */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
            <button
              onClick={() => setActiveTab("DIGITAL")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === "DIGITAL"
                  ? "bg-[#0f172a] text-amber-400 shadow"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              Bacaan Digital Online ({books.length})
            </button>
            <button
              onClick={() => setActiveTab("FISIK")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === "FISIK"
                  ? "bg-[#0f172a] text-amber-400 shadow"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              Buku Fisik Perpustakaan / Lokasi Rak ({physicalBooks.length})
            </button>
          </div>

          {activeTab === "DIGITAL" ? (
            <>
              {/* Rak Sorotan Bacaan Khusus Kelas */}
              {specialClassBooks.length > 0 && (
                <section className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-500 text-[#0f172a] px-2.5 py-0.5 rounded-full">
                        Rekomendasi Khusus Kelas Anda
                      </span>
                      <h2 className="font-bold text-base text-[#0f172a] mt-1">
                        Bacaan Khusus {member.class_name} ({specialClassBooks.length})
                      </h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {specialClassBooks.map((b) => (
                      <div
                        key={`special-${b.id}`}
                        className="bg-white rounded-xl border border-amber-300 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition"
                      >
                        <div>
                          <div className="relative h-44 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 flex items-center justify-center overflow-hidden">
                            {b.cover_url ? (
                              <img src={b.cover_url} alt={b.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="p-4 text-center text-white">
                                <div className="w-9 h-9 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-xs">
                                  S3
                                </div>
                                <p className="text-xs font-bold line-clamp-2 text-slate-100">{b.title}</p>
                              </div>
                            )}
                            <span className="absolute top-2 left-2 text-[10px] font-bold bg-amber-400 text-[#0f172a] px-2 py-0.5 rounded shadow-sm">
                              Khusus: {b.target_classes}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <h3 className="font-bold text-[#0f172a] text-sm mb-1 line-clamp-2">{b.title}</h3>
                            <p className="text-xs text-slate-500 line-clamp-1">{b.author}</p>
                          </div>
                        </div>
                        <div className="px-3.5 py-2.5 border-t border-slate-100 bg-slate-50/60">
                          <button
                            onClick={() => startRead(b)}
                            className="w-full bg-[#0f172a] hover:bg-slate-800 text-amber-400 font-bold py-2 rounded-lg text-xs transition"
                          >
                            Mulai Membaca
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Katalog Utama dengan Pencarian, Filter Kategori, dan Pagination */}
              <section className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-lg text-[#0f172a]">
                      Koleksi Bacaan Digital Tersedia ({filteredBooks.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Gunakan pencarian atau filter kategori untuk menemukan bacaan dengan cepat
                    </p>
                  </div>
                  <div className="w-full md:w-80">
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Cari judul, penulis, atau nomor DDC..."
                      className="w-full px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-amber-500 shadow-sm"
                    />
                  </div>
                </div>

                {/* Tombol Filter Kategori */}
                {categoryList.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedCategory("SEMUA");
                        setCurrentPage(1);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                        selectedCategory === "SEMUA"
                          ? "bg-[#0f172a] text-amber-400 shadow-sm"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      Semua ({books.length})
                    </button>
                    {categoryList.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setCurrentPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                          selectedCategory === cat
                            ? "bg-[#0f172a] text-amber-400 shadow-sm"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                {filteredBooks.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white p-6 rounded-xl border">
                    Tidak ada bacaan yang cocok dengan kata kunci atau kategori yang dipilih.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {paginatedBooks.map((b) => (
                        <div
                          key={b.id}
                          className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition"
                        >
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
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${
                                    b.access_level === "PUBLIC"
                                      ? "bg-emerald-500 text-white"
                                      : "bg-blue-600 text-white"
                                  }`}
                                >
                                  {b.access_level}
                                </span>
                              </div>
                              {b.target_classes && (
                                <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-amber-400 text-[#0f172a] px-2 py-0.5 rounded shadow">
                                  Khusus: {b.target_classes}
                                </span>
                              )}
                            </div>

                            <div className="p-4">
                              <h3 className="font-bold text-[#0f172a] text-sm mb-1 line-clamp-2">{b.title}</h3>
                              <p className="text-xs text-slate-500 mb-2 line-clamp-2">{b.author}</p>
                              <p className="text-[11px] font-semibold text-amber-700">
                                {b.categories?.name || "Umum"}
                              </p>
                            </div>
                          </div>

                          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60">
                            <button
                              onClick={() => startRead(b)}
                              className="w-full bg-amber-400 hover:bg-amber-500 text-[#0f172a] font-bold py-2 rounded-lg text-xs transition"
                            >
                              Mulai Membaca
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Navigasi Halaman (Pagination) */}
                    {totalPages > 1 && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                        <p className="text-xs text-slate-500">
                          Menampilkan {(safePage - 1) * ITEMS_PER_PAGE + 1}–
                          {Math.min(safePage * ITEMS_PER_PAGE, filteredBooks.length)} dari{" "}
                          <span className="font-bold text-slate-700">{filteredBooks.length}</span> bacaan
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setCurrentPage((p) => Math.max(1, p - 1));
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            disabled={safePage === 1}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            ← Sebelumnya
                          </button>
                          <span className="text-xs font-bold px-3 py-1.5 bg-[#0f172a] text-amber-400 rounded-lg">
                            Halaman {safePage} / {totalPages}
                          </span>
                          <button
                            onClick={() => {
                              setCurrentPage((p) => Math.min(totalPages, p + 1));
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            disabled={safePage === totalPages}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Selanjutnya →
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
            </>
          ) : (
            /* Tab Katalog Buku Fisik Perpustakaan (Lokasi Rak & Stok) */
            <section className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-lg text-[#0f172a]">
                    Koleksi Buku Fisik Perpustakaan ({filteredPhysicalBooks.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Cek lokasi rak dan jumlah stok buku cetak yang tersedia untuk dipinjam di perpustakaan sekolah
                  </p>
                </div>
                <div className="w-full md:w-80">
                  <input
                    type="text"
                    value={physSearch}
                    onChange={(e) => {
                      setPhysSearch(e.target.value);
                      setPhysPage(1);
                    }}
                    placeholder="Cari judul buku cetak, penulis, DDC, atau lokasi rak..."
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-amber-500 shadow-sm"
                  />
                </div>
              </div>

              {filteredPhysicalBooks.length === 0 ? (
                <p className="text-xs text-slate-500 bg-white p-6 rounded-xl border">
                  Belum ada data buku fisik yang sesuai atau ditambahkan oleh Admin Perpustakaan.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {paginatedPhysicalBooks.map((pb) => (
                      <div
                        key={pb.id}
                        className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition"
                      >
                        <div>
                          <div className="relative h-52 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 flex items-center justify-center overflow-hidden">
                            {pb.cover_url ? (
                              <img src={pb.cover_url} alt={pb.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="p-4 text-center text-white">
                                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                                  S3
                                </div>
                                <p className="text-xs font-bold line-clamp-3 text-slate-100">{pb.title}</p>
                              </div>
                            )}
                            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold text-slate-800 bg-white/90 backdrop-blur px-2 py-0.5 rounded shadow-sm">
                                DDC {pb.ddc_number || "-"}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded shadow-sm bg-amber-500 text-[#0f172a]">
                                Buku Fisik
                              </span>
                            </div>
                          </div>

                          <div className="p-4">
                            <h3 className="font-bold text-[#0f172a] text-sm mb-1 line-clamp-2">{pb.title}</h3>
                            <p className="text-xs text-slate-500 mb-2 line-clamp-1">{pb.author}</p>
                            <p className="text-[11px] font-semibold text-amber-700 mb-2">
                              {pb.categories?.name || "Umum"}
                            </p>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1.5 text-[11px] text-blue-950 font-semibold">
                              Lokasi Rak: <span className="font-bold">{pb.shelf_location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
                          <span className="text-[11px] text-slate-500 font-medium">Ketersediaan:</span>
                          <span
                            className={`text-xs font-extrabold px-2.5 py-1 rounded-md ${
                              (pb.stock_count || 0) > 0
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {(pb.stock_count || 0) > 0 ? `${pb.stock_count} Eksemplar` : "Stok Habis"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {totalPhysPages > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                      <p className="text-xs text-slate-500">
                        Menampilkan {(safePhysPage - 1) * ITEMS_PER_PAGE + 1}–
                        {Math.min(safePhysPage * ITEMS_PER_PAGE, filteredPhysicalBooks.length)} dari{" "}
                        <span className="font-bold text-slate-700">{filteredPhysicalBooks.length}</span> buku fisik
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setPhysPage((p) => Math.max(1, p - 1));
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          disabled={safePhysPage === 1}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          ← Sebelumnya
                        </button>
                        <span className="text-xs font-bold px-3 py-1.5 bg-[#0f172a] text-amber-400 rounded-lg">
                          Halaman {safePhysPage} / {totalPhysPages}
                        </span>
                        <button
                          onClick={() => {
                            setPhysPage((p) => Math.min(totalPhysPages, p + 1));
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          disabled={safePhysPage === totalPhysPages}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Selanjutnya →
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* Riwayat Membaca */}
          <section className="bg-white rounded-xl border overflow-x-auto">
            <div className="p-4 border-b">
              <h2 className="font-bold text-sm">Riwayat & Durasi Membaca Saya</h2>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="p-3">Judul Bacaan</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Durasi Aktif</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="p-3 font-bold">{h.books?.title}</td>
                    <td className="p-3">{h.read_date}</td>
                    <td className="p-3 font-bold text-emerald-700">
                      {Math.floor((h.active_duration_seconds || 0) / 60)}m{" "}
                      {(h.active_duration_seconds || 0) % 60}d
                    </td>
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
