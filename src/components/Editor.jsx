import { CURRENCIES, newId } from '../lib/documents.js'
import { formatMoney } from '../lib/format.js'

function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  )
}

export default function Editor({ doc, totals, onChange }) {
  const set = (patch) => onChange({ ...doc, ...patch })
  const setClient = (patch) => set({ client: { ...doc.client, ...patch } })
  const setSeller = (patch) => set({ seller: { ...doc.seller, ...patch } })

  const updateItem = (id, patch) =>
    set({ items: doc.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) })
  const addItem = () => set({ items: [...doc.items, { id: newId(), description: '', qty: 1, price: 0 }] })
  const removeItem = (id) =>
    set({ items: doc.items.length > 1 ? doc.items.filter((item) => item.id !== id) : doc.items })

  return (
    <div className="editor">
      <section className="card">
        <h2 className="card-title">بيانات المستند</h2>
        <div className="segmented" role="group" aria-label="نوع المستند">
          <button
            type="button"
            className={doc.type === 'invoice' ? 'seg active' : 'seg'}
            onClick={() => set({ type: 'invoice' })}
          >
            فاتورة
          </button>
          <button
            type="button"
            className={doc.type === 'quote' ? 'seg active' : 'seg'}
            onClick={() => set({ type: 'quote' })}
          >
            عرض سعر
          </button>
        </div>

        <div className="grid-2">
          <Field label="رقم المستند">
            <input value={doc.number} onChange={(e) => set({ number: e.target.value })} />
          </Field>
          <Field label="لغة المستند" hint="تُطبع الفاتورة بالعربية أو الإنجليزية">
            <select value={doc.lang} onChange={(e) => set({ lang: e.target.value })}>
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </Field>
          <Field label="التاريخ">
            <input type="date" value={doc.date} onChange={(e) => set({ date: e.target.value })} />
          </Field>
          <Field label="تاريخ الاستحقاق">
            <input type="date" value={doc.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
          </Field>
          <Field label="العملة">
            <select value={doc.currency} onChange={(e) => set({ currency: e.target.value })}>
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">بيانات العميل</h2>
        <div className="grid-2">
          <Field label="الاسم">
            <input
              value={doc.client.name}
              placeholder="اسم العميل أو الشركة"
              onChange={(e) => setClient({ name: e.target.value })}
            />
          </Field>
          <Field label="الهاتف">
            <input
              type="tel"
              inputMode="tel"
              value={doc.client.phone}
              placeholder="01xxxxxxxxx"
              onChange={(e) => setClient({ phone: e.target.value })}
            />
          </Field>
          <Field label="العنوان">
            <input
              value={doc.client.address}
              placeholder="المدينة، الشارع"
              onChange={(e) => setClient({ address: e.target.value })}
            />
          </Field>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2 className="card-title">بنود الفاتورة</h2>
          <button type="button" className="btn btn-ghost" onClick={addItem}>
            + إضافة بند
          </button>
        </div>

        <div className="items">
          {doc.items.map((item, index) => (
            <div className="item-row" key={item.id}>
              <div className="item-index">{index + 1}</div>
              <div className="item-body">
                <input
                  className="item-desc"
                  value={item.description}
                  placeholder="وصف البند"
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                />
                <div className="item-numbers">
                  <label className="mini-field">
                    <span>الكمية</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      inputMode="decimal"
                      value={item.qty}
                      onChange={(e) => updateItem(item.id, { qty: e.target.value })}
                    />
                  </label>
                  <label className="mini-field">
                    <span>السعر</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={item.price}
                      onChange={(e) => updateItem(item.id, { price: e.target.value })}
                    />
                  </label>
                  <div className="mini-total">
                    <span>الإجمالي</span>
                    <strong>{formatMoney((Number(item.qty) || 0) * (Number(item.price) || 0), doc.currency, doc.lang)}</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-icon"
                aria-label={`حذف البند ${index + 1}`}
                onClick={() => removeItem(item.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">الخصم والضريبة</h2>
        <div className="grid-2">
          <Field label="نوع الخصم">
            <select value={doc.discountType} onChange={(e) => set({ discountType: e.target.value })}>
              <option value="percent">نسبة %</option>
              <option value="amount">مبلغ ثابت</option>
            </select>
          </Field>
          <Field label="قيمة الخصم">
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={doc.discountValue}
              onChange={(e) => set({ discountValue: e.target.value })}
            />
          </Field>
          <Field label="الضريبة %">
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={doc.taxRate}
              onChange={(e) => set({ taxRate: e.target.value })}
            />
          </Field>
          <Field label="المدفوع مقدماً">
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={doc.paid}
              onChange={(e) => set({ paid: e.target.value })}
            />
          </Field>
        </div>

        <dl className="totals">
          <div>
            <dt>المجموع</dt>
            <dd>{formatMoney(totals.subtotal, doc.currency, doc.lang)}</dd>
          </div>
          <div>
            <dt>الخصم</dt>
            <dd>− {formatMoney(totals.discount, doc.currency, doc.lang)}</dd>
          </div>
          <div>
            <dt>الضريبة ({Number(doc.taxRate) || 0}%)</dt>
            <dd>{formatMoney(totals.tax, doc.currency, doc.lang)}</dd>
          </div>
          <div className="grand">
            <dt>الإجمالي</dt>
            <dd>{formatMoney(totals.total, doc.currency, doc.lang)}</dd>
          </div>
          {totals.paid > 0 && (
            <div>
              <dt>المتبقي</dt>
              <dd>{formatMoney(totals.due, doc.currency, doc.lang)}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className="card">
        <h2 className="card-title">بياناتك وملاحظات</h2>
        <div className="grid-2">
          <Field label="اسم النشاط">
            <input value={doc.seller.name} onChange={(e) => setSeller({ name: e.target.value })} />
          </Field>
          <Field label="هاتف النشاط">
            <input value={doc.seller.phone} onChange={(e) => setSeller({ phone: e.target.value })} />
          </Field>
          <Field label="عنوان النشاط">
            <input value={doc.seller.address} onChange={(e) => setSeller({ address: e.target.value })} />
          </Field>
        </div>
        <Field label="ملاحظات تظهر أسفل المستند">
          <textarea
            rows="3"
            value={doc.notes}
            placeholder="شروط الدفع، مدة العرض، أي تفاصيل إضافية"
            onChange={(e) => set({ notes: e.target.value })}
          />
        </Field>
      </section>
    </div>
  )
}
