"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const BERITA_TERBARU = [
  {
    id: 1,
    tanggal: "18 Maret 2026",
    judul: "Resensi Bacaan: Menuju Kampung Go Green & Literasi Lingkungan",
    ringkasan:
      "Ulasan koleksi bacaan bertema pelestarian lingkungan hidup yang tersedia di Perpustakaan Digital SMK Negeri 3 Jakarta untuk mendukung gerakan sekolah adiwiyata dan kepedulian ekologis siswa.",
    gambar:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    tanggal: "11 Maret 2026",
    judul: "Kisah Inspiratif Perjuangan Pendidikan Generasi Muda Dunia",
    ringkasan:
      "Rekomendasi bacaan biografi tokoh pendidikan dunia untuk menumbuhkan semangat belajar, keberanian, dan kepedulian sosial di kalangan siswa SMK.",
    gambar:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    tanggal: "25 Februari 2026",
    judul: "Penguatan Literasi Digital & Etika Bermedia bagi Pelajar SMK",
    ringkasan:
      "Perpustakaan SMKN 3 Jakarta menghadirkan beragam bacaan referensi seputar keamanan digital, etika informasi, dan literasi media modern.",
    gambar:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    tanggal: "10 Februari 2026",
    judul: "Panduan Hukum Bisnis & Administrasi Perkantoran Modern",
    ringkasan:
      "Koleksi modul dan bacaan kejuruan terbaru untuk mendukung kompetensi siswa jurusan AKL, MPLB, dan Pemasaran di era industri digital.",
    gambar:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80",
  },
];

const BERITA_LAINNYA = [
  {
    id: 5,
    tanggal: "26 November 2025",
    judul: "Jejak Sejarah Nusantara & Perdagangan Rempah Dunia",
    ringkasan:
      "Menelusuri kisah sejarah maritim dan perdagangan rempah Nusantara melalui koleksi bacaan sejarah pilihan di perpustakaan digital sekolah.",
    gambar:
      "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: 6,
    tanggal: "05 Januari 2026",
    judul: "Tahun Ajaran Baru, Semangat Baru Meningkatkan Minat Baca!",
    ringkasan:
      "Mari manfaatkan waktu luang di sekolah maupun di rumah untuk membaca minimal satu bacaan digital setiap minggu.",
    gambar:
      "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 7,
    tanggal: "22 Desember 2025",
    judul: "Bacaan Apa yang Sudah Anda Selesaikan Semester Ini?",
    ringkasan:
      "Cek riwayat dan durasi membacamu di Ruang Baca Digital SMKN 3 Jakarta dan temukan rekomendasi bacaan menarik lainnya.",
    gambar:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 8,
    tanggal: "19 Desember 2025",
    judul: "Peringatan Hari Bela Negara & Literasi Kebangsaan",
    ringkasan:
      "Memperkuat wawasan kebangsaan siswa melalui bacaan sejarah perjuangan bangsa dan pendidikan karakter.",
    gambar:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=500&q=80",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [books, setBooks] = useState<any[]>([]);
  const [popularBooks, setPopularBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllBooks, setShowAllBooks] = useState(false);
  const [selectedNews, setSelectedNews] = useState<any>(null);

  useEffect(() => {
    loadBeranda();
  }, []);

  const loadBeranda = async () => {
    const [bRes, sRes] = await Promise.all([
      supabase
        .from("books")
        .select("*, categories(name)")
        .in("access_level", ["PUBLIC", "INTERNAL"])
        .order("created_at", { ascending: false }),
      supabase.from("reading_sessions").select("book_id"),
    ]);

    const allBooks = bRes.data || [];
    setBooks(allBooks);

    const countMap = new Map<string, number>();
    (sRes.data || []).forEach((s: any) => {
      if (s.book_id) countMap.set(s.book_id, (countMap.get(s.book_id) || 0) + 1);
    });

    const sortedPopular = [...allBooks]
      .sort((a, b) => (countMap.get(b.id) || 0) - (countMap.get(a.id) || 0))
      .slice(0, 5);

    setPopularBooks(sortedPopular);
    setLoading(false);
  };

  const filteredBooks = books.filter(
    (b) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      b.categories?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (b.ddc_number || "").includes(search)
  );

  const displayedNewBooks =
    search.trim() || showAllBooks ? filteredBooks : filteredBooks.slice(0, 5);

  const beritaUtama = BERITA_LAINNYA[0];
  const beritaSamping = BERITA_LAINNYA.slice(1);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Header Navigasi */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0f172a] text-amber-400 font-extrabold flex items-center justify-center text-base shadow">
              S3
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#0f172a] leading-tight">
                SMK Negeri 3 Jakarta
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">
                Perpustakaan Digital
              </p>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#" className="text-blue-600 font-semibold">
              Home
            </a>
            <a href="#koleksi-bacaan" className="hover:text-blue-600 transition">
              Koleksi Bacaan
            </a>
            <a href="#berita" className="hover:text-blue-600 transition">
              Berita
            </a>
            <a href="/daftar" className="hover:text-blue-600 transition">
              Daftar Anggota
            </a>
            <a href="#kontak" className="hover:text-blue-600 transition">
              Kontak
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari bacaan, penulis, DDC..."
                className="w-48 lg:w-60 pl-3.5 pr-8 py-1.5 rounded-full border border-slate-300 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
            <a
              href="/login"
              className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm"
            >
              Login
            </a>
          </div>
        </div>
      </header>

      {/* Banner Slogan Utama */}
      <section className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white py-12 sm:py-16 px-6 text-center border-b-4 border-amber-500">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-extrabold leading-snug mb-3">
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ketik judul bacaan, penulis, jurusan, atau nomor DDC..."
              className="flex-1 px-4 py-2 text-slate-800 focus:outline-none text-xs sm:text-sm rounded-lg"
            />
            <a
              href="#koleksi-bacaan"
              className="bg-[#0f172a] hover:bg-slate-800 text-amber-400 font-semibold px-6 py-2 rounded-lg text-xs sm:text-sm transition"
            >
              Cari Koleksi
            </a>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex-1 w-full space-y-14">
        {/* Bagian 1: Bacaan Populer */}
        {!search.trim() && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="border-l-4 border-blue-600 pl-3.5">
                <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                  Bacaan Populer
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Rekomendasi Wajib Baca Minggu Ini
                </p>
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Memuat bacaan populer...</p>
            ) : popularBooks.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
                Belum ada bacaan populer yang tersedia.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                {popularBooks.map((book) => (
                  <a
                    key={book.id}
                    href="/login"
                    className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[3/4] bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 overflow-hidden">
                        {book.cover_url ? (
                          <img
                            src={book.cover_url}
                            alt={book.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                        ) : (
                          <div className="w-full h-full p-4 flex flex-col items-center justify-center text-center text-white">
                            <div className="w-10 h-10 mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                              S3
                            </div>
                            <p className="text-xs font-bold line-clamp-3">
                              {book.title}
                            </p>
                          </div>
                        )}
                        <span
                          className={`absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded shadow ${
                            book.access_level === "PUBLIC"
                              ? "bg-emerald-500 text-white"
                              : "bg-blue-600 text-white"
                          }`}
                        >
                          {book.access_level}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1 group-hover:text-blue-600 transition">
                          {book.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {book.author}
                        </p>
                        <p className="text-[10px] font-semibold text-amber-700 mt-1">
                          {book.categories?.name || "Umum"}
                        </p>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Bagian 2: Bacaan Terbaru / Hasil Pencarian */}
        <section id="koleksi-bacaan">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="border-l-4 border-blue-600 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                {search.trim()
                  ? `Hasil Pencarian Bacaan (${filteredBooks.length})`
                  : "Bacaan Terbaru"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Jelajahi Judul-Judul Paling Segar di Perpustakaan Digital
              </p>
            </div>

            {!search.trim() && filteredBooks.length > 5 && (
              <button
                onClick={() => setShowAllBooks(!showAllBooks)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-700 transition shadow-sm"
              >
                {showAllBooks
                  ? "Tampilkan Ringkas"
                  : `Lihat Semua (${filteredBooks.length})`}
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Memuat koleksi bacaan...</p>
          ) : displayedNewBooks.length === 0 ? (
            <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
              Belum ada bacaan yang sesuai dengan pencarian Anda.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {displayedNewBooks.map((book) => (
                <div
                  key={book.id}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[3/4] bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 overflow-hidden">
                      {book.cover_url ? (
                        <img
                          src={book.cover_url}
                          alt={book.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="w-full h-full p-4 flex flex-col items-center justify-center text-center text-white">
                          <div className="w-10 h-10 mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                            S3
                          </div>
                          <p className="text-xs font-bold line-clamp-3">
                            {book.title}
                          </p>
                        </div>
                      )}
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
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

                    <div className="p-3.5">
                      <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                        {book.author}
                      </p>
                      <p className="text-[10px] font-semibold text-amber-700 mt-1">
                        {book.categories?.name || "Umum"}
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3.5">
                    <a
                      href="/login"
                      className="block w-full text-center text-xs font-bold text-white bg-[#0f172a] hover:bg-blue-600 py-2 rounded-lg transition"
                    >
                      Mulai Membaca
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Bagian 3: Berita Terbaru */}
        <section id="berita">
          <div className="flex items-center justify-between mb-6">
            <div className="border-l-4 border-blue-600 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                Berita Terbaru
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Informasi dan Kegiatan Literasi Perpustakaan SMKN 3 Jakarta
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BERITA_TERBARU.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedNews(item)}
                className="group relative h-64 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition text-left"
              >
                <img
                  src={item.gambar}
                  alt={item.judul}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <p className="text-[11px] text-slate-300 mb-1">
                    {item.tanggal}
                  </p>
                  <h3 className="font-bold text-sm leading-snug line-clamp-2 group-hover:text-amber-300 transition">
                    {item.judul}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Bagian 4: Berita Lainnya */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="border-l-4 border-blue-600 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                Berita Lainnya
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Berita Utama Kiri */}
            <button
              onClick={() => setSelectedNews(beritaUtama)}
              className="lg:col-span-6 group relative min-h-[300px] sm:min-h-[360px] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition text-left"
            >
              <img
                src={beritaUtama.gambar}
                alt={beritaUtama.judul}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-xs text-slate-300 mb-1.5">
                  {beritaUtama.tanggal}
                </p>
                <h3 className="font-bold text-lg sm:text-xl leading-snug group-hover:text-amber-300 transition">
                  {beritaUtama.judul}
                </h3>
              </div>
            </button>

            {/* 3 Berita Samping Kanan */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              {beritaSamping.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedNews(item)}
                  className="group bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm hover:shadow-md transition flex items-center gap-4 text-left"
                >
                  <div className="w-28 sm:w-36 h-20 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-slate-200">
                    <img
                      src={item.gambar}
                      alt={item.judul}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 line-clamp-2 group-hover:text-blue-600 transition">
                      {item.judul}
                    </h4>
                    <p className="text-xs text-slate-400 mt-2">
                      {item.tanggal}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Modal Detail Berita */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedNews.gambar}
              alt={selectedNews.judul}
              className="w-full h-56 object-cover"
            />
            <div className="p-6">
              <p className="text-xs font-semibold text-blue-600 mb-1">
                {selectedNews.tanggal}
              </p>
              <h3 className="text-lg font-bold text-slate-900 mb-3">
                {selectedNews.judul}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {selectedNews.ringkasan}
              </p>
              <button
                onClick={() => setSelectedNews(null)}
                className="w-full py-2.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                Tutup Berita
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer id="kontak" className="bg-[#0f172a] text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-bold text-white text-sm">
              Perpustakaan Digital SMK Negeri 3 Jakarta
            </p>
            <p className="mt-1">
              Jl. Garuda No. 63, Kemayoran, Jakarta Pusat
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a href="/login" className="hover:text-white transition">
              Masuk Anggota
            </a>
            <a href="/daftar" className="hover:text-white transition">
              Daftar Baru
            </a>
          </div>
        </div>
        <div className="border-t border-slate-800 text-center py-4 text-[11px] text-slate-500">
          © 2026 Perpustakaan Digital SMK Negeri 3 Jakarta
        </div>
      </footer>
    </div>
  );
}
