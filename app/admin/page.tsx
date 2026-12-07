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
