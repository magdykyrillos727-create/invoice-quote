import { useEffect, useState } from 'react'
import Editor from './components/Editor.jsx'
import DocumentPreview from './components/DocumentPreview.jsx'
import SavedList from './components/SavedList.jsx'
import { emptyDocument, newId, nextNumber, sampleDocument, totalsOf } from './lib/documents.js'
import {
  loadDocuments,
  loadDraft,
  loadSettings,
  saveDocuments,
  saveDraft,
  saveSettings
} from './lib/storage.js'
import { formatMoney } from './lib/format.js'

export default function App() {
  const [documents, setDocuments] = useState(loadDocuments)
  const [settings, setSettings] = useState(loadSettings)
  const [draft, setDraft] = useState(() => loadDraft() || sampleDocument(loadDocuments(), loadSettings()))
  const [tab, setTab] = useState('edit')
  const [savedOpen, setSavedOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => saveDraft(draft), [draft])
  useEffect(() => saveDocuments(documents), [documents])
  useEffect(() => saveSettings(settings), [settings])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  const totals = totalsOf(draft)
  const isSaved = documents.some((doc) => doc.id === draft.id)

  const handleSave = () => {
    const stamped = { ...draft, updatedAt: new Date().toISOString() }
    setDocuments((prev) =>
      prev.some((doc) => doc.id === stamped.id)
        ? prev.map((doc) => (doc.id === stamped.id ? stamped : doc))
        : [stamped, ...prev]
    )
    setSettings((prev) => ({
      ...prev,
      sellerName: stamped.seller.name,
      sellerPhone: stamped.seller.phone,
      sellerAddress: stamped.seller.address,
      taxRate: stamped.taxRate,
      currency: stamped.currency
    }))
    setToast('تم الحفظ في هذا المتصفح')
  }

  const handleNew = () => {
    setDraft(emptyDocument(documents, settings))
    setSavedOpen(false)
    setTab('edit')
  }

  const handleOpen = (doc) => {
    setDraft(doc)
    setSavedOpen(false)
    setTab('edit')
  }

  const handleDuplicate = (doc) => {
    const now = new Date().toISOString()
    setDraft({
      ...doc,
      id: newId(),
      number: nextNumber(documents, doc.type),
      date: now.slice(0, 10),
      createdAt: now,
      updatedAt: now
    })
    setSavedOpen(false)
    setTab('edit')
    setToast('نسخة جديدة جاهزة، اضغط حفظ')
  }

  const handleDelete = (id) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id))
    setToast('تم حذف المستند')
  }

  return (
    <div className="app">
      <header className="app-header no-print">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ف
          </span>
          <div>
            <h1>فاتورة</h1>
            <p>فواتير وعروض أسعار جاهزة للطباعة</p>
          </div>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => setSavedOpen(true)}>
          المحفوظات <span className="pill">{documents.length}</span>
        </button>
      </header>

      <nav className="tabs no-print" aria-label="عرض">
        <button type="button" className={tab === 'edit' ? 'tab active' : 'tab'} onClick={() => setTab('edit')}>
          تحرير
        </button>
        <button
          type="button"
          className={tab === 'preview' ? 'tab active' : 'tab'}
          onClick={() => setTab('preview')}
        >
          معاينة
        </button>
      </nav>

      <main className="panes">
        <section className={tab === 'edit' ? 'pane show' : 'pane'} aria-hidden={tab !== 'edit'}>
          <Editor doc={draft} totals={totals} onChange={setDraft} />
        </section>
        <section className={tab === 'preview' ? 'pane pane-preview show' : 'pane pane-preview'}>
          <div className="sheet-wrap">
            <DocumentPreview doc={draft} />
          </div>
        </section>
      </main>

      <div className="actionbar no-print">
        <div className="actionbar-total">
          <span>الإجمالي</span>
          <strong>{formatMoney(totals.total, draft.currency, draft.lang)}</strong>
        </div>
        <div className="actionbar-buttons">
          <button type="button" className="btn btn-ghost" onClick={handleNew}>
            جديد
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            {isSaved ? 'تحديث' : 'حفظ'}
          </button>
          <button
            type="button"
            className="btn btn-dark"
            title="طباعة أو حفظ كملف PDF"
            onClick={() => window.print()}
          >
            طباعة
          </button>
        </div>
      </div>

      {savedOpen && (
        <SavedList
          documents={documents}
          onOpen={handleOpen}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          onClose={() => setSavedOpen(false)}
        />
      )}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  )
}
