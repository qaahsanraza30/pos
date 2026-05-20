import { MdPrint } from 'react-icons/md';

const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function InvoiceModal({ lastSale, themeColor, user, currency, onClose, onPrint }) {
  const cur    = currency || 'QAR';
  const accent = themeColor || '#f97316';
  const bInfo  = (() => { try { return JSON.parse(localStorage.getItem('business_print_info') || '{}'); } catch { return {}; } })();

  const shopName   = bInfo.businessName || bInfo.shopName || user?.business_name || 'Al-Saada for Tyre Trading & Repairing';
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
      'hassan':'حسن','hussain':'حسين','usman':'عثمان','omar':'عمر','bilal':'بلال',
      'hamza':'حمزة','fatima':'فاطمة','ayesha':'عائشة','sara':'سارة','maryam':'مريم',
      'khalid':'خالد','tariq':'طارق','imran':'عمران','faisal':'فيصل','waleed':'وليد',
      'salman':'سلمان','adnan':'عدنان','kamran':'كامران','naeem':'نعيم','zahid':'زاهد',
      'shahid':'شاهد','rashid':'راشد','majid':'ماجد','waqar':'وقار','aamir':'عامر',
      'amir':'أمير','shoaib':'شعيب','sohail':'سهيل','junaid':'جنيد','kashif':'كاشف',
      'tahir':'طاهر','nasir':'ناصر','yasir':'ياسر','saad':'سعد','farhan':'فرحان',
      'zubair':'زبير','noman':'نعمان','rehan':'ريحان','sufyan':'سفيان','talha':'طلحة',
      'ibrahim':'إبراهيم','ismail':'إسماعيل','yusuf':'يوسف','mustafa':'مصطفى',
      'qasim':'قاسم','rahim':'رحيم','saleem':'سليم','siraj':'سراج','tanveer':'تنوير',
      'wajid':'واجد','walk-in':'زبون عابر','noor':'نور','al':'ال','waha':'واحة',
    };
    const ph = {
      'sh':'ش','kh':'خ','gh':'غ','th':'ث','a':'ا','b':'ب','t':'ت','j':'ج','h':'ح',
      'd':'د','r':'ر','z':'ز','s':'س','e':'ي','f':'ف','q':'ق','k':'ك','l':'ل',
      'm':'م','n':'ن','w':'و','y':'ي','i':'ي','u':'و','o':'و','p':'ب','v':'ف','g':'ج','c':'ك',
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

  const F = "'Segoe UI', Tahoma, Arial, sans-serif";
  const dots = '..............................';

  const MIN_ROWS = 10;
  const rows = [...lastSale.items];
  while (rows.length < MIN_ROWS) rows.push(null);

  return (
    <div className="modal-overlay invoice-overlay"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 720, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.5)' }}>

        <div className="print-receipt"
          style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: F, width: '100%', display: 'flex', flexDirection: 'column' }}>

          {/* ── HEADER ── */}
          <div style={{ padding: '14px 20px 12px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1.5px solid #ccc' }}>
            <div style={{ flex: 1, fontSize: 11, color: '#333', lineHeight: 2.1, fontWeight: 600 }}>
              {phone   && <div><b>☎</b> : {phone}</div>}
              {email   && <div><b>✉</b> : {email}</div>}
              {address && <div><b>📍</b> : {address}</div>}
            </div>
            <div style={{ flex: 2, textAlign: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#111', lineHeight: 1.3 }}>{shopName}</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#111', lineHeight: 1.6, direction: 'rtl', marginTop: 2 }}>{shopNameAr}</div>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 120, height: 120, objectFit: 'contain' }} />
                : <img src="/icon.png" alt="logo" style={{ width: 120, height: 120, objectFit: 'contain' }} />
              }
            </div>
          </div>

          {/* ── TITLE ── */}
          <div style={{ textAlign: 'center', padding: '14px 0 8px' }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: accent, letterSpacing: 16, direction: 'rtl', lineHeight: 1 }}>فـــاتـــورة</div>
            <div style={{ fontSize: 16, fontWeight: 900, color: accent, letterSpacing: 7, marginTop: 4 }}>INVOICE</div>
          </div>

          {/* ── META ── */}
          <div style={{ margin: '8px 20px 12px', display: 'flex' }}>
            {/* Left */}
            <div style={{ flex: 1, paddingRight: 16, borderRight: `2.5px solid ${accent}` }}>
              {[
                { en: 'Name',   val: lastSale.customer_name, ar: 'اللاسم' },
                { en: 'Mobile', val: null,                   ar: 'رقم الهاتف' },
                { en: 'Plate',  val: carNum,                 ar: 'رقم السيارة' },
              ].map((row, i, arr) => (
                <div key={row.en} style={{ display: 'flex', alignItems: 'center', marginBottom: i === arr.length-1 ? 0 : 10, paddingBottom: 8, borderBottom: i === arr.length-1 ? 'none' : '1px dashed #bbb' }}>
                  <span style={{ fontWeight: 800, minWidth: 55, fontSize: 12 }}>{row.en}</span>
                  <span style={{ color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
                  <span style={{ color: '#333', flex: 1, fontSize: 12, fontWeight: 700 }}>{row.val || dots}</span>
                  <span style={{ color: '#aaa', fontSize: 12 }}>......</span>
                  <span style={{ color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 800, fontSize: 12, direction: 'rtl', minWidth: 85, textAlign: 'right' }}>{row.ar}</span>
                </div>
              ))}
            </div>
            {/* Right */}
            <div style={{ flex: 1, paddingLeft: 16 }}>
              {[
                { en: 'Vehicle Type', val: null,    ar: 'نوع السيارة' },
                { en: 'Date',         val: dateStr, ar: 'التاريخ' },
              ].map((row, i, arr) => (
                <div key={row.en} style={{ display: 'flex', alignItems: 'center', marginBottom: i === arr.length-1 ? 0 : 10, paddingBottom: 8, borderBottom: i === arr.length-1 ? 'none' : '1px dashed #bbb' }}>
                  <span style={{ fontWeight: 800, minWidth: 85, fontSize: 12 }}>{row.en}</span>
                  <span style={{ color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
                  <span style={{ color: '#333', flex: 1, fontSize: 12, fontWeight: 700 }}>{row.val || dots.slice(0,16)}</span>
                  <span style={{ color: '#aaa', fontSize: 12 }}>......</span>
                  <span style={{ color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 800, fontSize: 12, direction: 'rtl', minWidth: 80, textAlign: 'right' }}>{row.ar}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── TABLE ── */}
          <div style={{ margin: '0 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `2px solid ${accent}`, tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${accent}` }}>
                  {[
                    { ar: 'الرقم',       en: 'No.',        w: 42 },
                    { ar: 'التفاصيل',    en: 'Description', w: null },
                    { ar: 'الكمية',      en: 'Qty',         w: 55 },
                    { ar: 'سعر الوحدة', en: 'Anti Price',  w: 90 },
                    { ar: 'المبلغ',      en: 'Amount',      w: 90 },
                  ].map((col, ci) => (
                    <th key={ci} style={{
                      width: col.w || undefined,
                      padding: '7px 6px',
                      textAlign: 'center',
                      fontSize: 11,
                      fontWeight: 900,
                      color: '#111',
                      backgroundColor: accent,
                      color: '#000',
                      borderRight: ci < 4 ? `1.5px solid rgba(255,255,255,0.4)` : 'none',
                      fontFamily: F,
                    }}>
                      <div style={{ direction: 'rtl', fontWeight: 900 }}>{col.ar}</div>
                      <div style={{ fontStyle: 'italic', fontWeight: 800 }}>{col.en}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((item, i) => (
                  <tr key={i} style={{ borderBottom: '1px dashed #bbb', height: 34 }}>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}30` }}>{item ? i+1 : ''}</td>
                    <td style={{ padding: '3px 8px', fontSize: 12, fontWeight: 700, borderRight: `1px solid ${accent}30`, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item ? getItemName(item) : ''}</td>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}30` }}>{item ? item.quantity : ''}</td>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 700, textAlign: 'right', borderRight: `1px solid ${accent}30` }}>{item ? fmt(item.unit_price) : ''}</td>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 800, textAlign: 'right' }}>{item ? fmt(item.unit_price * item.quantity - (item.discount||0)) : ''}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: `2px solid ${accent}` }}>
                  <td colSpan={3} style={{ padding: '8px 12px', fontSize: 12.5, fontWeight: 800 }}>
                    Total {cur} : <span style={{ color: accent, fontWeight: 900, fontSize: 14 }}>{fmt(total)}</span>
                  </td>
                  <td colSpan={2} style={{ padding: '8px 12px', textAlign: 'right', direction: 'rtl', fontSize: 12.5, fontWeight: 800 }}>
                    الجموع : <span style={{ color: accent, fontWeight: 900, fontSize: 14 }}>{fmt(total)}</span>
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
                <div style={{ fontSize: 13, fontWeight: 700, fontStyle: 'italic', color: '#222' }}>{label}</div>
              </div>
            ))}
          </div>

        </div>

        {/* BUTTONS */}
        <div className="print-hide" style={{ background: '#1a1d23', padding: '10px 16px', display: 'flex', gap: 10, flexShrink: 0, zIndex: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Close</button>
          <button onClick={onPrint} style={{ flex: 2, padding: '10px', borderRadius: 9, border: 'none', background: `linear-gradient(135deg,${accent},${accent}bb)`, color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 6px 20px ${accent}44` }}>
            <MdPrint style={{ fontSize: 17 }} /> Print Invoice
          </button>
        </div>

      </div>
    </div>
  );
}
