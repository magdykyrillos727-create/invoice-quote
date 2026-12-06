import { useState } from 'react'
import { formatDate, formatMoney } from '../lib/format.js'
import { totalsOf } from '../lib/documents.js'

export default function SavedList({ documents, onOpen, onDelete, onDuplicate, onClose }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const visible = documents.filter((doc) =>
    !needle
      ? true
      : [doc.number, doc.client.name, doc.client.phone, doc.items.map((i) => i.description).join(' ')]
          .join(' ')
          .toLowerCase()
          .includes(needle)
  )

  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label="المستندات المحفوظة">
      <div className="drawer">
        <div className="drawer-head">
          <h2>المحفوظات ({documents.length})</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="إغلاق">
            ×
          </button>
        </div>

        <input
          className="search"
          value={query}
          placeholder="ابحث بالرقم أو اسم العميل"
          onChange={(e) => setQuery(e.target.value)}
        />

        {visible.length === 0 ? (
          <p className="empty">لا توجد مستندات محفوظة بعد. احفظ الفاتورة لتظهر هنا.</p>
        ) : (
          <ul className="saved-list">
            {visible.map((doc) => {
              const totals = totalsOf(doc)
              return (
                <li key={doc.id} className="saved-item">
                  <button type="button" className="saved-main" onClick={() => onOpen(doc)}>
                    <span className="saved-number">
                      {doc.number}
                      <em className={doc.type === 'quote' ? 'chip chip-quote' : 'chip'}>
                        {doc.type === 'quote' ? 'عرض سعر' : 'فاتورة'}
                      </em>
                    </span>
                    <span className="saved-client">{doc.client.name || 'بدون اسم'}</span>
                    <span className="saved-meta">
                      {formatDate(doc.date, 'ar')} · {formatMoney(totals.total, doc.currency, 'ar')}
                    </span>
                  </button>
                  <div className="saved-actions">
                    <button type="button" className="btn-icon" onClick={() => onDuplicate(doc)} aria-label="نسخ">
                      نسخ
                    </button>
                    <button type="button" className="btn-icon danger" onClick={() => onDelete(doc.id)} aria-label="حذف">
                      حذف
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
