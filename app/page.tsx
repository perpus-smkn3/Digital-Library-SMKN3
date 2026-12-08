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

      {/* Banner Slogan & Pencarian Cepat */}
      <section className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white py-14 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
            Membaca, Belajar, dan Bertumbuh Bersama di{" "}
            <span className="text-amber-400">SMKN 3 Jakarta</span>
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl mx-auto">
            Akses koleksi bacaan digital, cek lokasi rak buku cetak perpustakaan, dan informasi literasi sekolah kapan saja.
          </p>
          <div className="flex flex-col sm:flex-row max-w-2xl mx-auto bg-white rounded-xl p-1.5 shadow-xl gap-2 mt-7">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ketik judul bacaan, penulis, jurusan, lokasi rak, atau nomor DDC..."
              className="flex-1 px-4 py-2.5 text-slate-800 focus:outline-none text-sm rounded-lg"
            />
            <a
              href="#koleksi"
              className="bg-[#0f172a] text-amber-400 font-semibold px-6 py-2.5 rounded-lg text-sm"
            >
              Cari Koleksi
            </a>
          </div>
        </div>
      </section>

      <main id="koleksi" className="max-w-6xl mx-auto px-6 py-10 flex-1 w-full space-y-12">
        {loading ? (
          <p className="text-sm text-slate-500">Memuat koleksi perpustakaan...</p>
        ) : search.trim() !== "" ? (
          /* Hasil Pencarian Gabungan (Bacaan Digital + Buku Fisik) */
          <div className="space-y-10">
            <section>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold text-[#0f172a]">
                  Hasil Pencarian Bacaan Digital ({filteredBooks.length})
                </h3>
                <button
                  onClick={() => setSearch("")}
                  className="text-xs font-semibold text-amber-700 hover:underline"
                >
                  Reset Pencarian
                </button>
              </div>
              {filteredBooks.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
                  Bacaan digital tidak ditemukan untuk kata kunci tersebut.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                  {filteredBooks.map(renderBookCard)}
                </div>
              )}
            </section>

            <section>
              <h3 className="text-xl font-bold text-[#0f172a] mb-5">
                Hasil Pencarian Buku Fisik di Rak ({filteredPhysicalBooks.length})
              </h3>
              {filteredPhysicalBooks.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
                  Buku fisik tidak ditemukan untuk kata kunci tersebut.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                  {filteredPhysicalBooks.map(renderPhysicalCard)}
                </div>
              )}
            </section>
          </div>
        ) : (
          <>
            {/* Bacaan Populer */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-xl font-bold text-[#0f172a]">Bacaan Populer</h3>
                  <p className="text-xs text-slate-500">
                    Rekomendasi bacaan digital yang paling sering dibaca oleh warga sekolah
                  </p>
                </div>
              </div>
              {popularBooks.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
                  Belum ada koleksi bacaan umum yang dipublikasikan.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                  {popularBooks.map(renderBookCard)}
                </div>
              )}
            </section>

            {/* Bacaan Terbaru */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-xl font-bold text-[#0f172a]">
                    Bacaan Terbaru ({books.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Koleksi bacaan digital terbaru yang ditambahkan ke perpustakaan
                  </p>
                </div>
                {books.length > 5 && (
                  <button
                    onClick={() => setShowAllBooks(!showAllBooks)}
                    className="text-xs font-bold text-[#0f172a] bg-amber-400 hover:bg-amber-500 px-3.5 py-2 rounded-lg transition"
                  >
                    {showAllBooks ? "Tampilkan Ringkas" : "Lihat Semua"}
                  </button>
                )}
              </div>
              {latestBooks.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
                  Belum ada koleksi bacaan umum yang dipublikasikan.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                  {latestBooks.map(renderBookCard)}
                </div>
              )}
            </section>

            {/* Koleksi Buku Fisik Perpustakaan (Rak & Stok) */}
            <section id="buku-fisik" className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-xl font-bold text-[#0f172a]">
                    Koleksi Buku Fisik Perpustakaan ({physicalBooks.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Daftar buku cetak beserta informasi letak rak dan jumlah eksemplar yang tersedia di perpustakaan
                  </p>
                </div>
                {physicalBooks.length > 5 && (
                  <button
                    onClick={() => setShowAllPhysical(!showAllPhysical)}
                    className="text-xs font-bold text-[#0f172a] bg-amber-400 hover:bg-amber-500 px-3.5 py-2 rounded-lg transition"
                  >
                    {showAllPhysical ? "Tampilkan Ringkas" : "Lihat Semua"}
                  </button>
                )}
              </div>
              {displayedPhysicalBooks.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
                  Belum ada data buku fisik yang ditambahkan oleh Admin Perpustakaan.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                  {displayedPhysicalBooks.map(renderPhysicalCard)}
                </div>
              )}
            </section>
          </>
        )}

        {/* Bagian Berita */}
        <section id="berita" className="pt-4 border-t border-slate-200 space-y-10">
          {/* Berita Terbaru */}
          <div>
            <h3 className="text-xl font-bold text-[#0f172a] mb-1">Berita Terbaru</h3>
            <p className="text-xs text-slate-500 mb-5">
              Informasi kegiatan, resensi bacaan, dan pengumuman Perpustakaan SMKN 3 Jakarta
            </p>
            {latestNews.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
                Belum ada berita yang dipublikasikan.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {latestNews.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedNews(item)}
                    className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-40 bg-slate-200 overflow-hidden">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-[#0f172a] text-amber-400 flex items-center justify-center font-bold text-sm">
                            SMKN 3 JAKARTA
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] text-amber-700 font-semibold mb-1">
                          {item.published_date}
                        </p>
                        <h4 className="font-bold text-sm text-[#0f172a] mb-2 line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-3">{item.summary}</p>
                      </div>
                    </div>
                    <div className="px-4 py-2.5 border-t border-slate-100 text-xs font-bold text-[#0f172a] hover:text-amber-700">
                      Baca Selengkapnya →
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Berita Lainnya */}
          {otherNews.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-[#0f172a] mb-4">Berita Lainnya</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sorotan Utama Kiri */}
                <div
                  onClick={() => setSelectedNews(otherNews[0])}
                  className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="h-60 bg-slate-200 overflow-hidden">
                    {otherNews[0].image_url ? (
                      <img
                        src={otherNews[0].image_url}
                        alt={otherNews[0].title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#0f172a] text-amber-400 flex items-center justify-center font-bold">
                        PERPUSTAKAAN SMKN 3 JAKARTA
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-amber-700 font-semibold mb-1">
                      {otherNews[0].published_date}
                    </p>
                    <h4 className="font-bold text-lg text-[#0f172a] mb-2">
                      {otherNews[0].title}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-3">{otherNews[0].summary}</p>
                  </div>
                </div>

                {/* Daftar Berita Kanan */}
                <div className="space-y-4">
                  {otherNews.slice(1).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedNews(item)}
                      className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm hover:shadow-md transition cursor-pointer flex gap-3.5 items-center"
                    >
                      <div className="w-20 h-20 rounded-lg bg-slate-200 overflow-hidden shrink-0">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-[#0f172a] text-amber-400 flex items-center justify-center font-bold text-[10px]">
                            S3
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] text-amber-700 font-semibold mb-0.5">
                          {item.published_date}
                        </p>
                        <h5 className="font-bold text-xs text-[#0f172a] line-clamp-2 mb-1">
                          {item.title}
                        </h5>
                        <p className="text-[11px] text-slate-500 line-clamp-2">{item.summary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Modal Detail Berita */}
      {selectedNews && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedNews.image_url && (
              <img
                src={selectedNews.image_url}
                alt={selectedNews.title}
                className="w-full h-60 object-cover"
              />
            )}
            <div className="p-6 space-y-3">
              <p className="text-xs font-semibold text-amber-700">{selectedNews.published_date}</p>
              <h3 className="text-xl font-bold text-[#0f172a]">{selectedNews.title}</h3>
              <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {selectedNews.content || selectedNews.summary}
              </p>
              <div className="pt-4 border-t flex justify-end">
                <button
                  onClick={() => setSelectedNews(null)}
                  className="bg-[#0f172a] text-white px-4 py-2 rounded-lg text-xs font-bold"
                >
                  Tutup Berita
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer id="kontak" className="bg-[#0f172a] text-slate-300 mt-12">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div>
            <h4 className="font-bold text-white text-sm mb-2">
              Perpustakaan Digital SMK Negeri 3 Jakarta
            </h4>
            <p className="text-slate-400">
              Jl. Garuda No. 63, Kemayoran, Jakarta Pusat • Layanan Literasi & Koleksi Bacaan Digital Sekolah
            </p>
          </div>
          <div className="md:text-right flex flex-col justify-center">
            <p className="text-slate-400">Jam Layanan Digital: 24 Jam (Akses Online)</p>
            <p className="text-amber-400 font-semibold mt-1">librarythree0@gmail.com</p>
          </div>
        </div>
        <div className="border-t border-slate-800 text-center py-4 text-[11px] text-slate-500">
          © 2026 Perpustakaan Digital SMK Negeri 3 Jakarta
        </div>
      </footer>
    </div>
  );
}
