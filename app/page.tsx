"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [search, setSearch] = useState("");
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("books")
      .select("*, categories(name)")
      .in("access_level", ["PUBLIC", "INTERNAL"])
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setBooks(data);
        setLoading(false);
      });
  }, []);

  const filteredBooks = books.filter(
    (b) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      b.categories?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (b.ddc_number || "").includes(search)
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      <header className="bg-[#0f172a] text-white border-b-4 border-amber-500 sticky top-0 z-10 shadow-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500 text-[#0f172a] font-extrabold flex items-center justify-center text-lg shadow">S3</div>
            <div>
              <h1 className="text-lg font-bold tracking-wide leading-tight">DIGITAL LIBRARY</h1>
              <p className="text-xs text-amber-400 font-medium">SMK Negeri 3 Jakarta</p>
            </div>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <a href="#" className="text-amber-400">Beranda</a>
            <a href="#katalog" className="hover:text-amber-300 transition">Katalog Buku</a>
            <div className="flex items-center gap-2 pl-2 border-l border-slate-700">
              <a href="/login" className="px-4 py-1.5 rounded-md text-sm font-semibold text-white hover:bg-slate-800 transition">Masuk</a>
              <a href="/daftar" className="px-4 py-1.5 rounded-md text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-[#0f172a] transition shadow">Daftar Umum</a>
            </div>
          </nav>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white py-16 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
            Membaca, Belajar, dan Bertumbuh Bersama di <span className="text-amber-400">SMKN 3 Jakarta</span>
          </h2>
          <div className="flex flex-col sm:flex-row max-w-2xl mx-auto bg-white rounded-xl p-1.5 shadow-xl gap-2 mt-8">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ketik judul buku, penulis, jurusan, atau nomor DDC..."
              className="flex-1 px-4 py-2.5 text-slate-800 focus:outline-none text-sm rounded-lg"
            />
            <a href="#katalog" className="bg-[#0f172a] text-amber-400 font-semibold px-6 py-2.5 rounded-lg text-sm">Cari Koleksi</a>
          </div>
        </div>
      </section>

      <main id="katalog" className="max-w-6xl mx-auto px-6 py-12 flex-1 w-full">
        <h3 className="text-2xl font-bold text-[#0f172a] mb-6">Katalog Koleksi Digital ({filteredBooks.length})</h3>
        {loading ? (
          <p className="text-sm text-slate-500">Memuat koleksi perpustakaan...</p>
        ) : filteredBooks.length === 0 ? (
          <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">Belum ada buku yang dipublikasikan atau tidak ditemukan.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <div key={book.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition">
                <div>
                  <div className="relative h-52 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 flex items-center justify-center overflow-hidden">
                    {book.cover_url ? (
                      <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="p-4 text-center text-white">
                        <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                          S3
                        </div>
                        <p className="text-xs font-bold line-clamp-3 text-slate-100">{book.title}</p>
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-800 bg-white/90 backdrop-blur px-2 py-0.5 rounded shadow-sm">
                        DDC {book.ddc_number || "-"}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${book.access_level === "PUBLIC" ? "bg-emerald-500 text-white" : "bg-blue-600 text-white"}`}>
                        {book.access_level}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h4 className="font-bold text-[#0f172a] text-sm mb-1 line-clamp-2">{book.title}</h4>
                    <p className="text-xs text-slate-500 mb-2 line-clamp-2">{book.author}</p>
                    <p className="text-[11px] font-semibold text-amber-700">{book.categories?.name || "Umum"}</p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/60">
                  <span className="text-[11px] text-slate-400">PDF Online</span>
                  <a href="/login" className="text-xs font-bold text-[#0f172a] bg-amber-400 hover:bg-amber-500 px-3 py-1.5 rounded-md">
                    Mulai Membaca
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-[#0f172a] text-slate-400 text-center py-6 px-4 text-xs">
        Perpustakaan Digital SMK Negeri 3 Jakarta • Jl. Garuda No. 63, Kemayoran, Jakarta Pusat
      </footer>
    </div>
  );
}
