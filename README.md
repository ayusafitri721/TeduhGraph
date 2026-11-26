# TeduhGraph

Visualisasi keterhubungan koridor TransJakarta 1E dan akses menuju UPN Veteran Jakarta,
dibuat sebagai demonstrasi Struktur Data Graph.

## Audit repository awal

Repository awal hanya berisi `TransitGraph.md` dan gambar referensi. Tidak ada stack
yang sudah terpasang, sehingga dipakai stack fallback dari Bagian 18.2 spesifikasi:

```text
Framework:        React 19 + React Router 7
Bahasa:           TypeScript
Bundler:          Vite 6
Styling system:   CSS variables (tanpa utility framework)
Icon library:     Lucide React
Graph rendering:  SVG native dengan pan, zoom, drag, dan selection
State management: React Context (sumber data Graph tunggal)
Persistence:      localStorage
Testing tools:    Vitest + Testing Library
Routes:           /, /graph-editor, /graph-structure, /shelter-finder, /activity, /about
```

## Menjalankan

```bash
npm install
npm run dev        # pengembangan
npm test           # 18 test: operasi Graph, representasi, hujan, BFS, UI shell
npm run typecheck
npm run build      # hasil produksi di dist/
npm run preview
```

## Keputusan implementasi

- Model utama: **Directed Unweighted Graph**. Edge bus mengikuti arah Pondok Labu →
  Blok M. Edge balik dibuat sebagai entitas Edge tersendiri.
- UPNVJ adalah simpul kampus, bukan halte bus. One Belpark 2 dihubungkan ke kampus
  melalui Edge `pedestrian_access` dua arah (asumsi simulasi).
- Pencarian shelter memakai **BFS**. Hasil berupa jumlah Edge, bukan jarak meter atau
  waktu tempuh. Dijkstra tidak digunakan.
- Graph dasar menyimpan seluruh Edge. Graph aktif mengecualikan Edge terganggu saat
  Mode Hujan menyala. Mode Hujan tidak menghapus data dasar.
- Seluruh statistik, Adjacency List, Adjacency Matrix, Degree, dan panel
  `Struktur berubah` dihitung dari satu objek Graph yang sama.
- Data halte berasal dari agregator berbasis GTFS dan diberi label
  `Perlu verifikasi`. Status terlindung `Ya` pada data contoh diberi label
  `Data simulasi`. Tidak ada jarak, durasi, atau klaim rute paling aman.

## Struktur utama

```text
src/
  graph/            operasi, representasi, degree, BFS, skenario, diff, statistik
  data/seed.ts      data contoh beserta metadata verifikasi dan sumber
  state/            AppContext sebagai source of truth
  components/       shell, canvas SVG, tabel data, feedback
  pages/            enam halaman sesuai spesifikasi
  graph.test.ts     pengujian unit Graph
  app.test.tsx      smoke test navigasi dan sinkronisasi Mode Hujan
```

Tanggal pemeriksaan sumber data: 2026-11-26 (rincian tautan ada di halaman Tentang).
