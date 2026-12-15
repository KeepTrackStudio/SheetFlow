/**
 * Copy for the English landing page at /en.
 *
 * Same ground as the Korean page, written for English search intent
 * (pdf table to excel free, convert pdf to xlsx in browser).
 * Edit the sentences here; the page only lays them out.
 */
export const EN_PAGE = {
  metaTitle: "PDF Table to Excel Free — Convert PDF to XLSX in Browser | SheetFlow",
  metaDescription:
    "Convert the table inside a PDF invoice, quote or financial report into Excel (.xlsx) or CSV in seconds. Free, no sign-up, no upload — it all runs in your browser.",

  hero: {
    eyebrow: "PDF table → Excel · CSV",
    titleTop: "The table inside your PDF,",
    titleHighlight: "as a real Excel file",
    titleBottom: "in three seconds.",
    body: "Stop retyping invoices, quotes and financial statements. Drop the PDF in and take out an .xlsx or CSV with the rows and columns where they belong. The file is never uploaded — the conversion happens inside your browser.",
    primary: "Convert a PDF now",
    secondary: "Try a sample PDF first",
    pills: ["No sign-up", "No install", "No upload", "Free"],
  },

  features: [
    {
      title: "Your file never leaves the device",
      body: "Reading the PDF and rebuilding the table happen in this tab. There is no server copy of a contract amount, a supplier list or a payroll run for anything to leak from.",
      icon: "lock",
    },
    {
      title: "Rebuilt from where the letters sit",
      body: "SheetFlow measures the position of every text fragment, groups the pieces on one line into a row and finds the empty gaps that separate columns. Right-aligned amounts stay in their own column instead of piling into one.",
      icon: "grid",
    },
    {
      title: "Many pages, one table",
      body: "The header that repeats on every page and the page numbers are removed, so page two and three continue the same table. You can still open a single page and download just that one.",
      icon: "layers",
    },
  ],

  steps: [
    {
      step: "01",
      title: "Drop the PDF",
      body: "Choose a file or drag it onto the page. It is opened on your device, and nothing is sent anywhere.",
    },
    {
      step: "02",
      title: "Check the table",
      body: "Look over the rebuilt table and click any cell that slipped. The header toggle, page tabs and row deletion clean up the rest.",
    },
    {
      step: "03",
      title: "Download Excel or CSV",
      body: "One click builds the file. Column widths are already set in the .xlsx, so it opens tidy instead of as one narrow column.",
    },
  ],

  sample: {
    title: "Try it before you trust it with a real file",
    body: "Press the sample button in the converter and a sample invoice loads into the table view, so you can see exactly what a conversion returns and download it. The PDFs below are documents we made for testing — download one and drop it in to watch the whole path run.",
    note: "Both sample PDFs were made for testing. Your own invoices, quotes and reports go through the same steps.",
  },

  guide: {
    eyebrow: "Field guide",
    title: "Why PDF tables break in Excel",
    desc: "A PDF does not store a table. It stores where every letter is drawn, which is why the table you see and the table a computer reads are two different things.",
    reasons: [
      {
        no: "1",
        title: "A PDF has no idea it contains a table",
        body: [
          "A PDF is a picture of a page. Each letter carries a note of where to draw it, and nothing records that this word is in row 4, column 2. Copy a table into Excel and the structure is gone, leaving line breaks behind.",
          "SheetFlow goes the other way round. It reads the coordinates, groups letters that share a height into a row, and splits columns where the page stays empty from top to bottom.",
        ],
      },
      {
        no: "2",
        title: "Merged cells and uneven spacing",
        body: [
          "It is common for one item name to span several rows, or for amounts to hug the right edge of a column. Copy and paste loses both completely.",
          "Restoring from coordinates puts each value where it was drawn, so a merged label lands in the column it starts in and right-aligned numbers gather in the same column.",
        ],
      },
      {
        no: "3",
        title: "Line breaks and invisible characters",
        body: [
          "Text copied out of a PDF carries hidden breaks, words split in two and double spaces. In Excel they show up as broken formatting.",
          "SheetFlow tidies each value, collapses spacing and rejoins fragments that belong to one cell. If something still looks wrong, you can type over the cell before downloading.",
        ],
      },
    ],
    compare: {
      title: "Scanned PDF or text PDF?",
      desc: "Most PDFs that refuse to convert are scans of paper. Ten seconds tells you which one you have.",
      textTitle: "Text PDF (convertible)",
      textPoints: [
        "You can drag across the text and it highlights.",
        "Zooming in keeps the letters sharp.",
        "Ctrl+F finds a word from the body text.",
        "Files saved as PDF from Excel, Word or a design tool usually belong here.",
      ],
      scanTitle: "Scanned PDF (not convertible)",
      scanPoints: [
        "Dragging selects the whole page as one block.",
        "Zooming in turns letter edges into stairs.",
        "Search cannot find any body word.",
        "Anything from a copier, a scanner or a phone camera is a scan.",
      ],
      note: "If the file is a scan, add a text layer first. A phone scanner app or any OCR tool can pull the characters out; save that result as a PDF and SheetFlow can rebuild the table from it.",
    },
    useCasesTitle: "Tables people bring here",
    useCases: [
      ["Invoices and tax statements", "Gather supply amounts and tax into one sheet for a filing"],
      ["Quotes and purchase orders", "Compare unit prices between suppliers and price a rise"],
      ["Financial statements", "Join quarterly line items into a single trend table"],
      ["Payroll and settlement runs", "Check the totals and pass them to whoever needs them"],
      ["Survey and research tables", "Export CSV and load it straight into your stats package"],
      ["Catalogues and price lists", "Move product codes and prices into a shop template"],
    ],
  },

  security: {
    eyebrow: "Privacy",
    title: "Your file goes nowhere",
    body: "SheetFlow is built without an upload step. The browser does the conversion and we hold no route to read the result.",
    items: [
      ["No upload", "There is no step where the file is posted to a server."],
      ["No storage", "The result exists only in the file you download and in browser memory."],
      ["Minimal tracking", "Traffic is counted with cookie-free, anonymous Vercel Analytics only."],
      ["Ads explained", "Google AdSense keeps the service free; document content is never used for ads."],
    ],
  },

  faqTitle: "Five questions people ask first",

  faq: [
    {
      q: "Is my PDF really never uploaded?",
      a: "Correct. SheetFlow reads the file with pdf.js, a PDF library that runs inside the page. Every calculation happens on your own device, no file is posted to a server, and it disappears from browser memory when you reload or close the tab. We cannot look at your document, because no copy of it reaches us.",
    },
    {
      q: "Can it convert a scanned PDF?",
      a: "A scan is a photograph of a page, so there is no text to read. SheetFlow rebuilds a table from the text pieces and their positions; letters that only exist as pixels need OCR first. Run the scan through your phone's document scanner or an OCR service, save the text result as a PDF, and convert that here.",
    },
    {
      q: "Two columns came out merged into one.",
      a: "Every PDF draws its table differently. When columns sit very close together, or a cell holds a long sentence, two columns can join. Click any cell in the preview to correct it, delete rows you do not need with the bin on the left, and turn off 'Use the first row as a header' if your table has no header row.",
    },
    {
      q: "Excel shows numbers as text, or characters look wrong.",
      a: "CSV files are downloaded with a UTF-8 BOM so Excel opens non-Latin text correctly; if anything still looks off, .xlsx is the safer choice. With 'Store numbers as numbers' on, a value like 1,200 becomes a real number, while codes such as 01234 or 214-88-01234 keep their exact form.",
    },
    {
      q: "Is it free? Do I need an account?",
      a: "It is free and there is no account. Google AdSense ads may appear on parts of the page to cover hosting, and they are independent of the converter — your document is never used for advertising.",
    },
  ],

  finalCta: {
    title: "Spend the evening on the numbers, not on retyping them",
    body: "No install, no account, no upload. Drop a PDF in, take an Excel file out.",
    button: "Convert a PDF now",
  },
} as const;
