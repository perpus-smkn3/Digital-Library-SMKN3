"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [search, setSearch] = useState("");
  const [books, setBooks] = useState<any[]>([]);
  const [popularBooks, setPopularBooks] = useState<any[]>([]);
  const [physicalBooks, setPhysicalBooks] = useState<any[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [showAllBooks, setShowAllBooks] = useState(false);
  const [showAllPhysical, setShowAllPhysical] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomepageData = async () => {
      const [booksRes, sessionsRes, physRes, newsRes] = await Promise.all([
        supabase
          .from("books")
          .select("*, categories(name)")
          .in("access_level", ["PUBLIC", "INTERNAL"])
          .order("created_at", { ascending: false }),
        supabase
          .from("reading_sessions")
          .select("book_id"),
        supabase
          .from("physical_books")
          .select("*, categories(name)")
          .order("created_at", { ascending: false }),
        supabase
          .from("news")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      // Saring: sembunyikan bacaan yang memiliki target_classes dari halaman depan umum
      const allBooks = (booksRes.data || []).filter(
        (b: any) => !b.target_classes || String(b.target_classes).trim() === ""
      );
      setBooks(allBooks);

      // Hitung bacaan populer berdasarkan jumlah sesi baca
      const countMap: Record<string, number> = {};
      (sessionsRes.data || []).forEach((s: any) => {
        if (s.book_id) {
          countMap[s.book_id] = (countMap[s.book_id] || 0) + 1;
        }
      });

      const sortedByPopularity = [...allBooks].sort(
        (a, b) => (countMap[b.id] || 0) - (countMap[a.id] || 0)
      );
      setPopularBooks(sortedByPopularity.slice(0, 5));

      if (physRes.data) {
        setPhysicalBooks(physRes.data);
      }

      if (newsRes.data) {
        setNewsList(newsRes.data);
      }
      setLoading(false);
    };

    loadHomepageData();
  }, []);

  const filteredBooks = books.filter(
    (b) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      b.categories?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (b.ddc_number || "").includes(search)
  );

  const filteredPhysicalBooks = physicalBooks.filter(
    (p) =>
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.author?.toLowerCase().includes(search.toLowerCase()) ||
      p.categories?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (p.shelf_location || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.ddc_number || "").includes(search)
  );

  const latestBooks = showAllBooks ? books : books.slice(0, 5);
  const displayedPhysicalBooks = showAllPhysical ? physicalBooks : physicalBooks.slice(0, 5);
  const latestNews = newsList.slice(0, 4);
  const otherNews = newsList.length > 4 ? newsList.slice(4, 8) : newsList.slice(0, 4);

  const renderBookCard = (book: any) => (
    <div
      key={book.id}
      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition"
    >
      <div>
        <div className="relative h-52 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 flex items-center justify-center overflow-hidden">
          {book.cover_url ? (
            <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
          ) : (
            <div className="p-4 text-center text-white">
              <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                S3
              </div>
              <p className="text-xs font-bold text-slate-100">{book.title}</p>
            </div>
          )}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-800 bg-white/90 backdrop-blur px-2 py-0.5 rounded shadow-sm">
              DDC {book.ddc_number || "-"}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${
                book.access_level === "PUBLIC"
                  ? "bg-emerald-500 text-white"
                  : "bg-blue-600 text-white"
              }`}
            >
              {book.access_level}
            </span>
          </div>
        </div>

        <div className="p-4">
          <h4 className="font-bold text-[#0f172a] text-sm mb-1">{book.title}</h4>
          <p className="text-xs text-slate-500 mb-2 line-clamp-2">{book.author}</p>
          <p className="text-[11px] font-semibold text-amber-700">
            {book.categories?.name || "Umum"}
          </p>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/60">
        <span className="text-[11px] text-slate-400">PDF Online</span>
        <a
          href="/login"
          className="text-xs font-bold text-[#0f172a] bg-amber-400 hover:bg-amber-500 px-3 py-1.5 rounded-md transition"
        >
          Mulai Membaca
        </a>
      </div>
    </div>
  );

  const renderPhysicalCard = (item: any) => (
    <div
      key={item.id}
      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition"
    >
      <div className="flex flex-col flex-1">
        <div className="relative h-52 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 flex items-center justify-center overflow-hidden shrink-0">
          {item.cover_url ? (
            <img src={item.cover_url} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="p-4 text-center text-white">
              <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                S3
              </div>
              <p className="text-xs font-bold text-slate-100">{item.title}</p>
            </div>
          )}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold text-slate-800 bg-white/90 backdrop-blur px-2 py-0.5 rounded shadow-sm">
              DDC {item.ddc_number || "-"}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded shadow-sm bg-amber-500 text-[#0f172a]">
              Buku Fisik
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <h4 className="font-bold text-[#0f172a] text-sm mb-1">{item.title}</h4>
          <p className="text-xs text-slate-500 mb-2 line-clamp-2">{item.author}</p>
          <p className="text-[11px] font-semibold text-amber-700 mb-3">
            {item.categories?.name || "Umum"}
          </p>
          <div className="mt-auto bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1.5 text-[11px] text-blue-950 font-bold">
            Lokasi: {item.shelf_location}
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/60">
        <span className="text-[11px] text-slate-500 font-medium">Stok Tersedia</span>
        <span
          className={`text-xs font-extrabold px-2.5 py-1 rounded-md ${
            (item.stock_count || 0) > 0
              ? "bg-emerald-100 text-emerald-800"
              : "bg-red-100 text-red-700"
          }`}
        >
          {item.stock_count || 0} Eks
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Header Navigasi */}
      <header className="bg-[#0f172a] text-white border-b-4 border-amber-500 sticky top-0 z-20 shadow-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500 text-[#0f172a] font-extrabold flex items-center justify-center text-lg shadow">
              S3
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wide leading-tight">DIGITAL LIBRARY</h1>
              <p className="text-xs text-amber-400 font-medium">SMK Negeri 3 Jakarta</p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-5 text-sm font-medium">
            <a href="#" className="text-amber-400">Home</a>
            <a href="#koleksi" className="hover:text-amber-300 transition">Bacaan Digital</a>
            <a href="#buku-fisik" className="hover:text-amber-300 transition">Buku Fisik (Rak)</a>
            <a href="#berita" className="hover:text-amber-300 transition">Berita</a>
            <a href="/daftar" className="hover:text-amber-300 transition">Daftar Anggota</a>
            <a href="#kontak" className="hover:text-amber-300 transition">Kontak</a>
            <div className="flex items-center gap-2 pl-2 border-l border-slate-700">
              <a
                href="/login"
                className="px-4 py-1.5 rounded-md text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-[#0f172a] transition shadow"
              >
                Login
              </a>
            </div>
          </nav>
        </div>
      </header>
