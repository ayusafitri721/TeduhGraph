# TEDUHGRAPH — UI/UX & IMPLEMENTATION SPECIFICATION

> **Tujuan dokumen:** menjadi satu sumber instruksi untuk coding agent agar mengembangkan TeduhGraph sesuai mockup, konteks rute TransJakarta 1E, dan fokus mata kuliah Struktur Data Graph.
>
> **Prioritas:** pertahankan project yang sudah ada. Jangan membuat ulang project dari nol sebelum membaca struktur repository, package, komponen, dan data yang telah tersedia.

## 0. Instruksi utama untuk coding agent

Sebelum mengubah kode:

1. Baca seluruh struktur project, `package.json` atau file konfigurasi sejenis, routing, komponen UI, stylesheet, serta model data yang sudah ada.
2. Identifikasi framework dan bahasa pemrograman yang benar-benar digunakan. **Jangan mengganti stack** hanya karena spesifikasi ini memakai contoh struktur data berbentuk JavaScript.
3. Periksa halaman dan fitur yang telah berjalan. Pertahankan fungsi yang benar dan lakukan refactor bertahap.
4. Gunakan gambar `TeduhGraph_All_Pages_Reference.png` sebagai referensi visual keseluruhan. Gunakan screenshot awal pengguna sebagai acuan identitas dan konteks produk.
5. Implementasikan semua halaman dan interaksi yang dijelaskan dalam dokumen ini. Jangan berhenti pada mockup statis.
6. Data route yang belum diverifikasi harus diberi label `Perlu verifikasi` atau `Data simulasi`; jangan mengarang jarak, durasi, status genangan, lokasi shelter, atau jalur transfer.
7. Jangan menambahkan Dijkstra. Fitur pencarian shelter boleh menggunakan BFS sebagai fitur tambahan jika sesuai dengan materi yang diperbolehkan dosen. BFS menghitung jumlah edge, bukan jarak fisik atau waktu.
8. Setiap operasi Graph wajib memperbarui semua representasi yang bergantung padanya: visualisasi, Adjacency List, Adjacency Matrix, Degree, statistik, dan Activity Log.
9. Jangan menampilkan data statistik hard-coded. Semua angka harus dihitung dari struktur Graph yang sedang aktif.
10. Setelah implementasi, jalankan lint/test/build yang tersedia di repository dan perbaiki error yang ditemukan.

---

# 1. Identitas Produk

## 1.1 Nama dan tagline

**Nama:** TeduhGraph  
**Tagline:** Visualisasi keterhubungan koridor TransJakarta 1E dan akses menuju UPN Veteran Jakarta.

**Konteks perjalanan utama:** koridor TransJakarta 1E arah Pondok Labu menuju Blok M. Pengguna yang menuju UPN Veteran Jakarta dapat turun di sekitar One Belpark 2, lalu melanjutkan perjalanan dengan berjalan kaki menuju kampus. UPNVJ bukan halte yang dilewati langsung oleh bus 1E.

## 1.2 Deskripsi produk

TeduhGraph adalah aplikasi web edukatif untuk memvisualisasikan jaringan halte/ruas koridor TransJakarta 1E, koneksi pejalan kaki menuju UPNVJ, serta perubahan keterhubungan ketika satu atau beberapa ruas disimulasikan terganggu akibat hujan.

Aplikasi menempatkan **struktur data Graph** sebagai inti: Vertex, Edge, jenis hubungan, Adjacency List, Adjacency Matrix, Degree, operasi tambah/hapus, dan simulasi perubahan jaringan.

## 1.3 Tujuan pengguna

- Memahami urutan titik pemberhentian 1E pada arah perjalanan yang dipilih.
- Melihat koneksi dari halte One Belpark 2 menuju UPNVJ melalui jalur pejalan kaki.
- Memahami bagaimana Vertex dan Edge membentuk sebuah Graph.
- Menambah atau menghapus simpul dan hubungan untuk demonstrasi materi Graph.
- Mengamati dampak perubahan Edge terhadap struktur Graph.
- Menjalankan skenario hujan sebagai simulasi, bukan sebagai laporan kondisi cuaca/genangan real-time.

## 1.4 Batasan produk

- Fokus pada koridor 1E arah Pondok Labu → Blok M serta akses jalan kaki menuju UPNVJ.
- Peta di aplikasi adalah **visualisasi jaringan/topologi**, bukan peta navigasi berskala geografis kecuali data koordinat sudah tersedia dan diverifikasi.
- Status hujan/genangan adalah simulasi manual. Jangan mengesankan sebagai informasi resmi atau real-time.
- Jangan menyatakan seluruh halte/ruas terlindung dari hujan tanpa sumber yang jelas.
- Jangan menampilkan estimasi jarak/waktu sebagai fakta sebelum diverifikasi.
- Jangan mengklaim rute alternatif yang belum memiliki hubungan nyata dan terverifikasi.

---

# 2. Struktur Informasi dan Navigasi

Gunakan sidebar tetap di desktop dan navigasi ringkas di perangkat kecil.

| Urutan | Menu | Route/halaman | Fungsi |
|---|---|---|---|
| 1 | Beranda | `/` | Ringkasan perjalanan, graph utama, Mode Hujan, pencarian cepat |
| 2 | Graph Editor | `/graph-editor` | Operasi tambah/hapus/edit Vertex dan Edge |
| 3 | Representasi Graph | `/graph-structure` | Adjacency List, Matrix, Degree, dan perubahan |
| 4 | Cari Tempat Berteduh | `/shelter-finder` | Memilih simpul asal dan melihat shelter terhubung |
| 5 | Aktivitas | `/activity` | Log operasi dan riwayat skenario |
| 6 | Tentang | `/about` | Tujuan project, konsep Graph, sumber, dan batasan |

## 2.1 Global header

Semua halaman menggunakan header yang konsisten:

- Logo simbol Graph kecil di kiri.
- Nama `TeduhGraph` menggunakan serif display yang tenang atau serif sistem yang mirip screenshot awal.
- Subjudul: `TransJakarta 1E · Pondok Labu → Blok M · Akses UPNVJ`.
- Badge status data: `Prototype · Data perlu diverifikasi`.
- Toggle `Simulasi Hujan` di sisi kanan.
- Saat layar kecil, ringkas subtitle dan pindahkan menu ke drawer.

Mode Hujan tetap dapat diakses dari semua halaman. Toggle global harus memiliki satu state yang sama; jangan membuat toggle terpisah yang tidak sinkron di setiap halaman.

---

# 3. Design System

## 3.1 Arah visual

**Karakter:** dark transit operations dashboard, informatif, tenang, teknis, dan rapi.

Jangan gunakan gaya futuristik berlebihan, glow neon di semua elemen, gradient besar, ilustrasi AI generik, glassmorphism tebal, atau kartu yang terlalu banyak. Fokuskan tampilan pada Graph dan data.

## 3.2 Warna

Gunakan CSS variables berikut sebagai titik awal. Sesuaikan tipis bila perlu, tetapi pertahankan kontras dan konsistensi.

```css
:root {
  --app-bg: #091B24;
  --surface: #102832;
  --surface-raised: #142F3A;
  --surface-soft: #0D222C;
  --border: #234653;
  --border-strong: #315A68;

  --text-primary: #EAF2F4;
  --text-secondary: #A6BDC6;
  --text-muted: #78939E;

  --cyan: #64C6DF;          /* halte / hubungan bus */
  --cyan-strong: #36B6D5;
  --amber: #F4B43B;         /* simpul terpilih / fokus */
  --purple: #A58AF5;        /* UPNVJ / simpul kampus */
  --red: #F27678;            /* edge terganggu / error */
  --green: #65C99A;          /* berhasil / status tersedia */

  --shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 20px;
}
```

## 3.3 Warna semantik Graph

| Elemen | Warna | Penggunaan |
|---|---|---|
| Halte / simpul rute | Cyan | Vertex halte 1E |
| Simpul terpilih | Amber | Vertex yang sedang dipilih |
| UPNVJ | Purple | Simpul tujuan kampus |
| Edge normal bus | Cyan redup | Hubungan antarhalte |
| Edge jalan kaki | Amber dashed | Koneksi One Belpark 2 ke UPNVJ |
| Edge terganggu | Red | Jalur yang dinonaktifkan dalam simulasi |
| Status berhasil | Green | Operasi berhasil |

Jangan mengandalkan warna saja. Sertakan label, ikon, atau pola garis agar tetap mudah dipahami.

## 3.4 Tipografi

- Body: `Inter`, `Plus Jakarta Sans`, atau font sans-serif sistem yang telah tersedia.
- Wordmark `TeduhGraph`: serif display seperti `DM Serif Display` atau `Georgia`.
- Angka statistik: gunakan tabular numerals.
- Hindari terlalu banyak ukuran font. Hierarki cukup: page title, section title, body, label, caption.

## 3.5 Spacing dan bentuk

- Desktop content padding: 24–32 px.
- Jarak antarkartu: 16–20 px.
- Padding kartu: 18–22 px.
- Border tipis 1 px menggunakan `--border`.
- Radius kartu 14–20 px.
- Gunakan shadow sangat ringan; jangan membuat semua panel tampak mengambang.
- Graph canvas harus menjadi area visual terbesar.

## 3.6 Ikon

Gunakan satu keluarga ikon konsisten, misalnya Lucide. Hindari emoji sebagai ikon inti UI. Emoji boleh digunakan hanya pada catatan informal, bukan sebagai ikon navigasi.

---

# 4. Halaman 01 — Beranda

## 4.1 Tujuan

Memberi gambaran cepat tentang jaringan 1E, koneksi pejalan kaki ke UPNVJ, lokasi yang dipilih, serta dampak skenario hujan.

## 4.2 Desktop layout

- Lebar konten penuh di kanan sidebar.
- Sidebar kiri sekitar 88–104 px.
- Header global di bagian atas.
- Judul halaman: `Akses UPNVJ dari koridor 1E`.
- Deskripsi: `Lihat halte, koneksi pejalan kaki, dan dampak gangguan pada jaringan.`
- Area utama menggunakan grid 2 kolom: graph sekitar 70%, panel informasi sekitar 30%.
- Statistik ringkas berada di bawah graph.
- Bagian bawah halaman menampilkan panel representasi Graph ringkas dan aktivitas terakhir.

## 4.3 Komponen utama

### A. Graph route canvas

Tampilkan:
- Simpul halte 1E dalam urutan perjalanan arah Pondok Labu → Blok M.
- Edge antarhalte dengan garis cyan.
- One Belpark 2 diberi penanda khusus `Turun di sini` atau `Akses UPNVJ`.
- UPNVJ ditampilkan sebagai simpul kampus berwarna purple.
- Hubungan One Belpark 2 → UPNVJ ditampilkan sebagai garis putus-putus amber dan berlabel `Akses pejalan kaki`.
- Simpul yang dipilih memiliki ring/outline amber.
- Edge yang terganggu memiliki garis merah dan label `Terganggu`.
- Berikan legend yang ringkas: `Rute 1E`, `Akses jalan kaki`, `Ruas terganggu`, `Simpul terpilih`.

Jangan menempatkan UPNVJ sebagai halte bus. Jangan menghubungkan kampus langsung ke urutan bus tanpa Edge pejalan kaki terpisah.

### B. Trip summary

Panel `Perjalanan ke UPNVJ` berisi 3 langkah:
1. Naik 1E arah Blok M dari halte keberangkatan yang dipilih.
2. Turun di One Belpark 2.
3. Lanjutkan jalan kaki menuju UPNVJ.

Durasi dan jarak jalan kaki hanya ditampilkan jika telah diverifikasi. Jika belum, gunakan label `Estimasi perlu diverifikasi`.

### C. Detail simpul

Saat pengguna mengklik Vertex, tampilkan:
- Nama simpul.
- Kategori: Halte / Kampus / Titik transfer / Akses pejalan kaki.
- Rute terkait.
- Status perlindungan dari hujan: Ya / Tidak / Belum diverifikasi.
- Status koneksi: Aktif / Terganggu.
- In-degree, Out-degree, dan total degree jika model menggunakan Directed Graph.
- Daftar tetangga.
- Tombol `Lihat di Graph Editor`.

### D. Cari tempat berteduh — quick search

- Select lokasi awal.
- Tombol `Cari tempat berteduh`.
- Hasil ringkas: nama simpul shelter, jumlah edge dari titik awal, dan hubungan yang dilewati.
- Label kecil: `Jumlah edge pada Graph, bukan jarak meter.`
- Jika pencarian menggunakan BFS, tampilkan label `BFS` secara transparan.

### E. Statistik Graph

Angka dinamis:
- Total Vertex.
- Total Edge.
- Edge aktif.
- Edge terganggu.
- Simpul dengan status terlindung terverifikasi.

Jangan pakai angka contoh permanen seperti 12, 11, 10, atau 4. Nilai wajib mengikuti data.

## 4.4 Empty state

Jika data Graph belum tersedia, tampilkan pesan `Belum ada data jaringan` dan tombol `Muat data contoh`.

---

# 5. Halaman 02 — Graph Editor

## 5.1 Tujuan

Menjadi tempat pengguna mengelola struktur Graph secara langsung. Semua operasi di sini adalah operasi data sungguhan, bukan sekadar efek visual.

## 5.2 Layout

- Page title: `Graph Editor`.
- Subtitle: `Kelola simpul dan hubungan pada koridor 1E`.
- Toolbar di bagian atas: `Tambah Vertex`, `Hapus Vertex`, `Tambah Edge`, `Hapus Edge`, `Reset contoh`.
- Graph canvas di tengah.
- Detail/inspector panel di sisi kanan atau kiri sesuai ukuran layar.
- Di layar kecil, inspector menjadi drawer/bottom sheet.

## 5.3 Tambah Vertex

Form field:
- ID simpul — wajib dan unik (contoh internal V24).
- Nama lokasi — wajib.
- Kategori — Halte, Kampus, Titik Transfer, Akses Pejalan Kaki, Landmark.
- Nama rute — opsional, misalnya 1E.
- Status terlindung — Ya / Tidak / Belum diverifikasi.
- Status verifikasi — Terverifikasi / Perlu verifikasi / Data simulasi.
- Catatan — opsional.

Validasi:
- ID kosong ditolak.
- ID duplikat ditolak.
- Nama kosong ditolak.
- Tampilkan pesan error dekat field, bukan hanya toast.
- Setelah berhasil, tutup modal, pilih simpul baru, update Graph, seluruh representasi, statistik, dan log.

## 5.4 Hapus Vertex

- Pengguna memilih Vertex dari canvas atau dropdown.
- Tampilkan dialog konfirmasi berisi nama Vertex dan jumlah Edge terkait.
- Saat dikonfirmasi, hapus Vertex dan seluruh Edge yang terhubung dengannya.
- Catat operasi tersebut pada Activity Log.
- Jika ada fitur Undo, operasi ini dapat dipulihkan.

## 5.5 Tambah Edge

Form field:
- Simpul asal.
- Simpul tujuan.
- Jenis koneksi: Segmen bus 1E / Akses pejalan kaki / Transfer / Koneksi simulasi.
- Arah: Satu arah / Dua arah.
- Status: Aktif / Terganggu.
- Status verifikasi.

Validasi:
- Kedua Vertex harus sudah ada.
- Asal dan tujuan tidak boleh sama.
- Edge duplikat ditolak berdasarkan pasangan simpul + jenis koneksi + arah.
- Edge yang dua arah harus membuat hubungan balik pada struktur data.
- Edge satu arah hanya membuat hubungan dari asal ke tujuan.

## 5.6 Hapus Edge

- Bisa dengan memilih garis di canvas atau melalui form pilih pasangan simpul.
- Dialog konfirmasi harus menyebutkan kedua simpul.
- Hapus relasi dari struktur data dan seluruh representasi.

## 5.7 Inspector Vertex

Menampilkan nama, ID, kategori, status, daftar tetangga, In-degree, Out-degree, dan total degree jika Directed Graph digunakan.

## 5.8 Graph Editor interaction

- Klik simpul: pilih dan tampilkan inspector.
- Klik garis: pilih dan tampilkan detail Edge.
- Drag simpul: ubah posisi tampilannya tanpa mengubah koneksi data.
- Hover simpul: tampilkan nama singkat.
- Setelah operasi, tampilkan toast singkat dan baris perubahan di panel `Struktur berubah`.

---

# 6. Halaman 03 — Representasi Graph

## 6.1 Tujuan

Menunjukkan bahwa visualisasi, Adjacency List, Adjacency Matrix, dan Degree berasal dari satu struktur Graph yang sama.

## 6.2 Layout

- Page title: `Representasi Graph`.
- Subtitle: `Lihat struktur hubungan dalam bentuk daftar dan matriks.`
- Ringkasan: Vertex, Edge, jenis Graph, dan jumlah Edge aktif.
- Tabs: `Adjacency List`, `Adjacency Matrix`, `Degree`, `Perubahan terakhir`.

## 6.3 Adjacency List

- Tampilkan ID/nama Vertex di kiri.
- Tampilkan tetangga di kanan.
- Untuk Directed Graph gunakan arah eksplisit, misalnya `V1 → V2, V3`.
- Untuk hubungan dua arah, tandai `↔` atau jelaskan pada legend.
- Tampilkan badge status Edge: aktif/terganggu.
- Search/filter simpul.
- Pilih baris untuk menyorot Vertex dan tetangganya pada Graph canvas.

## 6.4 Adjacency Matrix

- Baris dan kolom berisi Vertex yang sama.
- Nilai 1 menunjukkan Edge tersedia dari simpul baris menuju simpul kolom.
- Nilai 0 menunjukkan tidak ada Edge.
- Untuk Directed Graph, matrix tidak harus simetris.
- Gunakan horizontal scroll bila simpul banyak.
- Sticky first column dan sticky header bila library memungkinkan.
- Klik sel untuk menyorot Edge terkait.
- Edge terganggu tetap dapat ditampilkan pada matriks Graph dasar; sediakan pilihan tampilan `Graph dasar` / `Graph aktif`.

## 6.5 Degree

Jika menggunakan Directed Graph, tampilkan:
- In-degree: jumlah Edge yang masuk.
- Out-degree: jumlah Edge yang keluar.
- Total degree: In-degree + Out-degree.

Jangan hanya menyebut `Degree` tanpa menjelaskan definisi ketika Graph berarah.

## 6.6 Panel `Struktur berubah`

Setelah setiap operasi, tampilkan:
- Operasi: Tambah/Hapus Vertex atau Edge.
- Entitas yang berubah.
- Adjacency List sebelum → sesudah.
- Sel Matrix yang berubah.
- Degree sebelum → sesudah.
- Waktu operasi.

Sorot perubahan dengan amber/cyan selama sekitar 1.5–2 detik, tetapi jangan menghilangkan data setelah sorotan berhenti.

---

# 7. Halaman 04 — Cari Tempat Berteduh

## 7.1 Tujuan

Membantu pengguna melihat simpul yang diberi atribut terlindung dan keterhubungannya dari titik awal yang dipilih.

## 7.2 Layout

- Page title: `Cari Tempat Berteduh`.
- Deskripsi: `Temukan lokasi terlindung yang terhubung dari titik keberangkatan Anda.`
- Form titik awal.
- Toggle `Pertimbangkan ruas terganggu` yang default-nya aktif ketika Mode Hujan menyala.
- Panel hasil.
- Graph ringkas dengan path yang disorot.
- Panel keterangan jumlah edge.

## 7.3 Logika pencarian

- Jika algoritma penelusuran diperbolehkan dalam tugas, gunakan BFS untuk mencari simpul beratribut terlindung yang dapat dijangkau dengan jumlah Edge paling sedikit pada Graph aktif.
- BFS harus menghormati arah Edge pada Directed Graph.
- Edge yang sedang terganggu tidak boleh dilewati ketika Mode Hujan aktif.
- Hasil harus menyebutkan bahwa jumlah Edge bukan jarak fisik atau estimasi waktu.
- Jangan gunakan Dijkstra.
- Jika pengajar meminta hanya operasi dasar Graph dan tidak memperbolehkan algoritma penelusuran, ubah halaman menjadi `Eksplorasi Tetangga`: tampilkan tetangga langsung dan simpul terlindung yang memiliki relasi langsung. Jangan mengklaim menemukan yang terdekat secara global.

## 7.4 Status shelter

Gunakan tiga nilai: `Ya`, `Tidak`, `Belum diverifikasi`. Jangan mengasumsikan halte/gedung memiliki atap hanya dari namanya.

---

# 8. Halaman 05 — Aktivitas

## 8.1 Tujuan

Menyediakan catatan yang dapat digunakan untuk memahami operasi Graph dan menjadi bukti pengujian BAB IV.

## 8.2 Jenis log

- Vertex ditambahkan.
- Vertex dihapus.
- Edge ditambahkan.
- Edge dihapus.
- Edge ditandai terganggu.
- Edge dipulihkan.
- Mode Hujan dinyalakan/dimatikan.
- Skenario diterapkan/reset.
- Data contoh dimuat.

## 8.3 Tampilan

- Timeline dengan waktu lokal.
- Icon dan warna berdasarkan jenis operasi.
- Filter `Semua`, `Vertex`, `Edge`, `Mode Hujan`, `Skenario`.
- Search berdasarkan nama Vertex atau Edge.
- Tombol `Reset skenario` dengan konfirmasi.
- Ringkasan samping: total operasi, Edge aktif, Edge terganggu.

Log harus berasal dari operasi aktual, bukan data contoh permanen yang terus terlihat setelah pengguna mengubah Graph.

---

# 9. Halaman 06 — Tentang

## 9.1 Konten

- Judul: `Tentang TeduhGraph`.
- Ringkasan masalah dan tujuan.
- Fokus wilayah: koridor TransJakarta 1E arah Pondok Labu → Blok M dan akses menuju UPNVJ.
- Penjelasan Vertex, Edge, Directed/Undirected Graph sesuai model akhir.
- Penjelasan Adjacency List dan Adjacency Matrix.
- Penjelasan Mode Hujan sebagai simulasi.
- Teknologi yang benar-benar digunakan project.
- Sumber data dan tanggal pemeriksaan.
- Batasan: bukan aplikasi navigasi resmi, bukan informasi cuaca/genangan real-time.

## 9.2 Copywriting

Gunakan bahasa Indonesia yang jelas, singkat, dan natural. Hindari klaim seperti `menjamin perjalanan aman`, `real-time`, atau `rute paling aman` jika tidak ada sumber dan perhitungan yang mendukung.

---

# 10. Aturan Data Graph

## 10.1 Rekomendasi model

Untuk memodelkan perjalanan satu arah 1E dari Pondok Labu ke Blok M, arah Edge bus perlu dijelaskan. Rekomendasi awal adalah **Directed Unweighted Graph** untuk perjalanan arah Blok M. Koneksi pejalan kaki dapat disimpan sebagai Edge dua arah jika kondisi aksesnya memang dua arah.

Jika dosen mensyaratkan Undirected Graph, jangan diam-diam mengubah asumsi. Gunakan model Undirected secara konsisten dan jelaskan bahwa arah perjalanan ditampilkan sebagai metadata, bukan sebagai arah Edge. Keputusan akhir harus mengikuti materi dan arahan pengajar.

## 10.2 Entitas Vertex

Field minimal:

```text
id
name
category              // halte, kampus, transfer, akses_pejalan_kaki, landmark
route                  // contoh: 1E atau null
shelterStatus          // yes, no, unknown
verificationStatus     // verified, needs_verification, simulated
notes
position               // posisi visual canvas, bukan koordinat geografis
```

## 10.3 Entitas Edge

Field minimal:

```text
id
fromVertexId
toVertexId
connectionType         // bus_1e, pedestrian_access, transfer, simulated
isBidirectional
status                 // active, disrupted
verificationStatus     // verified, needs_verification, simulated
disruptionReason
```

## 10.4 Graph dasar dan Graph aktif

**Graph dasar** menyimpan semua Vertex dan Edge yang terdaftar.  
**Graph aktif** adalah hasil pembacaan Graph dasar dengan mengecualikan Edge yang berstatus `disrupted` pada skenario hujan.

Penting:
- Mode Hujan tidak boleh menghapus Edge dari Graph dasar.
- Ketika Mode Hujan dimatikan, Edge yang terganggu kembali aktif sesuai status dasarnya.
- Penghapusan Edge oleh pengguna berbeda dengan penandaan Edge terganggu.
- Adjacency List/Matrix perlu menyediakan pilihan Graph dasar atau Graph aktif.

## 10.5 Konsistensi struktur

Setiap perubahan harus memicu satu proses sinkronisasi:

1. Validasi operasi.
2. Ubah data sumber Graph.
3. Bangun ulang adjacency representation.
4. Hitung ulang In-degree/Out-degree/total degree.
5. Perbarui canvas.
6. Perbarui statistik.
7. Catat Activity Log.
8. Tampilkan ringkasan perubahan.

Jadikan satu data Graph sebagai source of truth. Jangan menyimpan versi data terpisah untuk canvas, matrix, dan adjacency list.

---

# 11. Mode Hujan dan Skenario

## 11.1 Toggle Mode Hujan

- Mode Hujan adalah simulasi manual.
- Saat aktif, gunakan amber untuk status mode.
- Edge terganggu tampil merah dengan garis putus atau ikon silang.
- Edge terganggu tidak termasuk Graph aktif.
- Tampilkan banner `Simulasi — bukan status genangan real-time`.
- Statistik Edge aktif/terganggu harus dihitung ulang.

## 11.2 Preset skenario

Sediakan preset seperti:
- `Contoh: ruas sekitar Pasar Mede terganggu`.
- `Contoh: akses pejalan kaki terganggu`.
- `Pulihkan semua ruas`.

Semua preset harus ditandai sebagai **skenario simulasi** kecuali ada data kejadian yang benar-benar diverifikasi.

## 11.3 Reset

Tombol reset mengembalikan status Edge dan Mode Hujan ke kondisi dasar, tetapi tidak menghapus Vertex/Edge yang dibuat pengguna kecuali pengguna secara eksplisit memilih `Reset seluruh Graph ke data contoh`.

---

# 12. Validasi dan Error State

Minimal tangani kondisi berikut:

| Kondisi | Pesan yang disarankan |
|---|---|
| ID Vertex duplikat | `ID simpul sudah digunakan.` |
| Nama Vertex kosong | `Nama lokasi wajib diisi.` |
| Vertex asal/tujuan tidak ada | `Pilih dua simpul yang tersedia.` |
| Edge ke diri sendiri | `Simpul asal dan tujuan harus berbeda.` |
| Edge ganda | `Hubungan ini sudah tersedia.` |
| Hapus Vertex yang tidak ada | `Simpul tidak ditemukan.` |
| Tidak ada shelter yang terjangkau | `Belum ditemukan lokasi terlindung yang terhubung dari titik ini.` |
| Graph kosong | `Tambahkan simpul untuk mulai membangun Graph.` |

Gunakan toast untuk konfirmasi, dan inline error untuk validasi form. Hindari `alert()` browser sebagai satu-satunya feedback.

---

# 13. Responsiveness dan Accessibility

## Desktop (min-width 1200px)
- Sidebar tetap.
- Graph canvas mengambil ruang utama.
- Panel detail di kanan.
- Table/matrix dapat scroll horizontal.

## Tablet (768–1199px)
- Sidebar diperkecil atau menjadi drawer.
- Panel kanan berpindah ke bawah canvas.
- Statistik dalam grid 2 kolom.

## Mobile (di bawah 768px)
- Navigasi menjadi drawer atau bottom navigation.
- Graph canvas memiliki area scroll/zoom dan tombol `Fit graph`.
- Form menjadi full-width sheet.
- Matrix menggunakan horizontal scrolling.
- Jangan mengecilkan label hingga sulit dibaca.

## Accessibility
- Semua tombol memiliki label jelas.
- Toggle dapat dioperasikan dengan keyboard.
- Jangan mengandalkan warna saja untuk status Edge.
- Berikan focus state yang terlihat.
- Kontras teks dan latar harus terbaca.

---

# 14. Sumber Data dan Akurasi Rute

Gunakan sumber berikut sebagai titik awal pemeriksaan, lalu simpan tanggal verifikasi pada aplikasi/laporan:

1. **TransJakarta — halaman rute resmi:** https://www.transjakarta.co.id/rute  
   Mengonfirmasi layanan 1E `Pondok Labu – Blok M`.
2. **Moovit — rute 1E arah Blok M:** https://moovitapp.com/index/id/Tranportasi_Umum-line-1e-Jakarta-2044-3782144-298791647-0  
   Menampilkan urutan pemberhentian 1E dan nama One Belpark 2. Ini sumber agregator, bukan operator.
3. **ModaHub — rute 1E Pondok Labu–Blok M:** https://modahub.petakpeta.com/rute/tj/1E/pondok-labu-blok-m  
   Referensi tambahan daftar pemberhentian dan urutan rute. Verifikasi silang sebelum menganggapnya sebagai data resmi.
4. **UPN Veteran Jakarta — lokasi kampus:** https://www.upnvj.ac.id/id/tentang-upn/lokasi-kampus.html  
   Mengonfirmasi alamat Kampus Pondok Labu di Jl. R.S. Fatmawati No. 1, Cilandak, Jakarta Selatan.

**Aturan:** rute 1E secara resmi memiliki arah Pondok Labu–Blok M. Daftar halte yang ditampilkan di data awal aplikasi harus dicocokkan lagi dengan sumber operator/observasi. Jangan menggunakan nama lokasi yang hanya muncul pada mockup jika belum diverifikasi.

**Penting tentang UPNVJ:** model harus memisahkan simpul halte One Belpark 2 dan simpul kampus UPNVJ. Hubungkan keduanya melalui Edge `pedestrian_access` hanya setelah akses jalannya diverifikasi. Jangan menggambarkan bus 1E berhenti di dalam kampus.

---

# 15. Acceptance Criteria — Definisi Selesai

Implementasi dianggap selesai jika semua kondisi ini terpenuhi:

## Visual
- [ ] Enam halaman tersedia dan memakai design system yang konsisten.
- [ ] Header, sidebar, warna, tipografi, radius, dan status badge konsisten.
- [ ] Graph menjadi fokus utama Beranda dan Graph Editor.
- [ ] Layout responsif dan tidak ada teks/tabel terpotong.

## Graph operations
- [ ] Add Vertex berjalan.
- [ ] Remove Vertex menghapus Edge terkait.
- [ ] Add Edge berjalan dan memvalidasi simpul.
- [ ] Remove Edge berjalan.
- [ ] Tidak ada ID atau Edge duplikat.
- [ ] Data Graph menjadi source of truth.

## Representations
- [ ] Adjacency List sesuai dengan data Graph.
- [ ] Adjacency Matrix sesuai dengan data Graph.
- [ ] Degree dihitung dengan benar.
- [ ] Directed Graph membedakan In-degree dan Out-degree.
- [ ] Perubahan pada satu relasi tercermin di semua representasi.

## Rain simulation
- [ ] Toggle Mode Hujan tersinkron di semua halaman.
- [ ] Edge terganggu tidak dihapus dari Graph dasar.
- [ ] Graph aktif tidak menggunakan Edge terganggu.
- [ ] Reset mengembalikan skenario.
- [ ] UI menyebut bahwa hujan/genangan adalah simulasi.

## Activity and errors
- [ ] Semua operasi tercatat pada Activity Log.
- [ ] Error validation muncul dengan pesan yang jelas.
- [ ] Preset skenario bekerja satu klik dan dapat di-reset.
- [ ] Panel `Struktur berubah` menampilkan perubahan yang benar.

## Data and report
- [ ] Rute 1E arah yang ditampilkan telah diperiksa.
- [ ] UPNVJ dipisahkan dari simpul halte bus.
- [ ] Jalur pejalan kaki tidak diklaim akurat sebelum diverifikasi.
- [ ] Data simulasi diberi label.
- [ ] Screenshot hasil implementasi dapat digunakan untuk BAB IV.

---

# 16. Instruksi Akhir untuk Coding Agent

Kerjakan secara bertahap dan jangan melakukan redesign di luar spesifikasi tanpa alasan teknis.

Urutan pengerjaan:

1. Audit repository dan laporkan stack/struktur yang sudah ada.
2. Petakan komponen yang dapat dipertahankan.
3. Buat design tokens dan shell aplikasi global.
4. Implementasikan Beranda berdasarkan referensi visual.
5. Implementasikan model Graph dan operasi dasar.
6. Implementasikan Graph Editor.
7. Implementasikan Representasi Graph dan panel perubahan.
8. Implementasikan Mode Hujan dan preset skenario.
9. Implementasikan Activity Log.
10. Implementasikan Cari Tempat Berteduh dan BFS hanya sesuai batasan tugas.
11. Implementasikan Tentang.
12. Uji seluruh acceptance criteria.

**Jangan:**
- Mengganti framework tanpa alasan.
- Menambahkan Dijkstra.
- Mengarang data rute, jarak, durasi, shelter, atau status genangan.
- Menghapus fungsi lama yang masih bekerja tanpa pengganti.
- Membuat tombol yang hanya dekoratif.
- Membuat angka statistik hard-coded.
- Menyimpan Adjacency List dan Matrix sebagai data independen yang bisa tidak sinkron.
- Menyebut hasil BFS sebagai jarak meter atau waktu tempuh.

Hasil akhir harus terasa seperti aplikasi informasi transportasi dan demonstrasi Struktur Data yang dirancang dengan serius: rapi, tenang, jelas, dapat diuji, dan tidak berlebihan.

---

# 17. Spesifikasi Implementasi Teknis (Tambahan Wajib)

Bagian ini melengkapi brief UI/UX sebelumnya dengan keputusan teknis, kontrak fungsi, algoritma, dan perilaku tiap fitur. Coding agent harus mengikuti bagian ini bersama acceptance criteria pada Bagian 15.

## 17.1 Keputusan scope akademik dan algoritma

TeduhGraph tetap berfokus pada materi Struktur Data Graph. Algoritma Dijkstra **tidak digunakan**.

Untuk membuat fitur `Cari Tempat Berteduh` benar-benar bekerja, implementasi default menggunakan **Breadth-First Search (BFS)** pada Directed Unweighted Graph. BFS dipilih karena semua Edge tidak memiliki bobot dan hasilnya adalah simpul shelter yang dapat dicapai dengan jumlah Edge paling sedikit.

Batas interpretasi hasil:
- `Jumlah edge` adalah jumlah hubungan dalam Graph, bukan meter, kilometer, atau durasi.
- BFS tidak boleh disebut sebagai rute tercepat secara waktu atau jarak fisik.
- BFS harus mengikuti arah Edge.
- Edge terganggu dikeluarkan dari Graph aktif saat Mode Hujan menyala.
- Jika pengajar meminta operasi Graph dasar saja dan tidak memperbolehkan algoritma penelusuran, nonaktifkan pencarian BFS dan ubah halaman tersebut menjadi `Eksplorasi Tetangga Langsung`. Dalam mode itu aplikasi hanya menampilkan tetangga satu langkah, bukan shelter terdekat secara global.

### Algoritma inti yang harus tersedia

1. `addVertex`: menambahkan simpul dengan ID unik.
2. `removeVertex`: menghapus simpul dan seluruh Edge masuk/keluar yang terhubung.
3. `addEdge`: menambahkan hubungan terarah antara dua simpul yang sudah ada.
4. `removeEdge`: menghapus hubungan berdasarkan ID Edge.
5. `getNeighbors`: mengambil tetangga keluar (outgoing neighbors) dari simpul.
6. `buildAdjacencyList`: membangun representasi daftar tetangga.
7. `buildAdjacencyMatrix`: membangun matriks ketetanggaan.
8. `calculateDegrees`: menghitung In-degree dan Out-degree.
9. `getActiveGraph`: menghasilkan Graph aktif berdasarkan status simulasi hujan.
10. `bfsNearestShelter`: menemukan shelter terjangkau dengan jumlah Edge minimum.

### Pseudocode operasi Graph

```text
ADD_VERTEX(graph, vertex):
    jika vertex.id kosong atau sudah ada:
        kembalikan error
    tambahkan vertex ke graph.vertices
    catat aktivitas
    kembalikan graph terbaru
```

```text
REMOVE_VERTEX(graph, vertexId):
    jika vertexId tidak ditemukan:
        kembalikan error
    hapus vertex dari graph.vertices
    hapus semua edge dengan fromVertexId = vertexId
        atau toVertexId = vertexId
    bersihkan referensi gangguan ke edge yang sudah dihapus
    catat aktivitas
    kembalikan graph terbaru
```

```text
ADD_EDGE(graph, edge):
    validasi simpul asal dan tujuan ada
    validasi fromVertexId tidak sama dengan toVertexId
    validasi edge tidak duplikat
    tambahkan edge ke graph.edges
    catat aktivitas
    kembalikan graph terbaru
```

```text
REMOVE_EDGE(graph, edgeId):
    jika edgeId tidak ditemukan:
        kembalikan error
    hapus edge dari graph.edges
    hapus edgeId dari daftar gangguan skenario
    catat aktivitas
    kembalikan graph terbaru
```

### Pseudocode Adjacency List

```text
BUILD_ADJACENCY_LIST(vertices, edges):
    buat daftar kosong untuk setiap vertex.id
    untuk setiap edge dalam edges:
        masukkan edge.toVertexId ke daftar edge.fromVertexId
    kembalikan daftar tetangga
```

Karena model utama adalah Directed Graph, Edge `A → B` hanya menambahkan B sebagai tetangga keluar A. Jangan otomatis menambahkan A ke daftar B kecuali tersedia Edge balik `B → A`.

### Pseudocode Adjacency Matrix

```text
BUILD_ADJACENCY_MATRIX(vertices, edges):
    buat matriks V x V berisi 0
    buat mapping id vertex ke index
    untuk setiap edge dalam edges:
        matrix[index(edge.from)][index(edge.to)] = 1
    kembalikan matrix
```

Matriks Directed Graph tidak harus simetris.

### Pseudocode Degree

```text
CALCULATE_DEGREES(vertexId, edges):
    inDegree = jumlah edge dengan toVertexId = vertexId
    outDegree = jumlah edge dengan fromVertexId = vertexId
    totalDegree = inDegree + outDegree
    kembalikan inDegree, outDegree, totalDegree
```

Gunakan istilah In-degree dan Out-degree secara eksplisit. Jangan menampilkan satu angka `Degree` saja untuk Directed Graph tanpa penjelasan.

### Pseudocode Graph aktif dan BFS

```text
GET_ACTIVE_EDGES(graph, rainMode, disruptedEdgeIds):
    jika rainMode = false:
        kembalikan seluruh graph.edges
    kembalikan graph.edges tanpa edgeId dalam disruptedEdgeIds
```

```text
BFS_NEAREST_SHELTER(graph, startId, rainMode):
    activeEdges = GET_ACTIVE_EDGES(graph, rainMode)
    buat adjacency list dari activeEdges
    queue = [startId]
    visited = {startId}
    predecessor[startId] = null

    selama queue tidak kosong:
        current = keluarkan elemen paling depan
        jika current bukan startId dan vertex[current].shelterStatus = yes:
            rekonstruksi path dari predecessor
            kembalikan shelter, path, jumlah edge

        untuk setiap neighbor dalam adjacency[current]:
            jika neighbor belum dikunjungi:
                tandai neighbor dikunjungi
                predecessor[neighbor] = current
                masukkan neighbor ke queue

    kembalikan NOT_FOUND
```

Untuk BFS, kompleksitas waktu adalah `O(V + E)` dan kompleksitas ruang adalah `O(V)` dengan adjacency list. Implementasi harus menangani start vertex yang tidak ditemukan dan Graph yang tidak memiliki shelter terjangkau.

---

# 18. Tech Stack dan Arsitektur Implementasi

## 18.1 Aturan pemilihan stack

**Stack yang sudah ada di repository adalah sumber kebenaran.** Coding agent wajib membaca `package.json`, lockfile, konfigurasi, dan struktur source sebelum memilih atau memasang teknologi. Jangan melakukan migrasi framework, bahasa, atau styling tanpa alasan dan persetujuan.

Jika repository sudah berjalan, pertahankan:
- Framework dan bundler yang sedang digunakan.
- JavaScript atau TypeScript yang sudah dipakai.
- Sistem CSS/styling yang sudah ada.
- Library ikon dan komponen yang sudah terpasang.
- Testing tools yang telah digunakan.

## 18.2 Stack rekomendasi jika project masih kosong

| Lapisan | Rekomendasi | Keterangan |
|---|---|---|
| Framework | React + Vite | SPA dashboard yang ringan |
| Bahasa | TypeScript | Tipe data Vertex, Edge, dan operasi Graph lebih aman |
| Styling | CSS Modules atau CSS biasa dengan variables | Kontrol visual detail; gunakan Tailwind hanya jika sudah menjadi standar project |
| Graph drawing | SVG native | Garis, simpul, pan, zoom, dan selection dapat dikontrol |
| Icons | Lucide React | Ikon konsisten, bukan emoji |
| State | React state/Context | Satu sumber state untuk Graph dan Mode Hujan |
| Persistence | localStorage | Menyimpan Graph prototype dan pengaturan lokal |
| Testing | Vitest + Testing Library | Uji operasi Graph dan alur UI jika belum ada test runner |
| Backend/database | Tidak diperlukan untuk versi prototype | Data cukup lokal; jangan menambah server tanpa kebutuhan |

Tabel tersebut adalah fallback untuk project baru, bukan instruksi untuk mengganti stack existing.

## 18.3 Pembagian modul yang disarankan

Nama folder boleh disesuaikan dengan konvensi repository, tetapi tanggung jawab sebaiknya dipisahkan:

```text
src/
  app/                  # app shell, routes, global layout
  components/
    layout/              # sidebar, header, page container
    graph/               # GraphCanvas, VertexNode, EdgeLine, legend
    forms/               # vertex and edge forms
    data-display/        # tables, matrix, badges, stats
    feedback/            # toast, confirm dialog, empty/error states
  pages/
    DashboardPage
    GraphEditorPage
    GraphStructurePage
    ShelterFinderPage
    ActivityPage
    AboutPage
  graph/
    graph.types           # Vertex, Edge, Graph types
    graph.operations      # add/remove vertex and edge
    graph.representations # adjacency list and matrix
    graph.degrees         # in-degree/out-degree
    graph.traversal        # BFS
    graph.scenarios        # rain mode and presets
  data/
    seedGraph             # prototype data with verification metadata
  hooks/                  # shared state hooks if framework supports them
  utils/                  # formatting, ID helpers, validation
  styles/                 # tokens and global styles
```

Jangan memaksakan struktur folder ini jika repository sudah memiliki pola arsitektur yang konsisten. Ikuti konvensi yang ada.

## 18.4 Model data TypeScript acuan

Jika project menggunakan JavaScript, gunakan struktur objek yang setara tanpa harus mengubah bahasa.

```ts
type VertexCategory =
  | 'bus_stop'
  | 'campus'
  | 'transfer'
  | 'pedestrian_access'
  | 'landmark';

type VerificationStatus =
  | 'verified'
  | 'needs_verification'
  | 'simulated';

type ShelterStatus = 'yes' | 'no' | 'unknown';

type ConnectionType =
  | 'bus_1e'
  | 'pedestrian_access'
  | 'transfer'
  | 'simulated';

interface Vertex {
  id: string;
  name: string;
  category: VertexCategory;
  route?: string;
  shelterStatus: ShelterStatus;
  verificationStatus: VerificationStatus;
  notes?: string;
  position: { x: number; y: number };
}

interface Edge {
  id: string;
  fromVertexId: string;
  toVertexId: string;
  connectionType: ConnectionType;
  verificationStatus: VerificationStatus;
  notes?: string;
}

interface GraphData {
  vertices: Vertex[];
  edges: Edge[];
}

interface RainScenario {
  enabled: boolean;
  disruptedEdgeIds: string[];
  scenarioName?: string;
}
```

Gunakan Directed Graph sebagai model utama untuk arah perjalanan 1E Pondok Labu → Blok M. Koneksi pejalan kaki One Belpark 2 ↔ UPNVJ dimodelkan dengan dua Edge terarah yang berlawanan jika memang aksesnya dapat dilalui dua arah. Pastikan asumsi ini ditulis pada laporan.

Jika dosen secara eksplisit meminta Undirected Graph, ubah model secara konsisten dan jelaskan bahwa arah layanan 1E hanya merupakan metadata perjalanan, bukan arah Edge. Jangan mencampur perhitungan Directed dan Undirected pada satu representasi tanpa definisi yang jelas.

---

# 19. Kontrak Fungsi dan Perilaku Tombol

Semua action di UI harus memanggil operasi data yang nyata. Nama fungsi boleh menyesuaikan konvensi project, tetapi perilakunya harus setara.

| Fungsi | Input | Output/perubahan |
|---|---|---|
| `addVertex(vertex)` | Data Vertex | Vertex baru atau validation error |
| `removeVertex(vertexId)` | ID Vertex | Hapus Vertex dan semua Edge terkait |
| `addEdge(edge)` | Data Edge | Edge baru atau validation error |
| `removeEdge(edgeId)` | ID Edge | Hapus Edge |
| `updateVertex(id, patch)` | ID dan field yang diubah | Vertex diperbarui |
| `getNeighbors(id, graph)` | ID dan Graph | Daftar outgoing neighbors |
| `buildAdjacencyList(graph)` | Graph | Daftar tetangga |
| `buildAdjacencyMatrix(graph)` | Graph | Matrix 0/1 dan urutan ID |
| `calculateDegrees(id, graph)` | ID dan Graph | In-degree, Out-degree, total |
| `getActiveGraph(graph, scenario)` | Graph dan skenario | Graph tanpa Edge terganggu |
| `bfsNearestShelter(startId, graph)` | ID asal dan Graph aktif | Shelter, path, jumlah Edge, atau not found |
| `applyRainPreset(presetId)` | ID preset | Update daftar Edge terganggu |
| `resetScenario()` | — | Mode Hujan nonaktif dan gangguan skenario dibersihkan |
| `resetGraphToSeed()` | Konfirmasi pengguna | Kembalikan Graph ke data contoh awal |

### Perilaku tombol yang diwajibkan

- `Tambah Vertex`: buka modal/form; submit memvalidasi dan memanggil `addVertex`.
- `Hapus Vertex`: minta pilihan simpul; tampilkan konfirmasi jumlah Edge terkait; panggil `removeVertex`.
- `Tambah Edge`: buka form asal, tujuan, jenis koneksi, dan status verifikasi; panggil `addEdge`.
- `Hapus Edge`: pilih Edge dari canvas atau daftar; konfirmasi; panggil `removeEdge`.
- `Lihat Representasi`: navigasi ke halaman Representasi Graph dan sorot simpul yang dipilih.
- `Cari`: panggil BFS pada Graph aktif (atau mode eksplorasi tetangga jika BFS tidak diperbolehkan).
- `Simulasi Hujan`: toggle global; tidak boleh punya state berbeda antarhalaman.
- `Pilih skenario`: update disruption overlay tanpa menghapus Edge dasar.
- `Reset skenario`: hanya reset overlay hujan.
- `Reset Graph`: memerlukan konfirmasi terpisah karena menghapus perubahan data pengguna.
- `Undo`: jika diimplementasikan, pulihkan operasi Graph terakhir dan catat event undo.

---

# 20. Spesifikasi UI Lebih Terukur

## 20.1 Desktop reference frame

Gunakan frame acuan `1440 × 900 px` untuk desktop. Pada layar sekitar 1280 px, layout harus tetap berfungsi tanpa memotong graph atau panel.

- Sidebar: 88 px jika menggunakan icon rail seperti reference collage; 220–240 px jika label menu penuh dibutuhkan. Pilih satu model dan konsisten pada semua halaman.
- Header: tinggi 72 px.
- Main content: padding 24 px pada desktop.
- Gap grid: 18–20 px.
- Card padding: 18–22 px.
- Graph canvas dashboard: minimal tinggi 360 px pada desktop.
- Graph editor canvas: minimal tinggi 480 px pada desktop.
- Form modal: lebar 420–520 px; di mobile menjadi full-width bottom sheet atau dialog dengan margin 16 px.

Gunakan screenshot referensi sebagai arah komposisi, bukan menyalin koordinat visual yang tidak sesuai ukuran layar aktual.

## 20.2 Beranda — urutan komponen persis

1. Global header.
2. Page heading dan deskripsi.
3. Grid dua kolom:
   - Kiri: Graph route canvas dan legend.
   - Kanan: Perjalanan ke UPNVJ, detail simpul terpilih, quick shelter search atau simulasi.
4. Statistik Graph dinamis.
5. Panel Adjacency List/Matrix ringkas dengan tab.
6. Panel Aktivitas terbaru.

Jangan menaruh seluruh form CRUD di Beranda. Beranda berfungsi untuk pemantauan dan eksplorasi, sedangkan operasi edit ada di Graph Editor.

## 20.3 Graph Editor — state dan form

Graph canvas harus mendukung:
- Zoom in/out.
- Fit to view.
- Drag posisi simpul.
- Pilih simpul dan Edge.
- Hover dengan tooltip nama.
- Selected state dengan ring amber.
- Disrupted state dengan garis merah putus-putus dan label yang jelas.

Form tambah Vertex dan Edge harus mempunyai label permanen. Placeholder bukan pengganti label. Error harus terlihat dekat field yang bermasalah.

## 20.4 Representasi Graph — tab

Tabs:
- `Adjacency List`
- `Adjacency Matrix`
- `Degree`
- `Struktur berubah`

Di bagian atas sediakan filter `Graph dasar` dan `Graph aktif`. Tampilkan keterangan arti 0 dan 1 di Matrix. Jika Matrix terlalu lebar, gunakan horizontal scroll tanpa mengecilkan teks secara ekstrem.

## 20.5 Cari Tempat Berteduh — hasil

Hasil pencarian terdiri dari:
- Status ditemukan/tidak ditemukan.
- Nama shelter dan kategori.
- Urutan Vertex pada path, jika BFS aktif.
- Jumlah Edge.
- Label peringatan: `Jumlah Edge bukan jarak atau waktu tempuh.`
- Tombol `Sorot di Graph`.

Jangan menyebut `paling aman` atau `paling dekat dalam meter` karena model tidak menghitung kondisi keamanan maupun jarak fisik.

## 20.6 Aktivitas — isi log

Setiap row log memuat waktu, jenis operasi, objek, dan ringkasan perubahan. Detail perubahan dapat dibuka untuk melihat nilai sebelum dan sesudah. Sediakan filter dan empty state `Belum ada aktivitas`.

## 20.7 Tentang — isi konten

Urutan konten:
1. Ringkasan TeduhGraph.
2. Permasalahan yang diangkat.
3. Cakupan rute 1E dan koneksi menuju UPNVJ.
4. Konsep Graph yang digunakan.
5. Cara kerja Mode Hujan.
6. Stack teknologi yang benar-benar dipakai.
7. Sumber dan status verifikasi data.
8. Batasan aplikasi.

---

# 21. User Flow Utama

## Flow A — Memahami perjalanan ke UPNVJ

1. Pengguna membuka Beranda.
2. Pengguna melihat rute 1E arah Blok M.
3. Pengguna memilih simpul One Belpark 2.
4. Panel detail menunjukkan bahwa simpul ini memiliki koneksi pejalan kaki menuju UPNVJ.
5. Pengguna melihat langkah perjalanan pada panel kanan.

## Flow B — Menambah simpul dan koneksi

1. Pengguna membuka Graph Editor.
2. Klik `Tambah Vertex`.
3. Isi ID, nama, kategori, dan status verifikasi.
4. Simpan; simpul tampil di canvas.
5. Klik `Tambah Edge`.
6. Pilih asal dan tujuan serta jenis koneksi.
7. Simpan; Edge tampil.
8. Buka Representasi Graph dan lihat List, Matrix, dan Degree yang telah diperbarui.
9. Activity Log mencatat operasi tersebut.

## Flow C — Simulasi ruas terganggu

1. Pengguna mengaktifkan Mode Hujan.
2. Pengguna memilih preset skenario.
3. Edge tertentu berubah menjadi terganggu.
4. Graph dasar tetap menyimpan Edge tersebut.
5. Graph aktif, statistik, dan hasil BFS memakai Edge aktif saja.
6. Panel Struktur Berubah dan Activity Log mencatat skenario.
7. Pengguna menekan `Reset skenario`; Edge kembali aktif.

---

# 22. Pengujian Unit dan Integrasi Minimum

## Graph operations

- Tambah Vertex dengan ID baru berhasil.
- Tambah Vertex duplikat gagal.
- Hapus Vertex menghapus semua Edge masuk dan keluar.
- Tambah Edge dengan endpoint valid berhasil.
- Tambah Edge ke endpoint yang tidak ada gagal.
- Tambah self-loop ditolak.
- Tambah Edge duplikat ditolak.
- Hapus Edge yang ada berhasil.
- Hapus Edge yang tidak ada memberi error terkontrol.

## Representations

- Adjacency List sesuai Edge terarah.
- Adjacency Matrix menunjukkan 1 hanya pada arah Edge yang tersedia.
- In-degree dan Out-degree cocok dengan daftar Edge.
- Mengubah satu Edge memperbarui List, Matrix, Degree, dan canvas.

## Rain mode dan BFS

- Mode Hujan tidak menghapus Edge dasar.
- Edge yang terganggu tidak muncul di Graph aktif.
- Mematikan Mode Hujan mengembalikan Graph aktif ke kondisi dasar.
- BFS tidak melewati Edge terganggu saat Mode Hujan aktif.
- BFS mengikuti arah Edge.
- BFS mengembalikan shelter dengan jumlah Edge minimum pada Graph tidak berbobot.
- BFS menangani Graph kosong, start ID tidak valid, dan tidak ada shelter terjangkau.

## UI integration

- Setiap tombol utama menjalankan action nyata.
- Toggle hujan sinkron di seluruh halaman.
- Statistik berasal dari state Graph, bukan konstanta.
- Setelah refresh, data tersimpan jika localStorage digunakan.
- Dialog konfirmasi mencegah penghapusan tidak sengaja.
- Seluruh halaman dapat dipakai pada desktop, tablet, dan mobile.

---

# 23. Catatan Final: Informasi yang Harus Diisi dari Repository

Spesifikasi ini sengaja tidak mengarang stack existing. Sebelum coding, coding agent harus mengisi ringkasan audit berikut dari repository aktual:

```text
Framework:
Bahasa:
Bundler:
Styling system:
Icon library:
Graph rendering approach:
State management:
Persistence:
Testing tools:
Existing routes/pages:
Existing features to preserve:
```

Setelah audit, coding agent harus menyampaikan daftar stack aktual dan rencana perubahan sebelum melakukan refactor besar. Lanjutkan implementasi dengan stack yang sama kecuali ada hambatan teknis yang nyata.
