"""
SheetFlow 테스트용 샘플 PDF 생성 스크립트

실제 거래명세서 / 견적서와 같은 배치(표 테두리, 오른쪽 정렬 숫자, 페이지마다 되풀이되는 머리글)를
가진 PDF 를 만든다. 표 추출 엔진이 좌표만 보고 표를 되살리는지 확인하는 데 쓴다.

실행: python3 scripts/make-samples.py
결과: public/samples/trade-statement.pdf, public/samples/quotation.pdf
"""

import os

import pymupdf

FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf"
FONT_BOLD = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf"
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "samples")

INK = (0.09, 0.11, 0.13)
GRID = (0.55, 0.6, 0.65)
LIGHT = (0.82, 0.85, 0.88)

font = pymupdf.Font(fontfile=FONT)


def width(text: str, size: float) -> float:
    return font.text_length(text, fontsize=size)


def put(page, x, y, text, size=9.5, align="left", bold=False):
    if align == "right":
        x = x - width(text, size)
    elif align == "center":
        x = x - width(text, size) / 2
    page.insert_text((x, y), text, fontname="NKR", fontfile=FONT_BOLD if bold else FONT, fontsize=size, color=INK)


def make_table(page, columns, rows, top, row_height=24, header_height=26, font_size=9.5):
    """columns: [(x_left, x_right, align)]"""
    x0 = columns[0][0]
    x1 = columns[-1][1]
    y = top
    page.draw_rect(pymupdf.Rect(x0, y, x1, y + header_height), color=GRID, fill=(0.94, 0.96, 0.97), width=0.7)
    for text, (cx, cx2, align) in zip(rows[0], columns):
        pad = 5
        tx = cx2 - pad if align == "right" else (cx + pad if align == "left" else (cx + cx2) / 2)
        put(page, tx, y + header_height - 8, text, size=font_size, align=align, bold=True)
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
    # 세로선
    for cx, _, _ in columns[1:]:
        page.draw_line((cx, top), (cx, y), color=GRID, width=0.6)
    return y


def trade_statement(path):
    doc = pymupdf.open()
    items = [
        ("1", "A4 복사용지", "80g / 500매", "12", "4,200", "50,400", "5,040", "박스"),
        ("2", "토너 카트리지", "CF258A", "3", "89,000", "267,000", "26,700", ""),
        ("3", "볼펜 세트", "0.7mm 혼합", "20", "3,500", "70,000", "7,000", "사무실"),
        ("4", "화이트보드", "1200 x 900", "1", "128,000", "128,000", "12,800", ""),
        ("5", "파일 철", "3공 A4", "40", "1,200", "48,000", "4,800", ""),
        ("6", "라벨 스티커", "100매", "15", "2,800", "42,000", "4,200", "재고"),
        ("7", "박스 테이프", "50m 투명", "24", "1,500", "36,000", "3,600", ""),
        ("8", "문서 보관함", "A4 서류함", "6", "12,000", "72,000", "7,200", "납품 완료"),
        ("9", "형광펜", "4색 세트", "30", "900", "27,000", "2,700", ""),
        ("10", "집게 클립", "32mm", "50", "300", "15,000", "1,500", ""),
        ("11", "스테이플러", "12호", "4", "6,500", "26,000", "2,600", ""),
        ("12", "리필 심", "0.5mm", "60", "450", "27,000", "2,700", "사무실"),
        ("13", "책상 정리함", "3단", "2", "18,000", "36,000", "3,600", ""),
        ("14", "모니터 받침대", "폭 600", "3", "24,000", "72,000", "7,200", ""),
        ("15", "USB 허브", "4포트", "5", "15,000", "75,000", "7,500", "납품 완료"),
        ("16", "마우스 패드", "대형", "8", "7,500", "60,000", "6,000", ""),
        ("17", "키보드 커버", "실리콘", "10", "3,200", "32,000", "3,200", ""),
        ("18", "모니터 케이블", "HDMI 2m", "6", "8,000", "48,000", "4,800", ""),
        ("19", "멀티탭", "6구", "4", "12,500", "50,000", "5,000", ""),
        ("20", "먼지 제거 스프레이", "500ml", "9", "6,800", "61,200", "6,120", "재고"),
    ]

    columns = [
        (50, 90, "center"),      # 연번
        (90, 210, "left"),       # 품명
        (210, 300, "left"),      # 규격
        (300, 345, "right"),     # 수량
        (345, 415, "right"),     # 단가
        (415, 485, "right"),     # 공급가액
        (485, 545, "right"),     # 세액
    ]

    header = ("연번", "품명", "규격", "수량", "단가", "공급가액", "세액")
    per_page = 12
    pages = [items[i:i + per_page] for i in range(0, len(items), per_page)]

    for index, chunk in enumerate(pages):
        page = doc.new_page(width=595, height=842)
        put(page, 50, 60, "거래명세서", size=20, bold=True)
        put(page, 495, 52, "No. 2026-12-0015", size=9, align="right")
        put(page, 495, 68, "발행일 2026-12-15", size=9, align="right")

        put(page, 50, 96, "공급자", size=9, bold=True)
        put(page, 96, 96, "주식회사 한결오피스", size=9)
        put(page, 96, 112, "서울특별시 마포구 성미산로 12, 3층", size=9)
        put(page, 96, 128, "사업자등록번호 214-88-01234  대표 김서준", size=9)
        put(page, 330, 96, "공급받는자", size=9, bold=True)
        put(page, 396, 96, "주식회사 파도소프트", size=9)
        put(page, 396, 112, "서울특별시 강남구 테헤란로 44, 7층", size=9)
        put(page, 396, 128, "사업자등록번호 130-86-55421  대표 이지우", size=9)

        table_top = 152
        bottom = make_table(page, columns, [header] + list(chunk), table_top, row_height=25)
        if index == len(pages) - 1:
            put(page, columns[5][1] - 5, bottom + 24, "합계", size=9.5, align="right", bold=True)
            put(page, columns[6][1] - 5, bottom + 24, "1,242,600", size=9.5, align="right", bold=True)
            put(page, 50, bottom + 56, "위와 같이 거래 명세서를 발행합니다.", size=9)
        put(page, 297, 812, f"{index + 1} / {len(pages)}", size=9, align="center")

    doc.save(path)
    print("saved", path)


def quotation(path):
    doc = pymupdf.open()
    page = doc.new_page(width=595, height=842)
    put(page, 50, 64, "견 적 서", size=20, bold=True)
    put(page, 495, 56, "견적번호 Q-2026-118", size=9, align="right")
    put(page, 495, 72, "유효기간 2026-12-31", size=9, align="right")

    put(page, 50, 104, "받는 분", size=9, bold=True)
    put(page, 104, 104, "주식회사 파도소프트 담당자 귀하", size=9)
    put(page, 50, 122, "보내는 곳", size=9, bold=True)
    put(page, 104, 122, "KeepTrackStudio · oyc2902@gmail.com", size=9)

    columns = [
        (50, 110, "left"),        # 항목
        (110, 330, "left"),       # 내용
        (330, 390, "right"),      # 수량
        (390, 465, "right"),      # 단가
        (465, 545, "right"),      # 금액
    ]
    rows = [
        ("항목", "내용", "수량", "단가", "금액"),
        ("기본 상담", "요구사항 정리 및 일정 협의", "1", "150,000", "150,000"),
        ("디자인 시안", "메인 화면 2안", "2", "220,000", "440,000"),
        ("퍼블리싱", "반응형 웹 5페이지", "5", "180,000", "900,000"),
        ("검수 및 수정", "2회 무상 수정 포함", "1", "120,000", "120,000"),
        ("배포", "도메인 연결 및 서버 배포", "1", "80,000", "80,000"),
        ("", "합계 (부가세 별도)", "", "", "1,690,000"),
    ]
    make_table(page, columns, rows, 150, row_height=28, header_height=26)
    put(page, 50, 400, "* 계약금 50% / 잔금 50% (납품 후 7일 이내)", size=9)
    put(page, 50, 416, "* 일정은 착수일로부터 4주이며, 양측 협의로 조정할 수 있습니다.", size=9)
    doc.save(path)
    print("saved", path)


if __name__ == "__main__":
    os.makedirs(OUT_DIR, exist_ok=True)
    trade_statement(os.path.join(OUT_DIR, "trade-statement.pdf"))
    quotation(os.path.join(OUT_DIR, "quotation.pdf"))
