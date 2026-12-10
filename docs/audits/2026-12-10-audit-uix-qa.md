# Deep Audit UI/UX & Quality Assurance (QA) â€” Portfolio R. Gading Utama

> **Repositori:** `D:\vibecodinkk\GADING SEORANG\PORTFOLIO GADING` (`branch: main`, commit terakhir `f5a52a3` â€” *already up to date* pasca `git pull`)  
> **Lingkup Audit:** Public Showcase (`/`), Koleksi Karya (`/works`, `/webapp`, `/design`, `/video`), Studi Kasus (`/work/[slug]`), Modal & Halaman CV (`/cv`), Admin CMS (`/admintgadink`), Aksesibilitas (WCAG 2.1 AA), SEO, Performa, Keamanan (CSP & Supabase RLS), dan Konsistensi Design System (`Arctic Sprint`).  
> **Metode:** Inspeksi Kode Statis + Eksekusi Test Suite & Security Audit + Uji Live Browser Multi-Viewport (`1440Ã—900`, `1024Ã—900`, `776px`, `390Ã—844`) + Evaluasi Heuristik Nielsen & Krug + Vercel Web Interface Guidelines.

---

## 1. Ringkasan Eksekutif & Skor Audit

Secara keseluruhan, fondasi teknis dan arah visual portfolio ini **sudah sangat solid**: dark canvas `#0c0e10` dengan aksen *Arctic Sprint* (`#5ab2f7 â†’ #12cff3`), tipografi Manrope yang tegas, zero console error, zero broken image, 30/30 unit & integration test lulus, serta seluruh 29 pemeriksaan keamanan Supabase RLS lulus sempurna.

Namun, audit visual langsung (*live visual QA*) dan penelusuran mendalam ke CSS/DOM menemukan **celah konsistensi UI, regresi tipografi dari Tailwind Preflight, bug layout responsif pada 1024px & tablet, serta dead CSS legacy (~40% dari `showcase.css`)** yang secara nyata menurunkan kualitas *finish* dan *cognitive clarity* dari angka 7.4 menuju standar 9.5â€“10/10.

### Kartu Skor (Scorecard)

| Dimensi Audit | Skor Saat Ini | Target | Status Utama |
| :--- | :---: | :---: | :--- |
| **UX Heuristics (Krug & Nielsen)** | **7.4 / 10** | 9.5+ | Navigasi & alur inti kuat; terganjal inkonsistensi grid `/works`, scroll-spy rusak, dan konteks kosong di About/Contact |
| **Visual Design & Hierarchy** | **7.0 / 10** | 9.5+ | Hero sangat kuat; regresi berat pada tipografi CV & Admin (`font-weight: 400`), kartu *What I do* terlalu gelap & hampa |
| **Responsive & Layout QA** | **7.2 / 10** | 10.0 | Zero overflow di 1440px & 390px, tetapi **`.case-visual--wide` overflow/terpotong di 1024px** & kartu belang di 2-col tablet |
| **Accessibility (WCAG 2.1 AA)** | **8.4 / 10** | 9.8+ | Focus ring, skip link, semantic `<dialog>`, `prefers-reduced-motion` sangat baik; butuh perbaikan `aria-current`, bullet CV, & mobile autofocus |
| **Technical QA, Security & SEO** | **8.6 / 10** | 9.8+ | `tsc` bersih, RLS lulus 100%, CSP ketat; 10 ESLint warning, `/works` & `/cv` hilang dari `sitemap.xml`, `showcase.css` membengkak 78 KB |
| **Skor Gabungan (Overall)** | **7.7 / 10** | **9.6 / 10** | **Layak Tayang (Production-Ready), Butuh 1 Sprint Polish Kritis** |

```mermaid
xychart-beta
    title "Audit Score Breakdown (Current vs Target)"
    x-axis ["UX Heuristics", "Visual & Type", "Responsive QA", "Accessibility", "Tech & Security"]
    y-axis "Score (0 - 10)" 0 --> 10
    bar [7.4, 7.0, 7.2, 8.4, 8.6]
    line [9.5, 9.5, 10.0, 9.8, 9.8]
```

> [!IMPORTANT]
> **5 Temuan Berdampak Paling Tinggi (Fix First):**
> 1. **[Sev-3 / Critical QA]** `.case-visual--wide` di halaman studi kasus overflow dan terpotong kiri-kanan pada viewport `1024px` (`x = -43.5px`, lebar `1095.67px`).
> 2. **[Sev-3 / Major UI-UX]** Regresi Tailwind Preflight pada **CV Modal & `/cv`** (serta `/admintgadink`): semua `h1`/`h2`/`h3` turun menjadi regular weight `400` (hierarki terbalik!) dan **semua bullet list (`â€¢`) hilang total** dari daftar pengalaman kerja.
> 3. **[Sev-3 / Major UI-UX]** Grid campuran di `/works` (dan homepage 2-kolom tablet) mencampur **3 arsitektur kartu & 3 rasio aspek berbeda** (`4:3` boxed vs `4:5` borderless caption vs `3:4` overlay scrim), memicu *row stretching* hingga `~78px` ruang kosong canggung.
> 4. **[Sev-2 / Major UX]** Scroll-spy navigasi (`showcase.js`) selalu salah menyorot `About` bahkan saat di paling atas mobile atau paling bawah footer desktop (`Let's talk` tidak pernah bisa aktif).
> 5. **[Sev-2 / Major Visual]** Section *About* & *What I do* kehilangan kontras dan kepadatan informasi: miniatur browser di kartu *Web Apps* nyaris tak terlihat, kartu *What I do* melebar dengan ruang hampa >50%, dan animasi GSAP di *About* membuat teks & kolase terlihat pudar/tumpang tindih.

---

## 2. Evaluasi Heuristik UX (Krug's Laws & Nielsen's 10 Heuristics)

### A. Quick Diagnostic (Don't Make Me Think)

| Pertanyaan Diagnostik | Hasil | Bukti & Catatan Lapangan |
| :--- | :---: | :--- |
| Apakah langsung jelas ini situs siapa & apa fungsinya? | **PASS** | Hero *"I Think. I Create. I Solve."* + subjudul *"Creative marketing, visual design, and web apps"* sangat jelas. |
| Apakah aksi utama (*primary CTA*) langsung terlihat? | **PASS** | Tombol cyan `View portfolio â†“` + link sekunder `Let's talk` punya kontras & hierarki jelas. |
| Apakah navigasi & indikator *"You Are Here"* akurat? | **FAIL (-1.5)** | Scroll-spy menandai `About` aktif saat di section Contact/Footer (desktop) maupun di atas halaman (mobile menu). |
| Apakah koleksi karya mudah dicari & difilter? | **PARTIAL (-0.5)** | Search & filter di `/works` cepat + URL-synced (`?q=`), tetapi perpindahan rasio kartu saat `All` membingungkan pola scan mata. |
| Apakah status sistem terlihat (*loading, toast, error*)? | **PASS** | Skeleton loading, toast `"Email copied."`, state `Loading CVâ€¦`, dan tombol retry bekerja dengan baik. |
| Apakah pesan error membantu pemulihan? | **PASS** | Empty state pencarian di `/works` menyertakan tombol langsung `"Reset search & filter"`. |
| Apakah pengguna punya kontrol & jalan keluar (*Escape/Back*)? | **PASS** | Native `<dialog>` mengembalikan fokus ke pemicu saat `Escape`; tombol `Back to portfolio` konsisten. |
| Apakah semua berfungsi tanpa hover (mobile & keyboard)? | **PASS** | Target sentuh â‰¥44Ã—44px, lightbox punya kontrol tombol & keyboard (`+`, `-`, `0`, panah). |
| Apakah konsistensi visual & komponen terjaga antar halaman? | **FAIL (-1.0)** | Footer di studi kasus kehilangan aksen cyan pada `"useful."`, posisi ikon `Copy email` terbalik (kiri vs kanan), dan tinggi tombol meleset 8px. |
| Apakah ada elemen yang membuat user berhenti berpikir *"hah?"*? | **PARTIAL (-0.6)** | CV tanpa bullet points, kartu *What I do* tanpa penjelasan 1 baris, dan kolom *Marketing* hanya berisi 1 item teks tipis. |

### B. Ringkasan Pelanggaran Nielsen's 10 Heuristics

| Heuristik Nielsen | Severity | Temuan Spesifik | Lokasi Kode |
| :--- | :---: | :--- | :--- |
| **#1 Visibility of System Status** | Sev 2 | Scroll-spy header & mobile menu menampilkan status lokasi yang salah (`About` aktif di Footer & di puncak halaman mobile). | [showcase.js](../../public/assets/js/showcase.js#L15-L26) |
| **#4 Consistency & Standards** | Sev 3 | 3 gaya kartu berbeda bercampur di `/works`; `AuraFooter` beda dengan footer homepage (aksen hilang, ikon `Copy email` terbalik, tombol tidak sejajar vertikal). | [work-card-html.ts](../../lib/work-card-html.ts#L15-L44), [AuraFooter.tsx](../../components/public/study-case/AuraFooter.tsx#L10-L12), [CopyEmailButton.tsx](../../components/public/CopyEmailButton.tsx#L21-L24) |
| **#6 Recognition Rather Than Recall** | Sev 2 | Kartu *What I do* hanya menampilkan judul generik tanpa 1 baris contoh deliverable; kartu di `/works` mode `All` tidak memiliki label/badge kategori (user harus menebak apakah item tersebut Web App, Poster, atau Video). | [index.html](../../public/index.html#L72-L77), [works.js](../../public/assets/js/works.js#L277-L327) |
| **#8 Aesthetic & Minimalist Design** | Sev 3 | Regresi Tailwind Preflight menghapus `font-weight: 800` pada `h1` CV & Admin serta menghapus marker `â€¢` pada `.cv-bullets`; miniatur browser di *Web Apps* nyaris tak terlihat (kontras terlalu rendah); `showcase.css` menyimpan ~40% dead CSS legacy. | [globals.css](../../app/globals.css#L158), [globals.css](../../app/globals.css#L278-L290), [showcase.css](../../public/assets/css/showcase.css#L522-L542) |
| **#3 User Control & Freedom** | Sev 2 | Link atribusi 3D model Sketchfab & CC BY 4.0 pada `/work/listinghub` tidak memakai `target="_blank" rel="noopener noreferrer"`, sehingga langsung melempar pengunjung keluar dari situs portfolio. | [page.tsx](../../app/work/%5Bslug%5D/page.tsx#L163-L168) |

---

## 3. Hasil Audit QA Otomatis, Keamanan & Performa

### A. Eksekusi Command & Automated Checks

| Pemeriksaan | Command | Hasil | Detail Temuan |
| :--- | :--- | :---: | :--- |
| **Git Status & Pull** | `git pull` | **PASS** | `Already up to date` (`main`, working tree clean). |
| **TypeScript Check** | `npm run typecheck` | **PASS** | `0` error (`tsc --noEmit`). |
| **ESLint** | `npm run lint` | **WARN (10)** | 2Ã— `react-hooks/exhaustive-deps` ([SiteManager.tsx:75](../../components/admin/SiteManager.tsx#L73-L75), [WorksManager.tsx:134](../../components/admin/WorksManager.tsx#L129-L134)), 8Ã— `@next/next/no-img-element`, plus peringatan deprecasi `next lint` untuk Next.js 16. |
| **Works Tests** | `npm run test:works` | **PASS (11/11)** | Validasi publish, CAS revision, private media, slug alias, PDF CV pagination lulus. |
| **Visual Editor Tests** | `npm run test:visual` | **PASS (6/6)** | Sanitizer HTML/CSS, auth endpoint, snapshot isolation lulus. |
| **Public Controls Tests** | `npm run test:controls` | **PASS (5/5)** | Autoplay/pause, reduced motion, legacy layout compatibility lulus. |
| **Editorial Public Tests** | `npm run test:editorial` | **PASS (8/8)** | Semantic whole-card link, lightbox sibling, copy normalization lulus. |
| **Supabase Security Audit** | `npm run audit:supabase` | **PASS (29/29)** | RLS & Storage isolation untuk anonymous vs authenticated vs service-role lulus 100% (1 skip normal: belum ada draft di tabel legacy). |
| **Live Browser Console / HTTP** | Desktop + Mobile | **PASS** | `0` console error, `0` HTTP 4xx/5xx, `0` broken image di `/`, `/works`, `/work/listinghub`, `/cv?dialog=1`, `/admintgadink`. |

### B. Temuan QA Teknis, SEO, Aksesibilitas & Keamanan

1. **CRITICAL â€” Case Study `.case-visual--wide` Overflow di Viewport `1024px`:**
   - Pada [globals.css](../../app/globals.css#L71-L74), aturan `.case-visual--wide { margin-left: max(-16vw, -250px); margin-right: max(-16vw, -250px); }` diterapkan di dalam kolom `max-w-3xl` (`768px`) mulai `1024px`.
   - Hasil pengukuran live di `1024Ã—900`: lebar elemen membengkak menjadi **`1095.67px`** (`left: -43.5px`, `right: 1052.17px`), sehingga **gambar studi kasus terpotong ~43px di sisi kiri dan kanan**!
   - **Solusi:** Gunakan `margin-inline: calc(50% - min(50vw - 24px, 640px))` atau batasi breakpoint bleed hanya pada `@media (min-width: 1200px)` dengan `max-width: calc(100vw - 64px)`.

2. **MEDIUM â€” `overflow-x: hidden` pada `<html>` vs `overflow-x: clip`:**
   - Di [showcase.css](../../public/assets/css/showcase.css#L711-L713), `html:has(.showcase)` memakai `overflow-x: hidden` sedangkan `body` memakai `overflow-x: clip`. Menggunakan `overflow-x: hidden` pada root `<html>` adalah *anti-pattern* yang diketahui dapat memutus perilaku `position: sticky` di sebagian browser Safari/mobile serta mematikan *scroll-chaining*. Ganti ke `overflow-x: clip`.

3. **MEDIUM â€” SEO `sitemap.xml` Tidak Lengkap:**
   - [sitemap.ts](../../app/sitemap.ts#L24-L33) mendaftarkan `/`, `/webapp`, `/design`, `/video`, dan `/work/[slug]`, tetapi **melewatkan `/works` (tujuan utama CTA "View all works") dan `/cv`**.

4. **MEDIUM â€” Technical Debt CSS & Arsitektur Ganda (`78 KB` `showcase.css` + Cheerio DOM Surgery):**
   - [showcase.css](../../public/assets/css/showcase.css) kini berukuran **78 KB (815 baris)** dan dipenuhi ~40% aturan *legacy* yang tidak lagi terpakai (`.work-strip`, `.strip-app`, `.strip-manifesto`, `.archive-section`, `.tool-list`, `.project-feature`, `.mbg-art`, `.meta-art`, `.listing-art`), serta aturan bertumpuk yang saling timpa (contoh: `.about-statement` ditimpa **5 kali** di baris 472, 488, 503, 562, dan 652).
   - Selain itu, [site.ts](../../lib/db/site.ts#L224-L270) melakukan manipulasi DOM Cheerio untuk mengonfigurasi `#visuals` pada baris 226â€“229, lalu langsung **menghapus seluruh `.works-group` termasuk `#visuals`** pada baris 267! Ini kode mati (*dead transformation*) yang menambah latensi render SSR tanpa efek.
   - Sisa warna tema lama *olive-charcoal* (`#252820`, `#25251f`, `#11130f`, `#22251f`) masih tertinggal di [showcase.css](../../public/assets/css/showcase.css#L40), [baris 522](../../public/assets/css/showcase.css#L522), dan [baris 535](../../public/assets/css/showcase.css#L535), berbenturan halus dengan palet *cool slate* Arctic Sprint (`#0c0e10` / `#171a1d`).

5. **LOW-MEDIUM â€” Admin Login UX & Mobile `autoFocus`:**
   - [AdminLoginForm.tsx](../../components/admin/AdminLoginForm.tsx#L16) memanggil `emailRef.current?.focus()` secara paksa di semua perangkat (termasuk mobile touch), yang memunculkan keyboard virtual otomatis saat halaman dibuka. Batasi hanya untuk `@media (pointer: fine)` dan tambahkan `spellCheck={false}` serta `inputMode="email"` pada input email.

6. **LOW â€” Typography Micro-Polish (Straight vs Curly Apostrophe):**
   - [index.html](../../public/index.html#L27), [baris 33](../../public/index.html#L33), [baris 43](../../public/index.html#L43), dan [baris 88](../../public/index.html#L88) memakai apostrof lurus (`Let's talk`, `Let's make`), sementara [StudyCaseHeader.tsx](../../components/public/study-case/StudyCaseHeader.tsx#L29) memakai apostrof tipografis (`Letâ€™s talk`). Standarkan seluruh copy UI ke curly apostrophe `â€™`.

---

## 4. Analisa Visual Mendalam & Rekomendasi Before â†’ After

Berikut adalah analisa rinci per bagian lengkap dengan **tangkapan layar aktual (Before)** dan **contoh visual desain rekomendasi (After)**. Geser slide pada setiap carousel untuk membandingkan langsung!

---

### Area 1: Koleksi Karya (`/works`) & Grid Campuran Selected Works

#### Diagnosa Masalah (Before)
1. **3 Arsitektur Kartu Berbenturan dalam 1 Grid:** Pada `/works` (lihat baris ke-5 pada screenshot *Before*), kartu Web App (`GMD Sporty Timer`) menggunakan kotak ber-border `#171a1d` dengan rasio `4:3`, diapit langsung oleh kartu Video (`XOTM September` & `Top Contributor Okt '26`) yang **tanpa border** dengan rasio `3:4` dan judul *overlay scrim* di dalam gambar, serta di atasnya kartu Visual Design (`Poster Set 1 & 2`) berasio `4:5` tanpa border dengan caption di luar.
2. **Row Stretching & Ruang Hampa Canggung:** Karena CSS Grid menyamakan tinggi track dalam satu baris, `GMD Sporty Timer` (`469.33px`) dipaksa melar ke `547.55px` mengikuti kartu Video di kiri-kanannya, menciptakan **~78px ruang kosong mati** di atas tombol `View case study â†’`. Masalah identik terjadi pada homepage 2-kolom tablet (`~776px`) saat kartu Web App berdampingan dengan kartu Design (`579.55px`).
3. **Tanpa Penanda Kategori di Mode `All`:** Saat filter `All` aktif, user tidak mendapat badge kategori kecil untuk membedakan tipe karya secara sekilas.

#### Rekomendasi Perbaikan (After)
- **Unifikasi Sistem Kartu (*One Card Architecture*):** Gunakan satu kerangka kartu terpadu (`#171a1d`, border `1px solid #353a3e`, radius `12px`) untuk ketiga kategori saat tampil bersama di grid campuran (`/works` dan homepage `All`).
- **Samakan Rasio Frame di Grid Campuran (`4:3`):** Gunakan `aspect-ratio: 4/3` seragam pada grid campuran (dengan `object-fit: contain` + latar gelap netral untuk poster agar tidak memotong artwork, serta badge durasi `â–¶ 0:45` di pojok kanan bawah thumbnail video). Rasio `3:4` / `4:5` khusus hanya dipakai ketika user memilih filter tunggal `Visual Design` atau `Branding & Video`.
- **Tambahkan Category Pill Badge:** Letakkan badge kategori halus (`Web App`, `Branding & Video`, `Visual Design`) tepat di atas judul kartu sehingga pola scan mata jauh lebih cepat dan terstruktur.

````carousel
![BEFORE â€” /works Row 5â€“6 aktual: 3 gaya kartu & 3 rasio aspek (4:3, 4:5, 3:4) bercampur sehingga GMD Sporty Timer melar dengan ~78px ruang kosong](./assets/before-10-works-mixed-rows.png)
<!-- slide -->
![AFTER â€” Rekomendasi Unified Portfolio Grid: satu sistem kartu ber-border, frame 4:3 seragam, badge kategori, durasi video, dan CTA rata bawah yang presisi](./assets/after-01-works-unified-grid.jpg)
````

---

### Area 2: Section About & Bento "What I Do"

#### Diagnosa Masalah (Before)
1. **About Terlihat Pudar & Kehilangan Konteks Personal:** Pada screenshot *Before* (`before-03-about-desktop.png`), animasi GSAP `from({ opacity: 0.45, x: 22 })` di [capabilities-motion.js](../../public/assets/js/capabilities-motion.js#L18-L22) membuat baris *"Build useful tools."* dan kolase kanan terlihat semi-transparan/bergeser saat threshold scroll belum sempurna, sementara kolase poster putih & mockup Listing Hub saling menabrak secara visual. Selain itu, nama signature (`R. Gading Utama`) dan paragraf ringkas Bahasa Indonesia hilang/kosong sehingga jarak vertikal terasa bolong.
2. **Kartu "What I Do" Terlalu Hampa & Kontras Ilustrasi Terlalu Gelap:** Pada `before-04-what-i-do-desktop.png`:
   - Kartu penuh *Creative Strategy & Digital Marketing* dan *Generative AI & Automation* menyisakan **>55% area gelap kosong** tanpa penjelasan deliverable.
   - Ilustrasi browser mini pada kartu *Web Apps & Digital Solutions* memakai gradien `#22251f â†’ #10120e` di atas latar `#121416`, sehingga **nyaris tidak terlihat** (rasio kontras sangat rendah).
   - Warna tile memakai *olive-charcoal* lama (`#25251f`) yang tidak selaras dengan *cool slate* Arctic Sprint (`#171a1d`).

#### Rekomendasi Perbaikan (After)
- **Pulihkan Identitas & Opaque Typography di About:** Pastikan `R. Gading Utama Â· Creative Marketer & Problem Solver` tampil sebagai *subtitle* langsung di bawah headline, hilangkan efek *ghosting/overlap* pada workboard dengan menempatkan poster & mockup app berdampingan rapi dalam 1 bingkai galeri gelap, serta naikkan *prominence* `View CV` menjadi outline button yang tegas.
- **Perkaya Kartu "What I Do" dengan 1-Line Deliverable Microcopy:** Tambahkan tepat 1 baris deskripsi konkret di bawah setiap judul kartu (mis. *"Campaign planning, Meta Ads, content pillars & conversion funnel"*) agar rekruter langsung paham nilai bisnisnya tanpa menambah kepadatan teks berlebih.
- **Tingkatkan Kontras Ilustrasi Bento:** Ubah warna permukaan tile & mini-browser ke *cool slate* `#20252b` dengan border `rgba(243,240,232,.18)` dan aksen garis cyan `#5ab2f7` agar ilustrasi *Web Apps* dan *Brand Palette* terbaca jelas di semua monitor.

````carousel
![BEFORE â€” Section About aktual: teks "Build useful tools." tampak pudar/bergeser, kolase kanan saling menumpuk semi-transparan, dan signature/paragraf pengantar kosong](./assets/before-03-about-desktop.png)
<!-- slide -->
![BEFORE â€” Bento "What I do" aktual: >55% ruang kosong pada kartu lebar dan miniatur browser di kartu Web Apps nyaris tak terlihat karena kontras terlalu gelap](./assets/before-04-what-i-do-desktop.png)
<!-- slide -->
![AFTER â€” Rekomendasi About & "What I do": tipografi tajam 100% opaque, kolase rapi tanpa overlap, tombol View CV tegas, plus subtitle deliverable 1 baris & ilustrasi cool-slate berkontras tinggi](./assets/after-02-about-bento.jpg)
````

---

### Area 3: Modal & Halaman CV (`/cv`) â€” Regresi Tipografi Tailwind Preflight

#### Diagnosa Masalah (Before)
Tangkapan layar aktual `before-07-cv-dialog.png` mengungkap **2 bug visual serius** akibat `@tailwind base;` (Tailwind Preflight) di [globals.css](../../app/globals.css#L1):
1. **Hierarki Tipografi Terbalik:** Preflight mereset `h1, h2, h3 { font-weight: inherit; }`. Karena `.cv-header h1`, `.cv-page section h2`, dan `.cv-entry h3` di [globals.css](../../app/globals.css#L278-L286) tidak menuliskan `font-weight` secara eksplisit, **nama "Gading Utama" justru tampil tipis (`400`), lebih tipis dari subjudul "Creative Marketer & Problem Solver" (`700`)** di bawahnya! (Hal serupa terjadi pada `h1` `"Masuk ke admin"` di `/admintgadink`.)
2. **Semua Bullet Points Pengalaman Kerja Hilang:** Preflight mereset `ul { list-style: none; }`, sementara `.cv-bullets` di [globals.css](../../app/globals.css#L289) hanya mengatur `padding-left: 20px` tanpa `list-style: disc`. Akibatnya, seluruh poin pencapaian di *Selected Experience* terlihat seperti paragraf mengambang tanpa tanda bullet!
3. **Navigasi Modal Terbatas:** Header modal hanya menampilkan teks `"CV"` dan tombol `Ã—`; pengunjung tidak diberi pintasan `Open full page â†—` untuk membuka/mencetak `/cv` di tab penuh.

#### Rekomendasi Perbaikan (After)
- Kembalikan `font-weight: 800` pada `.cv-header h1`, `font-weight: 700` pada `.cv-page section h2` & `.cv-entry h3`, dan `list-style: disc` pada `.cv-bullets`.
- Ubah label bar modal menjadi `"Curriculum Vitae"` + tambahkan link sekunder `"Open full page â†—"` di sebelah tombol tutup.
- Rapikan baris kontak dengan ikon mikro dan pemisah titik (`Â·`) agar lebih mudah dipindai oleh HR/rekruter dalam 5 detik pertama.

````carousel
![BEFORE â€” CV Modal aktual: "Gading Utama" tipis (weight 400) dibanding subtitle bold di bawahnya, judul role tipis, dan seluruh bullet points (â€¢) hilang ter-reset Tailwind Preflight](./assets/before-07-cv-dialog.png)
<!-- slide -->
![AFTER â€” Rekomendasi CV Modal: "Gading Utama" ExtraBold 800 yang berwibawa, role bold + date pill, bullet points (â€¢) terlihat jelas, dan tombol "Open full page â†—" di header modal](./assets/after-03-cv-modal.jpg)
````

---

### Area 4: Tools & Workflow + Contact & Footer (Inkonsistensi Homepage vs Case Study)

#### Diagnosa Masalah (Before)
Bandingkan langsung screenshot `before-05-tools-contact-desktop.png` (Homepage) dengan `before-12-case-footer.png` (Halaman Studi Kasus `/work/listinghub`):
1. **Aksen Headline Hilang di Case Study & `/works`:** Homepage menyorot `"useful."` dengan gradien cyan-blue via `<em>` ([site.ts:141](../../lib/db/site.ts#L134-L142)), tetapi [AuraFooter.tsx:11](../../components/public/study-case/AuraFooter.tsx#L11) merender seluruh baris dalam `<span>` putih polos!
2. **Posisi Ikon `Copy email` Terbalik & Tombol Meleset 8px Secara Vertikal:**
   - Di Homepage (`site.ts:159`): `Copy email [âœ‰]` (ikon di **kanan**).
   - Di Case Study (`CopyEmailButton.tsx:22`): `[âœ‰] Copy email` (ikon di **kiri**).
   - Karena `.contact-copy-email` memakai `margin: 8px 0 8px 12px` ([showcase.css:702](../../public/assets/css/showcase.css#L702)) tanpa flex container `align-items: center`, tombol `Chat on WhatsApp` dan `Copy email` tidak sejajar secara vertikal pada `before-12-case-footer.png`!
3. **Kolom *Marketing* Terlalu Sepi & Contact Tanpa Konteks Ketersediaan:** Di *Tools & workflow*, kolom *Marketing* hanya berisi 1 teks `"Meta Ads Manager"`. Di section Contact, tidak ada kalimat pengantar/status ketersediaan, dan sisi kiri `.contact-bottom` kosong sehingga 3 ikon sosmed menggantung sendirian di kiri.
4. **Sticky Header Scroll-Spy Tidak Pernah Mengaktifkan `Let's talk`:** Pada `before-05-tools-contact-desktop.png`, meski sudah di dasar halaman (Contact & Footer), menu header tetap menggarisbawahi `About`!

#### Rekomendasi Perbaikan (After)
- Samakan komponen rendering Contact/Footer antara Homepage dan `AuraFooter.tsx`: bungkus kata terakhir (`useful.`) dengan `<em>`, samakan posisi ikon `Copy email` di kanan, bungkus grup tombol dalam `.actions` (`display: flex; align-items: center; gap: 12px`), dan tambahkan `id="contact"` pada `AuraFooter` agar link `Letâ€™s talk` di header halaman studi kasus langsung scroll mulus ke footer halaman aktif (tidak melompat balik ke `/`).
- Ubah daftar teks polos di *Tools & workflow* menjadi *compact pill tags* yang seimbang pada ketiga kolom.
- Tambahkan *availability pill* halus (`Available for career opportunities & collaborations`), 1 kalimat konteks lokasi & peran, serta signature di kiri bawah (`Surabaya, Indonesia Â· Respon dalam 24 jam`) berpasangan dengan 3 ikon sosial di kanan bawah.

````carousel
![BEFORE (Homepage) â€” Kolom Marketing hanya 1 item, Contact tanpa teks konteks, ikon sosmed menggantung di kiri, dan header masih menyorot "About"](./assets/before-05-tools-contact-desktop.png)
<!-- slide -->
![BEFORE (Case Study) â€” AuraFooter kehilangan aksen cyan pada "useful.", ikon Copy email terbalik ke kiri, dan tombol tidak sejajar vertikal (+8px offset)](./assets/before-12-case-footer.png)
<!-- slide -->
![AFTER â€” Rekomendasi Tools & Contact/Footer: 3 kolom pill tags seimbang, availability badge, aksen cyan konsisten, tombol sejajar presisi, dan footer bottom bar yang seimbang](./assets/after-04-tools-contact-footer.jpg)
````

---

### Area 5: Pemeriksaan Tambahan (Hero, Mobile, Case Study & Admin Login)

Berikut bukti visual kondisi saat ini pada permukaan lain yang telah diaudit:

````carousel
![Desktop Hero (Before) â€” Sangat kuat dan bersih; cukup ubah straight apostrophe "Let's talk" â†’ "Letâ€™s talk"](./assets/before-01-hero-desktop.png)
<!-- slide -->
![Mobile Hero 390px (Before) â€” Zero overflow, tipografi dan filter wrap rapi; perhatikan tombol filter bisa lebih kompak](./assets/before-08-mobile-hero.png)
<!-- slide -->
![Mobile Menu Dialog (Before) â€” Bug scroll-spy: "About Gading" langsung aktif (biru bergaris bawah) saat dibuka padahal user berada di posisi atas/karya](./assets/before-09-mobile-menu.png)
<!-- slide -->
![Case Study Top /work/listinghub (Before) â€” Struktur kuat, namun .case-visual--wide terpotong di 1024px dan link atribusi Sketchfab tidak membuka tab baru](./assets/before-11-case-study-top.png)
<!-- slide -->
![Admin Login /admintgadink (Before) â€” Kontras baik, namun "Masuk ke admin" turun ke font-weight 400 (Preflight) & autoFocus aktif di mobile](./assets/before-13-admin-login.png)
````

---

## 5. Daftar Temuan Lengkap & Roadmap Perbaikan Prioritas

```mermaid
flowchart LR
    P0["P0: Critical Bugs\n(1-2 Jam)"] --> P1["P1: Visual & Consistency\n(Half Day)"]
    P1 --> P2["P2: UX Elevation\n(1 Hari)"]
    P2 --> P3["P3: Code Hygiene & SEO\n(Half Day)"]
```

### P0 â€” Wajib Perbaiki Segera (*Critical / High-Impact Regressions*)

| ID | Kategori | Masalah & Lokasi File | Rekomendasi Fix Teknis |
| :--- | :--- | :--- | :--- |
| **QA-01** | Responsive Bug | `.case-visual--wide` overflow/terpotong kiri-kanan di `1024px` (`left: -43.5px`). File: [globals.css:71-81](../../app/globals.css#L71-L81) | Ganti margin negatif tetap menjadi `margin-inline: calc(50% - min(50vw - 32px, 640px))` atau naikkan breakpoint ke `@media (min-width: 1200px)`. |
| **UI-01** | Typography Bug | CV & Admin `h1`/`h2`/`h3` kehilangan bold weight (`400`) & `.cv-bullets` kehilangan marker `â€¢` karena Tailwind Preflight. File: [globals.css:158](../../app/globals.css#L158), [globals.css:278-290](../../app/globals.css#L278-L290) | Tambahkan `font-weight: 800` pada `.cv-header h1` & `.admin-login-card h1`, `font-weight: 700` pada `.cv-page h2, .cv-entry h3`, dan `list-style: disc;` pada `.cv-bullets`. |
| **UX-01** | Navigation Bug | Scroll-spy tidak pernah mengaktifkan `Let's talk` di footer desktop dan salah mengaktifkan `About Gading` di mobile menu. File: [showcase.js:15-26](../../public/assets/js/showcase.js#L15-L26) | Tambahkan deteksi batas bawah halaman (`window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40`) untuk mengaktifkan `#contact`, dan kecualikan tombol filter (`[data-filter-kind]`) dari perhitungan koordinat section scroll-spy mobile. |

### P1 â€” Konsistensi Visual & Komponen (*Major UI/UX*)

| ID | Kategori | Masalah & Lokasi File | Rekomendasi Fix Teknis |
| :--- | :--- | :--- | :--- |
| **UI-02** | Grid Consistency | 3 gaya kartu & 3 rasio aspek bercampur di `/works` & tablet 2-kolom (`~78px` dead gap di bawah `GMD Sporty Timer`). File: [work-card-html.ts:15-44](../../lib/work-card-html.ts#L15-L44), [works.js:277-327](../../public/assets/js/works.js#L277-L327) | Gunakan satu komponen kartu ber-border + frame `4:3` + category pill badge pada mode `All`; pertahankan rasio khusus `4:5`/`3:4` hanya saat filter kategori tunggal aktif. |
| **UI-03** | Footer Parity | `AuraFooter` kehilangan aksen cyan pada `"useful."`, ikon `Copy email` di kiri (berbeda dengan homepage di kanan), dan tombol miring 8px. File: [AuraFooter.tsx:10-12](../../components/public/study-case/AuraFooter.tsx#L10-L12), [CopyEmailButton.tsx:21-24](../../components/public/CopyEmailButton.tsx#L21-L24), [showcase.css:702](../../public/assets/css/showcase.css#L702) | Samakan highlight `<em>` kata terakhir di `AuraFooter`, pindahkan `<Mail />` ke sebelah kanan teks di `CopyEmailButton`, bungkus tombol dalam flex container `gap: 12px` tanpa `margin: 8px 0`, dan beri `id="contact"` pada `AuraFooter`. |
| **UI-04** | Contrast & Polish | Miniatur browser di *Web Apps* (`#22251fâ†’#10120e`) nyaris tak terlihat; tile warna olive lama bentrok dengan Arctic Sprint slate. File: [showcase.css:522-542](../../public/assets/css/showcase.css#L522-L542) | Ganti gradien tile/mini-browser ke `linear-gradient(145deg, #21262d, #13161b)` dengan border `rgba(243,240,232,.18)` dan naikkan opacity `.browser-wireframe i` ke `.14`. |

### P2 â€” Peningkatan Kedalaman UX & Konversi (*Value-Add*)

| ID | Kategori | Masalah & Lokasi File | Rekomendasi Fix Teknis |
| :--- | :--- | :--- | :--- |
| **UX-02** | Information Scent | Kartu *What I do* terlalu kosong di 55% area kiri; About kehilangan signature & deskripsi ringkas. File: [index.html:71-77](../../public/index.html#L71-L77), [site.ts:236-240](../../lib/db/site.ts#L236-L240) | Tambahkan 1 baris deliverable subtitle di tiap kartu *What I do*; pastikan animasi GSAP About ([capabilities-motion.js:18-22](../../public/assets/js/capabilities-motion.js#L18-L22)) memiliki threshold lebih rendah (`0.15`) agar tidak pernah tertahan di state pudar. |
| **UX-03** | Conversion Context | Section Contact tidak menjelaskan status ketersediaan / lokasi, dan kolom *Marketing* di *Tools & workflow* hanya 1 item. File: [index.html:86-88](../../public/index.html#L86-L88) | Tambahkan *availability badge* + 1 baris konteks singkat (Surabaya / remote), seimbangkan 3 kolom Tools dengan gaya *pill tags*, dan tambahkan tombol `Open full page â†—` pada header `cv-dialog.js`. |
| **UX-04** | Navigation Safety | Link eksternal Sketchfab & CC BY 4.0 di `/work/listinghub` tidak memakai `target="_blank"`. File: [page.tsx:163-168](../../app/work/%5Bslug%5D/page.tsx#L163-L168) | Tambahkan `target="_blank" rel="noopener noreferrer"` pada kedua tag `<a>`. |

### P3 â€” Kebersihan Kode, Aksesibilitas & SEO (*Engineering Hygiene*)

| ID | Kategori | Masalah & Lokasi File | Rekomendasi Fix Teknis |
| :--- | :--- | :--- | :--- |
| **QA-02** | Sticky / Scroll Safety | `html:has(.showcase)` memakai `overflow-x: hidden`. File: [showcase.css:711](../../public/assets/css/showcase.css#L711) | Ubah ke `overflow-x: clip` agar `position: sticky` aman di semua browser. |
| **QA-03** | SEO Completeness | `/works` dan `/cv` belum terdaftar di sitemap. File: [sitemap.ts:24-33](../../app/sitemap.ts#L24-L33) | Tambahkan `works` (priority `0.95`) dan `cv` (priority `0.85`) ke array route `sitemap.ts`. |
| **QA-04** | Lint & A11y Polish | 2 warning `exhaustive-deps` ([SiteManager.tsx:75](../../components/admin/SiteManager.tsx#L75), [WorksManager.tsx:134](../../components/admin/WorksManager.tsx#L134)), mobile `autoFocus` di [AdminLoginForm.tsx:16](../../components/admin/AdminLoginForm.tsx#L16), serta dead code Cheerio di [site.ts:226-229](../../lib/db/site.ts#L226-L229) & ~35 KB dead CSS di `showcase.css`. | Bersihkan dead CSS legacy, guard `emailRef.current?.focus()` dengan `matchMedia('(pointer: fine)').matches`, tambahkan `spellCheck={false}`, dan rapikan curly apostrophe `â€™` secara konsisten. |

---

## 6. Cuplikan Kode Perbaikan Siap Pakai (Quick Wins P0 & P1)

### 1. Fix `.case-visual--wide` Overflow + CV & Admin Typography (`app/globals.css`)
```css
/* Fix overflow at 1024pxâ€“1199px */
.case-visual--wide {
  margin-left: calc(50% - min(50vw - 32px, 640px));
  margin-right: calc(50% - min(50vw - 32px, 640px));
}
@media (max-width: 1023px) {
  .case-visual--wide {
    margin-left: -16px;
    margin-right: -16px;
  }
}

/* Fix Tailwind Preflight regression on CV & Admin Login */
.admin-login-card h1 { font-weight: 800; }
.cv-header h1 { font-weight: 800; }
.cv-page section h2 { font-weight: 700; color: #545651; }
.cv-entry h3 { font-weight: 700; }
.cv-bullets { list-style: disc; margin: 0; padding-left: 20px; line-height: 1.75; }
```

### 2. Fix Scroll-Spy Footer & Mobile Menu (`public/assets/js/showcase.js`)
```js
function updateActive() {
  const headerH = header?.getBoundingClientRect().height || 72;
  const threshold = headerH + window.innerHeight * 0.25;
  const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;

  navigationGroups.forEach((navigation) => {
    const sections = [...new Set(
      navigation
        .map((link) => document.getElementById(link.hash.slice(1)))
        .filter((el) => el && !el.hasAttribute('data-filter-kind'))
    )];
    const current = nearBottom && sections.find((s) => s.id === 'contact')
      ? sections.find((s) => s.id === 'contact')
      : sections
          .filter((section) => section.getBoundingClientRect().top <= threshold)
          .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0];

    navigation.forEach((link) => {
      const active = !!current && link.hash === `#${current.id}`;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  });
  frame = null;
}
```

### 3. Fix `AuraFooter.tsx` Accent Parity & Button Alignment (`components/public/study-case/AuraFooter.tsx` + `CopyEmailButton.tsx`)
```tsx
// Helper untuk accent kata terakhir (konsisten dengan Homepage)
function renderContactTitle(title: string) {
  const lines = title.split('\n');
  return lines.map((line, i) => {
    if (i !== lines.length - 1) return <span key={i}>{i > 0 && <br />}{line}</span>;
    const at = line.lastIndexOf(' ');
    return (
      <span key={i}>
        {i > 0 && <br />}
        {at < 0 ? '' : line.slice(0, at + 1)}
        <em>{line.slice(at + 1)}</em>
      </span>
    );
  });
}

// Di dalam AuraFooter.tsx: beri id="contact" & bungkus tombol dalam .actions
<section id="contact" className="contact-section" aria-labelledby="case-contact-title">
  ...
  <div className="actions">
    <a className="button button-dark" href={values.whatsapp} target="_blank" rel="noopener noreferrer">
      {values.contactButton}
      <MessageCircle className="icon" aria-hidden="true" />
    </a>
    {cv.email && <CopyEmailButton email={cv.email} />}
  </div>
</section>
```
*(Dan di `CopyEmailButton.tsx`, letakkan ikon `<Mail />` / `<Check />` **setelah** teks `{state === 'success' ? 'Copied' : 'Copy email'}` agar identik dengan tombol Homepage, serta hapus `margin: 8px 0 8px 12px` pada `.contact-copy-email` di `showcase.css`.)*

---

> [!TIP]
> Jika Anda ingin saya langsung mengeksekusi perbaikan **P0 + P1** (atau seluruh roadmap P0â€“P3) ke dalam kode repositori lalu memverifikasi ulang seluruh hasil perubahannya secara visual di browser, cukup balas **"Eksekusi P0â€“P1"** atau **"Eksekusi semua"**!

