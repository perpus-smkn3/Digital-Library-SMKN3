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
          {/* line-clamp-2 dihapus agar judul bacaan digital tampil penuh */}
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
          {/* line-clamp-2 dihapus agar judul buku fisik tampil penuh */}
          <h4 className="font-bold text-[#0f172a] text-sm mb-1">{item.title}</h4>
          <p className="text-xs text-slate-500 mb-2 line-clamp-2">{item.author}</p>
          <p className="text-[11px] font-semibold text-amber-700 mb-3">
            {item.categories?.name || "Umum"}
          </p>
          {/* mt-auto menjaga posisi kotak Lokasi tetap rata bawah */}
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
