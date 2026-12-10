# Deep Audit UI/UX & Flow QA â€” Laman Admin CMS (`Gading Admin`)

> **Lingkup Audit:** `/admintgadink/dashboard` (`Ringkasan`), `/admintgadink/dashboard/works` (`Portofolio` + `WorkEditor`), `/admintgadink/dashboard/site` (`Konten Website & CV`), `/admintgadink/dashboard/editor/[target]` (`GrapesJS Visual Editor`), `/admintgadink/dashboard/settings` (`Pengaturan AI`), serta Mobile Admin (`390Ã—844`).  
> **Metode:** Audit Arsitektur Informasi (IA) & Flow State + Inspeksi Kode & CSS Admin + Live Walkthrough Terautentikasi (Read-Only, `1440Ã—900` & `390Ã—844`) + Evaluasi Heuristik Nielsen & Krug.

---

## 1. Kenapa UI Admin Terasa Membingungkan? (5 Akar Masalah Utama)

Perasaan Anda **100% akurat**. Secara fungsional CMS ini sebenarnya sangat canggih (punya *compare-and-swap revision*, soft-delete 72 jam, live preview, AI assistant, dan GrapesJS). Namun justru karena evolusi fitur yang bertahap, terbentuk **5 konflik mental model** yang membuat pengguna terus menebak *"saya sedang di mana, edit di sini atau di sana, dan ini sudah tersimpan belum?"*:

```mermaid
flowchart TD
    U["Admin ingin edit konten"] --> Q1{"Edit Homepage\natau Studi Kasus?"}
    Q1 -->|Homepage| S1["Konten Website & CV\n(Panel kanan kosong)"]
    Q1 -->|Homepage| S2["Tombol 'Edit layout â†—'\n(GrapesJS full-screen)"]
    Q1 -->|Studi Kasus| W1["Tab 2 'Studi kasus'\n(Cuma Problem/Approach/Result)"]
    Q1 -->|Studi Kasus| W2["Tab 3 'Galeri & link'\n(6 accordion bertingkat:\nCerita, Video, Link, AI, Pengaturan)"]
    Q1 -->|Studi Kasus| W3["Accordion 'Edit layout'\n(GrapesJS full-screen lagi)"]

    S1 -. "Mana yang menang\njika keduanya diedit?" .-> S2
    W1 -. "Kenapa cerita studi kasus\nmasuk tab Galeri?" .-> W2
    W2 -. "Sidebar hilang total\n& savebar menghilang" .-> W3
```

### 5 Penyebab Utama Kebingungan (Cognitive Load Drivers)

1. **"Split-Brain Editing" â€” Dua Editor Berbeda untuk Halaman yang Sama:**
   - Untuk mengedit Homepage, ada **2 engine editor sekaligus**: *Structured Live Editor* (`/dashboard/site`) **DAN** *GrapesJS Visual Editor* (`/dashboard/editor/home`) lewat tombol `Edit layout â†—`.
   - Untuk mengedit Studi Kasus, juga ada **2 engine**: Form `WorkEditor` **DAN** tombol `Edit halaman studi kasus` (GrapesJS) yang tersembunyi di dalam accordion.
   - Tidak ada penjelasan kapan harus memakai yang mana, sehingga pengguna ragu apakah editan di satu tempat akan menimpa tempat lainnya.

2. **Pengelompokan Tab `WorkEditor` Melawan Logika Pengguna:**
   - Saat membuka studi kasus Web App ([WorkEditor.tsx:37](../../components/admin/WorkEditor.tsx#L37)), Tab 2 bernama **`Studi kasus`**, tetapi isinya **hanya 3 kotak kecil** (`Problem`, `Approach`, `Result`).
   - Sementara **Cerita & screenshot studi kasus**, **Video demo**, **Link aplikasi**, **Catatan AI**, **Tombol Visual Editor**, **Slug URL**, dan **Pin Homepage** semuanya ditumpuk jadi **6 accordion bertingkat** (bahkan ada *accordion di dalam accordion*) di Tab 3 yang diberi nama menyesatkan **`Galeri & link`**!

3. **Status Simpan & Terbit yang "Menghilang" (*Invisible System Status*):**
   - [PublicationBar.tsx:20](../../components/admin/PublicationBar.tsx#L20) mengembalikan `null` saat tidak ada editan lokal (`dirty === false`), dan [VisualEditor.tsx:212](../../components/admin/VisualEditor.tsx#L212) menyembunyikan tombol simpan/terbit sampai kanvas berubah.
   - Akibatnya, saat baru membuka editor, **tidak ada indikator `âœ“ Semua perubahan tayang` maupun tombol `Simpan`**. Ditambah lagi ada **5 variasi label simpan/terbit** yang berbeda konteks (`Simpan draft`, `Simpan & terbitkan`, `Simpan & sembunyikan`, `Simpan tanpa tayang`, `Tinjau sebelum terbit`) serta pemisahan antara publish per-item vs *"Draft koleksi"*.

4. **Hilangnya Orientasi Navigasi (*Trunk Test Fail*):**
   - Begitu klik 1 item di `Portofolio`, `.wm-editor-screen` ([works-manager.css:201-203](../../components/admin/works-manager.css#L201-L203)) mengambil alih seluruh layar (`position: fixed; inset: 0`) dan **menyembunyikan sidebar navigasi kiri**. Anda tidak bisa pindah ke menu lain tanpa mundur dulu.
   - Di `Konten Website & CV`, saat dibuka pertama kali, **panel kanan hanya berisi 1 kalimat teks kecil** (`Klik bagian di pratinjau untuk mulai edit.`) sementara layar kiri hitam kosong selama pratinjau dimuat â€” pengguna tidak langsung tahu bagian apa saja yang bisa diedit.

5. **Fitur Kunci Tersembunyi & Penanda Status Tidak Terlihat:**
   - Fitur penting seperti **`Pilihan homepage (3/3)`**, **`Atur urutan`**, dan **`Upload beberapa file`** disembunyikan di balik tombol generik **`Opsi koleksi`** ([WorksManager.tsx:446-453](../../components/admin/WorksManager.tsx#L446-L453)).
   - Di daftar proyek `Portofolio`, **tidak ada badge `â˜… Homepage`** untuk proyek yang sedang di-pin ke homepage, dan banner **`Draft koleksi belum terbit`** tidak menyebutkan *proyek mana* yang masih draft (padahal hanya 1 item: *Literallyâ€¦ My Daily App*).

---

## 2. Kartu Skor Audit Admin CMS

| Dimensi Audit Admin | Skor Saat Ini | Target | Masalah Kunci |
| :--- | :---: | :---: | :--- |
| **Information Architecture & Mental Model** | **5.5 / 10** | 9.5 | Split-brain editor, tab `Galeri & link` overload, sidebar hilang saat edit item |
| **Save / Draft / Publish Flow Clarity** | **6.0 / 10** | 9.5 | Savebar menghilang saat clean, 5 label simpan berbeda, banner draft tanpa detail |
| **Visual Hierarchy & Contrast** | **6.2 / 10** | 9.5 | Semua `h1`/`h2` turun ke weight `400`, teks CV preview pudar `1.7:1`, tombol `Simpan` disabled gelap |
| **QA, Layout & Mobile Polish** | **5.8 / 10** | 9.8 | Sticky checkbox overlap konten saat scroll, double ikon sidebar, angka tab `13` patah vertikal di mobile, mobile site preview macet, CSP error di GrapesJS |
| **Skor Gabungan Admin** | **5.9 / 10** | **9.6 / 10** | **Fungsionalitas backend kuat, tetapi UX frontend & QA visual butuh perapian terstruktur** |

---

## 3. Daftar Bug QA & Visual Nyata (Temuan Live Browser)

Audit live di `1440Ã—900` dan `390Ã—844` menemukan **10 bug nyata** yang langsung memengaruhi kenyamanan dan kepercayaan saat memakai admin:

| ID | Severity | Halaman / Komponen | Bug & Akar Masalah di Kode |
| :--- | :---: | :--- | :--- |
| **ADM-QA-01** | **Sev 4 (Critical)** | `WorkEditor` Tab 3 (scrolled) | **Sticky bar `Tampilkan di website` tembus pandang & bertabrakan dengan tombol/kartu saat di-scroll.** Akar: [works-manager.css:164](../../components/admin/works-manager.css#L164) & [baris 201](../../components/admin/works-manager.css#L201) tidak memberi background solid & z-index/padding atas yang menutup area scroll. |
| **ADM-QA-02** | **Sev 3 (Major)** | `Konten Website & CV` â†’ Tab `CV` | **Teks pratinjau CV hampir tidak terbaca (kontras ~1.7:1)!** Akar: `.works-manager p { color: var(--muted); }` ([works-manager.css:5](../../components/admin/works-manager.css#L5)) mewarnai teks paragraf di dalam kertas CV krem `#f3f0e8` menjadi abu-abu pucat `#b6b8ae`! |
| **ADM-QA-03** | **Sev 3 (Major)** | `Konten Website & CV` (Mobile `390px`) | **Pratinjau website macet di `"Memuat pratinjau..."` di mobile** (>8 detik tidak muncul) dan **blank hitam besar saat initial load desktop**. Akar: [SiteLivePreview.tsx:38-59](../../components/admin/SiteLivePreview.tsx#L38-L59) meng-abort & menunda render `srcDoc` tanpa skeleton/fallback ukuran mobile yang benar. |
| **ADM-QA-04** | **Sev 3 (Major)** | `Portofolio` (Mobile `390px`) | **Angka jumlah `"13"` di tab `Web / Apps` terbelah vertikal jadi `"1"` di atas `"3"`!** Akar: [works-manager.css:191](../../components/admin/works-manager.css#L191) memaksa `grid-template-columns: repeat(4, minmax(0, 1fr))` dengan `white-space: normal`, menjepit badge angka hingga patah per digit. |
| **ADM-QA-05** | **Sev 3 (Major)** | `Visual Editor` (`/editor/home`) | **CSP Console Error + `net::ERR_FAILED`:** GrapesJS memuat `cdnjs.cloudflare.com/.../font-awesome.min.css` yang langsung diblokir oleh CSP `style-src 'self' 'unsafe-inline'`. Selain itu, **judul section di sidebar kiri kehilangan spasi pada `<br>`** (`"I Think. I Create.I Solve."`, `"More than executingthe brief."`, `"Let's makesomething useful."`) karena [VisualEditor.tsx:275](../../components/admin/VisualEditor.tsx#L275) mengambil `textContent` tanpa mengganti `<br>` menjadi spasi! |
| **ADM-QA-06** | **Sev 2 (Major)** | Seluruh Admin Sidebar | **Ikon `ExternalLink` ganda (`[â†—] Lihat website [â†—]`) di footer sidebar.** Akar: [AdminSidebar.tsx:126-133](../../components/admin/AdminSidebar.tsx#L126-L133) merender `<ExternalLink />` secara manual padahal `AdminLink` sudah otomatis menambahkan ikon eksternal untuk `target="_blank"`. |
| **ADM-QA-07** | **Sev 2 (Major)** | Seluruh Admin (`h1`, `h2`, angka KPI) | **Semua judul halaman (`Ringkasan`, `Portofolio`, `Konten Website & CV`, `Pengaturan AI`) tipis `font-weight: 400`** karena Tailwind Preflight mereset heading, sementara judul baris list `<strong>` tebal `700` â†’ hierarki visual terbalik. |
| **ADM-QA-08** | **Sev 2 (Minor)** | `Overview` (`Ringkasan`) | Dari 4 kartu KPI yang terlihat identik, hanya 1 (`Belum lengkap`) yang bisa diklik (`<Link>`), sedangkan `Total portofolio`, `Tayang di website`, dan `Disembunyikan` statis. |
| **ADM-QA-09** | **Sev 2 (Minor)** | `Pengaturan AI` (`/settings`) | Tidak ada badge status `"âœ“ API Key aktif"`, `Kelola API key` tampak seperti teks biasa (bukan disclosure/tombol), dan tombol `Simpan` saat disabled memiliki kontras sangat rendah (teks gelap di atas cokelat kusam). |
| **ADM-QA-10** | **Sev 1 (A11y)** | `Konten Website & CV` â†’ Tab `CV` | Merender **2 landmark `<main>` sekaligus** karena `<CVContent site={content} preview />` tidak menerima prop `embedded`, sehingga membungkus `<main id="main-content">` kedua di dalam `.admin-main`! |

---

## 4. Bukti Visual Before vs Rekomendasi After

### Area A: Overview & Workspace Portofolio (`/dashboard` & `/dashboard/works`)

**Masalah saat ini (*Before*):**
- Heading `Ringkasan` & `Portofolio` tipis (`400`); banner `Draft koleksi` besar tapi kosong informasi; `Pilihan homepage` & `Atur urutan` tersembunyi dalam `Opsi koleksi`; daftar item tidak menunjukkan mana yang sedang tampil di Homepage; mobile tab mematahkan angka `13` menjadi `1` di atas `3`; sidebar punya 2 ikon `â†—` pada `Lihat website`.

**Rekomendasi (*After*):**
- Heading **ExtraBold 800** + 1 baris subjudul orientasi.
- Banner draft ramping 1 baris dengan **rincian jumlah & nama item draft** (`1 draft belum terbit â€” Literallyâ€¦ My Daily App` + tombol `Tinjau & terbitkan â†’`).
- Promosikan `â˜… Pilihan homepage (3/3)`, `â†• Atur urutan`, dan `â†‘ Upload massal` menjadi tombol toolbar yang langsung terlihat.
- Tambahkan pill status berwarna (`â— Tayang`, `â˜… Homepage`, `Draft belum terbit`) di setiap baris portofolio.
- Di mobile `390px`, pakai *horizontal scrollable pills* (`flex-wrap: nowrap; overflow-x: auto; white-space: nowrap`) sehingga angka `13` tidak pernah patah vertikal.

````carousel
![BEFORE â€” Overview (/dashboard): heading & angka KPI tipis (400), banner draft tanpa detail item, dan 3 dari 4 kartu KPI tidak bisa diklik](./assets/before-admin-01-overview.png)
<!-- slide -->
![BEFORE â€” Portofolio (/works): banner "Draft koleksi" hampa, fitur penting tersembunyi di "Opsi koleksi", tidak ada badge Homepage pada item, dan ikon ganda di sidebar](./assets/before-admin-02-works-list.png)
<!-- slide -->
![BEFORE â€” Mobile Portofolio (390px): tab 4-kolom terlalu sempit sehingga angka "13" terbelah vertikal menjadi "1" di atas "3"](./assets/before-admin-10-mobile-works.png)
<!-- slide -->
![AFTER â€” Rekomendasi Portofolio Workspace: heading bold, banner draft spesifik, tombol Pilihan homepage & Atur urutan langsung terlihat, badge â˜… Homepage & Tayang jelas, sidebar bersih](./assets/after-admin-01-works-list.jpg)
````

---

### Area B: Editor Studi Kasus / Portofolio (`WorkEditor`)

**Masalah saat ini (*Before*):**
- Sidebar navigasi kiri menghilang total saat mengedit proyek.
- Tab `Studi kasus` hanya berisi 3 field (`Problem`, `Approach`, `Result`), sementara seluruh isi cerita & screenshot studi kasus, video demo, link aplikasi, visual editor, dan pengaturan ditumpuk dalam accordion bertingkat di Tab `Galeri & link`.
- Sticky bar `Tampilkan di website` **bertabrakan & tembus pandang** di atas kartu `Teks` / `Galeri` saat halaman di-scroll!
- Tombol `Simpan` / `Terbitkan` dan indikator status hilang jika belum ada editan.

**Rekomendasi (*After*):**
- **Pertahankan Sidebar Kiri** (atau tampilkan breadcrumb jelas `â† Portofolio / Internal Listing Hub`) agar pengguna tidak kehilangan konteks.
- **Opaque Sticky Header Bar Permanen:** Selalu tampilkan badge status (`â— Tayang di website` / `â— Draft belum terbit`), toggle `Tampilkan di website`, `Pratinjau`, `Simpan draft`, dan `Terbitkan` di atas latar solid `#111417` dengan border bawah (zero overlap!).
- **Susun Ulang Menjadi 4 Tab Logis:**
  1. `1. Info & Cover` (Judul, ringkasan 2 baris, cover utama)
  2. `2. Cerita Studi Kasus` (**Problem Â· Approach Â· Result + AI Assistant + Blok Cerita & Screenshot** dalam satu tempat!)
  3. `3. Media & Link` (Link aplikasi live, video demo walkthrough, galeri satuan)
  4. `4. Pengaturan` (Jenis portofolio, slug URL `/work/...`, pin homepage, alt text, & tautan sekunder *Editor Layout Lanjutan*)

````carousel
![BEFORE â€” WorkEditor Tab 2: sidebar menghilang total, tidak ada status/tombol simpan terlihat, tombol AI terlalu lebar, dan isi cerita studi kasus justru tidak ada di tab ini](./assets/before-admin-03-editor-tab2.png)
<!-- slide -->
![BEFORE â€” WorkEditor Tab 3 (scrolled): BUG VISUAL â€” sticky checkbox "Tampilkan di website" bertabrakan dan tembus pandang di atas tombol panah & blok Galeri!](./assets/before-admin-04-editor-overlap.png)
<!-- slide -->
![AFTER â€” Rekomendasi Case Study Editor: sidebar tetap ada, top bar solid dengan status & tombol simpan permanen, 4 tab logis menyatukan PAR + Blok Cerita, dan panel Status & Pintasan di kanan](./assets/after-admin-02-work-editor.jpg)
````

---

### Area C: Konten Website & CV (`/dashboard/site`) + Visual Editor (`/editor/home`) + Pengaturan AI

**Masalah saat ini (*Before*):**
- Saat membuka `Konten Website & CV`, area kiri hitam kosong (dan macet `"Memuat pratinjau..."` di mobile `390px`), sementara panel kanan kosong melompong hanya 1 kalimat (`Klik bagian di pratinjau untuk mulai edit.`).
- Tombol `Edit layout â†—` sejajar dengan tab `Website | CV | Pengaturan` sehingga bersaing langsung dan membingungkan apakah harus edit di sini atau di GrapesJS (yang juga memicu CSP error Font Awesome & teks section menempel `"I Think. I Create.I Solve."`).
- Pada Tab `CV`, teks pratinjau CV berwarna abu-abu pucat di atas kertas krem (**kontras ~1.7:1 â€” nyaris tak terbaca**) dan menghasilkan 2 landmark `<main>`.
- Di `Pengaturan AI`, tidak ada badge status API key aktif, tombol `Simpan` disabled terlalu gelap, dan `Kelola API key` terlihat seperti teks mati.

**Rekomendasi (*After*):**
- **Guided Section Inspector di Panel Kanan:** Sebelum pengguna mengklik elemen apa pun di pratinjau, tampilkan daftar 6 bagian halaman (`Hero`, `Selected Works`, `About`, `What I do`, `How I work & Tools`, `Contact & Footer`) lengkap dengan ringkasan 1 baris sehingga user bisa langsung klik dari daftar **atau** dari pratinjau.
- **Pindahkan `Edit layout` (GrapesJS) ke Tab `Pengaturan` sebagai "Mode Lanjutan (Opsional)"** dengan 1 kalimat penjelasan kapan memakainya, plus perbaiki bug `<br>` â†’ spasi dan blokir CSS Font Awesome eksternal di GrapesJS agar `0` CSP error.
- **Perbaiki Kontras Pratinjau CV** (`embedded` prop + override `.site-cv-preview .cv-page p { color: #2b2d29; }`) dan perbaiki race condition `SiteLivePreview` di mobile agar pratinjau langsung muncul.
- **Perjelas Status di `Pengaturan AI`:** Tambahkan badge hijau `âœ“ Gemini API terhubung`, bungkus form dalam kartu `.overview-panel`, perbaiki kontras tombol disabled, dan jadikan `Hapus API key` tombol bahaya yang jelas di dalam `<SettingsDisclosure>`.

````carousel
![BEFORE â€” Konten Website & CV (initial): pratinjau kiri kosong hitam, panel kanan hampa, tombol "Edit layout â†—" membingungkan, dan sidebar punya 2 ikon â†— pada Lihat website](./assets/before-admin-05-site-empty.png)
<!-- slide -->
![BEFORE â€” Tab CV: teks profil & role abu-abu pudar di atas krem (kontras ~1.7:1) karena cascade .works-manager p](./assets/before-admin-07-site-cv-contrast.png)
<!-- slide -->
![BEFORE â€” Visual Editor (/editor/home): CSP error Font Awesome, judul section tanpa spasi ("I Think. I Create.I Solve."), link "Cek draft portofolio" polos, dan tombol Simpan hilang](./assets/before-admin-09-visual-editor.png)
<!-- slide -->
![BEFORE â€” Pengaturan AI: form mengambang tanpa kartu/status badge, tombol Simpan disabled rendah kontras, "Kelola API key" seperti teks biasa](./assets/before-admin-08-ai-settings.png)
<!-- slide -->
![AFTER â€” Rekomendasi Konten Website & CV: Guided Section Inspector di kanan (tidak lagi kosong), save/status bar permanen di kanan atas, tab terstruktur tanpa kompetisi Edit layout â†—](./assets/after-admin-03-site-editor.jpg)
````

---

## 5. Roadmap Perbaikan Admin (Prioritas Eksekusi)

### P0 â€” Bug Kritis & Visual Rusak (*Quick Wins, Dampak Instan*)
1. **Fix Sticky Overlap di `WorkEditor`** (`works-manager.css`): Beri background solid `#0c0e10` + `border-bottom: 1px solid var(--border)` + `padding-block: 12px` + `z-index: 30` pada `.wm-editor-screen .cms-sticky-toolbar`.
2. **Fix Kontras Pratinjau CV + Double `<main>`** (`SiteManager.tsx` & `site-editor.css`): Kirim prop `embedded` ke `<CVContent site={content} preview embedded />` dan reset `.site-cv-preview .cv-page p { color: #2b2d29; }`.
3. **Fix Mobile Tab Count `"13"` Patah Vertikal** (`works-manager.css`): Ubah `.wm-workspace .wm-tabs` mobile dari `grid-template-columns: repeat(4, ...)` menjadi `display: flex; flex-wrap: nowrap; overflow-x: auto;` dengan `white-space: nowrap`.
4. **Fix Ikon Ganda Sidebar & Heading Tipis Admin** (`AdminSidebar.tsx`, `works-manager.css`, `overview.css`): Hapus ikon `<ExternalLink />` duplikat di `AdminSidebar.tsx:132`, dan set `font-weight: 800` pada `.works-manager h1` / `.overview h1` serta `font-weight: 700` pada `h2` & KPI `strong`.
5. **Fix Mobile Preview Stuck di `SiteLivePreview.tsx`** & **Fix CSP + `<br>` Label di `VisualEditor.tsx`**:
   - Di `SiteLivePreview.tsx`: jangan re-trigger abort saat `mobile` state berubah (pisah effect `fetch` dari layout mobile) dan tampilkan skeleton loading rapi.
   - Di `VisualEditor.tsx`: ganti `<br>` dengan spasi sebelum baca `textContent` di `sectionTitle()`, dan cegah GrapesJS menyuntikkan stylesheet Font Awesome eksternal (atau hapus link CDN eksternal).

### P1 â€” Sederhanakan Mental Model & Kurangi Kebingungan (*Core UX Overhaul*)
6. **Always-Visible Status & Action Bar (`PublicationBar.tsx`):** Jangan return `null` saat tidak ada editan â€” tampilkan pill tenang `âœ“ Semua perubahan tayang` saat sinkron, sehingga pengguna **selalu yakin** status kontennya tanpa menebak.
7. **Restrukturisasi Tab `WorkEditor` (3 â†’ 4 Tab Jelas):** Pindahkan **`Blok Cerita & Screenshot`** ke Tab 2 **`Cerita Studi Kasus`** (bersama `Problem Â· Approach Â· Result` + tombol AI yang lebih ringkas), pisahkan Tab 3 **`Media & Link`** (Link aplikasi, video demo, galeri), dan Tab 4 **`Pengaturan`** (Slug, jenis, pin homepage, alt text, & tautan sekunder *Editor Layout Lanjutan*).
8. **Pertahankan Sidebar saat Edit Portofolio (Desktop):** Ganti full-screen takeover `.wm-editor-screen` di desktop menjadi tampilan normal dalam `.admin-main` dengan breadcrumb `â† Portofolio / [Judul]` agar sidebar tetap bisa diakses kapan saja.
9. **Guided Section Panel di `Konten Website & CV`:** Ganti teks kosong `"Klik bagian di pratinjau untuk mulai edit."` menjadi daftar interaktif seluruh `websiteSections` lengkap dengan deskripsi singkat bidang yang diedit; pindahkan `Edit layout` ke tab `Pengaturan` sebagai opsi lanjutan.
10. **Portofolio List Lebih Transparan:** Tampilkan badge **`â˜… Homepage`** di setiap proyek yang di-pin, tampilkan nama item yang draft pada banner *"Draft koleksi"*, dan promosikan `Pilihan homepage (3/3)` + `Atur urutan` keluar dari menu tersembunyi `Opsi koleksi`.

### P2 â€” Polish Overview & Pengaturan AI
11. **Overview KPI Interaktif:** Jadikan keempat kartu KPI di `Overview.tsx` bisa diklik untuk langsung memfilter ke `Portofolio` (`Semua`, `Tayang`, `Belum lengkap`, `Disembunyikan`).
12. **Pengaturan AI Lebih Jelas:** Bungkus dalam panel kartu konsisten, tambahkan badge status `âœ“ API Key aktif`, perjelas disclosure `Kelola API key`, dan tingkatkan kontras tombol `Simpan` saat disabled.

---

> [!TIP]
> Seluruh perbaikan **P0** hingga **P2** di atas bisa langsung dieksekusi bertahap tanpa merusak data CMS Supabase maupun skema API yang sudah berjalan. Cukup beri tahu apakah Anda ingin saya langsung **eksekusi semua (P0â€“P2)** atau mulai dari **P0â€“P1** terlebih dahulu!

