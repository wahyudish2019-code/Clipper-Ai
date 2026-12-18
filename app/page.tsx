"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type Workspace = { id: string; name: string };
type Source = { id: string; title: string; channel_name: string | null; video_url: string | null; rights_status: string; status: string; created_at: string };
type Clip = { id: string; title: string | null; start_seconds: number; end_seconds: number; status: string; rights_approved: boolean; source_videos?: { title: string } | null };

const tabs = [{id:"overview",label:"Ringkasan"},{id:"sources",label:"Sumber video"},{id:"clips",label:"Clip & analisis"},{id:"approval",label:"Persetujuan"},{id:"calendar",label:"Kalender konten"}];

export default function Home() {
  const [user,setUser] = useState<User|null>(null);
  const [workspace,setWorkspace] = useState<Workspace|null>(null);
  const [sources,setSources] = useState<Source[]>([]);
  const [clips,setClips] = useState<Clip[]>([]);
  const [tab,setTab] = useState("overview");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [authMode,setAuthMode] = useState<"signin"|"signup">("signin");
  const [sourceUrl,setSourceUrl] = useState("");
  const [sourceTitle,setSourceTitle] = useState("");
  const [rightsNote,setRightsNote] = useState("");
  const [rightsApproved,setRightsApproved] = useState(false);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("Menghubungkan ke Supabase...");
  const [loading,setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) { setNotice("Konfigurasi Supabase belum tersedia. Isi environment Vercel terlebih dahulu."); setLoading(false); return; }
    supabase.auth.getSession().then(({data}) => { setUser(data.session?.user ?? null); setLoading(false); });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  },[]);

  useEffect(() => { if (user) void loadWorkspace(); else { setWorkspace(null); setSources([]); setClips([]); } },[user]);

  async function loadWorkspace() {
    if (!supabase || !user) return;
    setLoading(true);
    const {data:membership,error:memberError} = await supabase.from("workspace_members").select("workspace_id,role").eq("user_id",user.id).limit(1).maybeSingle();
    if (memberError || !membership) { setNotice(memberError?.message ?? "Akun ini belum terdaftar sebagai anggota workspace. Minta owner menambahkan akses."); setLoading(false); return; }
    const {data:ws,error:wsError} = await supabase.from("workspaces").select("id,name").eq("id",membership.workspace_id).maybeSingle();
    if (wsError || !ws) { setNotice(wsError?.message ?? "Workspace tidak ditemukan atau akses ditolak."); setLoading(false); return; }
    setWorkspace(ws);
    const [sourceResult,clipResult] = await Promise.all([
      supabase.from("source_videos").select("id,title,channel_name,video_url,rights_status,status,created_at").eq("workspace_id",ws.id).order("created_at",{ascending:false}),
      supabase.from("clips").select("id,title,start_seconds,end_seconds,status,rights_approved,source_videos(title)").eq("workspace_id",ws.id).order("created_at",{ascending:false})
    ]);
    if (sourceResult.error) setNotice("Gagal memuat sumber: "+sourceResult.error.message);
    else setSources((sourceResult.data ?? []) as Source[]);
    if (clipResult.error) setNotice("Gagal memuat clip: "+clipResult.error.message);
    else setClips((clipResult.data ?? []) as Clip[]);
    if (!sourceResult.error && !clipResult.error) setNotice("Terhubung ke Supabase. Data berikut berasal dari database workspace.");
    setLoading(false);
  }

  async function handleAuth(e:FormEvent) {
    e.preventDefault(); if (!supabase) return;
    setBusy(true); setNotice("Memproses autentikasi...");
    const result = authMode === "signin"
      ? await supabase.auth.signInWithPassword({email,password})
      : await supabase.auth.signUp({email,password});
    setBusy(false);
    if (result.error) setNotice(result.error.message);
    else if (authMode === "signup" && !result.data.session) setNotice("Akun dibuat. Periksa email untuk konfirmasi, lalu masuk.");
    else setNotice("Autentikasi berhasil. Memuat workspace...");
  }

  async function addSource(e:FormEvent) {
    e.preventDefault();
    if (!supabase || !workspace) return;
    let parsed:URL; try { parsed = new URL(sourceUrl); } catch { setNotice("URL tidak valid."); return; }
    if (!["youtube.com","www.youtube.com","youtu.be","m.youtube.com"].includes(parsed.hostname)) { setNotice("Masukkan URL YouTube yang valid."); return; }
    if (!sourceTitle.trim()) { setNotice("Judul sumber wajib diisi."); return; }
    setBusy(true);
    const {error} = await supabase.from("source_videos").insert({
      workspace_id:workspace.id, platform:"youtube", title:sourceTitle.trim(), video_url:sourceUrl.trim(), source_url:sourceUrl.trim(),
      rights_status:rightsApproved ? "authorized" : "unverified", rights_notes:rightsNote.trim() || null,
      status:"queued", created_by:user?.id ?? null
    });
    setBusy(false);
    if (error) setNotice("Sumber gagal disimpan: "+error.message);
    else { setSourceTitle(""); setSourceUrl(""); setRightsNote(""); setRightsApproved(false); setNotice("Sumber berhasil disimpan ke database."); await loadWorkspace(); }
  }

  async function reviewClip(id:string,status:"approved"|"rejected") {
    if (!supabase || !workspace) return;
    setBusy(true);
    const {error} = await supabase.from("clips").update({status,updated_at:new Date().toISOString()}).eq("id",id).eq("workspace_id",workspace.id);
    setBusy(false);
    if (error) setNotice("Perubahan gagal: "+error.message);
    else { setNotice(status === "approved" ? "Clip disetujui. Belum dijadwalkan atau dipublikasikan." : "Clip ditolak."); await loadWorkspace(); }
  }

  async function signOut() { if (supabase) await supabase.auth.signOut(); }

  const pending = useMemo(()=>clips.filter(c=>c.status==="pending"||c.status==="draft"||c.status==="awaiting_approval"),[clips]);
  if (!isSupabaseConfigured) return <main className="auth-shell"><div className="auth-card"><Brand/><h1>Konfigurasi belum lengkap</h1><p>Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di environment Vercel, lalu deploy ulang.</p></div></main>;
  if (!user) return <main className="auth-shell"><form className="auth-card" onSubmit={handleAuth}><Brand/><div className="eyebrow">SECURE WORKSPACE</div><h1>{authMode==="signin"?"Masuk ke workspace":"Buat akun"}</h1><p>Gunakan akun yang terdaftar sebagai anggota Deep Talk Creator Workspace.</p><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="nama@email.com"/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} placeholder="Minimal 8 karakter"/><button className="primary-button wide" disabled={busy}>{busy?"Memproses...":authMode==="signin"?"Masuk":"Daftar akun"}</button><button type="button" className="text-button centered" onClick={()=>setAuthMode(authMode==="signin"?"signup":"signin")}>{authMode==="signin"?"Belum punya akun? Daftar":"Sudah punya akun? Masuk"}</button><div className="notice">{notice}</div><small>Pendaftaran tidak otomatis memberi akses workspace. Owner tetap harus mengundang/menambahkan anggota.</small></form></main>;

  return <main className="shell">
    <aside className="sidebar"><Brand/><div className="workspace-label">WORKSPACE</div><nav>{tabs.map(t=><button key={t.id} className={tab===t.id?"nav-item active":"nav-item"} onClick={()=>setTab(t.id)}>{t.label}{t.id==="approval"&&<i>{pending.length}</i>}</button>)}</nav><div className="sidebar-bottom"><div className="workspace-card"><span className="status-dot"/><div><b>Workspace aktif</b><small>{workspace?.name ?? "Memuat..."}</small></div></div><div className="user-row"><div className="avatar">DT</div><div><b>{user.email}</b><small>Anggota workspace</small></div><button className="logout" onClick={signOut}>Keluar</button></div></div></aside>
    <section className="main-area"><header className="topbar"><div className="crumb">Deep Talk Society <span>/</span> {tabs.find(t=>t.id===tab)?.label}</div><div className="top-actions"><span className="live-pill">● LIVE DATABASE</span></div></header><div className="content">
      <div className="page-heading"><div><div className="eyebrow">CONTENT OPERATIONS</div><h1>{tab==="overview"?"Ruang kendali konten":tabs.find(t=>t.id===tab)?.label}</h1><p>Data workspace tersimpan di Supabase. Publikasi tetap membutuhkan persetujuan manusia.</p></div><button className="primary-button" onClick={()=>setTab("sources")}>＋ Tambah sumber</button></div>
      <div className="notice"><span>i</span>{loading?"Memuat data...":notice}</div>
      {!workspace ? <section className="panel empty-state"><b>Workspace belum dapat diakses</b><p>{notice}</p></section> : <>
      {tab==="overview"&&<><section className="stats-grid"><Stat label="Sumber video" value={sources.length}/><Stat label="Clip tersimpan" value={clips.length}/><Stat label="Menunggu persetujuan" value={pending.length}/><Stat label="Disetujui" value={clips.filter(c=>c.status==="approved").length}/></section><section className="two-col"><div className="panel"><div className="panel-head"><div><h2>Sumber terbaru</h2><p>Data aktual dari database.</p></div><button className="text-button" onClick={()=>setTab("sources")}>Lihat semua →</button></div><SourceList sources={sources.slice(0,5)}/></div><div className="panel"><div className="panel-head"><div><h2>Antrean persetujuan</h2><p>Periksa status sebelum penjadwalan.</p></div></div><ClipList clips={pending.slice(0,5)} review={reviewClip} busy={busy}/></div></section></>}
      {tab==="sources"&&<section className="panel"><div className="panel-head"><div><h2>Tambahkan sumber video</h2><p>Masukkan video milik sendiri atau yang sudah mendapat izin.</p></div></div><form onSubmit={addSource} className="source-form vertical"><label>Judul video<input value={sourceTitle} onChange={e=>setSourceTitle(e.target.value)} required placeholder="Judul video"/></label><label>URL YouTube<input type="url" value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)} required placeholder="https://youtube.com/watch?v=..."/></label><label>Catatan hak penggunaan<input value={rightsNote} onChange={e=>setRightsNote(e.target.value)} placeholder="Contoh: video milik sendiri / izin tertulis"/></label><label className="check"><input type="checkbox" checked={rightsApproved} onChange={e=>setRightsApproved(e.target.checked)}/> Saya menyatakan memiliki hak/izin untuk memproses sumber ini.</label><button className="primary-button" disabled={busy}>Simpan ke Supabase</button></form><div className="panel-head list-heading"><div><h2>Sumber tersimpan ({sources.length})</h2></div></div><SourceList sources={sources}/></section>}
      {tab==="clips"&&<section className="panel"><div className="panel-head"><div><h2>Clip tersimpan</h2><p>Clip hasil analisis yang tercatat di database.</p></div></div><ClipList clips={clips} review={reviewClip} busy={busy}/></section>}
      {tab==="approval"&&<section className="panel"><div className="panel-head"><div><h2>Antrean persetujuan</h2><p>Setujui atau tolak clip. Persetujuan tidak memicu publikasi otomatis.</p></div></div><ClipList clips={pending} review={reviewClip} busy={busy}/></section>}
      {tab==="calendar"&&<section className="panel empty-state"><b>Kalender konten belum diaktifkan</b><p>Penjadwalan akan diaktifkan setelah alur persetujuan, akun sosial, dan izin publikasi selesai diuji.</p></section>}
      </>}
      <footer>DEEP TALK CLIPPER OS <span>•</span> SUPABASE CONNECTED <span>•</span> HUMAN APPROVAL REQUIRED</footer>
    </div></section>
  </main>;
}

function Brand(){return <div className="brand"><div className="brand-mark">DT</div><div><strong>DEEP TALK</strong><span>CLIPPER OS</span></div></div>}
function Stat({label,value}:{label:string;value:number}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">▤</div></div><strong>{value}</strong><small>Data database</small></div>}
function SourceList({sources}:{sources:Source[]}){if(!sources.length)return <div className="empty-state compact"><b>Belum ada sumber video</b><p>Tambahkan tautan video yang boleh Anda proses.</p></div>;return <div className="clip-list">{sources.map(s=><div className="clip-row" key={s.id}><div className="play">▶</div><div className="clip-info"><b>{s.title}</b><small>{s.channel_name||s.video_url||"Sumber YouTube"} · {new Date(s.created_at).toLocaleDateString("id-ID")}</small></div><span className={["authorized","licensed","public_domain"].includes(s.rights_status)?"status approved":"status pending"}>{["authorized","licensed","public_domain"].includes(s.rights_status)?"Hak dikonfirmasi":"Hak belum diverifikasi"}</span></div>)}</div>}
function ClipList({clips,review,busy}:{clips:Clip[];review:(id:string,status:"approved"|"rejected")=>void;busy:boolean}){if(!clips.length)return <div className="empty-state compact"><b>Belum ada clip</b><p>Clip akan tampil setelah proses analisis berhasil dibuat.</p></div>;return <div className="clip-list">{clips.map(c=><div className="clip-row" key={c.id}><div className="play">▶</div><div className="clip-info"><b>{c.title||"Clip tanpa judul"}</b><small>{c.source_videos?.title||"Sumber video"} · {Number(c.start_seconds).toFixed(0)}s–{Number(c.end_seconds).toFixed(0)}s</small></div><span className={c.status==="approved"?"status approved":c.status==="rejected"?"status rejected":"status pending"}>{c.status}</span>{c.status!=="approved"&&c.status!=="rejected"&&<div className="review-actions"><button disabled={busy||!c.rights_approved} title={!c.rights_approved?"Hak penggunaan clip belum dikonfirmasi":"Setujui"} onClick={()=>review(c.id,"approved")}>✓</button><button disabled={busy} title="Tolak" onClick={()=>review(c.id,"rejected")}>×</button></div>}</div>)}</div>}
