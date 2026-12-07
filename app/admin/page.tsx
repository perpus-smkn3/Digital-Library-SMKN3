"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);
  const [tab, setTab] = useState<"MONITOR" | "BUKU" | "FISIK" | "ANGGOTA" | "BERITA">("MONITOR");
  const [books, setBooks] = useState<any[]>([]);
  const [physicalBooks, setPhysicalBooks] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [logins, setLogins] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);

  const [monitorSearch, setMonitorSearch] = useState("");
  const [monitorDate, setMonitorDate] = useState("");
  const [detailUser, setDetailUser] = useState<any>(null);

  const [bookSearch, setBookSearch] = useState("");
  const [editBookId, setEditBookId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [ddc, setDdc] = useState("");
  const [catId, setCatId] = useState("");
  const [access, setAccess] = useState("PUBLIC");
  const [targetClasses, setTargetClasses] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUrl, setCoverUrl] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [uploadingBook, setUploadingBook] = useState(false);

  const [physSearch, setPhysSearch] = useState("");
  const [editPhysId, setEditPhysId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState("");
  const [pAuthor, setPAuthor] = useState("");
  const [pDdc, setPDdc] = useState("");
  const [pCatId, setPCatId] = useState("");
  const [pShelf, setPShelf] = useState("");
  const [pStock, setPStock] = useState<number>(1);
  const [pCoverFile, setPCoverFile] = useState<File | null>(null);
  const [pCoverUrl, setPCoverUrl] = useState("");
  const [savingPhys, setSavingPhys] = useState(false);

  const [memberSearch, setMemberSearch] = useState("");
  const [editMemberId, setEditMemberId] = useState<string | null>(null);
  const [mCode, setMCode] = useState("");
  const [mNik, setMNik] = useState("");
  const [mName, setMName] = useState("");
  const [mClass, setMClass] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mBirthDate, setMBirthDate] = useState("");
  const [mGender, setMGender] = useState("");
  const [mAddress, setMAddress] = useState("");
  const [mPass, setMPass] = useState("");
  const [importing, setImporting] = useState(false);

  const [editNewsId, setEditNewsId] = useState<string | null>(null);
  const [nTitle, setNTitle] = useState("");
  const [nDate, setNDate] = useState("");
  const [nSummary, setNSummary] = useState("");
  const [nContent, setNContent] = useState("");
  const [nImageFile, setNImageFile] = useState<File | null>(null);
  const [nImageUrl, setNImageUrl] = useState("");
  const [savingNews, setSavingNews] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("digilib_user");
    if (!saved) { router.push("/login"); return; }
    const user = JSON.parse(saved);
    if (user.userType !== "ADMIN") { router.push("/login"); return; }
    setAdmin(user);
    loadAll();
  }, [router]);

  const loadAll = async () => {
    const [c, b, pb, m, s, l, n] = await Promise.all([
      supabase.from("categories").select("*").order("name"),
      supabase.from("books").select("*, categories(name), book_files(id, storage_path)").order("created_at", { ascending: false }),
      supabase.from("physical_books").select("*, categories(name)").order("created_at", { ascending: false }),
      supabase.from("members").select("*").order("registered_at", { ascending: false }),
      supabase.from("reading_sessions").select("*, members(id, member_code, full_name, class_name), books(id, title)").order("started_at", { ascending: false }),
      supabase.from("member_logins").select("*, members(id, member_code, full_name, class_name)").order("logged_in_at", { ascending: false }),
      supabase.from("news").select("*").order("created_at", { ascending: false }),
    ]);
    if (c.data) {
      setCategories(c.data);
      if (c.data.at(0) && !catId) setCatId(c.data.at(0).id);
      if (c.data.at(0) && !pCatId) setPCatId(c.data.at(0).id);
    }
    if (b.data) setBooks(b.data);
    if (pb.data) setPhysicalBooks(pb.data);
    if (m.data) setMembers(m.data);
    if (s.data) setSessions(s.data);
    if (l.data) setLogins(l.data);
    if (n.data) setNewsList(n.data);
  };

  const formatJamMenit = (sec: number) => {
    const jam = Math.floor(sec / 3600);
    const menit = Math.floor((sec % 3600) / 60);
    const detik = sec % 60;
    return jam > 0 ? `${jam} Jam ${menit} Menit` : menit > 0 ? `${menit} Menit ${detik} Detik` : `${detik} Detik`;
  };

  const filteredSessions = sessions.filter((s) => !monitorDate || s.read_date === monitorDate);
  const filteredLogins = logins.filter((l) => !monitorDate || l.login_date === monitorDate);
  const userSummaryMap = new Map<string, any>();

  const ensureUser = (mObj: any, fallbackId: string) => {
    const mKey = mObj?.id || fallbackId || "unknown";
    if (!userSummaryMap.has(mKey)) {
      userSummaryMap.set(mKey, {
        memberId: mKey,
        memberCode: mObj?.member_code || "-",
        fullName: mObj?.full_name || "Tanpa Nama",
        className: mObj?.class_name || "Umum",
        visitDates: new Set<string>(),
        totalLogins: 0,
        totalReads: 0,
        totalSeconds: 0,
        lastLogin: "-",
        booksMap: new Map<string, any>(),
      });
    }
    return userSummaryMap.get(mKey);
  };

  filteredLogins.forEach((l) => {
    const u = ensureUser(l.members, l.member_id);
    if (l.login_date) u.visitDates.add(l.login_date);
    u.totalLogins += 1;
    const ts = l.logged_in_at || l.login_date || "-";
    if (u.lastLogin === "-" || ts > u.lastLogin) u.lastLogin = ts;
  });

  filteredSessions.forEach((s) => {
    const u = ensureUser(s.members, s.member_id);
    if (s.read_date) u.visitDates.add(s.read_date);
    u.totalReads += 1;
    u.totalSeconds += s.active_duration_seconds || 0;
    const ts = s.started_at || s.read_date || "-";
    if (u.lastLogin === "-" || ts > u.lastLogin) u.lastLogin = ts;

    const bKey = s.books?.id || s.book_id || "book";
    if (!u.booksMap.has(bKey)) {
      u.booksMap.set(bKey, {
        title: s.books?.title || "Bacaan Dihapus",
        readCount: 0,
        durationSeconds: 0,
        lastRead: s.started_at || s.read_date || "-",
      });
    }
    const bk = u.booksMap.get(bKey);
    bk.readCount += 1;
    bk.durationSeconds += s.active_duration_seconds || 0;
    if ((s.started_at || "") > bk.lastRead) bk.lastRead = s.started_at;
  });

  const userSummaries = Array.from(userSummaryMap.values())
    .map((u) => ({ ...u, totalVisits: u.visitDates.size || 1, bookList: Array.from(u.booksMap.values()) }))
    .filter((u) =>
      u.fullName.toLowerCase().includes(monitorSearch.toLowerCase()) ||
      u.memberCode.toLowerCase().includes(monitorSearch.toLowerCase()) ||
      u.className.toLowerCase().includes(monitorSearch.toLowerCase())
    );

  const resetBookForm = () => {
    setEditBookId(null); setTitle(""); setAuthor(""); setDdc("");
    setTargetClasses(""); setCoverUrl(""); setCoverFile(null); setPdfUrl(""); setPdfFile(null);
  };

  const startEditBook = (b: any) => {
    setEditBookId(b.id); setTitle(b.title || ""); setAuthor(b.author || ""); setDdc(b.ddc_number || "");
    setCatId(b.category_id || ""); setAccess(b.access_level || "PUBLIC");
    setTargetClasses(b.target_classes || "");
    setCoverUrl(b.cover_url || ""); setCoverFile(null);
    setPdfUrl(b.book_files?.at(0)?.storage_path || ""); setPdfFile(null);
  };

  const saveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingBook(true);
    try {
      let finalCoverUrl = coverUrl.trim();
      if (coverFile) {
        const covName = `cover_${Date.now()}_${coverFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: covErr } = await supabase.storage.from("ebooks").upload(covName, coverFile);
        if (covErr) { alert("Gagal mengunggah Cover: " + covErr.message); setUploadingBook(false); return; }
        finalCoverUrl = supabase.storage.from("ebooks").getPublicUrl(covName).data.publicUrl;
      }

      let finalPdfUrl = pdfUrl.trim();
      if (pdfFile) {
        const fileName = `${Date.now()}_${pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: upErr } = await supabase.storage.from("ebooks").upload(fileName, pdfFile);
        if (upErr) { alert("Gagal mengunggah PDF: " + upErr.message); setUploadingBook(false); return; }
        finalPdfUrl = supabase.storage.from("ebooks").getPublicUrl(fileName).data.publicUrl;
      }

      const bookPayload = {
        title,
        author,
        ddc_number: ddc,
        category_id: catId || null,
        access_level: access,
        target_classes: targetClasses.trim() || null,
        cover_url: finalCoverUrl || null,
      };

      if (editBookId) {
        const { error } = await supabase.from("books").update(bookPayload).eq("id", editBookId);
        if (!error && finalPdfUrl) await supabase.from("book_files").update({ storage_path: finalPdfUrl }).eq("book_id", editBookId);
        if (error) alert("Gagal: " + error.message); else { alert("Bacaan & cover diperbarui!"); resetBookForm(); loadAll(); }
      } else {
        const { data, error } = await supabase.from("books").insert([bookPayload]).select().single();
        if (!error && data) {
          await supabase.from("book_files").insert([{ book_id: data.id, storage_path: finalPdfUrl || "https://w3.org" }]);
  const deleteBook = async (id: string, bookTitle: string) => {
    if (!confirm(`Hapus bacaan "${bookTitle}"?`)) return;
    await supabase.from("books").delete().eq("id", id);
    if (editBookId === id) resetBookForm();
    loadAll();
  };

  const resetPhysForm = () => {
    setEditPhysId(null); setPTitle(""); setPAuthor(""); setPDdc("");
    setPShelf(""); setPStock(1); setPCoverUrl(""); setPCoverFile(null);
  };

  const startEditPhys = (pb: any) => {
    setEditPhysId(pb.id);
    setPTitle(pb.title || "");
    setPAuthor(pb.author || "");
    setPDdc(pb.ddc_number || "");
    setPCatId(pb.category_id || "");
    setPShelf(pb.shelf_location || "");
    setPStock(pb.stock_count ?? 1);
    setPCoverUrl(pb.cover_url || "");
    setPCoverFile(null);
  };

  const savePhysBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPhys(true);
    try {
      let finalCoverUrl = pCoverUrl.trim();
      if (pCoverFile) {
        const covName = `phys_${Date.now()}_${pCoverFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: covErr } = await supabase.storage.from("ebooks").upload(covName, pCoverFile);
        if (covErr) { alert("Gagal mengunggah Cover Buku Fisik: " + covErr.message); setSavingPhys(false); return; }
        finalCoverUrl = supabase.storage.from("ebooks").getPublicUrl(covName).data.publicUrl;
      }

      const payload = {
        title: pTitle.trim(),
        author: pAuthor.trim(),
        ddc_number: pDdc.trim() || null,
        category_id: pCatId || null,
        shelf_location: pShelf.trim(),
        stock_count: Number(pStock) || 0,
        cover_url: finalCoverUrl || null,
      };

      if (editPhysId) {
        const { error } = await supabase.from("physical_books").update(payload).eq("id", editPhysId);
        if (error) alert("Gagal: " + error.message); else { alert("Data buku fisik diperbarui!"); resetPhysForm(); loadAll(); }
      } else {
        const { error } = await supabase.from("physical_books").insert([payload]);
        if (error) alert("Gagal: " + error.message); else { alert("Buku fisik berhasil ditambahkan!"); resetPhysForm(); loadAll(); }
      }
    } finally { setSavingPhys(false); }
  };

  const deletePhysBook = async (id: string, bookTitle: string) => {
    if (!confirm(`Hapus buku fisik "${bookTitle}"?`)) return;
    await supabase.from("physical_books").delete().eq("id", id);
    if (editPhysId === id) resetPhysForm();
    loadAll();
  };

  const resetMemberForm = () => {
    setEditMemberId(null); setMCode(""); setMNik(""); setMName(""); setMClass("");
    setMEmail(""); setMPhone(""); setMBirthDate(""); setMGender(""); setMAddress(""); setMPass("");
  };

  const startEditMember = (m: any) => {
    setEditMemberId(m.id);
    setMCode(m.member_code || "");
    setMNik(m.NIK || "");
    setMName(m.full_name || "");
    setMClass(m.class_name || "");
    setMEmail(m.email || "");
    setMPhone(m.phone || "");
    setMBirthDate(m.BIRTH_DATE || "");
    setMGender(m.GENDER || "");
    setMAddress(m.ADDRESS || "");
    setMPass(m.password_hash || "");
  };

  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      member_code: mCode.trim(),
      NIK: mNik.trim() || null,
      full_name: mName.trim(),
      class_name: mClass.trim() || null,
      email: mEmail.trim() || null,
      phone: mPhone.trim() || null,
      BIRTH_DATE: mBirthDate || null,
      GENDER: mGender || null,
      ADDRESS: mAddress.trim() || null,
      password_hash: mPass,
    };

    if (editMemberId) {
      const { error } = await supabase.from("members").update(payload).eq("id", editMemberId);
      if (error) alert("Gagal: " + error.message); else { alert("Anggota diperbarui!"); resetMemberForm(); loadAll(); }
    } else {
      const { error } = await supabase.from("members").insert([{
        ...payload,
        member_type: "MEMBER_INTERNAL",
        status: "AKTIF",
      }]);
      if (error) alert("Gagal: " + error.message); else { alert("Anggota didaftarkan!"); resetMemberForm(); loadAll(); }
    }
  };

  const approveMember = async (id: string) => {
    await supabase.from("members").update({ status: "AKTIF" }).eq("id", id);
    loadAll();
  };

  const deleteMember = async (id: string, name: string) => {
    if (!confirm(`Hapus anggota "${name}"?`)) return;
    await supabase.from("members").delete().eq("id", id);
    if (editMemberId === id) resetMemberForm();
    loadAll();
  };

  const resetNewsForm = () => {
    setEditNewsId(null); setNTitle(""); setNDate(""); setNSummary("");
    setNContent(""); setNImageFile(null); setNImageUrl("");
  };

  const startEditNews = (n: any) => {
    setEditNewsId(n.id); setNTitle(n.title || ""); setNDate(n.published_date || "");
    setNSummary(n.summary || ""); setNContent(n.content || "");
    setNImageUrl(n.image_url || ""); setNImageFile(null);
  };

  const saveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNews(true);
    try {
      let finalImgUrl = nImageUrl.trim();
      if (nImageFile) {
        const imgName = `news_${Date.now()}_${nImageFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: upErr } = await supabase.storage.from("ebooks").upload(imgName, nImageFile);
        if (upErr) { alert("Gagal unggah foto berita: " + upErr.message); setSavingNews(false); return; }
        finalImgUrl = supabase.storage.from("ebooks").getPublicUrl(imgName).data.publicUrl;
      }

      const payload = {
        title: nTitle.trim(),
        published_date: nDate.trim() || new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
        summary: nSummary.trim(),
        content: nContent.trim() || nSummary.trim(),
        image_url: finalImgUrl || null,
      };

      if (editNewsId) {
        const { error } = await supabase.from("news").update(payload).eq("id", editNewsId);
        if (error) alert("Gagal: " + error.message); else { alert("Berita diperbarui!"); resetNewsForm(); loadAll(); }
      } else {
        const { error } = await supabase.from("news").insert([payload]);
        if (error) alert("Gagal: " + error.message); else { alert("Berita diterbitkan!"); resetNewsForm(); loadAll(); }
      }
    } finally { setSavingNews(false); }
  };

  const deleteNews = async (id: string, newsTitle: string) => {
    if (!confirm(`Hapus berita "${newsTitle}"?`)) return;
    await supabase.from("news").delete().eq("id", id);
    if (editNewsId === id) resetNewsForm();
    loadAll();
  };

  const downloadTemplateCSV = () => {
    const csv = "NIK,email,password,full_name,phone,BIRTH_DATE,GENDER,ADDRESS,member_code,class_name\n3171012345678901,siti@email.com,siswa123,Siti Rahmawati,081234567890,2008-05-14,Perempuan,Jl. Garuda No. 10 Kemayoran,219395,XI AKL 1";
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" })); a.download = "template_anggota_smkn3.csv"; a.click();
  };

  const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const rows = text.split(/\r?\n/).filter((l) => l.trim() !== "").slice(1).map((line) => {
        const cols = line.split(line.includes(";") ? ";" : ",").map((c) => c.trim().replace(/^"|"$/g, ""));
        return {
          NIK: cols.at(0) || null,
          email: cols.at(1) || null,
          password_hash: cols.at(2) || "smkn3jkt",
          full_name: cols.at(3) || "",
          phone: cols.at(4) || null,
          BIRTH_DATE: cols.at(5) || null,
          GENDER: cols.at(6) || null,
          ADDRESS: cols.at(7) || null,
          member_code: cols.at(8) || "",
          class_name: cols.at(9) || "",
          member_type: "MEMBER_INTERNAL",
          status: "AKTIF",
        };
      }).filter((r) => r.member_code && r.full_name);
      if (rows.length > 0) {
        const { error } = await supabase.from("members").upsert(rows, { onConflict: "member_code" });
        if (error) alert("Gagal impor: " + error.message); else { alert(`Berhasil mengimpor ${rows.length} data!`); loadAll(); }
      }
    } finally { setImporting(false); e.target.value = ""; }
  };

  const exportSessionsCSV = () => {
    if (userSummaries.length === 0) { alert("Belum ada data aktivitas."); return; }
    const header = "ID Anggota,Nama Pembaca,Kelas/Jurusan,Total Kunjungan (Hari),Total Login,Jumlah Bacaan Dibaca,Total Waktu Baca,Terakhir Aktivitas,Rincian Judul Bacaan\n";
    const rows = userSummaries.map((u) => {
      const rincian = u.bookList.length > 0 ? u.bookList.map((b: any) => `${b.title} (${b.readCount}x)`).join("; ") : "Hanya login / cek katalog";
      const waktuTerakhir = u.lastLogin !== "-" ? String(u.lastLogin).replace("T", " ").slice(0, 16) : "-";
      return `"${u.memberCode}","${u.fullName}","${u.className}",${u.totalVisits},${u.totalLogins},${u.totalReads},"${formatJamMenit(u.totalSeconds)}","${waktuTerakhir}","${rincian.replace(/"/g, '""')}"`;
    }).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" })); a.download = `laporan_kunjungan_baca_smkn3_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  const filteredBooks = books.filter((b) =>
    (b.title || "").toLowerCase().includes(bookSearch.toLowerCase()) ||
    (b.author || "").toLowerCase().includes(bookSearch.toLowerCase()) ||
    (b.categories?.name || "").toLowerCase().includes(bookSearch.toLowerCase()) ||
    (b.target_classes || "").toLowerCase().includes(bookSearch.toLowerCase())
  );

  const filteredPhysBooks = physicalBooks.filter((pb) =>
    (pb.title || "").toLowerCase().includes(physSearch.toLowerCase()) ||
    (pb.author || "").toLowerCase().includes(physSearch.toLowerCase()) ||
        (pb.shelf_location || "").toLowerCase().includes(physSearch.toLowerCase()) ||
    (pb.ddc_number || "").toLowerCase().includes(physSearch.toLowerCase()) ||
    (pb.categories?.name || "").toLowerCase().includes(physSearch.toLowerCase())
  );

  const filteredMembers = members.filter((m) =>
    (m.member_code || "").toLowerCase().includes(memberSearch.toLowerCase()) ||
    (m.NIK || "").toLowerCase().includes(memberSearch.toLowerCase()) ||
    (m.full_name || "").toLowerCase().includes(memberSearch.toLowerCase()) ||
    (m.class_name || "").toLowerCase().includes(memberSearch.toLowerCase()) ||
    (m.email || "").toLowerCase().includes(memberSearch.toLowerCase()) ||
    (m.phone || "").toLowerCase().includes(memberSearch.toLowerCase())
  );

  const exportMembersCSV = () => {
    if (filteredMembers.length === 0) { alert("Belum ada data anggota."); return; }
    const header = "NIK,Email,Password,Nama,No Telp,Tanggal Lahir,Jenis Kelamin,Alamat,NIS / ID Anggota,Kelas / Status,Tipe Anggota,Status Akun\n";
    const rows = filteredMembers.map((m) =>
      `"${m.NIK || "-"}","${m.email || "-"}","${m.password_hash || "-"}","${(m.full_name || "").replace(/"/g, '""')}","${m.phone || "-"}","${m.BIRTH_DATE || "-"}","${m.GENDER || "-"}","${(m.ADDRESS || "-").replace(/"/g, '""')}","${m.member_code || ""}","${m.class_name || "-"}","${m.member_type || ""}","${m.status || ""}"`
    ).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" }));
    a.download = `daftar_anggota_smkn3_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };


  if (!admin) return null;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      <header className="bg-[#0f172a] text-white border-b-4 border-amber-500 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-base">Admin Perpustakaan SMKN 3 Jakarta</h1>
          <p className="text-xs text-amber-400">{admin.full_name}</p>
        </div>
        <div className="flex gap-4 text-xs items-center">
          <a href="/" className="hover:underline">Beranda</a>
          <button onClick={() => { localStorage.removeItem("digilib_user"); router.push("/login"); }} className="bg-red-600 px-3 py-1.5 rounded font-bold">Keluar</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Koleksi Digital</p><p className="text-xl font-bold">{books.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Buku Fisik (Rak)</p><p className="text-xl font-bold text-emerald-700">{physicalBooks.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Anggota</p><p className="text-xl font-bold">{members.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Total Sesi Baca</p><p className="text-xl font-bold text-amber-600">{sessions.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Berita Terbit</p><p className="text-xl font-bold text-blue-700">{newsList.length}</p></div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["MONITOR", "BUKU", "FISIK", "ANGGOTA", "BERITA"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-xs font-bold ${tab === t ? "bg-[#0f172a] text-amber-400" : "bg-white border"}`}>
              {t === "MONITOR" ? "Laporan Baca User" : t === "BUKU" ? "Kelola Bacaan Digital" : t === "FISIK" ? "Kelola Buku Fisik (Rak)" : t === "ANGGOTA" ? "Kelola Anggota" : "Kelola Berita"}
            </button>
          ))}
        </div>

        {tab === "MONITOR" && (
          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex flex-wrap justify-between items-center gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-700">Tanggal:</span>
                <input type="date" value={monitorDate} onChange={(e) => setMonitorDate(e.target.value)} className="border bg-white px-2.5 py-1.5 rounded" />
                {monitorDate && <button onClick={() => setMonitorDate("")} className="text-red-600 font-bold underline">Semua</button>}
                <button onClick={exportSessionsCSV} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded">Excel (CSV)</button>
                <button onClick={loadAll} className="bg-blue-700 text-white font-bold px-3 py-1.5 rounded">Segarkan</button>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-600 font-semibold">Search:</span>
                <input type="text" value={monitorSearch} onChange={(e) => setMonitorSearch(e.target.value)} placeholder="Cari nama / ID / kelas..." className="border bg-white px-3 py-1.5 rounded w-52" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 border-b text-slate-700">
                  <tr>
                    <th className="p-3">ID Anggota</th>
                    <th className="p-3">Nama Member</th>
                    <th className="p-3">Kelas / Jurusan</th>
                    <th className="p-3">Total Kunjungan</th>
                    <th className="p-3">Jumlah Bacaan</th>
                    <th className="p-3">Total Waktu</th>
                    <th className="p-3">Terakhir Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {userSummaries.length === 0 ? (
                    <tr><td colSpan={7} className="p-6 text-center text-slate-400">Belum ada data kunjungan atau aktivitas membaca.</td></tr>
                  ) : userSummaries.map((u) => (
                    <tr key={u.memberId} className="hover:bg-slate-50">
                      <td className="p-3 font-bold">{u.memberCode}</td>
                      <td className="p-3 font-semibold text-[#0f172a]">{u.fullName}</td>
                      <td className="p-3">{u.className}</td>
                      <td className="p-3 font-bold text-blue-800">{u.totalVisits} Hari</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold w-5">{u.totalReads}</span>
                          {u.bookList.length > 0 && (
                            <button onClick={() => setDetailUser(u)} className="bg-teal-700 hover:bg-teal-600 text-white px-2.5 py-1 rounded text-[11px] font-bold">Detail</button>
                          )}
                        </div>
                      </td>
                      <td className="p-3 font-bold text-emerald-700">{formatJamMenit(u.totalSeconds)}</td>
                      <td className="p-3 text-slate-600">{u.lastLogin !== "-" ? String(u.lastLogin).replace("T", " ").slice(0, 16) : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {detailUser && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border">
              <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-sm text-[#0f172a]">Bacaan yang dibuka: <span className="text-blue-800">{detailUser.fullName}</span> ({detailUser.memberCode})</h3>
                <button onClick={() => setDetailUser(null)} className="text-slate-400 hover:text-red-600 font-bold text-base">✕</button>
              </div>
              <div className="p-4 overflow-x-auto max-h-[65vh]">
                <table className="w-full text-left text-xs border">
                  <thead className="bg-slate-100 border-b">
                    <tr><th className="p-2.5 border-r">No</th><th className="p-2.5 border-r">Judul Bacaan</th><th className="p-2.5 border-r text-center">Jumlah Baca</th><th className="p-2.5 border-r">Durasi</th><th className="p-2.5">Terakhir Dibaca</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {detailUser.bookList.map((bk: any, idx: number) => (
                      <tr key={idx}>
                        <td className="p-2.5 border-r text-center font-semibold">{idx + 1}</td>
                        <td className="p-2.5 border-r font-bold text-[#0f172a]">{bk.title}</td>
                        <td className="p-2.5 border-r text-center font-bold">{bk.readCount}</td>
                        <td className="p-2.5 border-r text-emerald-700 font-semibold">{formatJamMenit(bk.durationSeconds)}</td>
                        <td className="p-2.5 text-slate-600">{String(bk.lastRead).replace("T", " ").slice(0, 19)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-3 border-t bg-slate-50 flex justify-end">
                <button onClick={() => setDetailUser(null)} className="bg-white border border-slate-300 hover:bg-slate-100 px-4 py-1.5 rounded text-xs font-bold">Tutup</button>
              </div>
            </div>
          </div>
        )}
        {tab === "BUKU" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={saveBook} className="bg-white p-5 rounded-xl border space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-sm">{editBookId ? "Edit Data Bacaan & Cover" : "Tambah & Unggah Bacaan"}</h2>
                {editBookId && <button type="button" onClick={resetBookForm} className="text-red-600 font-bold underline">Batal</button>}
              </div>
              <input required placeholder="Judul Bacaan" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded" />
              <input required placeholder="Penulis / Penyusun" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full border p-2 rounded" />
              <input placeholder="Nomor DDC (misal: 657)" value={ddc} onChange={(e) => setDdc(e.target.value)} className="w-full border p-2 rounded" />
              <select value={catId} onChange={(e) => setCatId(e.target.value)} className="w-full border p-2 rounded">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select value={access} onChange={(e) => setAccess(e.target.value)} className="w-full border p-2 rounded"><option value="PUBLIC">PUBLIC</option><option value="INTERNAL">INTERNAL</option><option value="PRIVATE">PRIVATE</option></select>
              <div className="bg-purple-50 border border-purple-200 p-3 rounded space-y-1">
                <label className="block font-bold text-purple-950">Khusus Kelas / Jurusan (Opsional):</label>
                <input
                  placeholder="Contoh: XI AKL 1, XI AKL 2 (Kosongkan jika untuk semua)"
                  value={targetClasses}
                  onChange={(e) => setTargetClasses(e.target.value)}
                  className="w-full bg-white border border-purple-300 p-2 rounded"
                />
                <p className="text-[10px] text-purple-800">Pisahkan dengan koma jika lebih dari satu kelas. Kosongkan agar terbuka untuk semua siswa.</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 p-3 rounded space-y-1.5">
                <label className="block font-bold text-blue-950">{editBookId ? "Unggah / Ganti Gambar Cover (JPG/PNG):" : "Unggah Gambar Cover (JPG/PNG):"}</label>
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.item(0) || null)} className="w-full text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-blue-900 file:text-white file:font-bold" />
                {coverFile && <p className="text-[11px] text-emerald-700 font-semibold">Cover terpilih: {coverFile.name}</p>}
              </div>
              <div className="bg-amber-50 border border-amber-200 p-3 rounded space-y-1.5">
                <label className="block font-bold text-amber-900">{editBookId ? "Ganti File PDF (opsional):" : "Unggah File PDF dari Komputer:"}</label>
                <input type="file" accept="application/pdf,.pdf" onChange={(e) => setPdfFile(e.target.files?.item(0) || null)} className="w-full text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-[#0f172a] file:text-amber-400 file:font-bold" />
                {pdfFile && <p className="text-[11px] text-emerald-700 font-semibold">PDF terpilih: {pdfFile.name}</p>}
              </div>
              <input placeholder="Atau tempel Link URL PDF (opsional)" value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} className="w-full border p-2 rounded" />
              <button disabled={uploadingBook} className="w-full bg-amber-500 hover:bg-amber-400 text-[#0f172a] font-bold py-2.5 rounded disabled:opacity-50">{uploadingBook ? "Menyimpan..." : editBookId ? "Simpan Perubahan Bacaan" : "+ Simpan & Terbitkan Bacaan"}</button>
            </form>
            <div className="md:col-span-2 min-w-0 bg-white rounded-xl border overflow-hidden flex flex-col">
              <div className="p-3 bg-slate-50 border-b flex items-center gap-2">
                <input type="text" value={bookSearch} onChange={(e) => setBookSearch(e.target.value)} placeholder="Cari judul bacaan, penulis, kategori, atau target kelas..." className="w-full bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs" />
                {bookSearch && <button onClick={() => setBookSearch("")} className="text-xs text-red-600 font-bold px-2">Reset</button>}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b"><tr><th className="p-3">Cover</th><th className="p-3">Judul & Target Kelas</th><th className="p-3">Kategori</th><th className="p-3">Akses</th><th className="p-3">Aksi</th></tr></thead>
                  <tbody className="divide-y">
                    {filteredBooks.length === 0 ? <tr><td colSpan={5} className="p-4 text-center text-slate-400">Bacaan tidak ditemukan.</td></tr> : filteredBooks.map((b) => (
                      <tr key={b.id}>
                        <td className="p-3">{b.cover_url ? <img src={b.cover_url} alt={b.title} className="w-9 h-12 object-cover rounded border" /> : <span className="text-[10px] text-slate-400">Belum ada</span>}</td>
                        <td className="p-3 font-bold">
                          {b.title}
                          <div className="font-normal text-[11px] text-slate-500">{b.author}</div>
                          {b.target_classes && (
                            <span className="inline-block mt-1 bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-[10px] font-bold">
                              Khusus: {b.target_classes}
                            </span>
                          )}
                        </td>
                        <td className="p-3">{b.categories?.name}</td>
                        <td className="p-3 font-bold text-blue-800">{b.access_level}</td>
                        <td className="p-3 flex gap-2"><button onClick={() => startEditBook(b)} className="bg-blue-100 text-blue-800 px-2 py-1 rounded font-bold">Edit</button><button onClick={() => deleteBook(b.id, b.title)} className="bg-red-100 text-red-700 px-2 py-1 rounded font-bold">Hapus</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      <header className="bg-[#0f172a] text-white border-b-4 border-amber-500 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-base">Admin Perpustakaan SMKN 3 Jakarta</h1>
          <p className="text-xs text-amber-400">{admin.full_name}</p>
        </div>
        <div className="flex gap-4 text-xs items-center">
          <a href="/" className="hover:underline">Beranda</a>
          <button onClick={() => { localStorage.removeItem("digilib_user"); router.push("/login"); }} className="bg-red-600 px-3 py-1.5 rounded font-bold">Keluar</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Koleksi Digital</p><p className="text-xl font-bold">{books.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Buku Fisik (Rak)</p><p className="text-xl font-bold text-emerald-700">{physicalBooks.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Anggota</p><p className="text-xl font-bold">{members.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Total Sesi Baca</p><p className="text-xl font-bold text-amber-600">{sessions.length}</p></div>
          <div className="bg-white p-4 rounded-xl border"><p className="text-xs text-slate-500">Berita Terbit</p><p className="text-xl font-bold text-blue-700">{newsList.length}</p></div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["MONITOR", "BUKU", "FISIK", "ANGGOTA", "BERITA"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-xs font-bold ${tab === t ? "bg-[#0f172a] text-amber-400" : "bg-white border"}`}>
              {t === "MONITOR" ? "Laporan Baca User" : t === "BUKU" ? "Kelola Bacaan Digital" : t === "FISIK" ? "Kelola Buku Fisik (Rak)" : t === "ANGGOTA" ? "Kelola Anggota" : "Kelola Berita"}
            </button>
          ))}
        </div>

        {tab === "MONITOR" && (
          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex flex-wrap justify-between items-center gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-700">Tanggal:</span>
                <input type="date" value={monitorDate} onChange={(e) => setMonitorDate(e.target.value)} className="border bg-white px-2.5 py-1.5 rounded" />
                {monitorDate && <button onClick={() => setMonitorDate("")} className="text-red-600 font-bold underline">Semua</button>}
                <button onClick={exportSessionsCSV} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded">Excel (CSV)</button>
                <button onClick={loadAll} className="bg-blue-700 text-white font-bold px-3 py-1.5 rounded">Segarkan</button>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-600 font-semibold">Search:</span>
                <input type="text" value={monitorSearch} onChange={(e) => setMonitorSearch(e.target.value)} placeholder="Cari nama / ID / kelas..." className="border bg-white px-3 py-1.5 rounded w-52" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 border-b text-slate-700">
                  <tr>
                    <th className="p-3">ID Anggota</th>
                    <th className="p-3">Nama Member</th>
                    <th className="p-3">Kelas / Jurusan</th>
                    <th className="p-3">Total Kunjungan</th>
                    <th className="p-3">Jumlah Bacaan</th>
                    <th className="p-3">Total Waktu</th>
                    <th className="p-3">Terakhir Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {userSummaries.length === 0 ? (
                    <tr><td colSpan={7} className="p-6 text-center text-slate-400">Belum ada data kunjungan atau aktivitas membaca.</td></tr>
                  ) : userSummaries.map((u) => (
                    <tr key={u.memberId} className="hover:bg-slate-50">
                      <td className="p-3 font-bold">{u.memberCode}</td>
                      <td className="p-3 font-semibold text-[#0f172a]">{u.fullName}</td>
                      <td className="p-3">{u.className}</td>
                      <td className="p-3 font-bold text-blue-800">{u.totalVisits} Hari</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold w-5">{u.totalReads}</span>
                          {u.bookList.length > 0 && (
                            <button onClick={() => setDetailUser(u)} className="bg-teal-700 hover:bg-teal-600 text-white px-2.5 py-1 rounded text-[11px] font-bold">Detail</button>
                          )}
                        </div>
                      </td>
                      <td className="p-3 font-bold text-emerald-700">{formatJamMenit(u.totalSeconds)}</td>
                      <td className="p-3 text-slate-600">{u.lastLogin !== "-" ? String(u.lastLogin).replace("T", " ").slice(0, 16) : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {detailUser && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border">
              <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-sm text-[#0f172a]">Bacaan yang dibuka: <span className="text-blue-800">{detailUser.fullName}</span> ({detailUser.memberCode})</h3>
                <button onClick={() => setDetailUser(null)} className="text-slate-400 hover:text-red-600 font-bold text-base">✕</button>
              </div>
              <div className="p-4 overflow-x-auto max-h-[65vh]">
                <table className="w-full text-left text-xs border">
                  <thead className="bg-slate-100 border-b">
                    <tr><th className="p-2.5 border-r">No</th><th className="p-2.5 border-r">Judul Bacaan</th><th className="p-2.5 border-r text-center">Jumlah Baca</th><th className="p-2.5 border-r">Durasi</th><th className="p-2.5">Terakhir Dibaca</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {detailUser.bookList.map((bk: any, idx: number) => (
                      <tr key={idx}>
                        <td className="p-2.5 border-r text-center font-semibold">{idx + 1}</td>
                        <td className="p-2.5 border-r font-bold text-[#0f172a]">{bk.title}</td>
                        <td className="p-2.5 border-r text-center font-bold">{bk.readCount}</td>
                        <td className="p-2.5 border-r text-emerald-700 font-semibold">{formatJamMenit(bk.durationSeconds)}</td>
                        <td className="p-2.5 text-slate-600">{String(bk.lastRead).replace("T", " ").slice(0, 19)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-3 border-t bg-slate-50 flex justify-end">
                <button onClick={() => setDetailUser(null)} className="bg-white border border-slate-300 hover:bg-slate-100 px-4 py-1.5 rounded text-xs font-bold">Tutup</button>
              </div>
            </div>
          </div>
        )}
        {tab === "BUKU" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={saveBook} className="bg-white p-5 rounded-xl border space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-sm">{editBookId ? "Edit Data Bacaan & Cover" : "Tambah & Unggah Bacaan"}</h2>
                {editBookId && <button type="button" onClick={resetBookForm} className="text-red-600 font-bold underline">Batal</button>}
              </div>
              <input required placeholder="Judul Bacaan" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded" />
              <input required placeholder="Penulis / Penyusun" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full border p-2 rounded" />
              <input placeholder="Nomor DDC (misal: 657)" value={ddc} onChange={(e) => setDdc(e.target.value)} className="w-full border p-2 rounded" />
              <select value={catId} onChange={(e) => setCatId(e.target.value)} className="w-full border p-2 rounded">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select value={access} onChange={(e) => setAccess(e.target.value)} className="w-full border p-2 rounded"><option value="PUBLIC">PUBLIC</option><option value="INTERNAL">INTERNAL</option><option value="PRIVATE">PRIVATE</option></select>
              <div className="bg-purple-50 border border-purple-200 p-3 rounded space-y-1">
                <label className="block font-bold text-purple-950">Khusus Kelas / Jurusan (Opsional):</label>
                <input
                  placeholder="Contoh: XI AKL 1, XI AKL 2 (Kosongkan jika untuk semua)"
                  value={targetClasses}
                  onChange={(e) => setTargetClasses(e.target.value)}
                  className="w-full bg-white border border-purple-300 p-2 rounded"
                />
                <p className="text-[10px] text-purple-800">Pisahkan dengan koma jika lebih dari satu kelas. Kosongkan agar terbuka untuk semua siswa.</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 p-3 rounded space-y-1.5">
                <label className="block font-bold text-blue-950">{editBookId ? "Unggah / Ganti Gambar Cover (JPG/PNG):" : "Unggah Gambar Cover (JPG/PNG):"}</label>
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.item(0) || null)} className="w-full text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-blue-900 file:text-white file:font-bold" />
                {coverFile && <p className="text-[11px] text-emerald-700 font-semibold">Cover terpilih: {coverFile.name}</p>}
              </div>
              <div className="bg-amber-50 border border-amber-200 p-3 rounded space-y-1.5">
                <label className="block font-bold text-amber-900">{editBookId ? "Ganti File PDF (opsional):" : "Unggah File PDF dari Komputer:"}</label>
                <input type="file" accept="application/pdf,.pdf" onChange={(e) => setPdfFile(e.target.files?.item(0) || null)} className="w-full text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-[#0f172a] file:text-amber-400 file:font-bold" />
                {pdfFile && <p className="text-[11px] text-emerald-700 font-semibold">PDF terpilih: {pdfFile.name}</p>}
              </div>
              <input placeholder="Atau tempel Link URL PDF (opsional)" value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} className="w-full border p-2 rounded" />
              <button disabled={uploadingBook} className="w-full bg-amber-500 hover:bg-amber-400 text-[#0f172a] font-bold py-2.5 rounded disabled:opacity-50">{uploadingBook ? "Menyimpan..." : editBookId ? "Simpan Perubahan Bacaan" : "+ Simpan & Terbitkan Bacaan"}</button>
            </form>
            <div className="md:col-span-2 min-w-0 bg-white rounded-xl border overflow-hidden flex flex-col">
              <div className="p-3 bg-slate-50 border-b flex items-center gap-2">
                <input type="text" value={bookSearch} onChange={(e) => setBookSearch(e.target.value)} placeholder="Cari judul bacaan, penulis, kategori, atau target kelas..." className="w-full bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs" />
                {bookSearch && <button onClick={() => setBookSearch("")} className="text-xs text-red-600 font-bold px-2">Reset</button>}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b"><tr><th className="p-3">Cover</th><th className="p-3">Judul & Target Kelas</th><th className="p-3">Kategori</th><th className="p-3">Akses</th><th className="p-3">Aksi</th></tr></thead>
                  <tbody className="divide-y">
                    {filteredBooks.length === 0 ? <tr><td colSpan={5} className="p-4 text-center text-slate-400">Bacaan tidak ditemukan.</td></tr> : filteredBooks.map((b) => (
                      <tr key={b.id}>
                        <td className="p-3">{b.cover_url ? <img src={b.cover_url} alt={b.title} className="w-9 h-12 object-cover rounded border" /> : <span className="text-[10px] text-slate-400">Belum ada</span>}</td>
                        <td className="p-3 font-bold">
                          {b.title}
                          <div className="font-normal text-[11px] text-slate-500">{b.author}</div>
                          {b.target_classes && (
                            <span className="inline-block mt-1 bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-[10px] font-bold">
                              Khusus: {b.target_classes}
                            </span>
                          )}
                        </td>
                        <td className="p-3">{b.categories?.name}</td>
                        <td className="p-3 font-bold text-blue-800">{b.access_level}</td>
                        <td className="p-3 flex gap-2"><button onClick={() => startEditBook(b)} className="bg-blue-100 text-blue-800 px-2 py-1 rounded font-bold">Edit</button><button onClick={() => deleteBook(b.id, b.title)} className="bg-red-100 text-red-700 px-2 py-1 rounded font-bold">Hapus</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === "FISIK" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={savePhysBook} className="bg-white p-5 rounded-xl border space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-sm">{editPhysId ? "Edit Buku Fisik" : "Tambah Buku Fisik Perpustakaan"}</h2>
                {editPhysId && <button type="button" onClick={resetPhysForm} className="text-red-600 font-bold underline">Batal</button>}
              </div>
              <input required placeholder="Judul Buku Cetak" value={pTitle} onChange={(e) => setPTitle(e.target.value)} className="w-full border p-2 rounded" />
              <input required placeholder="Penulis / Penerbit" value={pAuthor} onChange={(e) => setPAuthor(e.target.value)} className="w-full border p-2 rounded" />
              <input placeholder="Nomor DDC / Klasifikasi (misal: 657)" value={pDdc} onChange={(e) => setPDdc(e.target.value)} className="w-full border p-2 rounded" />
              <select value={pCatId} onChange={(e) => setPCatId(e.target.value)} className="w-full border p-2 rounded">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded space-y-2">
                <div>
                  <label className="block font-bold text-emerald-950 mb-1">Lokasi Rak di Perpustakaan:</label>
                  <input required placeholder="Contoh: Rak B2 - Kejuruan AKL" value={pShelf} onChange={(e) => setPShelf(e.target.value)} className="w-full bg-white border border-emerald-300 p-2 rounded" />
                </div>
                <div>
                  <label className="block font-bold text-emerald-950 mb-1">Jumlah Buku Tersedia (Eksemplar):</label>
                  <input required type="number" min={0} value={pStock} onChange={(e) => setPStock(Number(e.target.value))} className="w-full bg-white border border-emerald-300 p-2 rounded" />
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 p-3 rounded space-y-1.5">
                <label className="block font-bold text-blue-950">{editPhysId ? "Ganti Foto Cover Buku (JPG/PNG):" : "Unggah Foto Cover Buku (JPG/PNG):"}</label>
                <input type="file" accept="image/*" onChange={(e) => setPCoverFile(e.target.files?.item(0) || null)} className="w-full text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-blue-900 file:text-white file:font-bold" />
                {pCoverFile && <p className="text-[11px] text-emerald-700 font-semibold">Cover terpilih: {pCoverFile.name}</p>}
              </div>
              <input placeholder="Atau tempel Link URL Cover (opsional)" value={pCoverUrl} onChange={(e) => setPCoverUrl(e.target.value)} className="w-full border p-2 rounded" />
              <button disabled={savingPhys} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded disabled:opacity-50">{savingPhys ? "Menyimpan..." : editPhysId ? "Simpan Perubahan Buku Fisik" : "+ Simpan Buku Fisik"}</button>
            </form>
            <div className="md:col-span-2 min-w-0 bg-white rounded-xl border overflow-hidden flex flex-col">
              <div className="p-3 bg-slate-50 border-b flex items-center gap-2">
            <div className="md:col-span-2 min-w-0 bg-white rounded-xl border overflow-hidden flex flex-col">
              <div className="p-3 bg-slate-50 border-b flex items-center gap-2">
                <input type="text" value={physSearch} onChange={(e) => setPhysSearch(e.target.value)} placeholder="Cari judul buku fisik, penulis, lokasi rak, atau DDC..." className="w-full bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs" />
                {physSearch && <button onClick={() => setPhysSearch("")} className="text-xs text-red-600 font-bold px-2">Reset</button>}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="p-3">Cover</th>
                      <th className="p-3">Judul & Penulis</th>
                      <th className="p-3">Lokasi Rak</th>
                      <th className="p-3">Jumlah Buku</th>
                      <th className="p-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredPhysBooks.length === 0 ? <tr><td colSpan={5} className="p-6 text-center text-slate-400">Belum ada data buku fisik.</td></tr> : filteredPhysBooks.map((pb) => (
                      <tr key={pb.id}>
                        <td className="p-3">{pb.cover_url ? <img src={pb.cover_url} alt={pb.title} className="w-9 h-12 object-cover rounded border" /> : <span className="text-[10px] text-slate-400">Belum ada</span>}</td>
                        <td className="p-3">
                          <div className="font-bold text-[#0f172a]">{pb.title}</div>
                          <div className="text-[11px] text-slate-500">{pb.author} {pb.ddc_number ? `• DDC ${pb.ddc_number}` : ""}</div>
                          <div className="text-[10px] text-amber-700 font-semibold">{pb.categories?.name || "Umum"}</div>
                        </td>
                        <td className="p-3"><span className="bg-blue-100 text-blue-900 px-2.5 py-1 rounded font-bold">{pb.shelf_location}</span></td>
                        <td className="p-3"><span className={`px-2.5 py-1 rounded font-bold ${pb.stock_count > 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>{pb.stock_count} Eks</span></td>
                        <td className="p-3 flex gap-2"><button onClick={() => startEditPhys(pb)} className="bg-blue-100 text-blue-800 px-2 py-1 rounded font-bold">Edit</button><button onClick={() => deletePhysBook(pb.id, pb.title)} className="bg-red-100 text-red-700 px-2 py-1 rounded font-bold">Hapus</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {tab === "ANGGOTA" && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 p-5 rounded-xl space-y-3 text-xs">
                <h2 className="font-bold text-sm text-blue-950">Impor Massal Excel (CSV)</h2>
                <button type="button" onClick={downloadTemplateCSV} className="w-full bg-white border border-blue-300 text-blue-900 font-bold py-2 rounded">Unduh Contoh Format CSV</button>
                <label className="block w-full text-center bg-[#0f172a] text-amber-400 font-bold py-2 rounded cursor-pointer">{importing ? "Mengimpor..." : "Pilih & Unggah File CSV"}<input type="file" accept=".csv" onChange={handleImportCSV} disabled={importing} className="hidden" /></label>
              </div>
              <form onSubmit={saveMember} className="bg-white p-5 rounded-xl border space-y-2.5 text-xs">
                <div className="flex justify-between items-center"><h2 className="font-bold text-sm">{editMemberId ? "Edit Data Anggota" : "Tambah Satuan"}</h2>{editMemberId && <button type="button" onClick={resetMemberForm} className="text-red-600 font-bold underline">Batal</button>}</div>
                <input required placeholder="ID Anggota / NIS / NIP" value={mCode} onChange={(e) => setMCode(e.target.value)} className="w-full border p-2 rounded" />
                <input maxLength={16} placeholder="NIK (16 Digit)" value={mNik} onChange={(e) => setMNik(e.target.value)} className="w-full border p-2 rounded" />
                <input required placeholder="Nama Lengkap" value={mName} onChange={(e) => setMName(e.target.value)} className="w-full border p-2 rounded" />
                <input placeholder="Kelas / Status (Guru/Tendik)" value={mClass} onChange={(e) => setMClass(e.target.value)} className="w-full border p-2 rounded" />
                <input type="email" placeholder="Alamat Email" value={mEmail} onChange={(e) => setMEmail(e.target.value)} className="w-full border p-2 rounded" />
                <input placeholder="No. Telp / WhatsApp (0812...)" value={mPhone} onChange={(e) => setMPhone(e.target.value)} className="w-full border p-2 rounded" />
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Tanggal Lahir</label>
                  <input type="date" value={mBirthDate} onChange={(e) => setMBirthDate(e.target.value)} className="w-full border p-2 rounded" />
                </div>
                <select value={mGender} onChange={(e) => setMGender(e.target.value)} className="w-full border p-2 rounded">
                  <option value="">Pilih Jenis Kelamin</option>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
                <textarea rows={2} placeholder="Alamat Lengkap" value={mAddress} onChange={(e) => setMAddress(e.target.value)} className="w-full border p-2 rounded" />
                <input required placeholder="Kata Sandi" value={mPass} onChange={(e) => setMPass(e.target.value)} className="w-full border p-2 rounded" />
                <button className="w-full bg-amber-500 text-[#0f172a] font-bold py-2 rounded">{editMemberId ? "Simpan Perubahan Anggota" : "Simpan Anggota"}</button>
              </form>
            </div>
            <div className="md:col-span-2 min-w-0 bg-white rounded-xl border overflow-hidden flex flex-col">
              <div className="p-3 bg-slate-50 border-b flex items-center gap-2">
                <input type="text" value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} placeholder="Cari ID, NIK, nama, kelas, email, atau No. WA..." className="w-full bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs" />
                {memberSearch && <button onClick={() => setMemberSearch("")} className="text-xs text-red-600 font-bold px-2">Reset</button>}
                <button type="button" onClick={exportMembersCSV} className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">Ekspor Excel (CSV)</button>
              </div>
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b whitespace-nowrap">
                    <tr>
                      <th className="p-3">ID / NIS</th>
                      <th className="p-3">Nama</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Aksi</th>
                      <th className="p-3">Kelas</th>
                      <th className="p-3">NIK</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">No. Telp</th>
                      <th className="p-3">Tgl Lahir</th>
                      <th className="p-3">Jenis Kelamin</th>
                      <th className="p-3">Alamat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredMembers.length === 0 ? <tr><td colSpan={11} className="p-4 text-center text-slate-400">Anggota tidak ditemukan.</td></tr> : filteredMembers.map((m) => (
                      <tr key={m.id} className="whitespace-nowrap hover:bg-slate-50">
                        <td className="p-3 font-bold">{m.member_code}</td>
                        <td className="p-3 font-semibold">{m.full_name}</td>
                        <td className="p-3"><span className={`px-2 py-0.5 rounded font-bold text-[10px] ${m.status === "PENDING" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700"}`}>{m.status}</span></td>
                        <td className="p-3 flex gap-1.5">
                          {m.status === "PENDING" && <button onClick={() => approveMember(m.id)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded font-bold">Setujui</button>}
                          <button onClick={() => startEditMember(m)} className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded font-bold">Edit</button>
                          <button onClick={() => deleteMember(m.id, m.full_name)} className="bg-red-100 hover:bg-red-200 text-red-700 px-2 py-1 rounded font-bold">Hapus</button>
                        </td>
                        <td className="p-3">{m.class_name || "-"}</td>
                        <td className="p-3">{m.NIK || "-"}</td>
                        <td className="p-3">{m.email || "-"}</td>
                        <td className="p-3 text-emerald-700 font-medium">{m.phone || "-"}</td>
                        <td className="p-3">{m.BIRTH_DATE || "-"}</td>
                        <td className="p-3">{m.GENDER || "-"}</td>
                        <td className="p-3 max-w-[180px] truncate" title={m.ADDRESS || ""}>{m.ADDRESS || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {tab === "BERITA" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={saveNews} className="bg-white p-5 rounded-xl border space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-sm">{editNewsId ? "Edit Berita" : "Tambah Berita Baru"}</h2>
                {editNewsId && <button type="button" onClick={resetNewsForm} className="text-red-600 font-bold underline">Batal</button>}
              </div>
              <input required placeholder="Judul Berita / Kegiatan" value={nTitle} onChange={(e) => setNTitle(e.target.value)} className="w-full border p-2 rounded" />
              <input placeholder="Tanggal (misal: 5 Desember 2026)" value={nDate} onChange={(e) => setNDate(e.target.value)} className="w-full border p-2 rounded" />
              <textarea required rows={3} placeholder="Ringkasan Singkat (tampil di kartu depan)" value={nSummary} onChange={(e) => setNSummary(e.target.value)} className="w-full border p-2 rounded" />
              <textarea rows={4} placeholder="Isi Berita Lengkap (tampil saat diklik)" value={nContent} onChange={(e) => setNContent(e.target.value)} className="w-full border p-2 rounded" />
              <div className="bg-blue-50 border border-blue-200 p-3 rounded space-y-1.5">
                <label className="block font-bold text-blue-950">{editNewsId ? "Ganti Foto Kegiatan (JPG/PNG):" : "Unggah Foto Kegiatan (JPG/PNG):"}</label>
                <input type="file" accept="image/*" onChange={(e) => setNImageFile(e.target.files?.item(0) || null)} className="w-full text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-blue-900 file:text-white file:font-bold" />
                {nImageFile && <p className="text-[11px] text-emerald-700 font-semibold">Foto terpilih: {nImageFile.name}</p>}
              </div>
              <input placeholder="Atau tempel Link URL Gambar (opsional)" value={nImageUrl} onChange={(e) => setNImageUrl(e.target.value)} className="w-full border p-2 rounded" />
              <button disabled={savingNews} className="w-full bg-amber-500 hover:bg-amber-400 text-[#0f172a] font-bold py-2.5 rounded disabled:opacity-50">{savingNews ? "Menyimpan..." : editNewsId ? "Simpan Perubahan Berita" : "+ Terbitkan Berita"}</button>
            </form>
            <div className="md:col-span-2 min-w-0 bg-white rounded-xl border overflow-hidden">
              <div className="p-3 bg-slate-50 border-b font-bold text-xs">Daftar Berita & Kegiatan Perpustakaan ({newsList.length})</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b"><tr><th className="p-3">Foto</th><th className="p-3">Judul & Ringkasan</th><th className="p-3">Tanggal</th><th className="p-3">Aksi</th></tr></thead>
                  <tbody className="divide-y">
                    {newsList.length === 0 ? <tr><td colSpan={4} className="p-4 text-center text-slate-400">Belum ada berita.</td></tr> : newsList.map((n) => (
                      <tr key={n.id}>
                        <td className="p-3">{n.image_url ? <img src={n.image_url} alt={n.title} className="w-14 h-10 object-cover rounded border" /> : <span className="text-[10px] text-slate-400">Tanpa foto</span>}</td>
                        <td className="p-3"><div className="font-bold">{n.title}</div><div className="text-[11px] text-slate-500 line-clamp-2">{n.summary}</div></td>
                        <td className="p-3 whitespace-nowrap">{n.published_date}</td>
                        <td className="p-3 flex gap-2"><button onClick={() => startEditNews(n)} className="bg-blue-100 text-blue-800 px-2 py-1 rounded font-bold">Edit</button><button onClick={() => deleteNews(n.id, n.title)} className="bg-red-100 text-red-700 px-2 py-1 rounded font-bold">Hapus</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
