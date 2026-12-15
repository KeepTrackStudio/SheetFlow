"""
SheetFlow 영문 샘플 PDF 생성 스크립트

/en 페이지에서 내려받아 바로 변환해 볼 수 있는 영문 거래명세서(invoice)와 견적서(quote).
한국어 샘플과 같은 배치(표 테두리, 오른쪽 정렬 숫자, 페이지마다 되풀이되는 머리글)를 쓴다.

실행: python3 scripts/make-samples-en.py
결과: public/samples/invoice-en.pdf, public/samples/quote-en.pdf
"""

import os

import pymupdf

OUT_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "samples"
)

INK = (0.09, 0.11, 0.13)
GRID = (0.55, 0.6, 0.65)

FONT = "helv"


def text_width(text: str, size: float) -> float:
    return pymupdf.get_text_length(text, fontname=FONT, fontsize=size)


def put(page, x, y, text, size=9.5, align="left", color=INK):
    if align == "right":
        x = x - text_width(text, size)
    elif align == "center":
        x = x - text_width(text, size) / 2
    page.insert_text((x, y), text, fontname=FONT, fontsize=size, color=color)


def make_table(page, columns, rows, top, row_height=24, header_height=26, font_size=9.5):
    """columns: [(x_left, x_right, align)]"""
    x0 = columns[0][0]
    x1 = columns[-1][1]
    y = top
    page.draw_rect(
        pymupdf.Rect(x0, y, x1, y + header_height), color=GRID, fill=(0.94, 0.96, 0.97), width=0.7
    )
    for text, (cx, cx2, align) in zip(rows[0], columns):
        pad = 5
        tx = cx2 - pad if align == "right" else (cx + pad if align == "left" else (cx + cx2) / 2)
        put(page, tx, y + header_height - 8, text, size=font_size, align=align)
    y += header_height
    for row in rows[1:]:
        page.draw_rect(pymupdf.Rect(x0, y, x1, y + row_height), color=GRID, width=0.6)
        for cell, (cx, cx2, align) in zip(row, columns):
            if cell == "":
                continue
            pad = 5
            tx = cx2 - pad if align == "right" else (cx + pad if align == "left" else (cx + cx2) / 2)
            put(page, tx, y + row_height - 8, cell, size=font_size, align=align)
        y += row_height
    for cx, _, _ in columns[1:]:
        page.draw_line((cx, top), (cx, y), color=GRID, width=0.6)
    return y


ITEMS = [
    ("1", "A4 copy paper", "80 gsm / 500 sheets", "12", "4,200", "50,400", "5,040"),
    ("2", "Toner cartridge", "CF258A", "3", "89,000", "267,000", "26,700"),
    ("3", "Ballpoint pen set", "0.7 mm mixed", "20", "3,500", "70,000", "7,000"),
    ("4", "Whiteboard", "1200 x 900", "1", "128,000", "128,000", "12,800"),
    ("5", "File clip", "3-ring A4", "40", "1,200", "48,000", "4,800"),
    ("6", "Label stickers", "100 sheets", "15", "2,800", "42,000", "4,200"),
    ("7", "Packing tape", "50 m clear", "24", "1,500", "36,000", "3,600"),
    ("8", "Document box", "A4 archive", "6", "12,000", "72,000", "7,200"),
    ("9", "Highlighter", "4 colour set", "30", "900", "27,000", "2,700"),
    ("10", "Binder clip", "32 mm", "50", "300", "15,000", "1,500"),
    ("11", "Stapler", "No. 12", "4", "6,500", "26,000", "2,600"),
    ("12", "Lead refill", "0.5 mm", "60", "450", "27,000", "2,700"),
    ("13", "Desk organiser", "3 tiers", "2", "18,000", "36,000", "3,600"),
    ("14", "Monitor stand", "width 600", "3", "24,000", "72,000", "7,200"),
    ("15", "USB hub", "4 ports", "5", "15,000", "75,000", "7,500"),
    ("16", "Mouse pad", "large", "8", "7,500", "60,000", "6,000"),
    ("17", "Keyboard cover", "silicone", "10", "3,200", "32,000", "3,200"),
    ("18", "Monitor cable", "HDMI 2 m", "6", "8,000", "48,000", "4,800"),
    ("19", "Power strip", "6 sockets", "4", "12,500", "50,000", "5,000"),
    ("20", "Dust spray", "500 ml", "9", "6,800", "61,200", "6,120"),
]

INVOICE_COLUMNS = [
    (50, 85, "center"),   # No.
    (85, 215, "left"),    # Item
    (215, 305, "left"),   # Specification
    (305, 350, "right"),  # Qty
    (350, 420, "right"),  # Unit Price
    (420, 490, "right"),  # Amount
    (490, 545, "right"),  # Tax
]


def invoice(path: str) -> None:
    doc = pymupdf.open()
    header = ("No.", "Item", "Specification", "Qty", "Unit Price", "Amount", "Tax")
    per_page = 12
    pages = [ITEMS[i : i + per_page] for i in range(0, len(ITEMS), per_page)]

    for index, chunk in enumerate(pages):
        page = doc.new_page(width=595, height=842)
        put(page, 50, 60, "SALES INVOICE", size=20)
        put(page, 545, 52, "No. 2026-12-0015", size=9, align="right")
        put(page, 545, 68, "Issued 2026-12-15", size=9, align="right")

        put(page, 50, 96, "Supplier", size=9)
        put(page, 108, 96, "Northline Office Supply", size=9)
        put(page, 108, 112, "12 Seongsan-ro, Mapo-gu, Seoul, Korea", size=9)
        put(page, 108, 128, "VAT No. 214-88-01234  CEO Kim Seojun", size=9)
        put(page, 330, 96, "Bill to", size=9)
        put(page, 378, 96, "Pado Software Inc.", size=9)
        put(page, 378, 112, "44 Teheran-ro, Gangnam-gu, Seoul", size=9)
        put(page, 378, 128, "VAT No. 130-86-55421  CEO Lee Jiu", size=9)

        bottom = make_table(
            page, INVOICE_COLUMNS, [header] + list(chunk), 152, row_height=25
        )
        if index == len(pages) - 1:
            put(page, INVOICE_COLUMNS[5][1] - 5, bottom + 24, "Total", size=9.5, align="right")
            put(page, INVOICE_COLUMNS[5][1] - 5, bottom + 42, "Tax total", size=9, align="right")
            put(page, 545, bottom + 24, "1,242,600", size=9.5, align="right")
            put(page, 545, bottom + 42, "124,260", size=9, align="right")
            put(page, 50, bottom + 60, "Payment due within 30 days of the issue date.", size=9)
        put(page, 297, 812, f"{index + 1} / {len(pages)}", size=9, align="center")

    doc.save(path)
    print("saved", path)


QUOTE_COLUMNS = [
    (50, 150, "left"),   # Item
    (150, 330, "left"),  # Description
    (330, 390, "right"), # Qty
    (390, 465, "right"), # Unit Price
    (465, 545, "right"), # Amount
]


def quote(path: str) -> None:
    doc = pymupdf.open()
    page = doc.new_page(width=595, height=842)
    put(page, 50, 64, "QUOTATION", size=20)
    put(page, 545, 56, "Quote No. Q-2026-118", size=9, align="right")
    put(page, 545, 72, "Valid until 2026-12-31", size=9, align="right")

    put(page, 50, 104, "Client", size=9)
    put(page, 100, 104, "Pado Software Inc. - project owner", size=9)
    put(page, 50, 122, "From", size=9)
    put(page, 100, 122, "KeepTrackStudio - oyc2902@gmail.com", size=9)

    rows = [
        ("Item", "Description", "Qty", "Unit Price", "Amount"),
        ("Service scoping", "Requirements review and schedule", "1", "150,000", "150,000"),
        ("Design concepts", "Two options for the main screen", "2", "220,000", "440,000"),
        ("Front-end build", "Responsive site, 5 pages", "5", "180,000", "900,000"),
        ("QA and revisions", "Two rounds included", "1", "120,000", "120,000"),
        ("Launch", "Domain, hosting and release", "1", "80,000", "80,000"),
        ("", "Total (VAT excluded)", "", "", "1,690,000"),
    ]
    make_table(page, QUOTE_COLUMNS, rows, 150, row_height=28, header_height=26)
    put(page, 50, 400, "* 50% on signature, 50% within 7 days of delivery", size=9)
    put(page, 50, 416, "* Schedule is 4 weeks from kickoff and can be adjusted by agreement", size=9)
    doc.save(path)
    print("saved", path)


if __name__ == "__main__":
    os.makedirs(OUT_DIR, exist_ok=True)
    invoice(os.path.join(OUT_DIR, "invoice-en.pdf"))
    quote(os.path.join(OUT_DIR, "quote-en.pdf"))
