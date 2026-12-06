import { formatDate, formatMoney } from '../lib/format.js'
import { totalsOf } from '../lib/documents.js'

const LABELS = {
  ar: {
    invoice: 'فاتورة',
    quote: 'عرض سعر',
    billTo: 'السيد / الشركة',
    number: 'رقم المستند',
    date: 'التاريخ',
    due: 'تاريخ الاستحقاق',
    desc: 'الوصف',
    qty: 'الكمية',
    price: 'سعر الوحدة',
    line: 'الإجمالي',
    subtotal: 'المجموع',
    discount: 'الخصم',
    tax: 'الضريبة',
    total: 'الإجمالي المستحق',
    paid: 'المدفوع',
    remaining: 'المتبقي',
    notes: 'ملاحظات',
    thanks: 'شكراً لتعاملكم معنا',
    valid: 'هذا العرض ساري حتى'
  },
  en: {
    invoice: 'INVOICE',
    quote: 'QUOTATION',
    billTo: 'Bill to',
    number: 'Document no.',
    date: 'Date',
    due: 'Due date',
    desc: 'Description',
    qty: 'Qty',
    price: 'Unit price',
    line: 'Amount',
    subtotal: 'Subtotal',
    discount: 'Discount',
    tax: 'Tax',
    total: 'Total due',
    paid: 'Paid',
    remaining: 'Remaining',
    notes: 'Notes',
    thanks: 'Thank you for your business',
    valid: 'This quotation is valid until'
  }
}

export default function DocumentPreview({ doc }) {
  const t = LABELS[doc.lang] || LABELS.ar
  const totals = totalsOf(doc)
  const isQuote = doc.type === 'quote'
  const money = (value) => formatMoney(value, doc.currency, doc.lang)

  return (
    <article className="sheet" dir={doc.lang === 'ar' ? 'rtl' : 'ltr'} lang={doc.lang}>
      <header className="sheet-head">
        <div>
          <h2 className="sheet-seller">{doc.seller.name || 'اسم النشاط'}</h2>
          <p className="sheet-meta">{doc.seller.phone}</p>
          <p className="sheet-meta">{doc.seller.address}</p>
        </div>
        <div className="sheet-title">
          <span className={isQuote ? 'badge badge-quote' : 'badge'}>{isQuote ? t.quote : t.invoice}</span>
          <strong>{doc.number}</strong>
        </div>
      </header>

      <div className="sheet-parties">
        <div>
          <span className="sheet-label">{t.billTo}</span>
          <p className="sheet-strong">{doc.client.name || '—'}</p>
          <p className="sheet-meta">{doc.client.phone}</p>
          <p className="sheet-meta">{doc.client.address}</p>
        </div>
        <div className="sheet-dates">
          <div>
            <span className="sheet-label">{t.date}</span>
            <p>{formatDate(doc.date, doc.lang)}</p>
          </div>
          <div>
            <span className="sheet-label">{t.due}</span>
            <p>{formatDate(doc.dueDate, doc.lang)}</p>
          </div>
        </div>
      </div>

      <table className="sheet-table">
        <thead>
          <tr>
            <th className="col-desc">{t.desc}</th>
            <th>{t.qty}</th>
            <th>{t.price}</th>
            <th>{t.line}</th>
          </tr>
        </thead>
        <tbody>
          {doc.items.map((item) => (
            <tr key={item.id}>
              <td className="col-desc">{item.description || '—'}</td>
              <td>{Number(item.qty) || 0}</td>
              <td>{money(item.price)}</td>
              <td>{money((Number(item.qty) || 0) * (Number(item.price) || 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="sheet-foot">
        <div className="sheet-notes">
          {doc.notes ? (
            <>
              <span className="sheet-label">{t.notes}</span>
              <p>{doc.notes}</p>
            </>
          ) : null}
          {isQuote && doc.dueDate ? (
            <p className="sheet-valid">
              {t.valid} {formatDate(doc.dueDate, doc.lang)}
            </p>
          ) : null}
        </div>

        <dl className="sheet-totals">
          <div>
            <dt>{t.subtotal}</dt>
            <dd>{money(totals.subtotal)}</dd>
          </div>
          {totals.discount > 0 && (
            <div>
              <dt>{t.discount}</dt>
              <dd>− {money(totals.discount)}</dd>
            </div>
          )}
          {Number(doc.taxRate) > 0 && (
            <div>
              <dt>
                {t.tax} ({Number(doc.taxRate)}%)
              </dt>
              <dd>{money(totals.tax)}</dd>
            </div>
          )}
          <div className="sheet-grand">
            <dt>{t.total}</dt>
            <dd>{money(totals.total)}</dd>
          </div>
          {totals.paid > 0 && (
            <>
              <div>
                <dt>{t.paid}</dt>
                <dd>{money(totals.paid)}</dd>
              </div>
              <div>
                <dt>{t.remaining}</dt>
                <dd>{money(totals.due)}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      <footer className="sheet-footer">{t.thanks}</footer>
    </article>
  )
}
