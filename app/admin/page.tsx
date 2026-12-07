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
