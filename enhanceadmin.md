# Audit admin Gading — dari unggah sampai tayang

**Keputusan utama** — Jadikan **Tambah video**, **Tambah desain**, atau **Tambah aplikasi** sebagai pintu masuk sesuai kategori. Setelah file dipilih, tampilkan apa yang akan dibuat, apa yang kurang, dan apa yang akan tayang. Pisahkan pengaturan koleksi dari pekerjaan mengisi satu proyek.

[Daftar](#daftar) · [Editor](#editor) · [Koleksi media](#koleksi-media) · [Unggah massal](#unggah-massal) · [Uji penerimaan](#uji-penerimaan)

## Dasar audit

- **Live** — [Admin produksi](https://portfolio-gading.vercel.app/admintgadink/dashboard/works) berhasil dibuka dengan sesi Chrome aktif. Saya meninjau Ringkasan, tiga kategori, editor aplikasi dan desain, tambah video, pilihan Instagram, koleksi video, preview Website, dan kontrol AI. Saya memeriksa daftar, editor video dan awal pemuatan modal pada viewport 390 × 844, serta modal yang sudah dimuat di desktop.
- **Kode** — checkout lokal `b702644`. Temuan tentang penyimpanan, validasi, CV, Sampah dan kondisi gagal berasal dari pembacaan kode. Versi produksi belum dicocokkan per commit.
- **Batas** — Saya membatalkan percobaan tambah video sendiri. Saya tidak mengirim file, menyimpan, menerbitkan, memulihkan, menghapus konten, atau menjalankan Gemini. Login dari nol, perangkat fisik dan transaksi server belum diuji.
- **Visual** — sisi kiri adalah rekonstruksi ringkas berdasarkan tampilan dan kode, sisi kanan rancangan. Ilustrasi sampul, nama berkas dan simulasi kegagalan bukan data pengujian. Aksen biru mengikuti arah Arctic Sprint. Admin live terlihat emas saat diperiksa.

**Nilai heuristik alur unggah 5/10.** Tiga hambatan utama mengurangi skor awal 10. Aksi utama bersaing dengan publikasi koleksi (−2), pengguna harus menebak isi file (−2), dan status simpan kurang jelas (−1). Ini penilaian desain, bukan hasil survei. Untuk mencapai 10, ketiga masalah harus lolos uji tugas tanpa petunjuk, termasuk saat satu file gagal.

## Urutan perbaikan

| Prioritas | Bukti dan akibat | Perubahan pertama |
|---|---|---|
| P0 · risiko salah terbit | **Kode** · Setelah Simpan draft gagal, tombol utama berubah menjadi Coba lagi tetapi tetap memanggil publikasi. Jika data valid dan koneksi pulih, versi itu bisa tayang. Belum direproduksi di produksi. | Simpan jenis operasi yang gagal. Tampilkan **Coba simpan draf** atau **Coba terbitkan** dengan handler masing-masing. |
| P0 · kepastian simpan | **Kode** · Impor dan pengurutan mengubah daftar lokal. Pesan sudah menyebut draf sebelum server mengonfirmasi. | Bedakan file terunggah, perubahan lokal, dan draf tersimpan. Sediakan Simpan draf pada daftar. |
| P0 · lingkup terbit | **Live + kode** · Draf aplikasi muncul di Video. Tinjauan koleksi mencakup semua kategori. Pengguna bisa menyertakan revisi lain walau sudah ada dialog pemeriksaan. | Pisahkan terbit satu item dari tinjauan semua perubahan. Tampilkan nama dan jumlah tepat sebelum konfirmasi. |
| P1 · pilih media | **Live** · Empat video memiliki ikon serupa dan nama panjang terpotong. | Poster, judul yang dikenali, pilihan terlihat dan preview sesuai permintaan. |
| P1 · tambah proyek | **Live** · Ada Tambah video, Upload massal, Tambahkan video dan Upload video di satu layar. | Satu pintu masuk, jumlah file menentukan alurnya. |
| P1 · validasi | **Kode** · MP4 dan WebM diterima di editor tunggal, hanya MP4 di impor. Pesan format generik. | Pakai aturan yang sama di input, drag-and-drop, koleksi dan server. |
| P1 · studi kasus | **Live + kode** · Screenshot ada di Studi kasus, tautan wajib berada di Galeri & link. | Taruh URL utama bersama judul dan cover. Beri nama tab sesuai isi. |
| P2 · navigasi | **Kode** · Saat keluar editor, halaman kembali ke atas dan fokus menuju baris pertama. | Pulihkan kategori, filter, scroll dan fokus ke proyek asal. |

## Daftar

![Perbandingan daftar video dan prioritas tombol](docs/enhanceadmin/daftar.svg)

Di layar 390 px dengan Upload massal terbuka, item pertama baru terlihat dekat y=760. Draf **Literally... My Daily App** mengambil tempat teratas walaupun kategori **Video** sedang aktif. Bandingkan kiri saat panel terbuka dengan kanan saat aksi tambah dipindahkan ke editor.

- Pertahankan kategori dan pencarian. Gunakan **+ Video** dengan nama aksesibel **Tambah video**. Arahkan langsung ke editor. Di desktop, area unggah menerima beberapa file sekaligus. Di HP, pemilih file mendukung pilihan jamak.
- Tempatkan **Atur urutan**, **Pilihan homepage** dan akses impor lanjutan di **Atur koleksi**. Saat pencarian aktif, sediakan **Hapus filter untuk mengurutkan**. Jangan sembunyikan opsi pemulihan di menu tiap item.
- Ganti banner draf lintas kategori dengan tautan ringkas **1 revisi di Web / Apps**. Tautan membuka rincian. Penerbitan seluruh koleksi tetap tersedia lewat aksi tersendiri.
- Tampilkan versi publik dan revisi bersama. Contoh **Tayang · Ada revisi** untuk proyek yang masih tersedia online. Gunakan **Draf baru** hanya saat belum punya versi publik. Ini menjelaskan kenapa Ringkasan bisa menampilkan 20 tayang sekaligus satu draf.

## Editor

![Perbandingan editor tambah video pada HP](docs/enhanceadmin/editor.svg)

**Video dari perangkat** → Pilih video → lihat poster otomatis → cek judul → Terbitkan video. Saat belum ada media, sorot **Pilih video**. Setelah file siap, pindahkan prioritas ke **Terbitkan video**. Sediakan **Simpan draf** jika ada perubahan. Hindari judul tersimpan berupa “Video baru”. Pakai nama file yang dirapikan sebagai usulan yang bisa diedit.

| Jenis | Yang langsung terlihat | Saat diperlukan |
|---|---|---|
| File video | MP4 / WebM, maks. 40 MB, judul, poster | Ambil frame, ganti sampul hingga 4 MB, tautan Instagram pendamping, link file langsung. Jika poster gagal, simpan videonya dan minta sampul tanpa unggah ulang. |
| Instagram | Link Reel atau postingan, judul, sampul | Perlihatkan tujuan klik pengunjung. Jangan minta file lokal atau menjanjikan autoplay. Pertahankan isian saat ganti sumber. |
| Desain | Gambar utama, judul, preview proporsi asli | Saat memilih beberapa gambar, tanyakan **Satu galeri** atau **Proyek terpisah** sebelum membuat item. Izinkan pilih sampul dan urutkan gambar dengan tombol. |
| Web / Apps | Judul, URL aplikasi, cover, ringkasan | Pilih **Tautan saja** atau **Studi kasus**. Untuk studi kasus tampilkan Masalah, Solusi, Hasil, lalu Cerita & screenshot. AI opsional. Video demo dan layout masuk Lanjutan. |

**Contoh spesifik.** Di Internal Listing Hub, tab Galeri & link berisi Link aplikasi, Video demo, Edit layout & bantuan AI, dan Pengaturan. Gunakan **Proyek / Studi kasus / Lanjutan**. Di desain, ubah “Desain satuan 0 gambar” menjadi **Tambah gambar lain** ketika cover sudah ada. Pertahankan pratinjau publik setelah ada konten.

**Publikasi.** Untuk item baru, hapus centang “Tampilkan di website” dari alur utama. **Simpan draf** menjaga konten privat dan **Terbitkan video** menayangkan item aktif saja. Untuk item lama gunakan **Terbitkan revisi**. Pindahkan **Sembunyikan dari website** ke menu tindakan. Saat tombol belum bisa digunakan, jelaskan hanya kolom yang kurang di dekat input. Pertahankan validasi server.

## Koleksi media

![Perbandingan daftar berkas video dan pilihan dengan poster](docs/enhanceadmin/media.svg)

- Hubungkan URL media dengan judul dan poster portofolio yang memakainya. Simpan nama asli untuk unggahan berikutnya. Jika belum ada relasi, gunakan tanggal dan ekstensi serta tombol preview. Jangan mengubah URL aset lama.
- Tampilkan gambar ringan. Muat video hanya saat pengguna meminta preview. Hindari empat pemutar aktif sekaligus. Jika poster tidak ada, tetap tampilkan identitas file dan opsi putar.
- Pilihan tunggal langsung menampilkan centang dan **Gunakan video ini**. Tampilkan jumlah untuk pilihan jamak. Pencarian perlu mencakup halaman berikutnya atau nyatakan batas pencarian.
- Pisahkan **Tempel link file** dari pemilihan file tersimpan. Gunakan satu dialog dengan tombol tutup tetap terlihat, daftar bergulir dan aksi bawah tetap terjangkau. Pertahankan fokus awal pada tombol tutup dan kembalikan fokus ke pemicu setelah Esc.

## Unggah massal

![Simulasi dua video berhasil dan satu format salah](docs/enhanceadmin/massal.svg)

Contoh tiga file. Dua berhasil, satu MOV ditolak. Simpan dua draf yang siap tanpa mengulang unggahan. Baris gagal tetap tersedia untuk **Ganti file** atau **Keluarkan**. Gunakan **Coba lagi** hanya jika mengulang file yang sama bisa berhasil, misalnya koneksi putus.

| Keadaan | Teks yang terlihat | Aksi |
|---|---|---|
| Transfer berjalan | Mengunggah 2 dari 3 · 60% | Blokir submit ganda. Angka mengikuti progres aktual file. |
| File diterima, item belum disimpan | 2 video siap disimpan | Simpan 2 draf video |
| Server menerima draf | 2 draf tersimpan | Buka draf |
| Format salah | Event.mov · Pilih MP4 atau WebM | Ganti file |
| Koneksi putus saat simpan | Draf belum tersimpan | Coba simpan lagi |
| Revisi berubah di tab lain | Versi baru tersedia | Bandingkan perubahan sebelum menimpa |
| Terbit berhasil | Tayang | Lihat di website |

Pertahankan retry khusus file gagal yang sudah ada. Hindari menumpuk pesan inline, toast unggah dan toast draf untuk kejadian yang sama. Jangan menawarkan **Terbitkan 2 video** sampai API mendukung pilihan tersebut secara terisolasi. Tahap pertama cukup simpan draf dan buka editor per item.

## Laman admin lainnya

| Area | Temuan | Arahan |
|---|---|---|
| Ringkasan | Edit homepage dan Kelola portofolio mengarah ke pekerjaan berbeda. | Tambahkan pintasan **Tambah portofolio** dengan pilihan jenis. Gunakan editor yang sama dengan daftar. Pisahkan statistik aktivitas dari pekerjaan tertunda. |
| Website & CV | Satu bilah terbit di atas tiga tab. Preview memakai isi homepage. | Sebelum terbit, tampilkan hanya bagian yang berubah, misalnya **Header dan PDF CV**. Bedakan ganti PDF unduhan dan edit isi CV. |
| Pengaturan AI | Ganti key, Simpan nonaktif, Tes koneksi dan Kelola API key tersedia. | Pertahankan key tertutup dan Simpan nonaktif saat data sama. Gunakan nama aksi spesifik di menu lanjutan. Kegagalan AI tidak boleh menghalangi input manual. |
| Sampah | Kode sudah menyediakan sisa waktu dan status setelah pemulihan. | Pertahankan informasi tersebut. Tulis **Pulihkan & tayangkan** bila item langsung kembali publik. Setelah hapus, perbarui jumlah tanpa popup kedua. |
| Keluar editor | Saat percobaan ganti sumber, dialog Buang editan? memberi pilihan Batal dan Buang editan. | Gunakan **Lanjut edit** dan **Buang perubahan**. Tampilkan hanya jika berbeda dari kondisi awal. |
| Warna dan fokus | Aksen live emas bersaing antara banner, kategori dan tombol. | Satu aksi utama biru–cyan, teks gelap. Tab aktif cukup garis dan bobot huruf. Gunakan ikon serta teks untuk status. Sisakan outline keyboard. |

## Catatan implementasi

1. [WorksManager](components/admin/WorksManager.tsx#L196) membedakan publikasi satu ID dan snapshot koleksi. Simpan draf mengirim snapshot. [Impor](components/admin/WorksManager.tsx#L292) dan [urutan](components/admin/WorksManager.tsx#L255) hanya memperbarui state di handler tersebut. [useManualSave](components/admin/useManualSave.ts) mengawasi status lokal. Kaitkan kata “tersimpan” dengan respons yang berhasil. Uji konflik revisi dan jangan mengubah draf lain diam-diam.
2. [PublicationBar](components/admin/PublicationBar.tsx) mengganti teks aksi menjadi “Coba lagi” saat gagal. Pertahankan jenis tindakan yang gagal. **Coba simpan draf** harus memanggil simpan, bukan terbit. [PublishReview](components/admin/PublishReview.tsx) sudah punya rincian koleksi dan pemulihan fokus.
3. [FileDrop](components/admin/FileDrop.tsx#L72) memproses antrean, membuat poster dan menyimpan daftar gagal. Samakan aturan [impor](components/admin/WorksManager.tsx#L490) dengan [editor video](components/admin/VideoSourceEditor.tsx#L40) dan [server](app/api/admin/media/video/route.ts). [Daftar media](app/api/admin/media/route.ts#L85) memakai nama storage. Pisahkan nama tampilan dan kunci penyimpanan.
4. [Kesiapan aplikasi](lib/work-readiness.ts#L3) bisa menerima studi kasus tanpa URL, sedangkan [schema terbit](lib/works.ts#L114) mensyaratkan URL aplikasi publik non-demo. [Editor](lib/work-editor.ts#L15) juga memeriksa tiga kolom cerita. Pakai satu hasil validasi yang konsisten di daftar, editor dan tinjauan. Pertahankan aturan saat ini sampai ada keputusan produk.
5. [Preview studi kasus](components/admin/WorksManager.tsx#L332) dapat menyimpan perubahan sebelum membuka pratinjau. Gunakan preview lokal atau label **Simpan draf & lihat** bila memang menulis ke server. [Website dan CV](components/admin/SiteManager.tsx#L169) perlu ringkasan perubahan lintas tab.
6. [Navigasi editor](components/admin/WorksManager.tsx#L141) memakai replaceState dan fokus baris pertama. Simpan ID pemicu dan posisi daftar. Jika item hilang, fokus ke tetangga terdekat atau tombol tambah.

## Tata letak yang diusulkan

- **HP 360–430 px** — satu kolom, margin 16 px, label ke input 8 px, antarbidang 16 px, antarkelompok 24 px. Area sentuh minimal 44 px. Sediakan ruang bawah sesuai tinggi bilah aksi dan safe area. Saat keyboard terbuka, kolom yang salah tetap terlihat.
- **Desktop** — sejajarkan judul, konten dan aksi pada satu bidang maksimal 1.120 px. Form kiri fleksibel, preview kanan 340 px dengan sela 32 px. Gabungkan menjadi satu kolom bila ruang formulir kurang dari 480 px. Jangan ulangi tombol Terbitkan di dua tempat.
- **Aksesibilitas** — gunakan label sumber yang bisa dipilih dengan keyboard, status progres yang diumumkan tanpa membacakan setiap persen, dan fokus ke field bermasalah setelah tab atau panelnya dibuka. Terima file lewat pemilih standar selain seret dan lepas.

## Uji penerimaan

Daftar ini untuk verifikasi di staging setelah implementasi. Gunakan data uji tanpa menyentuh koleksi produksi.

- [ ] Dari Ringkasan dan Video, masuk editor yang sama. Di 390 px, pemilih file terlihat tanpa scroll. Di desktop, preview tidak menutupi input.
- [ ] Unggah MP4 dan WebM satuan serta massal. Tolak file lebih dari 40 MB sebelum transfer. Uji gambar di atas 4 MB. Pastikan MOV menawarkan penggantian.
- [ ] Simulasikan gagal ekstraksi poster. Video tetap bisa dipakai. Pilih frame atau unggah sampul, lalu lihat preview tanpa transfer ulang.
- [ ] Unggah dua poster sebagai satu galeri, ulang sebagai dua proyek. Pastikan jumlah, urutan, sampul dan judul sesuai pilihan.
- [ ] Putus jaringan setelah transfer dan sebelum konfirmasi simpan. Jangan tampilkan status tersimpan. Coba simpan lagi, muat ulang dan cek tidak ada duplikasi.
- [ ] Siapkan draf aplikasi lalu terbitkan satu video. Versi publik aplikasi dan drafnya harus tetap sama. Ulang dengan salah satu draf lain belum lengkap.
- [ ] Uji kegagalan Simpan draf lalu retry. Pastikan tidak ada permintaan publikasi. Uji juga akun di dua tab dan konflik revisi.
- [ ] Buka studi kasus tanpa URL. Daftar, editor dan review harus menyebut syarat yang sama. Fokus ke URL saat pengguna memperbaiki.
- [ ] Buka proyek ke-13, kembali, lalu periksa fokus dan posisi scroll. Uji Tab, Esc, zoom 200%, keyboard HP, layar 360, 390, 768 dan 1440 px.
- [ ] Pindahkan item uji ke Sampah, pulihkan dan periksa status publik. Edit PDF CV dan homepage bersamaan, pastikan keduanya tercantum saat meninjau.

**Ukuran keberhasilan** — minta pengguna mengunggah satu video, menemukan kembali video tersebut, lalu menerbitkannya tanpa menyentuh revisi aplikasi lain. Catat salah pilih file, jumlah kembali ke layar sebelumnya, bantuan yang diminta, dan apakah pengguna dapat menjawab “apa yang sudah tayang?” sebelum serta sesudah menekan tombol. Bandingkan hasil dengan versi awal menggunakan tugas yang sama.
