import { MdPrint } from 'react-icons/md';

const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function InvoiceModal({ lastSale, themeColor, user, currency, onClose, onPrint }) {
  const cur    = currency || 'QAR';
  const accent = themeColor || '#f97316';
  const bInfo  = (() => { try { return JSON.parse(localStorage.getItem('business_print_info') || '{}'); } catch { return {}; } })();

  // Shop info — fallback chain
  const shopName   = bInfo.businessName   || bInfo.shopName || user?.business_name || 'Al-Saada for Tyre Trading & Repairing';
  const shopNameAr = bInfo.businessNameAr || 'السعادة لتجارة وإصلاح الإطارات';
  const address    = bInfo.address  || '';
  const phone      = bInfo.phone    || '';
  const email      = bInfo.email    || '';

  const total   = Number(lastSale.total || 0);
  const date    = new Date(lastSale.created_at || Date.now());
  const dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // Arabic transliteration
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
      'tanveer':'تنوير','wajid':'واجد','walk-in':'زبون عابر','noor':'نور','al':'ال',
      'waha':'واحة','car':'سيارة',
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

  const AR = "'Noto Naskh Arabic','Amiri','Traditional Arabic',Tahoma,sans-serif";
  const EN = "'Georgia','Times New Roman',serif";
  const SANS = "'Segoe UI',Arial,sans-serif";

  // Fixed 10 rows
  const MIN_ROWS = 10;
  const rows = [...lastSale.items];
  while (rows.length < MIN_ROWS) rows.push(null);

  const carNum = lastSale.car_number ? lastSale.car_number.toUpperCase() : '';

  return (
    <div className="modal-overlay invoice-overlay" style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 650, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', boxShadow: '0 32px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}>

        <div className="print-receipt" style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: SANS }}>

          {/* ── HEADER ── */}
          <div style={{ padding: '12px 16px 10px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1.5px solid #ddd' }}>

            {/* Left: contact */}
            <div style={{ flex: 1, fontSize: 10.5, color: '#333', lineHeight: 2.1, fontFamily: SANS }}>
              {phone   && <div><b style={{ color: '#555' }}>☎</b> : {phone}</div>}
              {email   && <div><b style={{ color: '#555' }}>✉</b> : {email}</div>}
              {address && <div><b style={{ color: '#555' }}>📍</b> : {address}</div>}
            </div>

            {/* Center: shop names */}
            <div style={{ flex: 2, textAlign: 'center', padding: '0 6px' }}>
              <div style={{ fontSize: 17, fontWeight: 900, color: '#111', fontFamily: EN, lineHeight: 1.25 }}>
                {shopName}
              </div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#111', fontFamily: AR, lineHeight: 1.6, direction: 'rtl', marginTop: 3 }}>
                {shopNameAr}
              </div>
            </div>

            {/* Right: logo */}
            <div style={{ flex: 0.9, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 90, height: 90, objectFit: 'contain' }} />
                : <img src="/icon.png" alt="logo" style={{ width: 90, height: 90, objectFit: 'contain' }} />
              }
            </div>
          </div>

          {/* ── TITLE ── */}
          <div style={{ textAlign: 'center', padding: '12px 0 6px' }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: accent, fontFamily: AR, letterSpacing: 10, direction: 'rtl', lineHeight: 1 }}>
              فـــاتـــورة
            </div>
            <div style={{ fontSize: 15, fontWeight: 900, color: accent, letterSpacing: 6, fontFamily: EN, marginTop: 2 }}>
              INVOICE
            </div>
          </div>

          {/* ── META ── */}
          <div style={{ margin: '8px 16px', display: 'flex', border: '1px solid #ccc' }}>

            {/* Left col: Name / Mobile / Plate */}
            <div style={{ flex: 1, padding: '8px 10px', borderRight: `2px solid ${accent}` }}>

              {/* Name */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: 11.5, fontFamily: SANS }}>
                  <b>Name</b>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#333' }}>{lastSale.customer_name || '..............................'}</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#333' }}>{lastSale.customer_name ? toArabicName(lastSale.customer_name) : '..............................'}</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <b>اللاسم</b>
                </div>
              </div>

              {/* Mobile */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: 11.5, fontFamily: SANS }}>
                  <b>Mobile</b>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#aaa' }}>..............................</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#aaa' }}>..............................</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <b>رقم الهاتف</b>
                </div>
              </div>

              {/* Plate */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 11.5, fontFamily: SANS }}>
                  <b>Plate</b>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#333' }}>{carNum || '..............................'}</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#333' }}>{carNum || '..............................'}</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <b>رقم السيارة</b>
                </div>
              </div>
            </div>

            {/* Right col: Vehicle Type / Date */}
            <div style={{ flex: 1, padding: '8px 10px' }}>

              {/* Vehicle Type */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: 11.5, fontFamily: SANS }}>
                  <b>Vehicle Type</b>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#aaa' }}>........................</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#aaa' }}>........................</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <b>نوع السيارة</b>
                </div>
              </div>

              {/* Date */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 11.5, fontFamily: SANS }}>
                  <b>Date</b>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#333' }}>{dateStr}</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#333' }}>{dateStr}</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <b>التاريخ</b>
                </div>
              </div>
            </div>
          </div>

          {/* ── ITEMS TABLE ── */}
          <div style={{ margin: '8px 16px 0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `2px solid ${accent}` }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${accent}`, background: '#fff' }}>
                  <th style={{ width: 38, padding: '6px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 800, color: '#111' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>الرقم</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>No.</div>
                  </th>
                  <th style={{ padding: '6px 8px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 800, color: '#111' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', letterSpacing: 2 }}>التفـاصـيـل</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Description</div>
                  </th>
                  <th style={{ width: 52, padding: '6px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 800, color: '#111' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>الكمية</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Qty</div>
                  </th>
                  <th style={{ width: 85, padding: '6px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 800, color: '#111' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>سعر الوحدة</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Anti Price</div>
                  </th>
                  <th style={{ width: 85, padding: '6px 4px', textAlign: 'center', fontSize: 11, fontWeight: 800, color: '#111' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl' }}>المبلغ</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Amount</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item, i) => (
                  <tr key={i} style={{ borderBottom: '1px dashed #ccc', height: 28 }}>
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
                  <td colSpan={3} style={{ padding: '7px 10px', fontSize: 12, fontFamily: SANS }}>
                    <b>Total {cur} : </b>
                    <span style={{ fontWeight: 900, color: accent, fontSize: 13 }}>{fmt(total)}</span>
                  </td>
                  <td colSpan={2} style={{ padding: '7px 10px', textAlign: 'right', fontFamily: AR, direction: 'rtl', fontSize: 12 }}>
                    <b>الجموع : </b>
                    <span style={{ fontWeight: 900, color: accent, fontSize: 13 }}>{fmt(total)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* ── SIGNATURES ── */}
          <div style={{ margin: '22px 16px 10px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, textAlign: 'center' }}>
            {['Accountant', 'Salesman', 'Customer'].map(label => (
              <div key={label}>
                <div style={{ borderBottom: '1.5px solid #444', height: 26, marginBottom: 5 }} />
                <div style={{ fontSize: 13, fontWeight: 700, fontStyle: 'italic', color: '#222', fontFamily: EN }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ paddingBottom: 14 }} />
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
