# فاتورة — Invoice & Quote Generator

A small Arabic-first web app for creating client invoices and quotations: line items,
tax, discount, part payment, and a printable document you can save as PDF from the
browser's print dialog. The document itself can be printed in Arabic or English.

Built as a working demo, not a mockup: you can create, edit, save, reopen, duplicate
and delete documents, and nothing is lost on reload.

**Live demo:** https://magdykyrillos727-create.github.io/invoice-quote/

## Features

- Invoice or quotation, with an automatic document number (`INV-2026-0001` / `QUO-2026-0001`)
- Line items with quantity, unit price and a running line total
- Percentage or fixed discount, VAT percentage, optional part payment and remaining balance
- Arabic and English document output (the printed sheet switches language and direction)
- Print / Save as PDF through the browser (no PDF library, no server)
- Saved documents list with search, open, duplicate and delete
- Mobile first: single column, one-thumb controls, sticky total and action bar at 390px wide
- Currency switch (EGP, SAR, AED, USD)

## Stack

- React 18 + Vite 5
- Plain CSS (no UI framework), Cairo font with a system fallback
- No backend, no database, no API keys

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Where the data lives

Everything is stored in the browser's `localStorage` on the device that created it.
Nothing is sent to a server.

| Key | What it holds |
| --- | --- |
| `invoice-quote:documents:v1` | Array of saved documents (all fields, including line items) |
| `invoice-quote:draft:v1` | The document currently open in the editor, saved on every keystroke |
| `invoice-quote:settings:v1` | Your business name, phone, address, default VAT rate and currency |

Clearing the browser's site data deletes the saved documents. Moving data to another
device is not supported yet; a JSON export/import is the obvious next step.

## Project structure

```
src/
  App.jsx                    screen state: draft, saved documents, tabs, save/print
  components/
    Editor.jsx               the form: document data, client, line items, totals
    DocumentPreview.jsx      the printable invoice/quotation sheet
    SavedList.jsx            saved documents drawer with search
  lib/
    documents.js             document model, numbering, totals, sample data
    storage.js               localStorage read/write
    format.js                currency and date formatting (ar-EG / en-US)
  styles.css                 mobile-first layout + print styles
```

## Notes

- The demo opens with one filled example document so the preview is not empty.
  Save it, edit it or start a new one; it behaves like any other document.
- Print styles hide the whole interface and print only the sheet, at A4 size.
