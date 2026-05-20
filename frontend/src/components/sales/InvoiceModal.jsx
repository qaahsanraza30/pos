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

  const AR   = "'Segoe UI','Tahoma',sans-serif";
  const EN   = "'Segoe UI','Tahoma',sans-serif";
  const SANS = "'Segoe UI','Tahoma',sans-serif";

  const MIN_ROWS = 10;
  const rows = [...lastSale.items];
  while (rows.length < MIN_ROWS) rows.push(null);

  // PDF-style meta row: "Name  :  ............  :  اللاسم"
  const MetaRow = ({ enLabel, enValue, arLabel, last = false }) => (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: last ? 0 : 10 }}>
      <span style={{ fontSize: 12, fontWeight: 800, fontFamily: SANS, minWidth: 80 }}>{enLabel}</span>
      <span style={{ fontSize: 12, color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
      <span style={{ fontSize: 12, color: '#333', fontFamily: SANS, flex: 1, fontWeight: 700 }}>
        {enValue || '..............................'}
      </span>
      <span style={{ fontSize: 12, color: '#aaa', fontFamily: SANS, fontWeight: 700 }}>......</span>
      <span style={{ fontSize: 12, color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
      <span style={{ fontSize: 12, fontWeight: 800, fontFamily: AR, direction: 'rtl', minWidth: 80, textAlign: 'right' }}>{arLabel}</span>
    </div>
  );

  const MetaRowRight = ({ enLabel, enValue, arLabel, last = false }) => (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: last ? 0 : 10 }}>
      <span style={{ fontSize: 12, fontWeight: 800, fontFamily: SANS, minWidth: 90 }}>{enLabel}</span>
      <span style={{ fontSize: 12, color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
      <span style={{ fontSize: 12, color: '#333', fontFamily: SANS, flex: 1, fontWeight: 700 }}>
        {enValue || '........................'}
      </span>
      <span style={{ fontSize: 12, color: '#aaa', fontFamily: SANS, fontWeight: 700 }}>......</span>
      <span style={{ fontSize: 12, color: '#555', margin: '0 3px', fontWeight: 700 }}>:</span>
      <span style={{ fontSize: 12, fontWeight: 800, fontFamily: AR, direction: 'rtl', minWidth: 70, textAlign: 'right' }}>{arLabel}</span>
    </div>
  );

  return (
    <div className="modal-overlay invoice-overlay"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 720, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.5)' }}>

        <div className="print-receipt"
          style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: SANS, width: '100%', display: 'flex', flexDirection: 'column', fontWeight: 700 }}>

          {/* ── HEADER ── */}
          <div style={{ padding: '14px 20px 12px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1.5px solid #ccc' }}>
            {/* Left contact */}
            <div style={{ flex: 1, fontSize: 11, color: '#333', lineHeight: 2.1, fontFamily: SANS }}>
              {phone   && <div><b>☎</b> : {phone}</div>}
              {email   && <div><b>✉</b> : {email}</div>}
              {address && <div><b>📍</b> : {address}</div>}
            </div>
            {/* Center names */}
            <div style={{ flex: 2, textAlign: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#111', fontFamily: EN, lineHeight: 1.3 }}>{shopName}</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#111', fontFamily: AR, lineHeight: 1.6, direction: 'rtl', marginTop: 2 }}>{shopNameAr}</div>
            </div>
            {/* Right logo */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 120, height: 120, objectFit: 'contain' }} />
                : <img src="/icon.png" alt="logo" style={{ width: 120, height: 120, objectFit: 'contain' }} />
              }
            </div>
          </div>

          {/* ── TITLE ── */}
          <div style={{ textAlign: 'center', padding: '14px 0 8px' }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: accent, fontFamily: AR, letterSpacing: 14, direction: 'rtl', lineHeight: 1 }}>فـــاتـــورة</div>
            <div style={{ fontSize: 16, fontWeight: 900, color: accent, letterSpacing: 7, fontFamily: EN, marginTop: 4 }}>INVOICE</div>
          </div>

          {/* ── META SECTION ── */}
          <div style={{ margin: '8px 20px 12px', display: 'flex', gap: 0 }}>
            {/* Left col */}
            <div style={{ flex: 1, paddingRight: 16, borderRight: `2.5px solid ${accent}` }}>
              <MetaRow enLabel="Name"   enValue={lastSale.customer_name} arLabel="اللاسم" />
              <MetaRow enLabel="Mobile" enValue={null}                   arLabel="رقم الهاتف" />
              <MetaRow enLabel="Plate"  enValue={carNum}                 arLabel="رقم السيارة" last />
            </div>
            {/* Right col */}
            <div style={{ flex: 1, paddingLeft: 16 }}>
              <MetaRowRight enLabel="Vehicle Type" enValue={null}    arLabel="نوع السيارة" />
              <MetaRowRight enLabel="Date"         enValue={dateStr} arLabel="التاريخ"     last />
            </div>
          </div>

          {/* ── ITEMS TABLE ── */}
          <div style={{ margin: '0 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `2px solid ${accent}`, tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${accent}` }}>
                  <th style={{ width: 42, padding: '7px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 900, color: '#111', backgroundColor: '#fff' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 900 }}>الرقم</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 800 }}>No.</div>
                  </th>
                  <th style={{ padding: '7px 8px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 800, color: '#111', backgroundColor: '#fff' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', letterSpacing: 4, fontWeight: 900 }}>الـتـفـاصـيـل</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 800 }}>Description</div>
                  </th>
                  <th style={{ width: 55, padding: '7px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 900, color: '#111', backgroundColor: '#fff' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 900 }}>الكمية</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 800 }}>Qty</div>
                  </th>
                  <th style={{ width: 90, padding: '7px 4px', textAlign: 'center', borderRight: `1.5px solid ${accent}`, fontSize: 11, fontWeight: 900, color: '#111', backgroundColor: '#fff' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 900 }}>سعر الوحدة</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 800 }}>Anti Price</div>
                  </th>
                  <th style={{ width: 90, padding: '7px 4px', textAlign: 'center', fontSize: 11, fontWeight: 900, color: '#111', backgroundColor: '#fff' }}>
                    <div style={{ fontFamily: AR, direction: 'rtl', fontWeight: 900 }}>المبلغ</div>
                    <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 800 }}>Amount</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item, i) => (
                  <tr key={i} style={{ borderBottom: '1px dashed #bbb', height: 34 }}>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}40` }}>
                      {item ? i + 1 : ''}
                    </td>
                    <td style={{ padding: '3px 8px', fontSize: 12, fontWeight: 600, borderRight: `1px solid ${accent}40`, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item ? getItemName(item) : ''}
                    </td>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderRight: `1px solid ${accent}40` }}>
                      {item ? item.quantity : ''}
                    </td>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 700, textAlign: 'right', borderRight: `1px solid ${accent}40` }}>
                      {item ? fmt(item.unit_price) : ''}
                    </td>
                    <td style={{ padding: '3px 6px', fontSize: 12, fontWeight: 800, textAlign: 'right' }}>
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
