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

  const discount  = Number(lastSale.discount || 0);
  const total     = Number(lastSale.total || 0);
  const invoiceDisplay = lastSale.dailyInvoiceNumber || lastSale.id;
  const date      = new Date(lastSale.created_at || Date.now());
  const dateStr   = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const toArabicName = (name) => {
    if (!name) return '';
    // If already contains Arabic characters, return as-is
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
    const lower = name.toLowerCase().trim();
    if (map[lower]) return map[lower];
    // Skip common English non-name words
    const skip = new Set(['of','the','and','for','&','mr','mrs','ms','dr']);
    return lower.split(/\s+/).map(w => {
      if (skip.has(w)) return '';
      return map[w] || phonetic(w);
    }).filter(Boolean).join(' ');
  };

  const getItemName = (item) =>
    item.tyre_name || item.product_name || item.medicine_name || item.item_name || item.name || '—';

  const AR = "'Noto Naskh Arabic','Amiri','Traditional Arabic',sans-serif";
  const EN = "'Georgia','Times New Roman',serif";

  // Empty rows to pad table like PDF (min 10 rows total)
  const MIN_ROWS = 10;
  const emptyRows = Math.max(0, MIN_ROWS - lastSale.items.length);

  return (
    <div className="modal-overlay invoice-overlay" style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 640, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', boxShadow: '0 32px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}>

        {/* ══ RECEIPT PAPER ══ */}
        <div className="print-receipt" style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: "'Segoe UI',Arial,sans-serif" }}>

          {/* ── HEADER ── */}
          <div style={{ padding: '14px 18px 12px', display: 'flex', alignItems: 'flex-start', gap: 12, borderBottom: `2px solid #ddd` }}>

            {/* Left: contact */}
            <div style={{ flex: 1, fontSize: 11, color: '#333', lineHeight: 2.1 }}>
              {phone   && <div style={{ display:'flex', alignItems:'center', gap:5 }}><span style={{ fontSize:13 }}>☎</span><span>{phone}</span></div>}
              {email   && <div style={{ display:'flex', alignItems:'center', gap:5 }}><span style={{ fontSize:13 }}>✉</span><span>{email}</span></div>}
              {address && <div style={{ display:'flex', alignItems:'center', gap:5 }}><span style={{ fontSize:13 }}>📍</span><span>{address}</span></div>}
            </div>

            {/* Center: names */}
            <div style={{ flex: 1.8, textAlign: 'center' }}>
              <div style={{ fontSize: 17, fontWeight: 900, color: '#111', fontFamily: EN, lineHeight: 1.3 }}>{shopName}</div>
              {shopNameAr && (
                <div style={{ fontSize: 20, fontWeight: 800, color: '#111', fontFamily: AR, lineHeight: 1.6, direction: 'rtl', marginTop: 2 }}>{shopNameAr}</div>
              )}
            </div>

            {/* Right: logo */}
            <div style={{ flex: 0.8, display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start' }}>
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 80, height: 80, objectFit: 'contain' }} />
                : <img src="/icon.png" alt="logo" style={{ width: 80, height: 80, objectFit: 'contain' }} />
              }
            </div>
          </div>

          {/* ── INVOICE TITLE ── */}
          <div style={{ textAlign: 'center', padding: '14px 0 6px' }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: accent, fontFamily: AR, letterSpacing: 10, direction: 'rtl', lineHeight: 1.1 }}>فـــاتـــورة</div>
            <div style={{ fontSize: 16, fontWeight: 900, color: accent, letterSpacing: 5, fontFamily: EN, marginTop: 2 }}>INVOICE</div>
          </div>

          {/* ── META INFO ── */}
          <div style={{ margin: '10px 18px', display: 'flex', gap: 0, border: '1px solid #ccc' }}>

            {/* Left: Name / Mobile / Plate */}
            <div style={{ flex: 1, padding: '8px 12px', borderRight: `2px solid ${accent}` }}>
              {/* Name */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#111' }}>
                  <span style={{ color: '#111', fontWeight: 800 }}>Name</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#555', fontStyle: 'normal' }}>{lastSale.customer_name ? lastSale.customer_name : '..............................'}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#111', fontFamily: AR, direction: 'rtl', textAlign: 'right' }}>
                  <span style={{ color: '#555' }}>{lastSale.customer_name ? toArabicName(lastSale.customer_name) : '..............................'}</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ fontWeight: 800 }}>اللاسم</span>
                </div>
              </div>
              {/* Mobile */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#111' }}>
                  <span style={{ fontWeight: 800 }}>Mobile</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#555' }}>..............................</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl', textAlign: 'right' }}>
                  <span style={{ color: '#555' }}>..............................</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ fontWeight: 800 }}>رقم الهاتف</span>
                </div>
              </div>
              {/* Plate */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#111' }}>
                  <span style={{ fontWeight: 800 }}>Plate</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#555' }}>{lastSale.car_number ? lastSale.car_number.toUpperCase() : '..............................'}</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl', textAlign: 'right' }}>
                  <span style={{ color: '#555' }}>{lastSale.car_number ? lastSale.car_number.toUpperCase() : '..............................'}</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ fontWeight: 800 }}>رقم السيارة</span>
                </div>
              </div>
            </div>

            {/* Right: Vehicle Type / Date */}
            <div style={{ flex: 1, padding: '8px 12px' }}>
              {/* Vehicle Type */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#111' }}>
                  <span style={{ fontWeight: 800 }}>Vehicle Type</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#555' }}>........................</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl', textAlign: 'right' }}>
                  <span style={{ color: '#555' }}>........................</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ fontWeight: 800 }}>نوع السيارة</span>
                </div>
              </div>
              {/* Date */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#111' }}>
                  <span style={{ fontWeight: 800 }}>Date</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ color: '#555' }}>{dateStr}</span>
                </div>
                <div style={{ fontSize: 12, fontFamily: AR, direction: 'rtl', textAlign: 'right' }}>
                  <span style={{ color: '#555' }}>{dateStr}</span>
                  <span style={{ color: '#555', margin: '0 4px' }}>:</span>
                  <span style={{ fontWeight: 800 }}>التاريخ</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── ITEMS TABLE ── */}
          <div style={{ margin: '10px 18px 0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `2px solid ${accent}`, borderRadius: 4 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${accent}` }}>
                  <th style={{ padding: '7px 6px', fontSize: 11, fontWeight: 800, color: '#111', textAlign: 'center', width: 38, borderRight: `1px solid ${accent}` }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontSize: 12 }}>الرقم</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>No.</div>
                  </th>
                  <th style={{ padding: '7px 10px', fontSize: 11, fontWeight: 800, color: '#111', textAlign: 'center', borderRight: `1px solid ${accent}` }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontSize: 13, letterSpacing: 2 }}>التفـاصـيـل</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Description</div>
                  </th>
                  <th style={{ padding: '7px 6px', fontSize: 11, fontWeight: 800, color: '#111', textAlign: 'center', width: 52, borderRight: `1px solid ${accent}` }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontSize: 12 }}>الكمية</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Qty</div>
                  </th>
                  <th style={{ padding: '7px 6px', fontSize: 11, fontWeight: 800, color: '#111', textAlign: 'center', width: 80, borderRight: `1px solid ${accent}` }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontSize: 12 }}>سعر الوحدة</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Anti Price</div>
                  </th>
                  <th style={{ padding: '7px 6px', fontSize: 11, fontWeight: 800, color: '#111', textAlign: 'center', width: 80 }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontSize: 12 }}>المبلغ</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic' }}>Amount</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lastSale.items.map((item, i) => {
                  const lineTotal = item.unit_price * item.quantity - (item.discount || 0);
                  return (
                    <tr key={i} style={{ borderBottom: '1px dashed #ccc' }}>
                      <td style={{ padding: '8px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}40` }}>{i + 1}</td>
                      <td style={{ padding: '8px 10px', fontSize: 12, fontWeight: 600, borderRight: `1px solid ${accent}40` }}>{getItemName(item)}</td>
                      <td style={{ padding: '8px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}40` }}>{item.quantity}</td>
                      <td style={{ padding: '8px 6px', fontSize: 12, fontWeight: 700, textAlign: 'right', borderRight: `1px solid ${accent}40` }}>{fmt(item.unit_price)}</td>
                      <td style={{ padding: '8px 6px', fontSize: 12, fontWeight: 800, textAlign: 'right' }}>{fmt(lineTotal)}</td>
                    </tr>
                  );
                })}
                {/* Empty dashed rows */}
                {Array.from({ length: emptyRows }).map((_, i) => (
                  <tr key={`e${i}`} style={{ borderBottom: '1px dashed #ccc' }}>
                    <td style={{ padding: '10px 6px', borderRight: `1px solid ${accent}40`, color: '#ddd', fontSize: 10, textAlign: 'center' }}>- - -</td>
                    <td style={{ padding: '10px 10px', borderRight: `1px solid ${accent}40`, borderBottom: '1px dashed #bbb' }}></td>
                    <td style={{ padding: '10px 6px', borderRight: `1px solid ${accent}40`, borderBottom: '1px dashed #bbb' }}></td>
                    <td style={{ padding: '10px 6px', borderRight: `1px solid ${accent}40`, borderBottom: '1px dashed #bbb' }}></td>
                    <td style={{ padding: '10px 6px', borderBottom: '1px dashed #bbb' }}></td>
                  </tr>
                ))}
              </tbody>
              {/* TOTAL FOOTER */}
              <tfoot>
                <tr style={{ borderTop: `2px solid ${accent}` }}>
                  <td colSpan={3} style={{ padding: '8px 12px' }}>
                    <span style={{ fontSize: 12, fontWeight: 800 }}>Total {cur} : </span>
                    <span style={{ fontSize: 13, fontWeight: 900, color: accent, letterSpacing: 2 }}>{fmt(total)}</span>
                  </td>
                  <td colSpan={2} style={{ padding: '8px 12px', textAlign: 'right', fontFamily: AR, direction: 'rtl' }}>
                    <span style={{ fontSize: 12, fontWeight: 800 }}>الجموع : </span>
                    <span style={{ fontSize: 13, fontWeight: 900, color: accent, letterSpacing: 2 }}>{fmt(total)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* ── SIGNATURES ── */}
          <div style={{ margin: '24px 18px 10px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, textAlign: 'center' }}>
            {['Accountant', 'Salesman', 'Customer'].map(label => (
              <div key={label}>
                <div style={{ borderBottom: '1.5px solid #555', height: 28, marginBottom: 5 }} />
                <div style={{ fontSize: 13, fontWeight: 700, fontStyle: 'italic', color: '#222', fontFamily: EN }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ paddingBottom: 16 }} />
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
