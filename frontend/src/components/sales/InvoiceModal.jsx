import { MdPrint } from 'react-icons/md';

const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function InvoiceModal({ lastSale, themeColor, user, currency, onClose, onPrint }) {
  const cur    = currency || 'QAR';
  const accent = themeColor || '#f97316';
  const bInfo  = (() => { try { return JSON.parse(localStorage.getItem('business_print_info') || '{}'); } catch { return {}; } })();

  const shopName   = bInfo.businessName   || bInfo.shopName || user?.business_name || 'Al-Saada for Tyre Trading & Repairing';
  const shopNameAr = bInfo.businessNameAr || 'السعادة لتجارة وإصلاح الإطارات';
  const address    = bInfo.address || '';
  const phone      = bInfo.phone   || '';
  const email      = bInfo.email   || '';

  const total   = Number(lastSale.total || 0);
  const date    = new Date(lastSale.created_at || Date.now());
  const dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const carNum  = lastSale.car_number ? String(lastSale.car_number).toUpperCase() : '';

  const toArabicName = (name) => {
    if (!name) return '';
    if (/[\u0600-\u06FF]/.test(name)) return name;
    const map = {
      'ahsan raza':'أحسان رضا','ahsan':'أحسان','raza':'رضا','admin':'المسؤول',
      'awad':'عوض','muhammad':'محمد','mohammed':'محمد','ahmed':'أحمد','ali':'علي',
      'hassan':'حسن','hussain':'حسين','usman':'عثمان','omar':'عمر','umar':'عمر',
      'bilal':'بلال','hamza':'حمزة','fatima':'فاطمة','ayesha':'عائشة','sara':'سارة',
      'maryam':'مريم','khalid':'خالد','tariq':'طارق','imran':'عمران','faisal':'فيصل',
      'waleed':'وليد','salman':'سلمان','adnan':'عدنان','kamran':'كامران','naeem':'نعيم',
      'zahid':'زاهد','shahid':'شاهد','rashid':'راشد','majid':'ماجد','waqar':'وقار',
      'aamir':'عامر','amir':'أمير','shoaib':'شعيب','sohail':'سهيل','junaid':'جنيد',
      'kashif':'كاشف','tahir':'طاهر','nasir':'ناصر','yasir':'ياسر','saad':'سعد',
      'farhan':'فرحان','zubair':'زبير','noman':'نعمان','rehan':'ريحان','sufyan':'سفيان',
      'talha':'طلحة','ibrahim':'إبراهيم','ismail':'إسماعيل','yusuf':'يوسف',
      'mustafa':'مصطفى','qasim':'قاسم','rahim':'رحيم','saleem':'سليم','siraj':'سراج',
      'tanveer':'تنوير','wajid':'واجد','walk-in':'زبون عابر','noor':'نور',
      'al':'ال','waha':'واحة','car':'سيارة',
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
    const skip = new Set(['of','the','and','for','&','mr','mrs','ms','dr']);
    const lower = name.toLowerCase().trim();
    if (map[lower]) return map[lower];
    return lower.split(/\s+/).map(w => skip.has(w) ? '' : (map[w] || phonetic(w))).filter(Boolean).join(' ');
  };

  const getItemName = (item) =>
    item.tyre_name || item.product_name || item.medicine_name || item.item_name || item.name || '—';

  const AR   = "'Noto Naskh Arabic','Amiri','Traditional Arabic',Tahoma,sans-serif";
  const EN   = "'Georgia','Times New Roman',serif";
  const SANS = "'Segoe UI',Arial,sans-serif";

  const MIN_ROWS = 10;
  const rows = [...lastSale.items];
  while (rows.length < MIN_ROWS) rows.push(null);

  // Shared th style — white bg, black text like PDF (orange border)
  const thStyle = (extra = {}) => ({
    padding: '7px 6px',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: 800,
    color: '#111',
    backgroundColor: '#ffffff',
    borderRight: `1.5px solid ${accent}`,
    ...extra,
  });

  return (
    <div className="modal-overlay invoice-overlay"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 720, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.6)' }}>

        {/* ══ RECEIPT PAPER ══ */}
        <div className="print-receipt"
          style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: SANS, width: '100%', display: 'flex', flexDirection: 'column' }}>

          {/* ── HEADER ── */}
          <div style={{ padding: '14px 20px 12px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1.5px solid #ccc' }}>

            {/* Left: contact */}
            <div style={{ flex: 1.1, fontSize: 11, color: '#333', lineHeight: 2, fontFamily: SANS }}>
              {phone   && <div><span style={{ fontWeight: 700, marginRight: 4 }}>☎</span>: {phone}</div>}
              {email   && <div><span style={{ fontWeight: 700, marginRight: 4 }}>✉</span>: {email}</div>}
              {address && <div><span style={{ fontWeight: 700, marginRight: 4 }}>📍</span>: {address}</div>}
            </div>

            {/* Center: shop names */}
            <div style={{ flex: 2, textAlign: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#111', fontFamily: EN, lineHeight: 1.3 }}>
                {shopName}
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#111', fontFamily: AR, lineHeight: 1.6, direction: 'rtl', marginTop: 2 }}>
                {shopNameAr}
              </div>
            </div>

            {/* Right: logo */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo"
                    style={{ width: 130, height: 130, objectFit: 'contain', display: 'block' }} />
                : <img src="/icon.png" alt="logo"
                    style={{ width: 130, height: 130, objectFit: 'contain', display: 'block' }} />
              }
            </div>
          </div>

          {/* ── TITLE ── */}
          <div style={{ textAlign: 'center', padding: '14px 0 6px' }}>
            <div style={{ fontSize: 38, fontWeight: 900, color: accent, fontFamily: AR, letterSpacing: 12, direction: 'rtl', lineHeight: 1 }}>
              فـــاتـــورة
            </div>
            <div style={{ fontSize: 16, fontWeight: 900, color: accent, letterSpacing: 7, fontFamily: EN, marginTop: 3 }}>
              INVOICE
            </div>
          </div>

          {/* ── META ── */}
          <div style={{ margin: '10px 20px', display: 'flex', border: '1px solid #bbb' }}>

            {/* Left: Name / Mobile / Plate */}
            <div style={{ flex: 1, padding: '10px 12px', borderRight: `2.5px solid ${accent}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
                <div style={{ fontSize: 12, fontFamily: SANS }}>
                  <b>Name</b><span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#222' }}>{lastSale.customer_name || '..............................'}</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#222' }}>{lastSale.customer_name ? toArabicName(lastSale.customer_name) : '..............................'}</span>
                  <span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <b>اللاسم</b>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
                <div style={{ fontSize: 12, fontFamily: SANS }}>
                  <b>Mobile</b><span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#aaa' }}>..............................</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#aaa' }}>..............................</span>
                  <span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <b>رقم الهاتف</b>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 12, fontFamily: SANS }}>
                  <b>Plate</b><span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#222' }}>{carNum || '..............................'}</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#222' }}>{carNum || '..............................'}</span>
                  <span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <b>رقم السيارة</b>
                </div>
              </div>
            </div>

            {/* Right: Vehicle Type / Date */}
            <div style={{ flex: 1, padding: '10px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
                <div style={{ fontSize: 12, fontFamily: SANS }}>
                  <b>Vehicle Type</b><span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#aaa' }}>........................</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#aaa' }}>........................</span>
                  <span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <b>نوع السيارة</b>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 12, fontFamily: SANS }}>
                  <b>Date</b><span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#222' }}>{dateStr}</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#222' }}>{dateStr}</span>
                  <span style={{ color: '#666', margin: '0 4px' }}>:</span>
                  <b>التاريخ</b>
                </div>
              </div>
            </div>
          </div>

          {/* ── ITEMS TABLE ── */}
          <div style={{ margin: '10px 20px 0', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `2px solid ${accent}`, flex: 1, tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${accent}` }}>
                  <th style={thStyle({ width: 40 })}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>الرقم</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>No.</div>
                  </th>
                  <th style={thStyle({})}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800, letterSpacing: 2 }}>التفـاصـيـل</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Description</div>
                  </th>
                  <th style={thStyle({ width: 55 })}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>الكمية</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Qty</div>
                  </th>
                  <th style={thStyle({ width: 90 })}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>سعر الوحدة</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Anti Price</div>
                  </th>
                  <th style={{ ...thStyle({ width: 90 }), borderRight: 'none' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>المبلغ</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Amount</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item, i) => (
                  <tr key={i} style={{ borderBottom: '1px dashed #ccc', height: 36 }}>
                    <td style={{ padding: '4px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}30`, fontFamily: SANS }}>
                      {item ? i + 1 : ''}
                    </td>
                    <td style={{ padding: '4px 8px', fontSize: 12, fontWeight: 600, borderRight: `1px solid ${accent}30`, fontFamily: SANS }}>
                      {item ? getItemName(item) : ''}
                    </td>
                    <td style={{ padding: '4px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}30`, fontFamily: SANS }}>
                      {item ? item.quantity : ''}
                    </td>
                    <td style={{ padding: '4px 6px', fontSize: 12, fontWeight: 700, textAlign: 'right', borderRight: `1px solid ${accent}30`, fontFamily: SANS }}>
                      {item ? fmt(item.unit_price) : ''}
                    </td>
                    <td style={{ padding: '4px 6px', fontSize: 12, fontWeight: 800, textAlign: 'right', fontFamily: SANS }}>
                      {item ? fmt(item.unit_price * item.quantity - (item.discount || 0)) : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: `2px solid ${accent}` }}>
                  <td colSpan={3} style={{ padding: '8px 12px', fontSize: 12.5, fontFamily: SANS }}>
                    <b>Total {cur} : </b>
                    <span style={{ fontWeight: 900, color: accent, fontSize: 14 }}>{fmt(total)}</span>
                  </td>
                  <td colSpan={2} style={{ padding: '8px 12px', textAlign: 'right', fontFamily: AR, direction: 'rtl', fontSize: 12.5 }}>
                    <b>الجموع : </b>
                    <span style={{ fontWeight: 900, color: accent, fontSize: 14 }}>{fmt(total)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* ── SIGNATURES ── */}
          <div style={{ margin: '20px 20px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, textAlign: 'center' }}>
            {['Accountant', 'Salesman', 'Customer'].map(label => (
              <div key={label}>
                <div style={{ borderBottom: '1.5px solid #555', height: 28, marginBottom: 6 }} />
                <div style={{ fontSize: 13, fontWeight: 700, fontStyle: 'italic', color: '#222', fontFamily: EN }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ paddingBottom: 8 }} />
        </div>

        {/* ══ BUTTONS ══ */}
        <div className="print-hide" style={{ background: '#1a1d23', padding: '10px 16px', display: 'flex', gap: 10, flexShrink: 0, zIndex: 10 }}>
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
