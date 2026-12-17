"use client";

import { useMemo, useState } from "react";

type Clip = { id: number; title: string; source: string; duration: string; score: number; status: "Menunggu" | "Disetujui" | "Ditolak" };

const starterClips: Clip[] = [
  { id: 1, title: "Kenapa keputusan besar sering terasa menakutkan?", source: "Contoh data demo · Deep Talk Society", duration: "00:48", score: 94, status: "Menunggu" },
  { id: 2, title: "Disiplin mengalahkan motivasi", source: "Contoh data demo · Wawancara", duration: "00:36", score: 89, status: "Menunggu" },
  { id: 3, title: "Cara berpikir saat menghadapi kegagalan", source: "Contoh data demo · Podcast", duration: "01:02", score: 86, status: "Disetujui" },
];

const trends = [
  { category: "Podcast & bisnis", title: "Obrolan mendalam tentang keputusan dan risiko", signal: "Potensi topik", note: "Contoh ide riset, bukan tren real-time" },
  { category: "Psikologi populer", title: "Kebiasaan kecil yang mengubah cara berpikir", signal: "Potensi topik", note: "Contoh ide riset, bukan tren real-time" },
  { category: "Karier & produktivitas", title: "Pelajaran dari kegagalan profesional", signal: "Potensi topik", note: "Contoh ide riset, bukan tren real-time" },
];

export default function Home() {
  const [clips, setClips] = useState(starterClips);
  const [query, setQuery] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [notice, setNotice] = useState("Mode demo aktif. Hubungkan API dan database untuk memakai data produksi.");
  const [tab, setTab] = useState("overview");
  const [busy, setBusy] = useState(false);

  const pending = useMemo(() => clips.filter((clip) => clip.status === "Menunggu").length, [clips]);
  const filtered = useMemo(() => clips.filter((clip) => clip.title.toLowerCase().includes(query.toLowerCase())), [clips, query]);

  function review(id: number, status: "Disetujui" | "Ditolak") {
    setClips((items) => items.map((clip) => clip.id === id ? { ...clip, status } : clip));
    setNotice(status === "Disetujui" ? "Clip disetujui dalam sesi demo. Belum dipublikasikan." : "Clip ditolak dalam sesi demo.");
  }

  function addSource() {
    if (!sourceUrl.trim()) {
      setNotice("Masukkan URL sumber terlebih dahulu.");
      return;
    }
    setNotice("URL diterima di tampilan demo. Penyimpanan ke Supabase dan analisis video belum diaktifkan.");
    setSourceUrl("");
  }

  async function runResearch() {
    setBusy(true);
    setNotice("Pencarian tren real-time belum aktif. Integrasi YouTube Data API perlu dikonfigurasi.");
    await new Promise((resolve) => setTimeout(resolve, 500));
    setBusy(false);
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">DT</div><div><strong>DEEP TALK</strong><span>CLIPPER OS</span></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          <button className={tab === "overview" ? "nav-item active" : "nav-item"} onClick={() => setTab("overview")}><span>▦</span> Ringkasan</button>
          <button className={tab === "sources" ? "nav-item active" : "nav-item"} onClick={() => setTab("sources")}><span>◉</span> Sumber video</button>
          <button className={tab === "clips" ? "nav-item active" : "nav-item"} onClick={() => setTab("clips")}><span>▤</span> Clip & analisis</button>
          <button className={tab === "approval" ? "nav-item active" : "nav-item"} onClick={() => setTab("approval")}><span>✓</span> Persetujuan <i>{pending}</i></button>
          <button className={tab === "calendar" ? "nav-item active" : "nav-item"} onClick={() => setTab("calendar")}><span>▦</span> Kalender konten</button>
        </nav>
        <div className="sidebar-bottom"><div className="workspace-card"><span className="status-dot" /> <div><b>Workspace aktif</b><small>Deep Talk Society</small></div></div><div className="user-row"><div className="avatar">DS</div><div><b>Admin</b><small>Owner workspace</small></div><span className="more">•••</span></div></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="crumb">Deep Talk Society <span>/</span> {tab === "overview" ? "Ringkasan" : tab === "sources" ? "Sumber video" : tab === "clips" ? "Clip & analisis" : tab === "approval" ? "Persetujuan" : "Kalender konten"}</div><div className="top-actions"><span className="demo-pill">● DEMO MODE</span><button className="icon-button" aria-label="Notifikasi">♧</button><div className="avatar small">DS</div></div></header>
        <div className="content">
          <div className="page-heading"><div><div className="eyebrow">CONTENT OPERATIONS</div><h1>{tab === "overview" ? "Ruang kendali konten" : tab === "sources" ? "Sumber video" : tab === "clips" ? "Clip & analisis" : tab === "approval" ? "Persetujuan konten" : "Kalender konten"}</h1><p>Temukan momen kuat, siapkan konten, lalu terbitkan setelah persetujuan.</p></div><button className="primary-button" onClick={() => setTab("sources")}>＋ Tambah sumber</button></div>

          <div className="notice"><span>i</span>{notice}</div>

          {tab === "overview" && <>
            <section className="stats-grid">
              <Stat label="Sumber video" value="12" change="Demo data" icon="◉" />
              <Stat label="Clip terdeteksi" value={String(clips.length)} change="Sesi ini" icon="▤" />
              <Stat label="Menunggu persetujuan" value={String(pending)} change="Perlu ditinjau" icon="◷" />
              <Stat label="Siap dijadwalkan" value={String(clips.filter(c => c.status === "Disetujui").length)} change="Belum dipublikasikan" icon="✓" />
            </section>
            <section className="two-col">
              <div className="panel"><div className="panel-head"><div><h2>Antrean persetujuan</h2><p>Tinjau hasil sebelum masuk kalender.</p></div><button className="text-button" onClick={() => setTab("approval")}>Lihat semua →</button></div><ClipList clips={clips.filter(c => c.status === "Menunggu").slice(0, 3)} review={review} /></div>
              <div className="panel"><div className="panel-head"><div><h2>Riset topik</h2><p>Inspirasi untuk pencarian berikutnya.</p></div><span className="soft-tag">IDE DEMO</span></div><div className="trend-list">{trends.map((trend) => <div className="trend" key={trend.title}><div className="trend-icon">↗</div><div><small>{trend.category}</small><b>{trend.title}</b><p>{trend.note}</p></div></div>)}</div><button className="secondary-button full" onClick={runResearch} disabled={busy}>{busy ? "Menyiapkan..." : "Cari tren real-time"} <span>→</span></button></div>
            </section>
          </>}

          {tab === "sources" && <section className="panel source-panel"><div className="panel-head"><div><h2>Tambahkan sumber video</h2><p>Masukkan tautan video yang Anda miliki atau punya izin untuk diproses.</p></div><span className="soft-tag">INPUT SUMBER</span></div><label className="field-label" htmlFor="source">URL YouTube</label><div className="source-form"><input id="source" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /><button className="primary-button" onClick={addSource}>Simpan sumber</button></div><p className="field-help">Saat ini formulir berjalan dalam mode demo. Koneksi database dan pemrosesan video belum aktif.</p><div className="empty-state"><div className="empty-icon">◉</div><b>Belum ada sumber produksi</b><p>Setelah Supabase dan YouTube API terhubung, sumber video akan muncul di sini.</p></div></section>}

          {tab === "clips" && <section className="panel"><div className="panel-head"><div><h2>Daftar clip</h2><p>Clip contoh untuk menguji alur kerja dan persetujuan.</p></div><input className="search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari clip..." /></div><ClipList clips={filtered} review={review} showAll /></section>}

          {tab === "approval" && <section className="panel"><div className="panel-head"><div><h2>Perlu persetujuan</h2><p>Konten tidak akan dipublikasikan otomatis.</p></div><span className="soft-tag">{pending} MENUNGGU</span></div><ClipList clips={clips.filter(c => c.status === "Menunggu")} review={review} showAll /></section>}

          {tab === "calendar" && <section className="panel"><div className="empty-state"><div className="empty-icon">▦</div><b>Kalender belum terisi</b><p>Clip yang disetujui dapat dijadwalkan setelah integrasi platform sosial diaktifkan.</p><span className="soft-tag">FITUR BERIKUTNYA</span></div></section>}

          <footer>DEEP TALK CLIPPER OS <span>•</span> MVP 0.1.0 <span>•</span> Semua data pada layar ini adalah data demo.</footer>
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value, change, icon }: { label: string; value: string; change: string; icon: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><strong>{value}</strong><small>{change}</small></div>;
}

function ClipList({ clips, review, showAll = false }: { clips: Clip[]; review: (id: number, status: "Disetujui" | "Ditolak") => void; showAll?: boolean }) {
  if (!clips.length) return <div className="empty-state compact"><b>Tidak ada clip di antrean ini</b><p>Semua item sudah ditinjau.</p></div>;
  return <div className="clip-list">{clips.map((clip) => <div className="clip-row" key={clip.id}><div className="play">▶</div><div className="clip-info"><b>{clip.title}</b><small>{clip.source} · {clip.duration}</small></div><div className="score"><b>{clip.score}</b><small>SKOR</small></div><span className={clip.status === "Disetujui" ? "status approved" : clip.status === "Ditolak" ? "status rejected" : "status pending"}>{clip.status}</span>{clip.status === "Menunggu" && <div className="review-actions"><button title="Setujui" onClick={() => review(clip.id, "Disetujui")}>✓</button><button title="Tolak" onClick={() => review(clip.id, "Ditolak")}>×</button></div>}{showAll && clip.status !== "Menunggu" && <span className="reviewed-label">Ditinjau</span>}</div>)}</div>;
}