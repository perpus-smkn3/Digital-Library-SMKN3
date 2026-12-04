"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const BERITA_TERBARU = [
  {
    id: 1,
    tanggal: "18 Maret 2026",
    judul: "Resensi Bacaan: Menuju Kampung Go Green & Literasi Lingkungan",
    ringkasan: "Ulasan koleksi bacaan bertema pelestarian lingkungan hidup yang tersedia di Perpustakaan Digital SMK Negeri 3 Jakarta untuk mendukung gerakan sekolah hijau.",
    gambar: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    tanggal: "13 Maret 2026",
    judul: "Kisah Inspiratif Perjuangan Pendidikan Generasi Muda Dunia",
    ringkasan: "Rekomendasi bacaan biografi tokoh pendidikan dunia untuk menumbuhkan semangat belajar, keberanian, dan kepedulian sosial di kalangan siswa SMK.",
    gambar: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    tanggal: "25 Februari 2026",
    judul: "Penguatan Literasi Digital & Etika Bermedia bagi Pelajar SMK",
    ringkasan: "Perpustakaan SMKN 3 Jakarta menghadirkan beragam bacaan referensi seputar keamanan digital, etika informasi, dan literasi media modern.",
    gambar: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    tanggal: "10 Februari 2026",
    judul: "Panduan Hukum Bisnis & Administrasi Perkantoran Modern",
    ringkasan: "Koleksi modul dan bacaan kejuruan terbaru untuk mendukung kompetensi siswa jurusan AKL, MPLB, dan Pemasaran di era industri digital.",
    gambar: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80",
  },
];

const BERITA_LAINNYA = [
  {
    id: 5,
    tanggal: "26 November 2025",
    judul: "Jejak Sejarah Nusantara: Dari Kepulauan Rempah hingga Perjanjian Breda",
    ringkasan: "Menelusuri kisah sejarah maritim dan diplomasi nusantara melalui koleksi bacaan sejarah pilihan di perpustakaan digital sekolah.",
    gambar: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1000&q=80",
    utama: true,
  },
  {
    id: 6,
    tanggal: "05 Januari 2026",
    judul: "Tahun Baru, Semangat Baru Menjelajah Bacaan Digital!",
    ringkasan: "Mulai kebiasaan membaca minimal 15 menit setiap hari melalui ruang baca digital SMKN 3 Jakarta.",
    gambar: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
    utama: false,
  },
  {
    id: 7,
    tanggal: "22 Desember 2025",
    judul: "Bacaan Apa yang Sudah Anda Selesaikan Semester Ini?",
    ringkasan: "Pantau riwayat dan durasi membacamu langsung melalui dashboard anggota perpustakaan.",
    gambar: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
    utama: false,
  },
  {
    id: 8,
    tanggal: "19 Desember 2025",
    judul: "Peringatan Hari Bela Negara & Literasi Kebangsaan",
    ringkasan: "Kumpulan bacaan wawasan kebangsaan dan pendidikan karakter untuk seluruh warga sekolah.",
    gambar: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
    utama: false,
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [books, setBooks] = useState<any[]>([]);
  const [popularBooks, setPopularBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllTerbaru, setShowAllTerbaru] = useState(false);
  const [selectedBerita, setSelectedBerita] = useState<any>(null);

  useEffect(() => {
    const loadBeranda = async () => {
      const [bRes, sRes] = await Promise.all([
        supabase
          .from("books")
          .select("*, categories(name)")
          .in("access_level", ["PUBLIC", "INTERNAL"])
          .order("created_at", { ascending: false }),
        supabase
          .from("reading_sessions")
          .select("book_id"),
      ]);

      const allBooks = bRes.data || [];
      setBooks(allBooks);

      const countMap = new Map<string, number>();
      (sRes.data || []).forEach((s: any) => {
        if (s.book_id) {
          countMap.set(s.book_id, (countMap.get(s.book_id) || 0) + 1);
        }
      });

      const sortedPopular = [...allBooks]
        .sort((a, b) => (countMap.get(b.id) || 0) - (countMap.get(a.id) || 0))
        .slice(0, 5);

      setPopularBooks(sortedPopular);
      setLoading(false);
    };

    loadBeranda();
  }, []);

  const filteredBooks = books.filter(
    (b) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      b.categories?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (b.ddc_number || "").includes(search)
  );

  const displayedTerbaru = search.trim() || showAllTerbaru ? filteredBooks : filteredBooks.slice(0, 5);
  const beritaUtama = BERITA_LAINNYA.find((b) => b.utama) || BERITA_LAINNYA[0];
  const beritaSamping = BERITA_LAINNYA.filter((b) => b.id !== beritaUtama.id);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex flex-col">
      {/* Header Navigasi */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0f172a] border-2 border-amber-500 text-amber-400 font-extrabold flex items-center justify-center text-base shadow-sm">
              S3
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#0f172a] leading-tight">
                SMK Negeri 3
              </h1>
              <p className="text-xs font-semibold text-blue-700 leading-tight">Jakarta</p>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
            <a href="#" className="text-blue-700">Home</a>
            <a href="#koleksi-bacaan" className="hover:text-blue-700 transition">Koleksi Bacaan</a>
            <a href="#berita" className="hover:text-blue-700 transition">Berita</a>
            <a href="/daftar" className="hover:text-blue-700 transition">Daftar Anggota</a>
            <a href="#kontak" className="hover:text-blue-700 transition">Kontak</a>
          </nav>

          <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari bacaan, penulis, DDC..."
                className="w-full pl-3.5 pr-8 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
            <a
              href="/login"
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-[#1d4ed8] hover:bg-blue-800 text-white transition shadow-sm whitespace-nowrap"
            >
              Login
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12 flex-1 w-full">
        {/* Bagian 1: Bacaan Populer */}
        {!search.trim() && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <div className="border-l-4 border-blue-700 pl-3.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Bacaan Populer</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Rekomendasi Wajib Baca Minggu Ini</p>
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Memuat daftar bacaan populer...</p>
            ) : popularBooks.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">Belum ada koleksi bacaan yang tersedia.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                {popularBooks.map((item) => (
                  <a
                    key={item.id}
                    href="/login"
                    className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                  >
                    <div className="relative aspect-[3/4] bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 overflow-hidden flex items-center justify-center">
                      {item.cover_url ? (
                        <img
                          src={item.cover_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="p-4 text-center text-white">
                          <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                            S3
                          </div>
                          <p className="text-xs font-bold line-clamp-3 text-slate-100">{item.title}</p>
                        </div>
                      )}
                      <span
                        className={`absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded shadow ${
                          item.access_level === "PUBLIC" ? "bg-emerald-600 text-white" : "bg-blue-700 text-white"
                        }`}
                      >
                        {item.access_level}
                      </span>
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1 group-hover:text-blue-700 transition">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{item.author}</p>
                      </div>
                      <p className="text-[10px] font-semibold text-blue-700 mt-2">
                        {item.categories?.name || "Umum"}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Bagian 2: Bacaan Terbaru / Hasil Pencarian */}
        <section id="koleksi-bacaan">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="border-l-4 border-blue-700 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {search.trim() ? `Hasil Pencarian Bacaan (${filteredBooks.length})` : "Bacaan Terbaru"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {search.trim() ? `Menampilkan bacaan untuk kata kunci "${search}"` : "Jelajahi Judul-Judul Paling Segar"}
              </p>
            </div>
            {!search.trim() && filteredBooks.length > 5 && (
              <button
                onClick={() => setShowAllTerbaru(!showAllTerbaru)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 shadow-sm transition"
              >
                {showAllTerbaru ? "Tampilkan Ringkas" : `Lihat Semua (${filteredBooks.length})`}
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Memuat koleksi bacaan...</p>
          ) : displayedTerbaru.length === 0 ? (
            <p className="text-sm text-slate-500 bg-white p-6 rounded-xl border">
              Tidak ditemukan bacaan yang sesuai dengan pencarian Anda.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {displayedTerbaru.map((item) => (
                <div
                  key={item.id}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[3/4] bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-slate-800 overflow-hidden flex items-center justify-center">
                      {item.cover_url ? (
                        <img
                          src={item.cover_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="p-4 text-center text-white">
                          <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                            S3
                          </div>
                          <p className="text-xs font-bold line-clamp-3 text-slate-100">{item.title}</p>
                        </div>
                      )}
                      <span className="absolute top-2 left-2 text-[10px] font-bold text-slate-800 bg-white/90 backdrop-blur px-2 py-0.5 rounded shadow-sm">
                        DDC {item.ddc_number || "-"}
                      </span>
                      <span
                        className={`absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded shadow ${
                          item.access_level === "PUBLIC" ? "bg-emerald-600 text-white" : "bg-blue-700 text-white"
                        }`}
                      >
                        {item.access_level}
                      </span>
                    </div>

                    <div className="p-3">
                      <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2">{item.title}</h3>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-1">{item.author}</p>
                      <p className="text-[10px] font-semibold text-blue-700 mt-1">{item.categories?.name || "Umum"}</p>
                    </div>
                  </div>

                  <div className="px-3 pb-3 pt-1">
                    <a
                      href="/login"
                      className="block w-full text-center text-xs font-bold text-white bg-[#0f172a] hover:bg-blue-700 py-2 rounded-lg transition"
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
          <div className="flex items-center justify-between mb-5">
            <div className="border-l-4 border-blue-700 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Berita Terbaru</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BERITA_TERBARU.map((news) => (
              <div
                key={news.id}
                onClick={() => setSelectedBerita(news)}
                className="cursor-pointer group relative h-64 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition bg-slate-900"
              >
                <img
                  src={news.gambar}
                  alt={news.judul}
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <p className="text-[11px] text-slate-300 mb-1">{news.tanggal}</p>
                  <h3 className="font-bold text-sm leading-snug line-clamp-2 group-hover:text-amber-300 transition">
                    {news.judul}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bagian 4: Berita Lainnya */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div className="border-l-4 border-blue-700 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Berita Lainnya</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Berita Utama di Kiri */}
            <div
              onClick={() => setSelectedBerita(beritaUtama)}
              className="lg:col-span-6 cursor-pointer group relative min-h-[300px] sm:min-h-[360px] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition bg-slate-900"
            >
              <img
                src={beritaUtama.gambar}
                alt={beritaUtama.judul}
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-xs text-slate-300 mb-1.5">{beritaUtama.tanggal}</p>
                <h3 className="font-extrabold text-lg sm:text-xl leading-snug group-hover:text-amber-300 transition">
                  {beritaUtama.judul}
                </h3>
              </div>
            </div>

            {/* 3 Berita Pendamping di Kanan */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              {beritaSamping.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedBerita(item)}
                  className="cursor-pointer group bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm hover:shadow-md transition flex items-center gap-4"
                >
                  <div className="w-28 sm:w-36 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-200">
                    <img
                      src={item.gambar}
                      alt={item.judul}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 line-clamp-2 group-hover:text-blue-700 transition">
                      {item.judul}
                    </h4>
                    <p className="text-xs text-slate-400 mt-2">{item.tanggal}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Modal Detail Berita */}
      {selectedBerita && (
        <div
          onClick={() => setSelectedBerita(null)}
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border"
          >
            <img src={selectedBerita.gambar} alt={selectedBerita.judul} className="w-full h-52 object-cover" />
            <div className="p-6">
              <p className="text-xs font-semibold text-blue-700 mb-1">{selectedBerita.tanggal}</p>
              <h3 className="text-lg font-extrabold text-slate-900 mb-3">{selectedBerita.judul}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">{selectedBerita.ringkasan}</p>
              <button
                onClick={() => setSelectedBerita(null)}
                className="w-full py-2.5 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-blue-700 transition"
              >
                Tutup Berita
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Kontak */}
      <footer id="kontak" className="bg-[#0f172a] text-slate-300 border-t-4 border-amber-500 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-bold text-white text-sm">Perpustakaan Digital SMK Negeri 3 Jakarta</p>
            <p className="text-slate-400 mt-1">Jl. Garuda No. 63, Kemayoran, Jakarta Pusat</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="/daftar" className="text-amber-400 hover:underline font-semibold">Pendaftaran Anggota</a>
            <span>•</span>
            <a href="/login" className="text-white hover:underline font-semibold">Login Ruang Baca</a>
          </div>
        </div>
        <div className="border-t border-slate-800 text-center py-4 text-[11px] text-slate-500">
          © 2026 Perpustakaan Digital SMK Negeri 3 Jakarta
        </div>
      </footer>
    </div>
  );
}
