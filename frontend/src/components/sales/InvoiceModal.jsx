import { MdPrint } from 'react-icons/md';

const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function InvoiceModal({ lastSale, themeColor, user, currency, onClose, onPrint }) {
  const cur    = currency || 'QAR';
  const accent = themeColor || '#f97316';
  const bInfo  = (() => { try { return JSON.parse(localStorage.getItem('business_print_info') || '{}'); } catch { return {}; } })();

  const shopName   = bInfo.businessName || user?.business_name || 'YOUR SHOP';
  const shopNameAr = bInfo.businessNameAr || '';
  const address    = bInfo.address || '';
  const phone      = bInfo.phone || '';
  const email      = bInfo.email || '';

  const subtotal  = lastSale.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const discount  = Number(lastSale.discount || 0);
  const tax       = Number(lastSale.tax || 0);
  const total     = Number(lastSale.total || 0);
  const invoiceDisplay = lastSale.dailyInvoiceNumber || lastSale.id;
  const date      = new Date(lastSale.created_at || Date.now());
  const dateStr   = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // Arabic transliteration
  const toArabicName = (name) => {
    if (!name) return '';
    const map = {
      'ahsan raza':'أحسان رضا','ahsan':'أحسان','raza':'رضا','admin':'المسؤول',
      'awad':'عوض','awad raza':'عوض رضا','muhammad':'محمد','mohammed':'محمد',
      'ahmed':'أحمد','ali':'علي','hassan':'حسن','hussain':'حسين','usman':'عثمان',
      'omar':'عمر','umar':'عمر','bilal':'بلال','hamza':'حمزة','zain':'زين',
      'fatima':'فاطمة','ayesha':'عائشة','aisha':'عائشة','sara':'سارة','sarah':'سارة',
      'maryam':'مريم','khalid':'خالد','tariq':'طارق','imran':'عمران','asad':'أسد',
      'faisal':'فيصل','waleed':'وليد','walid':'وليد','salman':'سلمان','adnan':'عدنان',
      'kamran':'كامران','rizwan':'رضوان','naeem':'نعيم','nadeem':'نديم','waseem':'وسيم',
      'zahid':'زاهد','shahid':'شاهد','rashid':'راشد','majid':'ماجد','sajid':'ساجد',
      'waqar':'وقار','aamir':'عامر','amir':'أمير','shoaib':'شعيب','sohail':'سهيل',
      'junaid':'جنيد','kashif':'كاشف','tahir':'طاهر','nasir':'ناصر','yasir':'ياسر',
      'awais':'أويس','saad':'سعد','saeed':'سعيد','farhan':'فرحان','zubair':'زبير',
      'noman':'نعمان','rehan':'ريحان','sufyan':'سفيان','talha':'طلحة','taha':'طه',
      'ibrahim':'إبراهيم','ismail':'إسماعيل','yusuf':'يوسف','luqman':'لقمان',
      'suleman':'سليمان','asif':'عاصف','arif':'عارف','anwar':'أنور','akram':'أكرم',
      'ghulam':'غلام','habib':'حبيب','haider':'حيدر','iqbal':'إقبال','irfan':'عرفان',
      'javed':'جاويد','jawad':'جواد','kamal':'كمال','latif':'لطيف','mansoor':'منصور',
      'mustafa':'مصطفى','muzammil':'مزمل','noor':'نور','qasim':'قاسم','rahim':'رحيم',
      'saleem':'سليم','sarfraz':'سرفراز','shafiq':'شفيق','siraj':'سراج','tanveer':'تنوير',
      'tayyab':'طيب','wajid':'واجد','zafar':'ظفر','walk-in':'زبون عابر',
    };
    const ph = {
      'sh':'ش','kh':'خ','gh':'غ','th':'ث','dh':'ذ','ss':'ص','dd':'ض','tt':'ط',
      'a':'ا','b':'ب','t':'ت','j':'ج','h':'ح','d':'د','r':'ر','z':'ز','s':'س',
      'e':'ي','f':'ف','q':'ق','k':'ك','l':'ل','m':'م','n':'ن','w':'و','y':'ي',
      'i':'ي','u':'و','o':'و','p':'ب','v':'ف','g':'ج','c':'ك',
    };
    const phonetic = (word) => {
      let res = ''; let i = 0;
      while (i < word.length) {
        const two = word.slice(i, i+2);
        if (ph[two]) { res += ph[two]; i += 2; }
        else if (ph[word[i]]) { res += ph[word[i]]; i++; }
        else { res += word[i]; i++; }
      }
      return res;
    };
    const lower = name.toLowerCase().trim();
    if (map[lower]) return map[lower];
    return lower.split(/\s+/).map(w => map[w] || phonetic(w)).join(' ');
  };

  const getItemName = (item) =>
    item.tyre_name || item.product_name || item.medicine_name || item.item_name || item.name || '—';

  const AR = "'Noto Naskh Arabic','Amiri','Traditional Arabic',sans-serif";
  const EN = "'Georgia','Times New Roman',serif";

  return (
    <div className="modal-overlay invoice-overlay" style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 620, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', boxShadow: '0 32px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}>

        {/* ══ RECEIPT PAPER ══ */}
        <div className="print-receipt" style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: "'Segoe UI',Arial,sans-serif" }}>

          {/* TOP ORANGE STRIP */}
          <div style={{ background: accent, height: 6 }} />

          {/* ── HEADER ── */}
          <div style={{ padding: '14px 20px 10px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: `3px solid ${accent}` }}>

            {/* Left: contact info */}
            <div style={{ flex: 1, fontSize: 11, color: '#333', lineHeight: 2 }}>
              {phone && <div><span style={{ fontWeight: 800, color: accent }}>☎</span> {phone}</div>}
              {email && <div><span style={{ fontWeight: 800, color: accent }}>✉</span> {email}</div>}
              {address && <div><span style={{ fontWeight: 800, color: accent }}>📍</span> {address}</div>}
            </div>

            {/* Center: shop name */}
            <div style={{ flex: 1.6, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#111', fontFamily: EN, lineHeight: 1.2 }}>{shopName}</div>
              {shopNameAr && (
                <div style={{ fontSize: 20, fontWeight: 800, color: accent, fontFamily: AR, lineHeight: 1.6, direction: 'rtl', marginTop: 2 }}>{shopNameAr}</div>
              )}
            </div>

            {/* Right: logo */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 90, height: 90, objectFit: 'contain' }} />
                : <img src="/icon.png" alt="logo" style={{ width: 90, height: 90, objectFit: 'contain' }} />
              }
            </div>
          </div>

          {/* ── INVOICE TITLE ── */}
          <div style={{ textAlign: 'center', padding: '10px 0 4px' }}>
            <div style={{ fontSize: 32, fontWeight: 900, color: accent, fontFamily: AR, letterSpacing: 8, direction: 'rtl' }}>فـــاتـــورة</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#111', letterSpacing: 4, fontFamily: EN, marginTop: -4 }}>INVOICE</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#555', marginTop: 4 }}>No. <span style={{ color: accent, fontSize: 15 }}>#{invoiceDisplay}</span></div>
          </div>

          {/* ── META INFO GRID ── */}
          <div style={{ margin: '8px 20px', border: `1.5px solid ${accent}`, borderRadius: 6, overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', background: '#fff' }}>

              {/* Left column */}
              <div style={{ padding: '10px 14px' }}>
                {/* Name */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px dashed #ddd', paddingBottom: 7, marginBottom: 7 }}>
                  <div style={{ textAlign: 'right', fontFamily: AR, direction: 'rtl' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>اللاسم</span>
                    <span style={{ fontSize: 12, color: '#333', marginRight: 6 }}>{toArabicName(lastSale.customer_name) || '.....................'}</span>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>Name</span>
                    <span style={{ fontSize: 12, color: '#333', marginLeft: 6 }}>{lastSale.customer_name || '.....................'}</span>
                  </div>
                </div>
                {/* Mobile */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px dashed #ddd', paddingBottom: 7, marginBottom: 7 }}>
                  <div style={{ textAlign: 'right', fontFamily: AR, direction: 'rtl' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>رقم الهاتف</span>
                    <span style={{ fontSize: 12, color: '#333', marginRight: 6 }}>{'.....................'}</span>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>Mobile</span>
                    <span style={{ fontSize: 12, color: '#333', marginLeft: 6 }}>{'.....................'}</span>
                  </div>
                </div>
                {/* Plate */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ textAlign: 'right', fontFamily: AR, direction: 'rtl' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>رقم السيارة</span>
                    <span style={{ fontSize: 12, color: '#333', marginRight: 6 }}>{lastSale.car_number || '.....................'}</span>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>Plate</span>
                    <span style={{ fontSize: 12, color: '#333', marginLeft: 6 }}>{lastSale.car_number || '.....................'}</span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div style={{ background: accent, width: 1.5 }} />

              {/* Right column */}
              <div style={{ padding: '10px 14px' }}>
                {/* Vehicle Type */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px dashed #ddd', paddingBottom: 7, marginBottom: 7 }}>
                  <div style={{ textAlign: 'right', fontFamily: AR, direction: 'rtl' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>نوع السيارة</span>
                    <span style={{ fontSize: 12, color: '#333', marginRight: 6 }}>{'.....................'}</span>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>Vehicle Type</span>
                  </div>
                </div>
                {/* Date */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px dashed #ddd', paddingBottom: 7, marginBottom: 7 }}>
                  <div style={{ textAlign: 'right', fontFamily: AR, direction: 'rtl' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>التاريخ</span>
                    <span style={{ fontSize: 12, color: '#333', marginRight: 6 }}>{dateStr}</span>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>Date</span>
                    <span style={{ fontSize: 12, color: '#333', marginLeft: 6 }}>{dateStr}</span>
                  </div>
                </div>
                {/* Cashier */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ textAlign: 'right', fontFamily: AR, direction: 'rtl' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>الكاشير</span>
                    <span style={{ fontSize: 12, color: '#333', marginRight: 6 }}>{toArabicName(user?.name)}</span>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: accent }}>Cashier</span>
                    <span style={{ fontSize: 12, color: '#333', marginLeft: 6 }}>{user?.name || 'Admin'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── ITEMS TABLE ── */}
          <div style={{ margin: '10px 20px 0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `1.5px solid ${accent}`, borderRadius: 6, overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: accent }}>
                  <th style={{ padding: '8px 6px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'center', width: 32, borderRight: '1px solid rgba(255,255,255,0.3)' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>الرقم</div>
                    <div>No.</div>
                  </th>
                  <th style={{ padding: '8px 10px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.3)' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontSize: 12 }}>التفاصيل</div>
                    <div>Description</div>
                  </th>
                  <th style={{ padding: '8px 6px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'center', width: 50, borderRight: '1px solid rgba(255,255,255,0.3)' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>الكمية</div>
                    <div>Qty</div>
                  </th>
                  <th style={{ padding: '8px 6px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'center', width: 80, borderRight: '1px solid rgba(255,255,255,0.3)' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>سعر الوحدة</div>
                    <div>Unit Price</div>
                  </th>
                  <th style={{ padding: '8px 6px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'center', width: 80 }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>المبلغ</div>
                    <div>Amount</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lastSale.items.map((item, i) => {
                  const lineTotal = item.unit_price * item.quantity - (item.discount || 0);
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${accent}40`, background: i % 2 === 0 ? '#fff' : `${accent}08` }}>
                      <td style={{ padding: '9px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}30` }}>{i + 1}</td>
                      <td style={{ padding: '9px 10px', fontSize: 12, fontWeight: 600, borderRight: `1px solid ${accent}30` }}>{getItemName(item)}</td>
                      <td style={{ padding: '9px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}30` }}>{item.quantity}</td>
                      <td style={{ padding: '9px 6px', fontSize: 12, fontWeight: 700, textAlign: 'right', borderRight: `1px solid ${accent}30` }}>{fmt(item.unit_price)}</td>
                      <td style={{ padding: '9px 6px', fontSize: 13, fontWeight: 900, textAlign: 'right', color: '#111' }}>{fmt(lineTotal)}</td>
                    </tr>
                  );
                })}
                {/* Empty rows to fill space like PDF */}
                {Array.from({ length: Math.max(0, 5 - lastSale.items.length) }).map((_, i) => (
                  <tr key={`empty-${i}`} style={{ borderBottom: `1px dashed ${accent}30` }}>
                    <td style={{ padding: '9px 6px', borderRight: `1px solid ${accent}30` }}>&nbsp;</td>
                    <td style={{ padding: '9px 10px', borderRight: `1px solid ${accent}30` }}>&nbsp;</td>
                    <td style={{ padding: '9px 6px', borderRight: `1px solid ${accent}30` }}>&nbsp;</td>
                    <td style={{ padding: '9px 6px', borderRight: `1px solid ${accent}30` }}>&nbsp;</td>
                    <td style={{ padding: '9px 6px' }}>&nbsp;</td>
                  </tr>
                ))}
              </tbody>
              {/* TOTAL ROW */}
              <tfoot>
                {discount > 0 && (
                  <tr style={{ borderTop: `1px solid ${accent}40` }}>
                    <td colSpan={3} style={{ padding: '7px 10px', fontFamily: AR, direction: 'rtl', fontSize: 12, fontWeight: 800, color: accent }}>الخصم / Discount</td>
                    <td colSpan={2} style={{ padding: '7px 10px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: '#e53e3e' }}>- {cur} {fmt(discount)}</td>
                  </tr>
                )}
                <tr style={{ background: accent, borderTop: `2px solid ${accent}` }}>
                  <td colSpan={3} style={{ padding: '9px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 900, color: 'white', fontFamily: AR, direction: 'rtl' }}>الجموع : ________</span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: 'white' }}>Total {cur} : ________</span>
                    </div>
                  </td>
                  <td colSpan={2} style={{ padding: '9px 10px', textAlign: 'right', fontSize: 16, fontWeight: 900, color: 'white' }}>{cur} {fmt(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* ── SIGNATURES ── */}
          <div style={{ margin: '18px 20px 14px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, textAlign: 'center' }}>
            {['Accountant', 'Salesman', 'Customer'].map(label => (
              <div key={label}>
                <div style={{ borderBottom: '1.5px solid #999', height: 32, marginBottom: 6 }} />
                <div style={{ fontSize: 13, fontWeight: 700, fontStyle: 'italic', color: '#333' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Payment method */}
          <div style={{ textAlign: 'center', paddingBottom: 14, fontSize: 12, color: '#666' }}>
            Payment: <strong style={{ color: accent }}>{lastSale.payment_method || 'Cash'}</strong>
          </div>

          <div style={{ background: accent, height: 5 }} />
        </div>

        {/* ══ BUTTONS ══ */}
        <div className="print-hide" style={{ background: '#1a1d23', padding: '10px 16px', display: 'flex', gap: 10, flexShrink: 0, position: 'sticky', bottom: 0, zIndex: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            Close
          </button>
          <button onClick={onPrint} style={{ flex: 2, padding: '10px', borderRadius: 9, border: 'none', background: `linear-gradient(135deg,${accent},${accent}bb)`, color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 6px 20px ${accent}44` }}>
            <MdPrint style={{ fontSize: 17 }} /> Print Invoice
          </button>
        </div>

      </div>
    </div>
  );
}
