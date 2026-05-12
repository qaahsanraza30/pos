import { MdPrint } from 'react-icons/md';
import BarcodeDisplay from '../BarcodeDisplay';

const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function InvoiceModal({ lastSale, themeColor, cfg, user, currency, onClose, onPrint }) {
  const cur    = currency || 'QAR';
  const accent = themeColor || '#f97316';
  const bInfo  = (() => { try { return JSON.parse(localStorage.getItem('business_print_info') || '{}'); } catch { return {}; } })();

  const shopName    = user?.business_name || bInfo.businessName || 'YOUR SHOP';
  const shopNameAr  = bInfo.businessNameAr || 'متجرك';
  const address     = bInfo.address || '';
  const addressAr   = bInfo.addressAr || '';
  const phone       = bInfo.phone || '';
  const email       = bInfo.email || '';
  const vatNo       = bInfo.vatNo || '';

  const subtotal   = lastSale.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const discount   = Number(lastSale.discount || 0);
  const tax        = Number(lastSale.tax || 0);
  const total      = Number(lastSale.total || 0);
  const invoiceNum = String(lastSale.id).padStart(7, '0');
  const date       = new Date(lastSale.created_at || Date.now());
  const dateStr    = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr    = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

  const getItemName = (item) =>
    item.tyre_name || item.product_name || item.medicine_name || item.item_name || item.name || '—';

  const Dash = ({ my = 8, color = '#e0e0e0' }) => (
    <div style={{ borderTop: `1px dashed ${color}`, margin: `${my}px 0` }} />
  );

  return (
    <div className="modal-overlay" style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', padding: '12px', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', maxHeight: '95vh', borderRadius: 12, boxShadow: '0 32px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}>

        {/* ══ RECEIPT PAPER ══ */}
        <div className="print-receipt" style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: "'Segoe UI', Arial, sans-serif" }}>

          {/* ── ORANGE HEADER BAR ── */}
          <div style={{ background: `linear-gradient(135deg, ${accent}, ${accent}dd)`, padding: '16px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>

              {/* Left: English */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: 'white', letterSpacing: '0.5px', lineHeight: 1.2, textTransform: 'uppercase', marginBottom: 6 }}>
                  {shopName}
                </div>
                {address && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.92)', lineHeight: 1.6 }}>{address}</div>}
                {phone && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.92)', marginTop: 3 }}>Tel: {phone}</div>}
                {email && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.92)', marginTop: 3 }}>{email}</div>}
                {vatNo && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)', marginTop: 3 }}>VAT: {vatNo}</div>}
              </div>

              {/* Center: Logo */}
              <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 70, height: 70 }}>
                {bInfo.logoBase64
                  ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 70, height: 70, objectFit: 'contain' }} />
                  : <img src="/icon.png" alt="logo" style={{ width: 60, height: 60, objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
                }
              </div>

              {/* Right: Arabic */}
              <div style={{ flex: 1, textAlign: 'right', fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: 'white', lineHeight: 1.2, marginBottom: 6 }}>
                  {shopNameAr}
                </div>
                {addressAr
                  ? <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.92)', lineHeight: 1.6, direction: 'rtl' }}>{addressAr}</div>
                  : address && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.92)', lineHeight: 1.6 }}>{address}</div>
                }
                {phone && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.92)', marginTop: 3 }}>{phone}</div>}
                {email && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.92)', marginTop: 3 }}>{email}</div>}
                {vatNo && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)', marginTop: 3, direction: 'rtl' }}>رقم ضريبي: {vatNo}</div>}
              </div>

            </div>
          </div>

          {/* ── INVOICE TITLE ── */}
          <div style={{ background: '#fff8f3', borderBottom: `2px solid ${accent}22`, padding: '10px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: accent, letterSpacing: '2px', textTransform: 'uppercase' }}>SALES INVOICE</div>
            <div style={{ fontSize: 13, fontWeight: 900, color: accent, letterSpacing: '1px', fontFamily: "'Segoe UI', Tahoma, sans-serif", direction: 'rtl' }}>فاتورة مبيعات</div>
          </div>

          {/* ── META INFO ── */}
          <div style={{ padding: '12px 22px 8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
              <tbody>
                {[
                  { enLabel: 'Invoice No', enVal: `#${lastSale.id}`,  arLabel: 'رقم الفاتورة', arVal: `#${lastSale.id}` },
                  { enLabel: 'Date',       enVal: dateStr,             arLabel: 'التاريخ',      arVal: dateStr },
                  { enLabel: 'Time',       enVal: timeStr,             arLabel: 'الوقت',        arVal: timeStr },
                  { enLabel: 'Cashier',    enVal: user?.name||'Admin', arLabel: 'الكاشير',      arVal: user?.name||'Admin' },
                  ...(lastSale.customer_name?.trim() ? [{ enLabel:'Customer', enVal:lastSale.customer_name, arLabel:'العميل', arVal:lastSale.customer_name }] : []),
                ].map(row => (
                  <tr key={row.enLabel}>
                    {/* English: label | colon | value */}
                    <td style={{ padding: '2px 0', width: '50%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', lineHeight: 1.9 }}>
                        <span style={{ width: 72, color: '#666', fontWeight: 600 }}>{row.enLabel}</span>
                        <span style={{ color: '#333', marginRight: 4 }}>:</span>
                        <span style={{ color: '#111', fontWeight: 700 }}>{row.enVal}</span>
                      </div>
                    </td>
                    {/* Arabic: value | colon | label (RTL order visually) */}
                    <td style={{ padding: '2px 0', width: '50%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', lineHeight: 1.9, fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
                        <span style={{ color: '#111', fontWeight: 700 }}>{row.arVal}</span>
                        <span style={{ color: '#333', margin: '0 4px' }}>:</span>
                        <span style={{ color: '#666', fontWeight: 600 }}>{row.arLabel}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Dash my={4} />

          {/* ── ITEMS TABLE ── */}
          <div style={{ padding: '0 22px' }}>
            {/* Table header */}
            <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr 40px 40px 72px', gap: 4, padding: '7px 8px', background: accent, borderRadius: 6, marginBottom: 4 }}>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'white', letterSpacing: '0.5px' }}>#</span>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'white', letterSpacing: '0.5px' }}>DESCRIPTION / الوصف</span>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'white', textAlign: 'center', letterSpacing: '0.5px' }}>QTY</span>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'white', textAlign: 'center', letterSpacing: '0.5px' }}>DIS</span>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'white', textAlign: 'right', letterSpacing: '0.5px' }}>AMOUNT</span>
            </div>

            {/* Items */}
            {lastSale.items.map((item, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '24px 1fr 40px 40px 72px', gap: 4, padding: '7px 8px', borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#888', fontWeight: 600 }}>{i + 1}</span>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#111' }}>{getItemName(item)}</span>
                <span style={{ fontSize: 12, color: '#555', textAlign: 'center' }}>{item.quantity}</span>
                <span style={{ fontSize: 12, color: '#555', textAlign: 'center' }}>{fmt(item.discount || 0)}</span>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#111', textAlign: 'right' }}>{fmt(item.unit_price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <Dash my={8} />

          {/* ── TOTALS ── */}
          <div style={{ padding: '0 22px 8px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ minWidth: 260 }}>
              {/* Subtotal */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0', color: '#555' }}>
                <span style={{ fontWeight: 600 }}>Subtotal / المجموع الفرعي</span>
                <span style={{ fontWeight: 700 }}>{cur} {fmt(subtotal)}</span>
              </div>
              {/* Discount */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0', color: '#555' }}>
                <span style={{ fontWeight: 600 }}>Discount / الخصم</span>
                <span style={{ fontWeight: 700 }}>{cur} {fmt(discount)}</span>
              </div>
              {/* Tax */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0', color: '#555' }}>
                <span style={{ fontWeight: 600 }}>Tax / الضريبة</span>
                <span style={{ fontWeight: 700 }}>{cur} {fmt(tax)}</span>
              </div>

              <Dash my={6} color={accent} />

              {/* Total */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: `${accent}15`, borderRadius: 8, border: `1.5px solid ${accent}40` }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: accent, letterSpacing: '0.5px' }}>TOTAL VALUE</div>
                  <div style={{ fontSize: 10, color: accent, fontFamily: "'Segoe UI', Tahoma, sans-serif", direction: 'rtl' }}>إجمالي القيمة</div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: accent }}>{cur} {fmt(total)}</div>
              </div>
            </div>
          </div>

          <Dash my={4} />

          {/* ── PAYMENT + SIGNATURE ROW ── */}
          <div style={{ padding: '8px 22px 12px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, alignItems: 'flex-end' }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 3 }}>Payment / الدفع</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#111' }}>{lastSale.payment_method || 'Cash'}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#888', marginBottom: 3 }}>Prepared By / الإعداد</div>
              <div style={{ borderBottom: '1px solid #ccc', height: 24 }} />
              <div style={{ fontSize: 10, color: '#aaa', marginTop: 2 }}>{user?.name || 'Admin'}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#888', marginBottom: 3, direction: 'rtl' }}>ختم الشركة</div>
              <div style={{ borderBottom: '1px solid #ccc', height: 24 }} />
              <div style={{ fontSize: 10, color: '#aaa', marginTop: 2 }}>Company Stamp</div>
            </div>
          </div>

          <Dash my={4} />

          {/* ── FOOTER ── */}
          <div style={{ padding: '8px 22px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: accent }}>Thank You! شكراً لك</div>
            <div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>We look forward to serving you again · نتطلع لخدمتك مجدداً</div>

            {/* Barcode */}
            <div style={{ marginTop: 12 }}>
              <BarcodeDisplay value={invoiceNum} width={1.4} height={40} fontSize={9} />
              <div style={{ fontSize: 10, color: '#bbb', marginTop: 2, letterSpacing: '0.5px' }}>
                INV-{lastSale.id}-{date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '')}
              </div>
            </div>
          </div>

        </div>

        {/* ══ BUTTONS ══ */}
        <div className="print-hide" style={{ background: '#1a1d23', padding: '12px 16px', display: 'flex', gap: 10, flexShrink: 0 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            Close
          </button>
          <button onClick={onPrint} style={{ flex: 2, padding: '11px', borderRadius: 9, border: 'none', background: `linear-gradient(135deg,${accent},${accent}bb)`, color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 6px 20px ${accent}44` }}>
            <MdPrint style={{ fontSize: 17 }} /> Print Invoice
          </button>
        </div>

      </div>
    </div>
  );
}
