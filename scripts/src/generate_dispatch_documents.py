from __future__ import annotations

from html import escape
from html.parser import HTMLParser
from pathlib import Path

import markdown
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[2]
ARTIFACT = ROOT / "artifacts" / "2worlds-dispatch"
LEGAL_DIR = ARTIFACT / "legal"
DOWNLOADS = ARTIFACT / "public" / "downloads"
GOLD = "F7B500"

STYLE = f"""
<style>
@page {{ size: Letter; margin: 1in 1.25in; }}
* {{ box-sizing: border-box; }}
body {{ color: #171717; font-family: "Times New Roman", serif; font-size: 12pt; line-height: 1.45; }}
h1 {{ color: #171717; font-size: 21pt; line-height: 1.2; margin: 0 0 20pt; }}
h2 {{ color: #171717; font-size: 15pt; margin: 24pt 0 9pt; page-break-after: avoid; }}
h3 {{ color: #171717; font-size: 12pt; margin: 17pt 0 7pt; page-break-after: avoid; }}
p, li {{ orphans: 3; widows: 3; }}
p {{ margin: 0 0 9pt; }}
ul, ol {{ margin: 5pt 0 10pt; padding-left: 25pt; }}
li {{ margin: 0 0 3pt; }}
hr {{ border: 0; border-top: 2px solid #{GOLD}; margin: 25pt 0; }}
a {{ color: #171717; }}
.draft-banner {{ border-left: 5px solid #{GOLD}; padding: 10pt 13pt; background: #fff9e6; font-weight: bold; margin: 10pt 0 18pt; }}
.cover {{ page-break-after: always; }}
.cover h1 {{ border-bottom: 3px solid #{GOLD}; padding-bottom: 10pt; }}
.source-note {{ font-size: 10pt; color: #444; border-top: 1px solid #bbb; padding-top: 8pt; }}
@media print {{ a {{ text-decoration: none; }} }}
</style>
"""


def make_html(title: str, source: str) -> str:
    rendered = markdown.markdown(
        source,
        extensions=["tables", "sane_lists", "fenced_code", "nl2br"],
        output_format="html5",
    )
    rendered = rendered.replace(
        "<p><strong>DRAFT — NOT READY FOR SIGNATURE.</strong>",
        '<p class="draft-banner"><strong>DRAFT — NOT READY FOR SIGNATURE.</strong>',
    )
    rendered = rendered.replace(
        "<p><strong>Draft for review.</strong>",
        '<p class="draft-banner"><strong>Draft for review.</strong>',
    )
    return (
        "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
        f"<title>{escape(title)}</title>{STYLE}</head>"
        f"<body><main>{rendered}</main></body></html>"
    )


class DocxWriter(HTMLParser):
    def __init__(self, document: Document):
        super().__init__(convert_charrefs=True)
        self.document = document
        self.paragraph = None
        self.bold = False
        self.italic = False
        self.list_stack: list[str] = []

    def _new_paragraph(self, style: str | None = None):
        if style:
            self.paragraph = self.document.add_paragraph(style=style)
        else:
            self.paragraph = self.document.add_paragraph()
        return self.paragraph

    def handle_starttag(self, tag, attrs):
        if tag in {"h1", "h2", "h3"}:
            level = int(tag[1])
            self.paragraph = self.document.add_heading(level=level)
        elif tag == "p":
            self._new_paragraph()
        elif tag in {"ul", "ol"}:
            self.list_stack.append("List Bullet" if tag == "ul" else "List Number")
        elif tag == "li":
            style = self.list_stack[-1] if self.list_stack else "List Bullet"
            self._new_paragraph(style=style)
            self.paragraph.paragraph_format.left_indent = Inches(
                min(0.25 * (len(self.list_stack) - 1), 1.0)
            )
        elif tag == "strong" or tag == "b":
            self.bold = True
        elif tag in {"em", "i"}:
            self.italic = True
        elif tag == "br" and self.paragraph is not None:
            self.paragraph.add_run().add_break()

    def handle_endtag(self, tag):
        if tag == "p":
            self.paragraph = None
        elif tag in {"ul", "ol"} and self.list_stack:
            self.list_stack.pop()
        elif tag in {"strong", "b"}:
            self.bold = False
        elif tag in {"em", "i"}:
            self.italic = False
        elif tag == "li":
            self.paragraph = None
        elif tag in {"h1", "h2", "h3"}:
            self.paragraph = None

    def handle_data(self, data):
        if not data.strip() and self.paragraph is None:
            return
        if self.paragraph is None:
            self._new_paragraph()
        run = self.paragraph.add_run(data)
        run.bold = self.bold
        run.italic = self.italic


def write_docx(title: str, source: str, destination: Path):
    document = Document()
    section = document.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1.25)
    section.right_margin = Inches(1.25)

    normal = document.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12)
    normal.font.color.rgb = RGBColor(23, 23, 23)
    normal.paragraph_format.space_after = Pt(7)
    for name, size in (("Heading 1", 20), ("Heading 2", 15), ("Heading 3", 12)):
        style = document.styles[name]
        style.font.name = "Times New Roman"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor(23, 23, 23)

    header = section.header.paragraphs[0]
    header.text = "2 WORLDS DISPATCHING LLC  |  DRAFT DOCUMENT"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    header.runs[0].font.name = "Times New Roman"
    header.runs[0].font.size = Pt(8)
    header.runs[0].font.color.rgb = RGBColor(93, 78, 42)

    footer = section.footer.paragraphs[0]
    footer.text = "Draft for legal review — not a signed agreement"
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer.runs[0].font.name = "Times New Roman"
    footer.runs[0].font.size = Pt(8)

    document.core_properties.title = title
    document.core_properties.author = "2 Worlds Dispatching LLC"
    document.core_properties.subject = "Draft document for legal review"
    parser = DocxWriter(document)
    parser.feed(markdown.markdown(source, extensions=["tables", "sane_lists"]))
    document.save(destination)


def main():
    DOWNLOADS.mkdir(parents=True, exist_ok=True)
    agreement = (LEGAL_DIR / "dispatch-services-agreement-draft.md").read_text()
    safety = (LEGAL_DIR / "safety-acknowledgment-draft.md").read_text()

    agreement_html = make_html(
        "2 Worlds Dispatching LLC — Dispatch Services Agreement Draft", agreement
    )
    safety_html = make_html(
        "2 Worlds Dispatching LLC — Safety Acknowledgment Draft", safety
    )
    (DOWNLOADS / "dispatch-services-agreement-draft.html").write_text(agreement_html)
    (DOWNLOADS / "safety-acknowledgment-draft.html").write_text(safety_html)
    write_docx(
        "Dispatch Services Agreement Draft",
        agreement,
        DOWNLOADS / "dispatch-services-agreement-draft.docx",
    )
    write_docx(
        "Safety Acknowledgment Draft",
        safety,
        DOWNLOADS / "safety-acknowledgment-draft.docx",
    )
    print("Generated editable agreement and safety acknowledgment DOCX files and HTML sources.")


if __name__ == "__main__":
    main()
