import { MdPrint } from 'react-icons/md';
import './InvoicePrint.css';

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

  const D  = '..............................';
  const D2 = '..................';

  const MIN_ROWS = 12;
  const rows = [...lastSale.items];
  while (rows.length < MIN_ROWS) rows.push(null);

  const leftMeta  = [
    { en: 'Name',   val: lastSale.customer_name, ar: 'اللاسم',      enW: 52 },
    { en: 'Mobile', val: null,                   ar: 'رقم الهاتف',  enW: 52 },
    { en: 'Plate',  val: carNum,                 ar: 'رقم السيارة', enW: 52 },
  ];
  const rightMeta = [
    { en: 'Vehicle Type', val: null,    ar: 'نوع السيارة', enW: 82 },
    { en: 'Date',         val: dateStr, ar: 'التاريخ',     enW: 82 },
  ];

  const MetaRow = ({ en, val, ar, enW, last }) => (
    <div className={`invoice-meta-row${last ? ' last' : ''}`} style={{ borderBottom: last ? 'none' : '1px dashed #bbb' }}>
      <span className="meta-en-label" style={{ minWidth: enW }}>{en}</span>
      <span className="meta-colon">:</span>
      <span className="meta-en-val">{val || D}</span>
      <span className="meta-dots">........</span>
      <span className="meta-colon">:</span>
      <span className="meta-ar-label">{ar}</span>
    </div>
  );

  const cols = [
    { ar: 'الرقم',      en: 'No.',         w: 44 },
    { ar: 'التفاصيل',   en: 'Description', w: null },
    { ar: 'الكمية',     en: 'Qty',         w: 56 },
    { ar: 'سعر الوحدة', en: 'Anti Price',  w: 92 },
    { ar: 'المبلغ',     en: 'Amount',      w: 92 },
  ];

  return (
    <div className="modal-overlay invoice-overlay"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', padding: 0, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: '100%', maxWidth: 760, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.5)' }}>

        {/* ══ INVOICE PAPER ══ */}
        <div className="invoice-wrap print-receipt" style={{ overflowY: 'auto', flex: 1, '--accent': accent }}>

          {/* HEADER */}
          <div className="invoice-header">
            <div className="invoice-contact">
              {phone   && <div>☎ : {phone}</div>}
              {email   && <div>✉ : {email}</div>}
              {address && <div>📍 : {address}</div>}
            </div>
            <div className="invoice-shop-names">
              <div className="invoice-shop-en">{shopName}</div>
              <div className="invoice-shop-ar">{shopNameAr}</div>
            </div>
            <div className="invoice-logo">
              {bInfo.logoBase64
                ? <img src={bInfo.logoBase64} alt="logo" />
                : <img src="/icon.png" alt="logo" />
              }
            </div>
          </div>

          {/* TITLE */}
          <div className="invoice-title">
            <div className="invoice-title-ar" style={{ color: accent }}>فـــاتـــورة</div>
            <div className="invoice-title-en" style={{ color: accent }}>INVOICE</div>
          </div>

          {/* META */}
          <div className="invoice-meta">
            <div className="invoice-meta-left" style={{ borderRight: `2.5px solid ${accent}` }}>
              {leftMeta.map((r, i) => <MetaRow key={r.en} {...r} last={i === leftMeta.length - 1} />)}
            </div>
            <div className="invoice-meta-right">
              {rightMeta.map((r, i) => <MetaRow key={r.en} {...r} last={i === rightMeta.length - 1} />)}
            </div>
          </div>

          {/* TABLE */}
          <div className="invoice-table-wrap">
            <table className="invoice-table" style={{ border: `2px solid ${accent}` }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${accent}` }}>
                  {cols.map((col, ci) => (
                    <th key={ci} style={{
                      width: col.w || undefined,
                      borderRight: ci < cols.length - 1 ? `1.5px solid ${accent}` : 'none',
                    }}>
                      <div className="th-ar">{col.ar}</div>
                      <div className="th-en">{col.en}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((item, i) => (
                  <tr key={i}>
                    <td style={{ textAlign: 'center', borderRight: `1px solid ${accent}30` }}>{item ? i+1 : ''}</td>
                    <td style={{ borderRight: `1px solid ${accent}30`, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item ? getItemName(item) : ''}</td>
                    <td style={{ textAlign: 'center', borderRight: `1px solid ${accent}30` }}>{item ? item.quantity : ''}</td>
                    <td style={{ textAlign: 'right', borderRight: `1px solid ${accent}30` }}>{item ? fmt(item.unit_price) : ''}</td>
                    <td style={{ textAlign: 'right', fontWeight: 800 }}>{item ? fmt(item.unit_price * item.quantity - (item.discount||0)) : ''}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: `2px solid ${accent}` }}>
                  <td colSpan={3}>
                    Total {cur} : <span style={{ color: accent }}>{fmt(total)}</span>
                  </td>
                  <td colSpan={2} style={{ textAlign: 'right', direction: 'rtl' }}>
                    الجموع : <span style={{ color: accent }}>{fmt(total)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* SIGNATURES */}
          <div className="invoice-signatures">
            {['Accountant', 'Salesman', 'Customer'].map(label => (
              <div key={label}>
                <div className="invoice-sig-line" />
                <div className="invoice-sig-label">{label}</div>
              </div>
            ))}
          </div>

        </div>

        {/* BUTTONS */}
        <div className="print-hide no-print" style={{ background: '#1a1d23', padding: '10px 16px', display: 'flex', gap: 10, flexShrink: 0, zIndex: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Close</button>
          <button onClick={onPrint} style={{ flex: 2, padding: '10px', borderRadius: 9, border: 'none', background: `linear-gradient(135deg,${accent},${accent}bb)`, color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 6px 20px ${accent}44` }}>
            <MdPrint style={{ fontSize: 17 }} /> Print Invoice
          </button>
        </div>

      </div>
    </div>
  );
}
