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

  const total     = Number(lastSale.total || 0);
  const date      = new Date(lastSale.created_at || Date.now());
  const dateStr   = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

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

  const AR = "'Noto Naskh Arabic','Amiri','Traditional Arabic',sans-serif";
  const EN = "'Georgia','Times New Roman',serif";

  // Fixed 10 rows — fill with items, rest empty
  const MIN_ROWS = 10;
  const rows = [...lastSale.items];
  while (rows.length < MIN_ROWS) rows.push(null);

  const cellStyle = (extra = {}) => ({
    padding: '0 6px',
    height: 28,
    borderBottom: '1px dashed #bbb',
    fontSize: 12,
    verticalAlign: 'middle',
    ...extra,
  });

  return (
    <div className="modal-overlay invoice-overlay" style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 640, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', boxShadow: '0 32px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}>

        <div className="print-receipt" style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: "'Segoe UI',Arial,sans-serif" }}>

          {/* ── HEADER ── */}
          <div style={{ padding: '12px 16px 10px', display: 'flex', alignItems: 'flex-start', gap: 10, borderBottom: '1.5px solid #ddd' }}>
            {/* Left contact */}
            <div style={{ flex: 1, fontSize: 10.5, color: '#333', lineHeight: 2 }}>
              {phone   && <div><span style={{ fontWeight: 700 }}>☎</span> : {phone}</div>}
              {email   && <div><span style={{ fontWeight: 700 }}>✉</span> : {email}</div>}
              {address && <div><span style={{ fontWeight: 700 }}>📍</span> : {address}</div>}
            </div>
            {/* Center names */}
            <div style={{ flex: 1.8, textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#111', fontFamily: EN, lineHeight: 1.3 }}>{shopName}</div>
              {shopNameAr && (
                <div style={{ fontSize: 19, fontWeight: 800, color: '#111', fontFamily: AR, lineHeight: 1.5, direction: 'rtl', marginTop: 2 }}>{shopNameAr}</div>
              )}
            </div>
            {/* Right logo */}
            <div style={{ flex: 0.8, display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start' }}>
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 75, height: 75, objectFit: 'contain' }} />
                : <img src="/icon.png" alt="logo" style={{ width: 75, height: 75, objectFit: 'contain' }} />
              }
            </div>
          </div>

          {/* ── TITLE ── */}
          <div style={{ textAlign: 'center', padding: '10px 0 4px' }}>
            <div style={{ fontSize: 34, fontWeight: 900, color: accent, fontFamily: AR, letterSpacing: 8, direction: 'rtl', lineHeight: 1.1 }}>فـــاتـــورة</div>
            <div style={{ fontSize: 15, fontWeight: 900, color: accent, letterSpacing: 5, fontFamily: EN, marginTop: 0 }}>INVOICE</div>
          </div>

          {/* ── META ── */}
          <div style={{ margin: '8px 16px', display: 'flex', border: '1px solid #ccc' }}>
            {/* Left col */}
            <div style={{ flex: 1, padding: '8px 10px', borderRight: `2px solid ${accent}` }}>
              {/* Name */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                <div style={{ fontSize: 11.5 }}>
                  <b>Name</b><span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <span style={{ color: '#444' }}>{lastSale.customer_name || '..............................'}</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#444' }}>{lastSale.customer_name ? toArabicName(lastSale.customer_name) : '..............................'}</span>
                  <span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <b>اللاسم</b>
                </div>
              </div>
              {/* Mobile */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                <div style={{ fontSize: 11.5 }}>
                  <b>Mobile</b><span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <span style={{ color: '#aaa' }}>..............................</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#aaa' }}>..............................</span>
                  <span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <b>رقم الهاتف</b>
                </div>
              </div>
              {/* Plate */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 11.5 }}>
                  <b>Plate</b><span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <span style={{ color: '#444' }}>{lastSale.car_number ? lastSale.car_number.toUpperCase() : '..............................'}</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#444' }}>{lastSale.car_number ? lastSale.car_number.toUpperCase() : '..............................'}</span>
                  <span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <b>رقم السيارة</b>
                </div>
              </div>
            </div>

            {/* Right col */}
            <div style={{ flex: 1, padding: '8px 10px' }}>
              {/* Vehicle Type */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                <div style={{ fontSize: 11.5 }}>
                  <b>Vehicle Type</b><span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <span style={{ color: '#aaa' }}>........................</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#aaa' }}>........................</span>
                  <span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <b>نوع السيارة</b>
                </div>
              </div>
              {/* Date */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 11.5 }}>
                  <b>Date</b><span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <span style={{ color: '#444' }}>{dateStr}</span>
                </div>
                <div style={{ fontSize: 11.5, fontFamily: AR, direction: 'rtl' }}>
                  <span style={{ color: '#444' }}>{dateStr}</span>
                  <span style={{ margin: '0 3px', color: '#555' }}>:</span>
                  <b>التاريخ</b>
                </div>
              </div>
            </div>
          </div>

          {/* ── ITEMS TABLE ── */}
          <div style={{ margin: '8px 16px 0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `2px solid ${accent}` }}>
              {/* Header */}
              <thead>
                <tr style={{ borderBottom: `2px solid ${accent}` }}>
                  <th style={{ width: 38, padding: '6px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11 }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>الرقم</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 700 }}>No.</div>
                  </th>
                  <th style={{ padding: '6px 8px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11 }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800, letterSpacing: 2 }}>التفـاصـيـل</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 700 }}>Description</div>
                  </th>
                  <th style={{ width: 50, padding: '6px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11 }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>الكمية</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 700 }}>Qty</div>
                  </th>
                  <th style={{ width: 82, padding: '6px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11 }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>سعر الوحدة</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 700 }}>Anti Price</div>
                  </th>
                  <th style={{ width: 82, padding: '6px 4px', textAlign: 'center', fontSize: 11 }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 800 }}>المبلغ</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 700 }}>Amount</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item, i) => (
                  <tr key={i}>
                    <td style={{ ...cellStyle({ textAlign: 'center', borderRight: `1px solid ${accent}40`, fontWeight: 700 }) }}>
                      {item ? i + 1 : ''}
                    </td>
                    <td style={{ ...cellStyle({ borderRight: `1px solid ${accent}40`, fontWeight: 600, paddingLeft: 8 }) }}>
                      {item ? getItemName(item) : ''}
                    </td>
                    <td style={{ ...cellStyle({ textAlign: 'center', borderRight: `1px solid ${accent}40`, fontWeight: 700 }) }}>
                      {item ? item.quantity : ''}
                    </td>
                    <td style={{ ...cellStyle({ textAlign: 'right', borderRight: `1px solid ${accent}40`, fontWeight: 700 }) }}>
                      {item ? fmt(item.unit_price) : ''}
                    </td>
                    <td style={{ ...cellStyle({ textAlign: 'right', fontWeight: 800 }) }}>
                      {item ? fmt(item.unit_price * item.quantity - (item.discount || 0)) : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
              {/* Total footer */}
              <tfoot>
                <tr style={{ borderTop: `2px solid ${accent}` }}>
                  <td colSpan={3} style={{ padding: '7px 10px', fontSize: 12 }}>
                    <span style={{ fontWeight: 800 }}>Total {cur} : </span>
                    <span style={{ fontWeight: 900, color: accent, fontSize: 13 }}>{fmt(total)}</span>
                  </td>
                  <td colSpan={2} style={{ padding: '7px 10px', textAlign: 'right', fontFamily: AR, direction: 'rtl', fontSize: 12 }}>
                    <span style={{ fontWeight: 800 }}>الجموع : </span>
                    <span style={{ fontWeight: 900, color: accent, fontSize: 13 }}>{fmt(total)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* ── SIGNATURES ── */}
          <div style={{ margin: '20px 16px 10px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, textAlign: 'center' }}>
            {['Accountant', 'Salesman', 'Customer'].map(label => (
              <div key={label}>
                <div style={{ borderBottom: '1.5px solid #444', height: 26, marginBottom: 5 }} />
                <div style={{ fontSize: 13, fontWeight: 700, fontStyle: 'italic', color: '#222', fontFamily: EN }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ paddingBottom: 12 }} />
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
