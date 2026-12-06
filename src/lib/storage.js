// All data lives in the browser's localStorage. Nothing is sent to a server.
const DOCS_KEY = 'invoice-quote:documents:v1'
const DRAFT_KEY = 'invoice-quote:draft:v1'
const SETTINGS_KEY = 'invoice-quote:settings:v1'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or blocked (private mode). The app keeps working in memory.
  }
}

export const loadDocuments = () => read(DOCS_KEY, [])
export const saveDocuments = (documents) => write(DOCS_KEY, documents)

export const loadDraft = () => read(DRAFT_KEY, null)
export const saveDraft = (draft) => write(DRAFT_KEY, draft)

export const loadSettings = () =>
  read(SETTINGS_KEY, {
    sellerName: 'شركتي للتجارة',
    sellerPhone: '01000000000',
    sellerAddress: 'بني مزار، المنيا',
    taxRate: 14,
    currency: 'EGP'
  })
export const saveSettings = (settings) => write(SETTINGS_KEY, settings)
