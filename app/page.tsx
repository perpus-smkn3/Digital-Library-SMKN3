"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const BERITA_TERBARU = [
  {
    id: 1,
    tanggal: "18 Maret 2026",
    judul: "Resensi Bacaan: Menuju Kampung Go Green & Literasi Lingkungan",
    ringkasan: "Ulasan koleksi bacaan bertema pelestarian lingkungan hidup yang tersedia di Perpustakaan Digital SMK Negeri 3 Jakarta untuk mendukung gerakan sekolah adiwiyata.",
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
    tanggal: "26 Februari 2026",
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

const BERITA_LAINNYA_UTAMA = {
  id: 5,
  tanggal: "26 Januari 2026",
  judul: "Jejak Sejarah Nusantara: Antara Pulau Run, Manhattan, dan Perjanjian Breda",
  ringkasan: "Menelusuri kembali kisah sejarah perdagangan rempah Nusantara melalui koleksi bacaan sejarah pilihan yang dapat diakses langsung oleh seluruh warga sekolah.",
  gambar: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1000&q=80",
};

const BERITA_LAINNYA_LIST = [
  {
    id: 6,
    tanggal: "05 Januari 2026",
    judul: "Tahun Ajaran Baru, Semangat Baru Membaca Setiap Hari!",
    ringkasan: "Mari targetkan minimal satu bacaan baru setiap minggu melalui Ruang Baca Digital SMK Negeri 3 Jakarta.",
    gambar: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 7,
    tanggal: "22 Desember 2025",
    judul: "Bacaan Apa yang Sudah Anda Selesaikan Semester Ini?",
    ringkasan: "Cek riwayat dan total durasi membacamu langsung di dashboard anggota perpustakaan digital.",
    gambar: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 8,
    tanggal: "19 Desember 2025",
    judul: "Peringatan Hari Bela Negara & Koleksi Bacaan Kebangsaan",
    ringkasan: "Kumpulan bacaan sejarah perjuangan bangsa dan wawasan kebangsaan tersedia gratis untuk seluruh siswa dan guru.",
    gambar: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [popularItems, setPopularItems] = useState<any[]>([]);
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
        supabase.from("reading_sessions").select("book_id"),
      ]);

      const allItems = bRes.data || [];
      setItems(allItems);

      // Hitung bacaan terpopuler berdasarkan jumlah sesi baca
      const countMap = new Map<string, number>();
      (sRes.data || []).forEach((row: any) => {
        if (row.book_id) {
          countMap.set(row.book_id, (countMap.get(row.book_id) || 0) + 1);
        }
      });

      const sortedPopular = [...allItems]
        .sort((a, b) => (countMap.get(b.id) || 0) - (countMap.get(a.id) || 0))
        .slice(0, 5);

      setPopularItems(sortedPopular);
      setLoading(false);
    };

    loadBeranda();
  }, []);

  const filteredItems = items.filter(
    (b) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      b.categories?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (b.ddc_number || "").includes(search)
  );

  const displayedTerbaru =
    search.trim() !== "" || showAllTerbaru
      ? filteredItems
      : filteredItems.slice(0, 5);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      {/* NAVBAR PUTIH BERSIH SEPERTI REFERENSI */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Logo Sekolah */}
          <a href="#" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0f172a] border-2 border-amber-500 text-amber-400 font-extrabold flex items-center justify-center text-base shadow-sm">
              S3
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-extrabold text-blue-900">
                SMK Negeri 3
              </span>
              <span className="block text-sm font-extrabold text-blue-900">
                Jakarta
              </span>
            </div>
          </a>

          {/* Menu Navigasi */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
            <a href="#" className="text-blue-700 font-bold">
              Home
            </a>
            <a href="#koleksi-bacaan" className="hover:text-blue-700 transition">
              Koleksi Bacaan
            </a>
            <a href="#berita" className="hover:text-blue-700 transition">
              Berita
            </a>
            <a href="/daftar" className="hover:text-blue-700 transition">
              Daftar Anggota
            </a>
            <a href="#kontak" className="hover:text-blue-700 transition">
              Kontak
            </a>
          </nav>

          {/* Kolom Pencarian & Tombol Login */}
          <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari bacaan, penulis, DDC..."
                className="w-full bg-slate-100 border border-slate-200 focus:bg-white focus:border-blue-600 rounded-full pl-4 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none transition"
              />
            </div>
            <a
              href="/login"
              className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-5 py-2 rounded-lg shadow-sm transition whitespace-nowrap"
            >
              Login
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-14 flex-1 w-full">
        {/* JIKA SEDANG MENCARI, TAMPILKAN HASIL PENCARIAN DI ATAS */}
        {search.trim() !== "" && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="border-l-4 border-blue-700 pl-3.5">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Hasil Pencarian Bacaan ({filteredItems.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Menampilkan bacaan yang sesuai dengan kata kunci &ldquo;{search}&rdquo;
                </p>
              </div>
              <button
                onClick={() => setSearch("")}
                className="text-xs font-bold text-red-600 hover:underline"
              >
                Hapus Pencarian
              </button>
            </div>

            {filteredItems.length === 0 ? (
              <p className="text-sm text-slate-500 bg-slate-50 p-6 rounded-xl border">
                Bacaan tidak ditemukan. Coba gunakan kata kunci judul, penulis, atau nomor DDC lain.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                {filteredItems.map((b) => (
                  <a
                    key={b.id}
                    href="/login"
                    className="group flex flex-col bg-white rounded-xl overflow-hidden border border-slate-200 hover:shadow-lg transition"
                  >
                    <div className="relative aspect-[3/4] bg-gradient-to-br from-[#0f172a] to-slate-800 overflow-hidden">
                      {b.cover_url ? (
                        <img
                          src={b.cover_url}
                          alt={b.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="p-4 h-full flex flex-col items-center justify-center text-center text-white">
                          <div className="w-10 h-10 mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                            S3
                          </div>
                          <p className="text-xs font-bold line-clamp-3">{b.title}</p>
                        </div>
                      )}
                      <span
                        className={`absolute bottom-2.5 right-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded shadow ${
                          b.access_level === "PUBLIC"
                            ? "bg-emerald-600 text-white"
                            : "bg-blue-700 text-white"
                        }`}
                      >
                        {b.access_level}
                      </span>
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <h3 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 group-hover:text-blue-700 transition">
                        {b.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                        {b.author}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SECTION 1: BACAAN POPULER */}
        <section className="space-y-5">
          <div className="border-l-4 border-blue-700 pl-3.5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Bacaan Populer
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Rekomendasi Wajib Baca Minggu Ini
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Memuat daftar bacaan populer...</p>
          ) : popularItems.length === 0 ? (
            <p className="text-sm text-slate-500 bg-slate-50 p-6 rounded-xl border">
              Belum ada koleksi bacaan yang diterbitkan.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {popularItems.map((b) => (
                <a
                  key={b.id}
                  href="/login"
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[3/4] rounded-xl bg-gradient-to-br from-[#0f172a] to-slate-800 overflow-hidden shadow-sm border border-slate-200 group-hover:shadow-md transition">
                    {b.cover_url ? (
                      <img
                        src={b.cover_url}
                        alt={b.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="p-4 h-full flex flex-col items-center justify-center text-center text-white">
                        <div className="w-10 h-10 mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                          S3
                        </div>
                        <p className="text-xs font-bold line-clamp-3">{b.title}</p>
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur text-[10px] font-bold text-slate-700 px-2 py-0.5 rounded shadow-sm">
                      DDC {b.ddc_number || "-"}
                    </span>
                    <span
                      className={`absolute bottom-2.5 right-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded shadow ${
                        b.access_level === "PUBLIC"
                          ? "bg-emerald-600 text-white"
                          : "bg-amber-500 text-slate-950"
                      }`}
                    >
                      {b.access_level === "PUBLIC" ? "UMUM" : "INTERNAL"}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 group-hover:text-blue-700 transition">
                    {b.title}
                  </h3>
                </a>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 2: BACAAN TERBARU */}
        <section id="koleksi-bacaan" className="space-y-5 pt-2">
          <div className="flex items-center justify-between gap-4">
            <div className="border-l-4 border-blue-700 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Bacaan Terbaru
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Jelajahi Judul-judul Paling Segar ({items.length} Koleksi)
              </p>
            </div>
            {items.length > 5 && (
              <button
                onClick={() => setShowAllTerbaru(!showAllTerbaru)}
                className="border border-slate-300 hover:border-blue-700 hover:text-blue-700 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg transition whitespace-nowrap"
              >
                {showAllTerbaru ? "Tampilkan Ringkas" : "Lihat Semua"}
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Memuat bacaan terbaru...</p>
          ) : displayedTerbaru.length === 0 ? (
            <p className="text-sm text-slate-500 bg-slate-50 p-6 rounded-xl border">
              Belum ada koleksi bacaan terbaru.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {displayedTerbaru.map((b) => (
                <a
                  key={b.id}
                  href="/login"
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[3/4] rounded-xl bg-gradient-to-br from-[#0f172a] to-slate-800 overflow-hidden shadow-sm border border-slate-200 group-hover:shadow-md transition">
                    {b.cover_url ? (
                      <img
                        src={b.cover_url}
                        alt={b.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="p-4 h-full flex flex-col items-center justify-center text-center text-white">
                        <div className="w-10 h-10 mb-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-400 font-extrabold flex items-center justify-center text-sm">
                          S3
                        </div>
                        <p className="text-xs font-bold line-clamp-3">{b.title}</p>
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur text-[10px] font-bold text-slate-700 px-2 py-0.5 rounded shadow-sm">
                      {b.categories?.name || "Umum"}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 group-hover:text-blue-700 transition">
                    {b.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                    {b.author}
                  </p>
                </a>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 3: BERITA TERBARU */}
        <section id="berita" className="space-y-5 pt-2">
          <div className="flex items-center justify-between gap-4">
            <div className="border-l-4 border-blue-700 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Berita Terbaru
              </h2>
            </div>
            <button
              onClick={() => setSelectedBerita(BERITA_TERBARU[0])}
              className="border border-slate-300 hover:border-blue-700 hover:text-blue-700 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg transition"
            >
              Lihat Semua
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BERITA_TERBARU.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedBerita(item)}
                className="group relative h-72 rounded-2xl overflow-hidden shadow-sm cursor-pointer bg-slate-900"
              >
                <img
                  src={item.gambar}
                  alt={item.judul}
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <p className="text-xs text-slate-300 mb-1.5">{item.tanggal}</p>
                  <h3 className="font-bold text-sm sm:text-base leading-snug line-clamp-3 group-hover:text-amber-300 transition">
                    {item.judul}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: BERITA LAINNYA (1 BESAR KIRI + 3 LIST KANAN) */}
        <section className="space-y-5 pt-2">
          <div className="flex items-center justify-between gap-4">
            <div className="border-l-4 border-blue-700 pl-3.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Berita Lainnya
              </h2>
            </div>
            <button
              onClick={() => setSelectedBerita(BERITA_LAINNYA_UTAMA)}
              className="border border-slate-300 hover:border-blue-700 hover:text-blue-700 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg transition"
            >
              Lihat Semua
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Berita Utama di Kiri */}
            <div
              onClick={() => setSelectedBerita(BERITA_LAINNYA_UTAMA)}
              className="lg:col-span-6 group relative min-h-[320px] rounded-2xl overflow-hidden shadow-sm cursor-pointer bg-slate-900"
            >
              <img
                src={BERITA_LAINNYA_UTAMA.gambar}
                alt={BERITA_LAINNYA_UTAMA.judul}
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-xs text-slate-300 mb-2">
                  {BERITA_LAINNYA_UTAMA.tanggal}
                </p>
                <h3 className="font-extrabold text-lg sm:text-xl leading-snug group-hover:text-amber-300 transition">
                  {BERITA_LAINNYA_UTAMA.judul}
                </h3>
              </div>
            </div>

            {/* 3 Berita Pendamping di Kanan */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              {BERITA_LAINNYA_LIST.map((b) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedBerita(b)}
                  className="group flex items-center gap-4 bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md rounded-2xl p-3.5 cursor-pointer transition"
                >
                  <img
                    src={b.gambar}
                    alt={b.judul}
                    className="w-24 h-20 sm:w-28 sm:h-24 rounded-xl object-cover shrink-0 bg-slate-100"
                  />
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 line-clamp-2 group-hover:text-blue-700 transition">
                      {b.judul}
                    </h4>
                    <p className="text-xs text-slate-400">{b.tanggal}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* MODAL BACA DETAIL BERITA */}
      {selectedBerita && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border">
            <img
              src={selectedBerita.gambar}
              alt={selectedBerita.judul}
              className="w-full h-52 object-cover"
            />
            <div className="p-6 space-y-3">
              <p className="text-xs font-semibold text-blue-700">
                {selectedBerita.tanggal}
              </p>
              <h3 className="text-lg font-extrabold text-slate-900">
                {selectedBerita.judul}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedBerita.ringkasan}
              </p>
              <div className="pt-3 flex justify-end">
                <button
                  onClick={() => setSelectedBerita(null)}
                  className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-5 py-2 rounded-lg"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER & KONTAK */}
      <footer id="kontak" className="bg-[#0f172a] text-slate-300 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <h4 className="text-white font-extrabold text-sm">
              Perpustakaan Digital SMK Negeri 3 Jakarta
            </h4>
            <p className="text-slate-400 leading-relaxed">
              Portal layanan koleksi bacaan digital, literasi kejuruan, dan informasi kegiatan perpustakaan sekolah.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-white font-extrabold text-sm">Alamat & Kontak</h4>
            <p className="text-slate-400">
              Jl. Garuda No. 63, Kemayoran, Jakarta Pusat
            </p>
            <p className="text-slate-400">Email: librarythree0@gmail.com</p>
          </div>
          <div className="space-y-2">
            <h4 className="text-white font-extrabold text-sm">Akses Cepat</h4>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <a href="#koleksi-bacaan" className="hover:text-white">
                Koleksi Bacaan Digital
              </a>
              <a href="/login" className="hover:text-white">
                Masuk Ruang Baca / Admin
              </a>
              <a href="/daftar" className="hover:text-white">
                Pendaftaran Anggota Baru
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 text-center py-4 text-[11px] text-slate-500">
          © {new Date().getFullYear()} Perpustakaan Digital SMK Negeri 3 Jakarta
        </div>
      </footer>
    </div>
  );
}
