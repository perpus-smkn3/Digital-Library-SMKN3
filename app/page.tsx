"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [search, setSearch] = useState("");
  const [books, setBooks] = useState<any[]>([]);
  const [popularBooks, setPopularBooks] = useState<any[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [showAllBooks, setShowAllBooks] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      const [bRes, sRes, nRes] = await Promise.all([
        supabase
          .from("books")
          .select("*, categories(name)")
          .in("access_level", ["PUBLIC", "INTERNAL"])
          .order("created_at", { ascending: false }),
        supabase.from("reading_sessions").select("book_id"),
        supabase.from("news").select("*").order("created_at", { ascending: false }),
      ]);

      const allBooks = bRes.data || [];
      setBooks(allBooks);

      const countMap: Record<string, number> = {};
      (sRes.data || []).forEach((s: any) => {
        if (s.book_id) countMap[s.book_id] = (countMap[s.book_id] || 0) + 1;
      });

      const sortedPopular = [...allBooks].sort(
        (a, b) => (countMap[b.id] || 0) - (countMap[a.id] || 0)
      );
      setPopularBooks(sortedPopular.slice(0, 5));

      if (nRes.data) setNewsList(nRes.data);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const filteredBooks = books.filter(
    (b) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      b.categories?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (b.ddc_number || "").includes(search)
  );

  const terbaruBooks = showAllBooks ? filteredBooks : filteredBooks.slice(0, 5);
  const beritaTerbaru = newsList.slice(0, 4);
  const beritaLainnya = newsList.length > 4 ? newsList.slice(4, 8) : newsList.slice(0, 4);

  const BacaanCard = ({ item, badge }: { item: any; badge?: string }) => (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition">
      <div>
        <div className="relative h-56 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 flex items-center justify-center overflow-hidden">
          {item.cover_url ? (
            <img src={item.cover_url} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="p-4 text-center text-white">
              <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                S3
              </div>
              <p className="text-xs font-bold line-clamp-3 text-slate-100">{item.title}</p>
            </div>
          )}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-800 bg-white/95 backdrop-blur px-2 py-0.5 rounded shadow-sm">
              {badge || `DDC ${item.ddc_number || "-"}`}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${
                item.access_level === "PUBLIC" ? "bg-emerald-500 text-white" : "bg-blue-600 text-white"
              }`}
            >
              {item.access_level}
            </span>
          </div>
        </div>

        <div className="p-4">
          <h4 className="font-bold text-[#0f172a] text-sm mb-1 line-clamp-2">{item.title}</h4>
          <p className="text-xs text-slate-500 mb-2 line-clamp-1">{item.author}</p>
          <p className="text-[11px] font-semibold text-amber-700">{item.categories?.name || "Umum"}</p>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60">
        <a
          href="/login"
          className="block text-center text-xs font-bold text-white bg-[#0f172a] hover:bg-slate-800 py-2 rounded-lg transition"
        >
          Mulai Membaca
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Header / Navbar */}
      <header className="bg-white text-slate-800 border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0f172a] text-amber-400 font-extrabold flex items-center justify-center text-base shadow">
              S3
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-wide text-[#0f172a] leading-tight">
                SMK Negeri 3 Jakarta
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">Perpustakaan Digital</p>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#" className="text-blue-700 font-bold">Home</a>
            <a href="#koleksi" className="hover:text-blue-700 transition">Koleksi Bacaan</a>
            <a href="#berita" className="hover:text-blue-700 transition">Berita</a>
            <a href="/daftar" className="hover:text-blue-700 transition">Daftar Anggota</a>
            <a href="#kontak" className="hover:text-blue-700 transition">Kontak</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value) setShowAllBooks(true);
              }}
              placeholder="Cari bacaan, penulis, DDC..."
              className="hidden sm:block border border-slate-300 bg-slate-50 focus:bg-white rounded-lg px-3 py-1.5 text-xs w-48 lg:w-60 focus:outline-none focus:border-blue-600"
            />
            <a
              href="/login"
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm"
            >
              Login
            </a>
          </div>
        </div>
      </header>

      {/* Banner Slogan Utama */}
      <section className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white py-14 px-6 text-center border-b-4 border-amber-500">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-extrabold mb-3 leading-snug">
            Membaca, Belajar, dan Bertumbuh Bersama di{" "}
            <span className="text-amber-400">SMKN 3 Jakarta</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
            Akses koleksi bacaan pelajaran, literasi fiksi, dan referensi kejuruan secara digital kapan saja dan di mana saja.
          </p>
          <div className="flex flex-col sm:flex-row max-w-2xl mx-auto bg-white rounded-xl p-1.5 shadow-xl gap-2 mt-7">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value) setShowAllBooks(true);
              }}
              placeholder="Ketik judul bacaan, penulis, jurusan, atau nomor DDC..."
              className="flex-1 px-4 py-2 text-slate-800 focus:outline-none text-xs sm:text-sm rounded-lg"
            />
            <a
              href="#koleksi"
              className="bg-[#0f172a] hover:bg-slate-800 text-amber-400 font-bold px-6 py-2.5 rounded-lg text-xs sm:text-sm transition"
            >
              Cari Koleksi
            </a>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-10 flex-1 w-full space-y-14">
        {/* Bagian 1: Bacaan Populer */}
        {!search && (
          <section>
            <div className="flex items-end justify-between mb-6">
              <div className="border-l-4 border-blue-700 pl-3">
                <h3 className="text-xl font-extrabold text-[#0f172a]">Bacaan Populer</h3>
                <p className="text-xs text-slate-500">Rekomendasi Wajib Baca Minggu Ini</p>
              </div>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500">Memuat bacaan populer...</p>
            ) : popularBooks.length === 0 ? (
              <p className="text-xs text-slate-500 bg-white p-6 rounded-xl border">Belum ada koleksi bacaan.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                {popularBooks.map((item) => (
                  <BacaanCard key={item.id} item={item} badge="Populer" />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Bagian 2: Bacaan Terbaru / Katalog Koleksi */}
        <section id="koleksi">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div className="border-l-4 border-blue-700 pl-3">
              <h3 className="text-xl font-extrabold text-[#0f172a]">
                {search ? `Hasil Pencarian Bacaan (${filteredBooks.length})` : "Bacaan Terbaru"}
              </h3>
              <p className="text-xs text-slate-500">
                {search
                  ? `Menampilkan bacaan dengan kata kunci "${search}"`
                  : "Jelajahi Judul-Judul Paling Segar di Perpustakaan Digital"}
              </p>
            </div>
            {!search && filteredBooks.length > 5 && (
              <button
                onClick={() => setShowAllBooks(!showAllBooks)}
                className="text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 px-3.5 py-2 rounded-lg transition"
              >
                {showAllBooks ? "Tampilkan Ringkas" : `Lihat Semua (${filteredBooks.length})`}
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-xs text-slate-500">Memuat koleksi bacaan...</p>
          ) : terbaruBooks.length === 0 ? (
            <p className="text-xs text-slate-500 bg-white p-6 rounded-xl border">
              Belum ada bacaan yang dipublikasikan atau tidak ditemukan.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
              {terbaruBooks.map((item) => (
                <BacaanCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>

        {/* Bagian 3: Berita Terbaru */}
        <section id="berita" className="pt-4">
          <div className="border-l-4 border-blue-700 pl-3 mb-6">
            <h3 className="text-xl font-extrabold text-[#0f172a]">Berita Terbaru</h3>
            <p className="text-xs text-slate-500">Informasi Kegiatan, Pengumuman, dan Literasi Sekolah</p>
          </div>

          {beritaTerbaru.length === 0 ? (
            <p className="text-xs text-slate-500 bg-white p-6 rounded-xl border">
              Belum ada berita yang diterbitkan oleh Admin Perpustakaan.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {beritaTerbaru.map((news) => (
                <article
                  key={news.id}
                  onClick={() => setSelectedNews(news)}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="h-44 bg-slate-200 overflow-hidden">
                      <img
                        src={news.image_url || "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80"}
                        alt={news.title}
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-sm text-[#0f172a] mb-2 line-clamp-2 leading-snug">
                        {news.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{news.summary}</p>
                    </div>
                  </div>
                  <div className="px-4 py-2.5 border-t border-slate-100 text-[11px] text-slate-400 flex justify-between items-center">
                    <span>{news.published_date}</span>
                    <span className="text-blue-700 font-semibold">Baca →</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Bagian 4: Berita Lainnya */}
        {beritaLainnya.length > 0 && (
          <section>
            <div className="border-l-4 border-blue-700 pl-3 mb-6">
              <h3 className="text-xl font-extrabold text-[#0f172a]">Berita Lainnya</h3>
              <p className="text-xs text-slate-500">Sorotan Utama & Arsip Kegiatan Perpustakaan</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Berita Sorotan Utama (Kiri) */}
              <article
                onClick={() => setSelectedNews(beritaLainnya[0])}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="h-64 bg-slate-200 overflow-hidden">
                    <img
                      src={beritaLainnya[0].image_url || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80"}
                      alt={beritaLainnya[0].title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <h4 className="font-extrabold text-base text-[#0f172a] mb-2 leading-snug">
                      {beritaLainnya[0].title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{beritaLainnya[0].summary}</p>
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-slate-100 text-[11px] text-slate-400">
                  {beritaLainnya[0].published_date}
                </div>
              </article>

              {/* Daftar Berita Kanan */}
              <div className="flex flex-col justify-between gap-4">
                {beritaLainnya.slice(1).map((item) => (
                  <article
                    key={item.id}
                    onClick={() => setSelectedNews(item)}
                    className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm hover:shadow-md transition cursor-pointer flex gap-4 items-center"
                  >
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80"}
                      alt={item.title}
                      className="w-28 h-24 rounded-lg object-cover shrink-0 bg-slate-200"
                    />
                    <div className="min-w-0">
                      <h5 className="font-bold text-xs sm:text-sm text-[#0f172a] line-clamp-2 mb-1 leading-snug">
                        {item.title}
                      </h5>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mb-1.5">{item.summary}</p>
                      <span className="text-[10px] text-slate-400">{item.published_date}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Modal Detail Berita */}
      {selectedNews && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedNews.image_url || "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80"}
              alt={selectedNews.title}
              className="w-full h-52 object-cover"
            />
            <div className="p-6 space-y-3">
              <span className="text-[11px] font-semibold text-blue-700">{selectedNews.published_date}</span>
              <h4 className="text-lg font-extrabold text-[#0f172a] leading-snug">{selectedNews.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                {selectedNews.content || selectedNews.summary}
              </p>
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedNews(null)}
                  className="bg-[#0f172a] text-white text-xs font-bold px-4 py-2 rounded-lg"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer id="kontak" className="bg-[#0f172a] text-slate-300 border-t-4 border-amber-500 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div>
            <h4 className="text-white font-bold text-sm mb-2">Perpustakaan Digital SMKN 3 Jakarta</h4>
            <p className="text-slate-400 leading-relaxed">
              Pusat sumber belajar dan literasi digital bagi seluruh warga SMK Negeri 3 Jakarta dan masyarakat umum.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-2">Tautan Cepat</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li><a href="#koleksi" className="hover:text-amber-400">Koleksi Bacaan Digital</a></li>
              <li><a href="#berita" className="hover:text-amber-400">Berita & Kegiatan</a></li>
              <li><a href="/daftar" className="hover:text-amber-400">Pendaftaran Anggota Baru</a></li>
              <li><a href="/login" className="hover:text-amber-400">Masuk Ruang Baca / Admin</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-2">Kontak & Lokasi</h4>
            <p className="text-slate-400 leading-relaxed">
              Jl. Garuda No. 63, Kemayoran, Jakarta Pusat<br />
              Email: librarythree0@gmail.com
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800 text-center py-4 text-[11px] text-slate-500">
          © 2026 Perpustakaan Digital SMK Negeri 3 Jakarta
        </div>
      </footer>
    </div>
  );
}
