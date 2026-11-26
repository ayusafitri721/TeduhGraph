import { BookOpen, Database, Info, MapPinned, ShieldAlert } from 'lucide-react';
import { DATA_CHECK_DATE, DATA_SOURCES } from '../data/seed';
import { Badge } from '../components/ui';

export function AboutPage() {
  return (
    <div className="stack">
      <div className="page-heading">
        <span className="kicker">Halaman 06 · Informasi project</span>
        <h1>Tentang TeduhGraph</h1>
        <p>
          Visualisasi keterhubungan koridor TransJakarta 1E dan akses menuju UPN Veteran
          Jakarta.
        </p>
      </div>

      <div className="grid-main">
        <div className="stack">
          <section className="card prose">
            <div className="card-header">
              <div className="card-title">Ringkasan dan permasalahan</div>
              <BookOpen size={17} className="muted" />
            </div>
            <p>
              TeduhGraph dibuat sebagai media belajar Struktur Data Graph. Persoalannya:
              bagaimana memahami urutan pemberhentian 1E, koneksi jalan kaki ke kampus,
              serta perubahan keterhubungan ketika satu ruas disimulasikan terganggu?
            </p>
            <p>
              Aplikasi menjadikan Graph sebagai sumber data tunggal. Setiap perubahan
              langsung tercermin pada canvas, Adjacency List, Adjacency Matrix, Degree,
              statistik, dan Activity Log.
            </p>
          </section>

          <section className="card prose">
            <div className="card-header">
              <div className="card-title">Cakupan rute dan koneksi UPNVJ</div>
              <MapPinned size={17} className="muted" />
            </div>
            <p>
              Fokus wilayah adalah koridor 1E arah Pondok Labu → Blok M. Daftar halte
              dalam data contoh disusun dari agregator berbasis GTFS dan diberi label
              <strong> Perlu verifikasi</strong> karena belum dicek langsung ke operator.
            </p>
            <p>
              UPN Veteran Jakarta sengaja dipisahkan dari simpul halte bus. Bus 1E tidak
              berhenti di dalam kampus; simpul kampus dihubungkan dari One Belpark 2
              melalui Edge <code>pedestrian_access</code> yang ditandai sebagai data
              simulasi. Arah dua arah pada akses ini adalah asumsi, bukan hasil
              pengukuran lapangan.
            </p>
          </section>

          <section className="card prose">
            <div className="card-header">
              <div className="card-title">Konsep Graph yang digunakan</div>
              <Database size={17} className="muted" />
            </div>
            <p>
              Model akhir adalah <strong>Directed Unweighted Graph</strong>. Vertex
              adalah simpul lokasi; Edge adalah hubungan terarah. Edge bus 1E mengikuti
              arah perjalanan ke Blok M. Jika ada Edge balik, hubungan itu dibuat sebagai
              entitas Edge tersendiri.
            </p>
            <p>
              Adjacency List menyimpan tetangga keluar setiap Vertex. Adjacency Matrix
              berisi nilai 1 pada baris asal dan kolom tujuan jika Edge tersedia, dan 0
              jika tidak. Karena Graph berarah, matriks tidak harus simetris. Untuk setiap
              Vertex ditampilkan In-degree, Out-degree, dan Total degree.
            </p>
            <p>
              Pencarian tempat berteduh memakai Breadth-First Search (BFS). Hasil BFS
              adalah simpul terlindung dengan jumlah Edge paling sedikit. Jumlah Edge
              bukan jarak fisik, bukan durasi, dan bukan penilaian keamanan. Dijkstra
              tidak digunakan karena Edge tidak memiliki bobot.
            </p>
          </section>

          <section className="card prose">
            <div className="card-header">
              <div className="card-title">Cara kerja Mode Hujan</div>
              <Info size={17} className="muted" />
            </div>
            <p>
              Mode Hujan adalah simulasi manual. Saat aktif, Edge yang masuk dalam
              skenario diberi status terganggu dan tidak dipakai oleh Graph aktif,
              statistik, maupun BFS. Graph dasar tetap menyimpan seluruh Edge; mematikan
              Mode Hujan mengembalikan Graph aktif ke kondisi dasar.
            </p>
            <p>
              Preset skenario hanya mengubah overlay gangguan. Tombol reset skenario
              tidak menghapus Vertex atau Edge buatan pengguna. Reset seluruh Graph
              memerlukan konfirmasi terpisah.
            </p>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-header">
              <div className="card-title">Teknologi yang dipakai</div>
              <Badge tone="cyan">Aktual</Badge>
            </div>
            <ul className="link-list">
              <li>React + Vite dengan TypeScript</li>
              <li>CSS variables untuk design token</li>
              <li>SVG native untuk visualisasi Graph</li>
              <li>Lucide React sebagai keluarga ikon</li>
              <li>React Context untuk state bersama</li>
              <li>localStorage untuk penyimpanan lokal</li>
              <li>Vitest untuk pengujian operasi Graph</li>
            </ul>
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Sumber data</div>
              <span className="caption">Diperiksa {DATA_CHECK_DATE}</span>
            </div>
            <ul className="link-list">
              {DATA_SOURCES.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                  </a>
                  <br />
                  <span className="caption">{source.note}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Status verifikasi</div>
              <Badge tone="amber">Data perlu diverifikasi</Badge>
            </div>
            <p className="secondary">
              Arah layanan 1E Pondok Labu – Blok M dan alamat kampus UPNVJ berasal dari
              sumber resmi. Nama dan urutan halte berasal dari agregator berbasis GTFS
              serta perlu dicek ulang terhadap operator atau observasi lapangan. Status
              terlindung dan akses pejalan kaki pada data contoh adalah simulasi.
            </p>
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Batasan aplikasi</div>
              <ShieldAlert size={17} className="muted" />
            </div>
            <ul className="link-list">
              <li>Bukan aplikasi navigasi resmi dan bukan peta berskala.</li>
              <li>Bukan informasi cuaca atau genangan real-time.</li>
              <li>Tidak menampilkan jarak, durasi, atau rute "paling aman".</li>
              <li>Tidak menyatakan seluruh halte memiliki tempat berteduh.</li>
              <li>Simulasi hujan sepenuhnya dikendalikan pengguna.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
