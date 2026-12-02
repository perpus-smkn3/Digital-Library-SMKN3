"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);
  const [tab, setTab] = useState<"MONITOR" | "BUKU" | "ANGGOTA">("MONITOR");
  const [books, setBooks] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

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
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUrl, setCoverUrl] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [uploadingBook, setUploadingBook] = useState(false);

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

  useEffect(() => {
    const saved = localStorage.getItem("digilib_user");
    if (!saved) { router.push("/login"); return; }
    const user = JSON.parse(saved);
    if (user.userType !== "ADMIN") { router.push("/login"); return; }
    setAdmin(user);
    loadAll();
  }, [router]);

  const loadAll = async () => {
    const [c, b, m, s] = await Promise.all([
      supabase.from("categories").select("*").order("name"),
      supabase.from("books").select("*, categories(name), book_files(id, storage_path)").order("created_at", { ascending: false }),
      supabase.from("members").select("*").order("registered_at", { ascending: false }),
      supabase.from("reading_sessions").select("*, members(id, member_code, full_name, class_name), books(id, title)").order("started_at", { ascending: false }),
    ]);
    if (c.data) { setCategories(c.data); if (c.data.at(0) && !catId) setCatId(c.data.at(0).id); }
    if (b.data) setBooks(b.data);
    if (m.data) setMembers(m.data);
    if (s.data) setSessions(s.data);
  };

  const formatJamMenit = (sec: number) => {
    const jam = Math.floor(sec / 3600);
    const menit = Math.floor((sec % 3600) / 60);
    const detik = sec % 60;
    return jam > 0 ? `${jam} Jam ${menit} Menit` : menit > 0 ? `${menit} Menit ${detik} Detik` : `${detik} Detik`;
  };

  const filteredSessions = sessions.filter((s) => !monitorDate || s.read_date === monitorDate);
  const userSummaryMap = new Map<string, any>();
  filteredSessions.forEach((s) => {
    const mKey = s.members?.id || s.member_id || "unknown";
    if (!userSummaryMap.has(mKey)) {
      userSummaryMap.set(mKey, {
        memberId: mKey,
        memberCode: s.members?.member_code || "-",
        fullName: s.members?.full_name || "Tanpa Nama",
        className: s.members?.class_name || "Umum",
        visitDates: new Set<string>(),
        totalReads: 0,
        totalSeconds: 0,
        booksMap: new Map<string, any>(),
      });
    }
    const u = userSummaryMap.get(mKey);
    if (s.read_date) u.visitDates.add(s.read_date);
    u.totalReads += 1;
    u.totalSeconds += s.active_duration_seconds || 0;

    const bKey = s.books?.id || s.book_id || "book";
    if (!u.booksMap.has(bKey)) {
      u.booksMap.set(bKey, {
        title: s.books?.title || "Buku Dihapus",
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
    setCoverUrl(""); setCoverFile(null); setPdfUrl(""); setPdfFile(null);
  };

  const startEditBook = (b: any) => {
    setEditBookId(b.id); setTitle(b.title || ""); setAuthor(b.author || ""); setDdc(b.ddc_number || "");
    setCatId(b.category_id || ""); setAccess(b.access_level || "PUBLIC");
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

      if (editBookId) {
        const { error } = await supabase.from("books").update({
          title, author, ddc_number: ddc, category_id: catId || null, access_level: access,
          cover_url: finalCoverUrl || null,
        }).eq("id", editBookId);
        if (!error && finalPdfUrl) await supabase.from("book_files").update({ storage_path: finalPdfUrl }).eq("book_id", editBookId);
        if (error) alert("Gagal: " + error.message); else { alert("Buku & cover diperbarui!"); resetBookForm(); loadAll(); }
      } else {
        const { data, error } = await supabase.from("books").insert([{
          title, author, ddc_number: ddc, category_id: catId || null, access_level: access,
          cover_url: finalCoverUrl || null,
        }]).select().single();
        if (!error && data) {
          await supabase.from("book_files").insert([{ book_id: data.id, storage_path: finalPdfUrl || "https://w3.org" }]);
          alert("Buku & cover berhasil disimpan!"); resetBookForm(); loadAll();
        } else alert("Gagal: " + error?.message);
      }
    } finally { setUploadingBook(false); }
  };

  const deleteBook = async (id: string, bookTitle: string) => {
    if (!confirm(`Hapus buku "${bookTitle}"?`)) return;
    await supabase.from("books").delete().eq("id", id);
    if (editBookId === id) resetBookForm();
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

  const downloadTemplateCSV = () => {
