export const CURRENCIES = ['EGP', 'SAR', 'AED', 'USD']

export function newId() {
  return Math.random().toString(36).slice(2, 10)
}

export function nextNumber(documents, type) {
  const prefix = type === 'quote' ? 'QUO' : 'INV'
  const year = new Date().getFullYear()
  const used = documents
    .filter((doc) => doc.type === type && String(doc.number).includes(`-${year}-`))
    .map((doc) => Number(String(doc.number).split('-').pop()) || 0)
  const next = (used.length ? Math.max(...used) : 0) + 1
  return `${prefix}-${year}-${String(next).padStart(4, '0')}`
}

export function emptyDocument(documents, settings, type = 'invoice') {
  const today = new Date().toISOString().slice(0, 10)
  return {
    id: newId(),
    type,
    number: nextNumber(documents, type),
    lang: 'ar',
    date: today,
    dueDate: '',
    client: { name: '', phone: '', address: '' },
    seller: {
      name: settings.sellerName,
      phone: settings.sellerPhone,
      address: settings.sellerAddress
    },
    items: [{ id: newId(), description: '', qty: 1, price: 0 }],
    discountType: 'percent',
    discountValue: 0,
    taxRate: settings.taxRate,
    paid: 0,
    currency: settings.currency,
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
}

export function totalsOf(doc) {
  const subtotal = doc.items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
    0
  )
  const discount =
    doc.discountType === 'percent'
      ? (subtotal * (Number(doc.discountValue) || 0)) / 100
      : Number(doc.discountValue) || 0
  const afterDiscount = Math.max(subtotal - discount, 0)
  const tax = (afterDiscount * (Number(doc.taxRate) || 0)) / 100
  const total = afterDiscount + tax
  const paid = Number(doc.paid) || 0
  return {
    subtotal,
    discount: Math.min(discount, subtotal),
    tax,
    total,
    paid,
    due: Math.max(total - paid, 0)
  }
}

// A filled example so the app is not empty on first open. Everything here is
// plain demo data and can be edited or deleted like any other document.
export function sampleDocument(documents, settings) {
  const doc = emptyDocument(documents, settings)
  return {
    ...doc,
    number: nextNumber(documents, 'invoice'),
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    client: {
      name: 'مطعم النخيل',
      phone: '01234567890',
      address: 'شارع الجمهورية، بني مزار'
    },
    items: [
      { id: newId(), description: 'تصميم وتطوير صفحة الطلبات', qty: 1, price: 4500 },
      { id: newId(), description: 'ربط الواتساب بالطلبات', qty: 1, price: 1200 },
      { id: newId(), description: 'تدريب فريق المطعم (ساعة)', qty: 2, price: 300 }
    ],
    notes: 'الدفع خلال 14 يوم من تاريخ الفاتورة. يشمل العرض تعديلين مجانيين.',
    paid: 2000
  }
}
