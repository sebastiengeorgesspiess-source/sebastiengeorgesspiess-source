"""Build local example documents from the fictional questionnaire."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZipFile, ZIP_DEFLATED

from openpyxl import Workbook
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject as Name

EXAMPLES = Path(__file__).resolve().parent / "app" / "examples"


def word(lines):
    paragraphs = "".join(
        f'<w:p><w:r><w:t xml:space="preserve">{escape(line)}</w:t></w:r></w:p>'
        for line in lines
    )
    with ZipFile(EXAMPLES / "fragebogen.docx", "w", ZIP_DEFLATED) as doc:
        doc.writestr("[Content_Types].xml", """<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>""")
        doc.writestr("_rels/.rels", """<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>""")
        doc.writestr("word/document.xml",
                     '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                     f'<w:body>{paragraphs}</w:body></w:document>')


def pdf(lines):
    writer = PdfWriter()
    page = writer.add_blank_page(width=595, height=842)
    font = DictionaryObject({
        Name("/Type"): Name("/Font"), Name("/Subtype"): Name("/Type1"),
        Name("/BaseFont"): Name("/Helvetica"), Name("/Encoding"): Name("/WinAnsiEncoding")
    })
    page[Name("/Resources")] = DictionaryObject({
        Name("/Font"): DictionaryObject({Name("/F1"): font})
    })
    stream = DecodedStreamObject()
    commands = ["BT /F1 9 Tf 13 TL 30 810 Td"]
    commands.extend(f"<{line.encode('cp1252').hex()}> Tj T*" for line in lines)
    stream.set_data("\n".join(commands + ["ET"]).encode("ascii"))
    page[Name("/Contents")] = writer._add_object(stream)
    writer.write(EXAMPLES / "fragebogen.pdf")


def spreadsheet():
    book = Workbook()
    book.properties.creator = "REDCap Studio"
    for row in json.loads((EXAMPLES / "template.json").read_text(encoding="utf-8")):
        book.active.append(row)
    book.save(EXAMPLES / "vorlage.xlsx")


if __name__ == "__main__":
    questions = (EXAMPLES / "fragebogen.txt").read_text(encoding="utf-8").splitlines()
    word(questions)
    pdf(questions)
    spreadsheet()
