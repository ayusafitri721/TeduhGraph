from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.xmlchemy import OxmlElement
from pptx.util import Inches, Pt

ROOT = Path(r"E:\TransitGraph")
OUT = ROOT / "TeduhGraph_Presentasi.pptx"

INK = RGBColor(0x10, 0x28, 0x32)
MUTED = RGBColor(0x4E, 0x6A, 0x76)
TEAL = RGBColor(0x0E, 0x7C, 0x93)
AMBER = RGBColor(0x8F, 0x56, 0x06)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
PAPER = RGBColor(0xF4, 0xF8, 0xF9)
LINE = RGBColor(0xC2, 0xD1, 0xD8)

FONT = "Segoe UI"
SW = 13.333
SH = 7.5


def set_bg(slide, color=WHITE):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def textbox(slide, x, y, w, h, text, size=18, bold=False, color=INK,
            align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, line_spacing=1.15):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    for i, line in enumerate(text.split("\n")):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = line_spacing
        r = p.add_run()
        r.text = line
        r.font.name = FONT
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
    return box


def bullet_list(slide, x, y, w, items, size=18, gap=0.62, color=INK, marker=TEAL):
    for i, item in enumerate(items):
        yy = y + i * gap
        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(yy + 0.11), Inches(0.08), Inches(0.22))
        bar.fill.solid()
        bar.fill.fore_color.rgb = marker
        bar.line.fill.background()
        textbox(slide, x + 0.24, yy, w - 0.24, gap - 0.05, item, size, False, color)


def slide_base(prs, title, kicker=None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    motif = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.16), Inches(SH))
    motif.fill.solid()
    motif.fill.fore_color.rgb = TEAL
    motif.line.fill.background()
    if kicker:
        textbox(slide, 0.7, 0.42, 11.8, 0.3, kicker.upper(), 11, True, TEAL)
    textbox(slide, 0.7, 0.78, 11.9, 0.7, title, 30, True, INK)
    rule = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.7), Inches(1.58), Inches(11.9), Inches(0.015))
    rule.fill.solid()
    rule.fill.fore_color.rgb = LINE
    rule.line.fill.background()
    return slide


FOOTERS = []


def footer(slide, number):
    textbox(slide, 0.7, 7.05, 4, 0.25, "TeduhGraph", 10, False, MUTED)
    box = textbox(slide, 12.0, 7.05, 0.6, 0.25, str(number), 10, False, MUTED, PP_ALIGN.RIGHT)
    FOOTERS.append(box)


def add_arrow(line):
    ln = line.line._get_or_add_ln()
    head = OxmlElement("a:headEnd")
    head.set("type", "triangle")
    head.set("w", "med")
    head.set("len", "med")
    ln.append(head)


def node(slide, cx, cy, label, fill):
    d = 0.56
    shp = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(cx - d / 2), Inches(cy - d / 2), Inches(d), Inches(d))
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill
    shp.line.color.rgb = WHITE
    shp.line.width = Pt(1.5)
    textbox(slide, cx - 0.9, cy + 0.36, 1.8, 0.3, label, 11, False, INK, PP_ALIGN.CENTER)
    return shp


def edge(slide, x1, y1, x2, y2, color=TEAL, dashed=False):
    line = slide.shapes.add_connector(1, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    line.line.color.rgb = color
    line.line.width = Pt(2.4)
    if dashed:
        from pptx.enum.dml import MSO_LINE_DASH_STYLE
        line.line.dash_style = MSO_LINE_DASH_STYLE.DASH
    add_arrow(line)
    return line


def table(slide, x, y, w, headers, rows, col_widths=None, font_size=14):
    shape = slide.shapes.add_table(len(rows) + 1, len(headers), Inches(x), Inches(y), Inches(w), Inches(0.45 + len(rows) * 0.48))
    tbl = shape.table
    if col_widths:
        total = sum(col_widths)
        for i, cw in enumerate(col_widths):
            tbl.columns[i].width = Inches(w * cw / total)
    for ci, h in enumerate(headers):
        cell = tbl.cell(0, ci)
        cell.text = ""
        p = cell.text_frame.paragraphs[0]
        r = p.add_run()
        r.text = h
        r.font.name = FONT
        r.font.size = Pt(font_size)
        r.font.bold = True
        r.font.color.rgb = WHITE
        cell.fill.solid()
        cell.fill.fore_color.rgb = TEAL
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            cell = tbl.cell(ri + 1, ci)
            cell.text = ""
            p = cell.text_frame.paragraphs[0]
            r = p.add_run()
            r.text = str(val)
            r.font.name = FONT
            r.font.size = Pt(font_size)
            r.font.color.rgb = INK
            cell.fill.solid()
            cell.fill.fore_color.rgb = PAPER if ri % 2 == 0 else WHITE
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    return shape


def crop_top(src, dst, height=900):
    with Image.open(src) as im:
        im.crop((0, 0, im.width, min(height, im.height))).save(dst)


def main():
    prs = Presentation()
    prs.slide_width = Inches(SW)
    prs.slide_height = Inches(SH)

    # 1 Cover
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    motif = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.16), Inches(SH))
    motif.fill.solid()
    motif.fill.fore_color.rgb = TEAL
    motif.line.fill.background()
    s.shapes.add_picture(str(ROOT / "assets" / "upnvj-logo.png"), Inches(11.75), Inches(0.32), width=Inches(1.15))
    textbox(s, 1.85, 1.15, 9.6, 0.9, "TeduhGraph", 38, True, INK)
    textbox(s, 1.85, 2.1, 9.6, 0.6, "Visualisasi keterhubungan 1E dan akses ke UPNVJ", 20, False, TEAL)
    rule = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(1.85), Inches(2.95), Inches(3.0), Inches(0.03))
    rule.fill.solid()
    rule.fill.fore_color.rgb = AMBER
    rule.line.fill.background()
    textbox(s, 1.85, 3.25, 5.0, 0.4, "Kelompok 1", 16, True, INK)
    table(s, 1.85, 3.75, 6.4,
          ["Nama", "NIM"],
          [["Ayu Safitri", "2610501106"],
           ["Kayla Raisya Putri", "2610501112"],
           ["Yasir Rais Habibi", "2310501036"]],
          [6, 4], 13)
    textbox(s, 1.85, 5.85, 9.0, 0.8, "Universitas Pembangunan Nasional Veteran Jakarta\n2026", 15, False, MUTED, line_spacing=1.35)
    textbox(s, 1.85, 6.7, 7.0, 0.3, "Logo: situs resmi UPNVJ", 10, False, MUTED)

    # 2 Latar belakang
    s = slide_base(prs, "Latar belakang", "Konteks")
    bullet_list(s, 0.7, 2.0, 11.8, [
        "Perjalanan di Jakarta melibatkan waktu, perpindahan moda, dan jarak jalan kaki.",
        "Studi kasus berangkat dari Blok M Jalur 3 memakai koridor 1E arah Pondok Labu.",
        "Penumpang turun di One Belpark 2 lalu melanjutkan ke kampus UPNVJ.",
        "Hujan mengubah pertimbangan, tetapi prakiraan hujan bukan bukti genangan.",
        "Data jarak dan durasi belum terverifikasi, sehingga sisi tidak diberi bobot.",
    ], 17, 0.92)
    footer(s, 2)

    # 3 Masalah
    s = slide_base(prs, "Masalah yang diangkat", "Rumusan masalah")
    bullet_list(s, 0.7, 2.0, 11.6, [
        "Daftar halte 1E hanya menunjukkan urutan, bukan keterhubungan ke kampus.",
        "UPNVJ bukan halte bus. Perjalanan dilanjutkan dari One Belpark 2.",
        "Hujan mengubah pertimbangan, tetapi prakiraan hujan bukan bukti genangan.",
        "Data jarak dan durasi belum terverifikasi, jadi tidak boleh dijadikan angka.",
    ], 19, 0.95)
    footer(s, 3)

    # 3 Tujuan
    s = slide_base(prs, "Tujuan pengembangan", "Tujuan")
    textbox(s, 0.7, 2.0, 6.6, 0.5, "Aplikasi ini dibuat untuk:", 18, True, INK)
    bullet_list(s, 0.7, 2.6, 6.6, [
        "Memodelkan jaringan 1E dengan Graph berarah.",
        "Menampilkan List, Matrix, dan derajat dari satu data.",
        "Menjalankan operasi tambah dan hapus yang valid.",
        "Menemukan tempat berteduh dengan BFS.",
    ], 16, 0.72)
    box = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.9), Inches(2.1), Inches(4.5), Inches(3.8))
    box.fill.solid()
    box.fill.fore_color.rgb = PAPER
    box.line.color.rgb = LINE
    textbox(s, 8.25, 2.45, 3.8, 3.2, "Data awal\n\n13 simpul\n13 sisi\n6 halaman\n18 pengujian", 18, False, INK, line_spacing=1.5)
    textbox(s, 7.9, 6.1, 4.5, 0.4, "Angka dihitung dari kode dan pengujian.", 11, False, MUTED)
    footer(s, 4)

    # Landasan teori
    s = slide_base(prs, "Landasan teori", "Bab II")
    bullet_list(s, 0.7, 2.0, 11.8, [
        "Struktur data mengatur penyimpanan dan pengolahan data agar efisien.",
        "Graph terdiri dari simpul dan sisi yang menghubungkan pasangan simpul.",
        "Graph berarah membuat sisi A ke B tidak otomatis berlaku sebaliknya.",
        "Graph tanpa bobot tidak menyimpan angka jarak, durasi, atau biaya pada sisi.",
        "BFS menelusuri tetangga lapis demi lapis dan berhenti pada simpul berteduh pertama.",
        "Kompleksitas waktu BFS adalah O(V + E).",
    ], 15, 0.72)
    footer(s, 0)

    # Model simpul dan sisi
    s = slide_base(prs, "Model simpul dan sisi", "Bab III")
    table(s, 0.7, 2.05, 11.9,
          ["Entitas", "Field utama", "Catatan"],
          [["Vertex", "id, name, category, route", "Posisi canvas bukan koordinat geografis"],
           ["Vertex", "shelterStatus, verificationStatus", "Status data selalu dicantumkan"],
           ["Edge", "id, fromVertexId, toVertexId", "Arah disimpan eksplisit"],
           ["Edge", "connectionType, isBidirectional, status", "Terganggu berbeda dengan dihapus"]],
          [2, 5, 5], 13)
    textbox(s, 0.7, 5.55, 11.8, 0.8, "Satu objek Graph menjadi sumber data tunggal untuk canvas, List, Matrix, derajat, statistik, dan log.", 15, False, INK)
    footer(s, 0)

    # Dataset awal
    s = slide_base(prs, "Dataset awal", "Bab III dan Lampiran A")
    textbox(s, 0.7, 2.0, 11.8, 0.5, "13 simpul dan 13 sisi. V1 sampai V12 adalah halte 1E, V13 adalah kampus.", 16, False, INK)
    table(s, 0.7, 2.65, 8.6,
          ["Simpul", "Nama", "Kategori", "Status data"],
          [["V1", "Taman DDN", "Halte", "Perlu verifikasi"],
           ["V5", "One Belpark 2", "Halte", "Simulasi"],
           ["V9", "Pasar Mede", "Halte", "Simulasi"],
           ["V12", "Blok M Jalur 3", "Halte", "Perlu verifikasi"],
           ["V13", "UPN Veteran Jakarta", "Kampus", "Terverifikasi"]],
          [1.5, 4, 2.5, 3], 13)
    textbox(s, 9.6, 2.8, 2.9, 2.6, "Sisi E1 sampai E11 berjenis bus 1E. E12 dan E13 menghubungkan V5 dengan V13.", 14, False, MUTED)
    footer(s, 0)

    # 4 Model graph
    s = slide_base(prs, "Model Graph berarah tanpa bobot", "Struktur data")
    textbox(s, 0.7, 2.0, 11.8, 0.5, "Contoh potongan jaringan. Panah menunjukkan arah layanan.", 16, False, MUTED)
    coords = [(1.6, 3.4), (3.4, 3.4), (5.2, 3.4), (7.0, 3.4), (8.8, 3.4), (8.8, 5.4)]
    labels = ["V1", "V2", "V3", "V4", "V5", "V13"]
    for i in range(4):
        edge(s, coords[i][0] + 0.32, coords[i][1], coords[i + 1][0] - 0.32, coords[i + 1][1])
    edge(s, 8.8, 3.75, 8.8, 5.05, AMBER, True)
    for (cx, cy), label in zip(coords, labels):
        node(s, cx, cy, label, TEAL if cx < 8.8 else AMBER)
    textbox(s, 9.6, 3.2, 2.9, 2.6, "V5 adalah One Belpark 2.\nV13 adalah UPNVJ.\n\nSisi ke kampus berjenis akses pejalan kaki, bukan halte bus.", 13, False, MUTED, line_spacing=1.3)
    footer(s, 5)

    # 5 Representasi
    s = slide_base(prs, "Representasi dari satu Graph", "Adjacency List, Matrix, derajat")
    table(s, 0.7, 2.05, 11.9,
          ["Simpul", "Tetangga keluar", "Derajat masuk", "Derajat keluar"],
          [["V1 Taman DDN", "V2", "0", "1"],
           ["V5 One Belpark 2", "V6, V13", "1", "2"],
           ["V13 UPNVJ", "V5", "1", "1"]],
          [3, 4, 2, 2], 14)
    textbox(s, 0.7, 4.9, 11.8, 1.4, "Adjacency Matrix bernilai 1 hanya pada baris asal dan kolom tujuan. Matriks tidak harus simetris karena Graph berarah.", 16, False, INK)
    textbox(s, 0.7, 5.9, 11.8, 0.6, "Derajat total adalah jumlah derajat masuk dan derajat keluar.", 14, False, MUTED)
    footer(s, 6)

    # 6 Hujan
    s = slide_base(prs, "Mode hujan memisahkan dua Graph", "Simulasi")
    textbox(s, 0.7, 2.0, 5.5, 0.5, "Graph dasar", 20, True, TEAL)
    bullet_list(s, 0.7, 2.6, 5.5, [
        "Menyimpan seluruh 13 sisi.",
        "Tidak berubah saat simulasi dinyalakan.",
    ], 16, 0.7)
    textbox(s, 7.0, 2.0, 5.5, 0.5, "Graph aktif", 20, True, AMBER)
    bullet_list(s, 7.0, 2.6, 5.5, [
        "Preset Pasar Mede menonaktifkan 2 sisi.",
        "Statistik dan BFS memakai 11 sisi aktif.",
    ], 16, 0.7, AMBER)
    note = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.7), Inches(4.7), Inches(11.9), Inches(1.2))
    note.fill.solid()
    note.fill.fore_color.rgb = PAPER
    note.line.color.rgb = LINE
    textbox(s, 1.0, 5.0, 11.3, 0.7, "Simulasi manual. Aplikasi tidak menyajikan status genangan waktu nyata.", 17, True, INK)
    footer(s, 7)

    # Preset skenario
    s = slide_base(prs, "Preset skenario hujan", "Simulasi")
    table(s, 0.7, 2.05, 11.9,
          ["Preset", "Efek pada Graph aktif", "Label"],
          [["Ruas sekitar Pasar Mede", "Menonaktifkan sisi bus yang menyentuh Pasar Mede", "Skenario simulasi"],
           ["Akses pejalan kaki", "Menonaktifkan E12 dan E13", "Skenario simulasi"],
           ["Pulihkan semua ruas", "Mengosongkan daftar gangguan", "Skenario simulasi"]],
          [3, 6, 3], 13)
    textbox(s, 0.7, 4.65, 11.8, 1.2, "Preset hanya mengubah overlay. Edge tidak dihapus dari Graph dasar, sehingga mematikan mode hujan mengembalikan seluruh sisi.", 16, False, INK)
    footer(s, 0)

    # 7 BFS
    s = slide_base(prs, "Penelusuran tempat berteduh", "BFS")
    textbox(s, 0.7, 2.0, 11.8, 0.5, "Contoh dari data awal, titik awal V1.", 16, False, MUTED)
    path = [(1.5, 3.5), (3.9, 3.5), (6.3, 3.5), (8.7, 3.5), (11.1, 3.5)]
    plabels = ["V1", "V2", "V3", "V4", "V5"]
    for i in range(4):
        edge(s, path[i][0] + 0.32, path[i][1], path[i + 1][0] - 0.32, path[i + 1][1])
    for (cx, cy), label in zip(path, plabels):
        node(s, cx, cy, label, AMBER if label == "V5" else TEAL)
    textbox(s, 0.7, 4.7, 11.8, 0.6, "Hasil: V5 One Belpark 2 ditemukan dengan 4 sisi.", 19, True, INK)
    textbox(s, 0.7, 5.45, 11.8, 1.0, "BFS menghitung jumlah sisi, bukan jarak meter atau durasi. Status terlindung di V5 berasal dari data simulasi.", 15, False, MUTED)
    footer(s, 8)

    # Alur sistem
    s = slide_base(prs, "Alur pencarian dan perubahan", "Bab III")
    bullet_list(s, 0.7, 2.0, 11.8, [
        "Pengguna memilih titik awal atau simpul yang ingin diubah.",
        "Graph dasar dimuat dari data contoh atau penyimpanan lokal.",
        "Operasi Graph mengubah data sumber setelah divalidasi.",
        "List, Matrix, derajat, statistik, visual, dan log dibangun ulang.",
        "Mode hujan membentuk Graph aktif dari Graph dasar.",
        "BFS dijalankan pada Graph aktif sesuai arah sisi.",
        "Hasil, path, dan jumlah sisi ditampilkan kepada pengguna.",
    ], 15, 0.68)
    footer(s, 0)

    # 8 Editor
    s = slide_base(prs, "Operasi pada Graph Editor", "Fitur")
    textbox(s, 0.7, 2.0, 5.6, 0.5, "Operasi yang tersedia", 18, True, TEAL)
    bullet_list(s, 0.7, 2.6, 5.6, [
        "Tambah, hapus, dan ubah simpul.",
        "Tambah dan hapus sisi, termasuk dua arah.",
        "Tandai terganggu atau pulihkan sisi.",
        "Undo operasi terakhir.",
    ], 15, 0.68)
    textbox(s, 7.0, 2.0, 5.6, 0.5, "Validasi yang diterapkan", 18, True, AMBER)
    bullet_list(s, 7.0, 2.6, 5.6, [
        "ID duplikat ditolak.",
        "Simpul asal dan tujuan harus beda.",
        "Hubungan ganda ditolak.",
        "Error tampil di dekat field.",
    ], 15, 0.68, AMBER)
    textbox(s, 0.7, 6.0, 11.8, 0.5, "Setiap operasi memperbarui visual, List, Matrix, derajat, statistik, dan log.", 15, False, INK)
    footer(s, 9)

    # Perancangan antarmuka
    s = slide_base(prs, "Enam halaman aplikasi", "Bab III")
    table(s, 0.7, 2.05, 11.9,
          ["Halaman", "Fokus utama"],
          [["Beranda", "Canvas Graph, detail simpul, statistik, pencarian cepat"],
           ["Graph Editor", "Operasi simpul dan sisi, canvas, inspector"],
           ["Representasi Graph", "Filter Graph dasar dan aktif, List, Matrix, derajat"],
           ["Cari Tempat Berteduh", "Form titik awal, pengaturan gangguan, hasil BFS"],
           ["Aktivitas", "Timeline log, filter, pencarian, reset skenario"],
           ["Tentang", "Konsep Graph, teknologi, sumber, dan batasan"]],
          [4, 8], 13)
    footer(s, 0)

    # Arsitektur dan teknologi
    s = slide_base(prs, "Arsitektur dan teknologi", "Bab IV")
    textbox(s, 0.7, 2.0, 5.6, 0.5, "Stack yang dipakai", 18, True, TEAL)
    bullet_list(s, 0.7, 2.6, 5.6, [
        "React 19, React Router 7, TypeScript 5.7.",
        "Vite 6 dan CSS variables.",
        "SVG native untuk canvas Graph.",
        "Lucide React sebagai ikon.",
        "React Context dan localStorage.",
        "Vitest 2 dan Testing Library.",
    ], 14, 0.6)
    textbox(s, 7.0, 2.0, 5.6, 0.5, "Modul utama", 18, True, AMBER)
    bullet_list(s, 7.0, 2.6, 5.6, [
        "src/graph untuk operasi dan algoritma.",
        "src/state untuk state bersama.",
        "src/components untuk UI.",
        "src/pages untuk enam halaman.",
        "src/utils untuk label dan waktu.",
        "src/styles untuk token tema.",
    ], 14, 0.6, AMBER)
    footer(s, 0)

    # 9 Screenshot
    s = slide_base(prs, "Tampilan aplikasi", "Bukti visual")
    crop_top(ROOT / "screenshots" / "01-beranda.png", ROOT / "screenshots" / "crop-01.png")
    crop_top(ROOT / "screenshots" / "03-beranda-hujan.png", ROOT / "screenshots" / "crop-03.png")
    s.shapes.add_picture(str(ROOT / "screenshots" / "crop-01.png"), Inches(0.7), Inches(2.05), width=Inches(5.75))
    s.shapes.add_picture(str(ROOT / "screenshots" / "crop-03.png"), Inches(6.85), Inches(2.05), width=Inches(5.75))
    textbox(s, 0.7, 6.15, 5.75, 0.4, "Beranda dengan Graph dasar.", 12, False, MUTED)
    textbox(s, 6.85, 6.15, 5.75, 0.4, "Beranda saat preset Pasar Mede aktif.", 12, False, MUTED)
    footer(s, 10)

    # 11 Ringkasan inti laporan
    s = slide_base(prs, "Inti laporan", "Ringkasan")
    bullet_list(s, 0.7, 2.0, 11.8, [
        "Model: Graph berarah tanpa bobot, 13 simpul dan 13 sisi.",
        "Representasi: Adjacency List, Matrix, derajat masuk dan keluar.",
        "Simulasi: Graph dasar tetap tersimpan, Graph aktif mengecualikan sisi terganggu.",
        "Penelusuran: BFS menghasilkan jumlah sisi, bukan jarak atau durasi.",
        "Implementasi: enam halaman, 18 pengujian lulus, typecheck dan build berhasil.",
        "Batasan: bukan navigasi resmi dan bukan informasi cuaca waktu nyata.",
    ], 16, 0.8)
    footer(s, 11)

    # 12 Pengujian
    s = slide_base(prs, "Hasil pengujian", "Evaluasi")
    table(s, 0.7, 2.1, 8.4,
          ["Pengujian", "Hasil"],
          [["Unit operasi dan representasi Graph", "16 lulus"],
           ["Integrasi antarmuka", "2 lulus"],
           ["Typecheck dan build", "Berhasil"],
           ["Route aplikasi", "6 dapat diakses"]],
          [7, 3], 15)
    textbox(s, 9.5, 2.2, 3.0, 2.6, "Total\n18 pengujian lulus", 20, True, TEAL)
    textbox(s, 0.7, 5.6, 11.8, 0.7, "Angka tersebut berasal dari eksekusi npm test dan npm run build.", 14, False, MUTED)
    footer(s, 12)

    # Analisis hasil
    s = slide_base(prs, "Analisis hasil", "Bab V")
    bullet_list(s, 0.7, 2.0, 11.8, [
        "Adjacency List hanya memuat tetangga keluar, sehingga arah sisi terjaga.",
        "Matrix bernilai 1 hanya pada pasangan simpul yang memiliki sisi.",
        "Derajat masuk dan keluar sesuai dengan jumlah sisi pada data.",
        "BFS menghasilkan jumlah sisi minimum karena Graph tidak berbobot.",
        "Hasil hujan yang sama dapat terjadi karena tidak ada alternatif, bukan kesalahan algoritma.",
        "Keterbatasan data menjadi alasan tidak ditampilkannya jarak dan durasi.",
    ], 15, 0.72)
    footer(s, 0)

    # Sumber data
    s = slide_base(prs, "Sumber dan status verifikasi", "Lampiran E")
    table(s, 0.7, 2.05, 11.9,
          ["Sumber", "Kegunaan", "Status"],
          [["TransJakarta", "Konfirmasi layanan 1E", "Resmi"],
           ["halte.id", "Urutan halte arah Blok M", "Agregator GTFS"],
           ["Catenary", "Verifikasi silang urutan halte", "Agregator GTFS"],
           ["Moovit", "Nama One Belpark 2", "Agregator"],
           ["UPNVJ", "Lokasi kampus Pondok Labu", "Resmi"]],
          [3, 6, 3], 12)
    textbox(s, 0.7, 5.8, 11.8, 0.6, "Tanggal pemeriksaan 26 November 2026. Data agregator tetap berlabel perlu verifikasi.", 14, False, MUTED)
    footer(s, 0)

    # 12 Pertanyaan
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    motif = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.16), Inches(SH))
    motif.fill.solid()
    motif.fill.fore_color.rgb = TEAL
    motif.line.fill.background()
    textbox(s, 1.0, 3.0, 10.5, 0.9, "Pertanyaan", 34, True, INK)
    textbox(s, 1.0, 4.0, 10.5, 0.5, "Terima kasih atas perhatiannya.", 18, False, MUTED)

    for index, box in enumerate(FOOTERS, start=2):
        box.text_frame.paragraphs[0].runs[0].text = str(index)

    prs.save(OUT)
    print(f"Saved {OUT}")
    print(f"slides={len(prs.slides)}")


if __name__ == "__main__":
    main()
