import re
from pathlib import Path

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(r"E:\TransitGraph")
TEMPLATE = Path(r"C:\Users\ayusa\Downloads\Salinan dari PROJECT STRUKTUR DATA GRAPH.docx")
SOURCE = ROOT / "Laporan_TeduhGraph_Revisi.md"
OUTPUT = ROOT / "Laporan_TeduhGraph_Final.docx"

FONT = "Times New Roman"
CODE_FONT = "Courier New"
ACCENT = "2A5566"
LIGHT = "EEF3F5"


def set_style_font(style, name, size, bold=False, color=None):
    style.font.name = name
    style.font.size = Pt(size)
    style.font.bold = bold
    if color:
        style.font.color.rgb = RGBColor.from_string(color)
    rpr = style.element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.append(rfonts)
    for attr in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rfonts.set(qn(attr), name)


def clear_body(doc):
    body = doc.element.body
    for child in list(body):
        if child.tag != qn("w:sectPr"):
            body.remove(child)


def enable_update_fields(doc):
    settings = doc.settings.element
    el = settings.find(qn("w:updateFields"))
    if el is None:
        el = OxmlElement("w:updateFields")
        settings.append(el)
    el.set(qn("w:val"), "true")


def set_run(run, size=12, bold=False, font=FONT, italic=False):
    run.bold = bold
    run.italic = italic
    run.font.name = font
    run.font.size = Pt(size)
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.append(rfonts)
    for attr in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rfonts.set(qn(attr), font)
    return run


def add_inline(paragraph, text, size=12, base_bold=False):
    token = re.compile(r"(\*\*.*?\*\*|`.*?`|\[[^\]]+\]\([^)]+\))")
    for part in token.split(text):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            set_run(paragraph.add_run(part[2:-2]), size, True)
        elif part.startswith("`") and part.endswith("`"):
            set_run(paragraph.add_run(part[1:-1]), size - 0.5, base_bold, CODE_FONT)
        elif part.startswith("[") and "](" in part:
            label, url = part[1:-1].split("](", 1)
            set_run(paragraph.add_run(label), size, base_bold)
            set_run(paragraph.add_run(" " + url), size - 1, False)
        else:
            set_run(paragraph.add_run(part), size, base_bold)


def configure_styles(doc):
    normal = doc.styles["normal"]
    set_style_font(normal, FONT, 12)
    pf = normal.paragraph_format
    pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    pf.line_spacing = 1.15
    pf.space_before = Pt(0)
    pf.space_after = Pt(6)

    h1 = doc.styles["Heading 1"]
    set_style_font(h1, FONT, 16, True, ACCENT)
    h1.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    h1.paragraph_format.space_before = Pt(0)
    h1.paragraph_format.space_after = Pt(18)
    h1.paragraph_format.page_break_before = True
    h1.paragraph_format.keep_with_next = True
    h1.paragraph_format.first_line_indent = Inches(0)

    h2 = doc.styles["Heading 2"]
    set_style_font(h2, FONT, 12, True, ACCENT)
    h2.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(6)
    h2.paragraph_format.keep_with_next = True
    h2.paragraph_format.first_line_indent = Inches(0)

    h3 = doc.styles["Heading 3"]
    set_style_font(h3, FONT, 11, True)
    h3.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    h3.paragraph_format.space_before = Pt(10)
    h3.paragraph_format.space_after = Pt(4)
    h3.paragraph_format.keep_with_next = True
    h3.paragraph_format.first_line_indent = Inches(0)

    names = [s.name for s in doc.styles]
    if "TOC Caption" not in names:
        caption = doc.styles.add_style("TOC Caption", WD_STYLE_TYPE.PARAGRAPH)
    else:
        caption = doc.styles["TOC Caption"]
    set_style_font(caption, FONT, 16, True, ACCENT)
    caption.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.paragraph_format.space_before = Pt(0)
    caption.paragraph_format.space_after = Pt(18)
    caption.paragraph_format.page_break_before = True
    caption.paragraph_format.keep_with_next = True
    caption.paragraph_format.first_line_indent = Inches(0)

    if "Picture Caption" not in names:
        piccap = doc.styles.add_style("Picture Caption", WD_STYLE_TYPE.PARAGRAPH)
    else:
        piccap = doc.styles["Picture Caption"]
    set_style_font(piccap, FONT, 10, False)
    piccap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    piccap.paragraph_format.space_before = Pt(4)
    piccap.paragraph_format.space_after = Pt(12)
    piccap.paragraph_format.keep_with_next = False
    piccap.paragraph_format.first_line_indent = Inches(0)


def add_toc(doc):
    p = doc.add_paragraph(style="TOC Caption")
    p.add_run("DAFTAR ISI")
    field = doc.add_paragraph()
    field.paragraph_format.left_indent = Inches(0)
    field.paragraph_format.first_line_indent = Inches(0)
    run = field.add_run()
    set_run(run, 11)
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = ' TOC \\o "1-3" \\h \\z \\u '
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "Klik kanan pada daftar ini dan pilih Update Field untuk mengisi nomor halaman."
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    for node in (begin, instr, separate, text, end):
        run._r.append(node)


def add_page_number(doc):
    p = doc.sections[0].footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    run = p.add_run()
    set_run(run, 10)
    nodes = []
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    for node in (begin, instr, separate, text, end):
        run._r.append(node)


def shade(element, fill):
    pr = (
        element.get_or_add_tcPr()
        if hasattr(element, "get_or_add_tcPr")
        else element.get_or_add_pPr()
    )
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    pr.append(shd)


def add_table(doc, rows):
    if not rows:
        return
    ncols = max(len(r) for r in rows)
    size = 8 if ncols >= 6 else 9
    table = doc.add_table(rows=0, cols=ncols)
    table.autofit = True
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        item = OxmlElement(f"w:{edge}")
        item.set(qn("w:val"), "single")
        item.set(qn("w:sz"), "4")
        item.set(qn("w:space"), "0")
        item.set(qn("w:color"), ACCENT)
        borders.append(item)
    table._tbl.tblPr.append(borders)

    for ri, row in enumerate(rows):
        cells = table.add_row().cells
        tr_pr = table.rows[-1]._tr.get_or_add_trPr()
        tr_pr.append(OxmlElement("w:cantSplit"))
        if ri == 0:
            repeat = OxmlElement("w:tblHeader")
            repeat.set(qn("w:val"), "true")
            tr_pr.append(repeat)
        for ci in range(ncols):
            text = row[ci] if ci < len(row) else ""
            cell = cells[ci]
            cell.text = ""
            p = cell.paragraphs[0]
            pf = p.paragraph_format
            pf.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.line_spacing = 1.0
            pf.space_before = Pt(2)
            pf.space_after = Pt(2)
            pf.first_line_indent = Inches(0)
            add_inline(p, text, size, ri == 0)
            if ri == 0:
                shade(cell._tc, LIGHT)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Pt(0)
    spacer.paragraph_format.space_after = Pt(0)
    set_run(spacer.add_run(""), 2)


def add_code(doc, lines):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.left_indent = Inches(0.22)
    pf.right_indent = Inches(0.1)
    pf.first_line_indent = Inches(0)
    pf.space_before = Pt(8)
    pf.space_after = Pt(10)
    pf.line_spacing = 1.0
    for i, line in enumerate(lines):
        if i:
            p.add_run().add_break()
        set_run(p.add_run(line), 8.5, False, CODE_FONT)
    shade(p._p, LIGHT)


def add_body(doc, text, list_item=False):
    p = doc.add_paragraph(style="normal")
    pf = p.paragraph_format
    pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    pf.line_spacing = 1.15
    pf.first_line_indent = Inches(0) if list_item else Inches(0.5)
    if list_item:
        pf.left_indent = Inches(0.5)
        pf.space_before = Pt(0)
        pf.space_after = Pt(3)
    else:
        pf.left_indent = Inches(0)
        pf.space_before = Pt(0)
        pf.space_after = Pt(8)
    add_inline(p, text)


def add_image(doc, alt, image_path, caption):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.first_line_indent = Inches(0)
    picture = p.add_run().add_picture(str(image_path), width=Inches(6))
    if picture.height > Inches(7.2):
        ratio = picture.height / picture.width
        picture.height = Inches(7.2)
        picture.width = int(Inches(7.2) / ratio)
    cap = doc.add_paragraph(style="Picture Caption")
    cap.add_run(caption)


def parse_row(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def is_separator(line):
    return bool(re.fullmatch(r"\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?", line.strip()))


def build_cover(doc, title):
    for _ in range(6):
        doc.add_paragraph()
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(24)
    set_run(p.add_run(title), 16, True)
    for _ in range(2):
        doc.add_paragraph()
    for line in (
        "Anggota Kelompok 1",
        "Ayu Safitri                2610501106",
        "Kayla Raisya Putri        2610501112",
        "Yasir Rais Habibi         2310501036",
    ):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(6)
        set_run(p.add_run(line), 12)
    for _ in range(6):
        doc.add_paragraph()
    for line in ('UNIVERSITAS PEMBANGUNAN NASIONAL "VETERAN" JAKARTA', "2026"):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
        set_run(p.add_run(line), 12, True)


def main():
    doc = Document(TEMPLATE)
    clear_body(doc)
    configure_styles(doc)
    enable_update_fields(doc)
    add_page_number(doc)

    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    title = lines[0].lstrip("# ").strip()
    build_cover(doc, title)
    add_toc(doc)

    start = next(i for i, line in enumerate(lines) if line.startswith("## BAB I"))
    lines = lines[start:]
    i = 0
    while i < len(lines):
        stripped = lines[i].strip()

        if not stripped or stripped.startswith("---"):
            i += 1
            continue

        image_match = re.match(r"^!\[(.*?)\]\((.*?)\)$", stripped)
        if image_match:
            alt, rel = image_match.group(1), image_match.group(2)
            image_path = ROOT / rel
            caption = ""
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines) and lines[j].strip().startswith("Gambar "):
                caption = lines[j].strip()
                i = j
            add_image(doc, alt, image_path, caption or alt)
            i += 1
            continue

        if stripped.startswith("```"):
            i += 1
            code = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i].rstrip())
                i += 1
            i += 1
            add_code(doc, code)
            continue

        if stripped.startswith("|") and i + 1 < len(lines) and is_separator(lines[i + 1]):
            rows = [parse_row(stripped)]
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(parse_row(lines[i]))
                i += 1
            add_table(doc, rows)
            continue

        if stripped.startswith("## "):
            doc.add_paragraph(stripped[3:].strip(), style="Heading 1")
            i += 1
            continue

        if stripped.startswith("### "):
            doc.add_paragraph(stripped[4:].strip(), style="Heading 2")
            i += 1
            continue

        numbered = re.match(r"^(\d+)\.\s+(.*)$", stripped)
        bulleted = re.match(r"^-\s+(.*)$", stripped)
        if numbered:
            add_body(doc, f"{numbered.group(1)}. {numbered.group(2)}", True)
        elif bulleted:
            add_body(doc, "- " + bulleted.group(1), True)
        else:
            add_body(doc, stripped)
        i += 1

    doc.save(OUTPUT)
    print(f"Saved {OUTPUT}")
    print(f"paragraphs={len(doc.paragraphs)} tables={len(doc.tables)} inline_shapes={len(doc.inline_shapes)}")


if __name__ == "__main__":
    main()
