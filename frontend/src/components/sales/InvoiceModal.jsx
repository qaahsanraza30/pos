import { MdPrint } from 'react-icons/md';
import BarcodeDisplay from '../BarcodeDisplay';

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
  const vatNo      = bInfo.vatNo || '';

  const subtotal   = lastSale.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const discount   = Number(lastSale.discount || 0);
  const hasDiscount = discount > 0 || lastSale.items.some(i => Number(i.discount || 0) > 0);
  const hasItemDiscount = lastSale.items.some(i => Number(i.discount || 0) > 0);
  const tax        = Number(lastSale.tax || 0);
  const total      = Number(lastSale.total || 0);
  const invoiceNum    = String(lastSale.dailyInvoiceNumber || lastSale.id).padStart(4, '0');
  const invoiceDisplay = lastSale.dailyInvoiceNumber || lastSale.id;
  const date       = new Date(lastSale.created_at || Date.now());
  const dateStr    = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr    = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

  const arMonths = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  // Convert Western digits to Arabic-Indic digits
  const toArNums = s => String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

  const arDateStr = `${toArNums(date.getDate())} ${arMonths[date.getMonth()]} ${toArNums(date.getFullYear())}`;
  const arTimeStr = toArNums(timeStr);
  const arInvNum  = toArNums(lastSale.id);
  const arCashier = user?.name || 'المسؤول';

  // Transliterate English names to Arabic script
  const toArabicName = (name) => {
    if (!name) return 'المسؤول';
    const map = {
      'ahsan raza': 'أحسان رضا', 'ahsan': 'أحسان', 'raza': 'رضا',
      'admin': 'المسؤول', 'administrator': 'المسؤول',
      'awad': 'عوض', 'awad raza': 'عوض رضا',
      'muhammad': 'محمد', 'mohammed': 'محمد', 'mohammad': 'محمد', 'ahmed': 'أحمد',
      'ali': 'علي', 'hassan': 'حسن', 'hussain': 'حسين', 'usman': 'عثمان',
      'omar': 'عمر', 'umar': 'عمر', 'bilal': 'بلال', 'hamza': 'حمزة',
      'zain': 'زين', 'zainab': 'زينب', 'fatima': 'فاطمة', 'ayesha': 'عائشة',
      'aisha': 'عائشة', 'sara': 'سارة', 'sarah': 'سارة', 'maryam': 'مريم',
      'mariam': 'مريم', 'khalid': 'خالد', 'tariq': 'طارق', 'imran': 'عمران',
      'asad': 'أسد', 'faisal': 'فيصل', 'waleed': 'وليد', 'walid': 'وليد',
      'salman': 'سلمان', 'adnan': 'عدنان', 'kamran': 'كامران', 'rizwan': 'رضوان',
      'naeem': 'نعيم', 'nadeem': 'نديم', 'waseem': 'وسيم', 'wasim': 'وسيم',
      'zahid': 'زاهد', 'shahid': 'شاهد', 'rashid': 'راشد', 'majid': 'ماجد',
      'sajid': 'ساجد', 'waqar': 'وقار', 'babar': 'بابر', 'aamir': 'عامر',
      'amir': 'أمير', 'shoaib': 'شعيب', 'sohail': 'سهيل', 'suhail': 'سهيل',
      'junaid': 'جنيد', 'danish': 'دانش', 'kashif': 'كاشف', 'tahir': 'طاهر',
      'zaheer': 'ظهير', 'nasir': 'ناصر', 'yasir': 'ياسر', 'umer': 'عمر',
      'awais': 'أويس', 'owais': 'أويس', 'saad': 'سعد', 'saeed': 'سعيد',
      'farhan': 'فرحان', 'furqan': 'فرقان', 'hasan': 'حسن', 'husnain': 'حسنين',
      'zubair': 'زبير', 'zubayer': 'زبير', 'noman': 'نعمان', 'nouman': 'نعمان',
      'rehan': 'ريحان', 'rayhan': 'ريحان', 'sufyan': 'سفيان', 'sufian': 'سفيان',
      'talha': 'طلحة', 'taha': 'طه', 'ibrahim': 'إبراهيم', 'ismail': 'إسماعيل',
      'yusuf': 'يوسف', 'yousef': 'يوسف', 'idrees': 'إدريس', 'idris': 'إدريس',
      'luqman': 'لقمان', 'suleman': 'سليمان', 'sulaiman': 'سليمان',
      'aqeel': 'عقيل', 'aqil': 'عقيل', 'asif': 'عاصف', 'arif': 'عارف',
      'anwar': 'أنور', 'akbar': 'أكبر', 'akram': 'أكرم', 'aslam': 'أسلم',
      'ghulam': 'غلام', 'habib': 'حبيب', 'haider': 'حيدر', 'hyder': 'حيدر',
      'ijaz': 'إعجاز', 'iqbal': 'إقبال', 'irfan': 'عرفان', 'ishaq': 'إسحاق',
      'jabir': 'جابر', 'javed': 'جاويد', 'jawad': 'جواد', 'kamal': 'كمال',
      'latif': 'لطيف', 'liaqat': 'لياقت', 'mansoor': 'منصور', 'mubarak': 'مبارك',
      'mudassar': 'مدثر', 'mujahid': 'مجاهد', 'munir': 'منير', 'murad': 'مراد',
      'musab': 'مصعب', 'mustafa': 'مصطفى', 'muzammil': 'مزمل', 'nabil': 'نبيل',
      'nawaz': 'نواز', 'nisar': 'نثار', 'noor': 'نور', 'nur': 'نور',
      'pervez': 'پرويز', 'qasim': 'قاسم', 'raees': 'رئيس', 'raheel': 'راحيل',
      'rahim': 'رحيم', 'ramzan': 'رمضان', 'rauf': 'رؤوف', 'sabir': 'صابر',
      'sadiq': 'صادق', 'safdar': 'صفدر', 'saleem': 'سليم', 'salim': 'سليم',
      'sarfraz': 'سرفراز', 'shafiq': 'شفيق', 'shakeel': 'شكيل', 'shaukat': 'شوكت',
      'siraj': 'سراج', 'tanveer': 'تنوير', 'tanvir': 'تنوير', 'tayyab': 'طيب',
      'wajid': 'واجد', 'wakeel': 'وكيل', 'zafar': 'ظفر', 'zaman': 'زمان',
    };
    // Phonetic letter map for unknown names
    const ph = {
      'sh':'ش','kh':'خ','gh':'غ','th':'ث','dh':'ذ','ss':'ص','dd':'ض','tt':'ط','zz':'ظ',
      'a':'ا','b':'ب','t':'ت','j':'ج','h':'ح','d':'د','r':'ر','z':'ز','s':'س',
      'e':'ي','f':'ف','q':'ق','k':'ك','l':'ل','m':'م','n':'ن','w':'و','y':'ي',
      'i':'ي','u':'و','o':'و','p':'ب','v':'ف','g':'ج','c':'ك','x':'كس',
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
    const words = lower.split(/\s+/);
    return words.map(w => map[w] || phonetic(w)).join(' ');
  };

  const arCashierName = toArabicName(user?.name);
  const arCustomerName = lastSale.customer_name ? toArabicName(lastSale.customer_name) : '';

  const getItemName = (item) =>
    item.tyre_name || item.product_name || item.medicine_name || item.item_name || item.name || '—';

  const TD = '#111';   // dark text
  const TM = '#333';   // medium text
  const TS = '#555';   // sub text
  const F  = "'Segoe UI', Arial, sans-serif";

  return (
    <div className="modal-overlay invoice-overlay" style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', padding: '0', alignItems: 'stretch', overflow: 'hidden', display: 'flex' }}>
      <div style={{ width: '100%', maxWidth: 520, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', margin: '0 auto', boxShadow: '0 32px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}>

        {/* ══ RECEIPT PAPER — scrollable ══ */}
        <div className="print-receipt" style={{ overflowY: 'auto', flex: 1, background: '#fff', fontFamily: F, display: 'flex', flexDirection: 'column', minHeight: '297mm', justifyContent: 'space-between' }}>

          {/* ── HEADER ── */}
          <div style={{ background: '#fff', borderBottom: `4px solid ${accent}` }}>
            {/* Top orange strip */}
            <div style={{ background: accent, height: 8 }} />

            <div style={{ padding: '12px 8px 12px', display: 'flex', alignItems: 'stretch', gap: 4 }}>

              {/* Left: address info */}
              <div style={{ flex: 1.1, borderRight: `2px solid ${accent}40`, paddingRight: 8, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                {address && (
                  <div style={{ lineHeight: 1.9, marginBottom: 2 }}>
                    <div style={{ fontSize: 12, fontWeight: 900, color: accent }}>Address:</div>
                    <div style={{ fontSize: 10, color: '#333', fontWeight: 500 }}>{address}</div>
                  </div>
                )}
                {phone && (
                  <div style={{ lineHeight: 1.9, marginBottom: 2 }}>
                    <div style={{ fontSize: 12, fontWeight: 900, color: accent }}>Phone:</div>
                    <div style={{ fontSize: 10, color: '#333', fontWeight: 500 }}>{phone}</div>
                  </div>
                )}
                {email && (
                  <div style={{ lineHeight: 1.9, marginBottom: 2 }}>
                    <div style={{ fontSize: 12, fontWeight: 900, color: accent }}>Email:</div>
                    <div style={{ fontSize: 10, color: '#333', fontWeight: 500 }}>{email}</div>
                  </div>
                )}
                {vatNo && (
                  <div style={{ lineHeight: 1.9 }}>
                    <div style={{ fontSize: 12, fontWeight: 900, color: accent }}>VAT:</div>
                    <div style={{ fontSize: 10, color: '#333', fontWeight: 500 }}>{vatNo}</div>
                  </div>
                )}
              </div>

              {/* Center: shop names — bigger, dominant */}
              <div style={{ flex: 2.4, textAlign: 'center', padding: '0 4px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{
                  fontSize: 28, fontWeight: 900, color: '#111',
                  letterSpacing: '0.5px', lineHeight: 1.2,
                  fontFamily: "'Georgia', 'Times New Roman', serif",
                  wordBreak: 'break-word',
                }}>
                  {shopName}
                </div>
                {shopNameAr && (
                  <>
                    <div style={{
                      fontSize: 26, fontWeight: 800, color: accent,
                      fontFamily: "'Noto Naskh Arabic', 'Amiri', 'Traditional Arabic', 'Arabic Typesetting', 'Segoe UI', Tahoma, sans-serif",
                      lineHeight: 1.7,
                      marginTop: 6,
                      direction: 'rtl',
                    }}>
                      {shopNameAr}
                    </div>
                  </>
                )}
              </div>

              {/* Right: logo */}
              <div style={{ flex: 0.8, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', borderLeft: `2px solid ${accent}40`, paddingLeft: 8 }}>
                <div style={{ width: 200, height: 200 }}>
                  {bInfo.logoBase64
                    ? <img src={bInfo.logoBase64} alt="logo" style={{ width: 200, height: 200, objectFit: 'contain' }} />
                    : <img src="/icon.png" alt="logo" style={{ width: 190, height: 190, objectFit: 'contain' }} />
                  }
                </div>
              </div>

            </div>
          </div>

          {/* ── INVOICE TITLE ── */}
          <div style={{ background: `${accent}12`, padding: '8px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${accent}30` }}>
            <div style={{ fontSize: 14, fontWeight: 900, color: accent, letterSpacing: '2px', textTransform: 'uppercase' }}>SALES INVOICE</div>
            <div style={{ fontSize: 14, fontWeight: 900, color: accent, fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>فاتورة مبيعات</div>
          </div>

          {/* ── META INFO ── */}
          <div style={{ padding: '14px 28px 10px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {[
                  { enLabel: 'Invoice No', enVal: `#${invoiceDisplay}`,   arLabel: 'رقم الفاتورة', arVal: `#${toArNums(invoiceDisplay)}` },
                  { enLabel: 'Date',       enVal: dateStr,              arLabel: 'التاريخ',      arVal: arDateStr },
                  { enLabel: 'Time',       enVal: timeStr,              arLabel: 'الوقت',        arVal: arTimeStr },
                  { enLabel: 'Cashier',    enVal: user?.name || 'Admin',arLabel: 'الكاشير',      arVal: arCashierName },
                  ...(lastSale.customer_name?.trim() ? [{ enLabel: 'Customer', enVal: lastSale.customer_name, arLabel: 'العميل', arVal: arCustomerName }] : []),
                  ...(lastSale.car_number?.trim() ? [{ enLabel: 'Car No', enVal: lastSale.car_number.toUpperCase(), arLabel: 'رقم السيارة', arVal: lastSale.car_number.toUpperCase() }] : []),
                ].map(row => (
                  <tr key={row.enLabel}>
                    <td style={{ padding: '3px 0', width: '50%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', fontSize: 12.5 }}>
                        <span style={{ width: 80, color: accent, fontWeight: 900, fontSize: 13 }}>{row.enLabel}</span>
                        <span style={{ color: TM, marginRight: 6 }}>:</span>
                        <span style={{ color: TD, fontWeight: 500, fontSize: 12 }}>{row.enVal}</span>
                      </div>
                    </td>
                    <td style={{ padding: '3px 0', width: '50%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 12.5, fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
                        <span style={{ color: TD, fontWeight: 500, fontSize: 12 }}>{row.arVal}</span>
                        <span style={{ color: TM, margin: '0 6px' }}>:</span>
                        <span style={{ color: accent, fontWeight: 900, fontSize: 13 }}>{row.arLabel}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ borderTop: '1.5px solid #ddd', margin: '0 28px 0' }} />

          {/* ── ITEMS TABLE ── */}
          <div style={{ padding: '12px 28px 0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid #ccc` }}>
              <thead>
                <tr style={{ background: accent }}>
                  <th style={{ padding: '9px 10px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'center', width: 30, borderRight: '1px solid rgba(255,255,255,0.3)', background: accent }}>
                    #
                  </th>
                  <th style={{ padding: '9px 10px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'left', borderRight: '1px solid rgba(255,255,255,0.3)', background: accent }}>
                    DESCRIPTION / الوصف
                  </th>
                  <th style={{ padding: '9px 10px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'center', width: 44, borderRight: '1px solid rgba(255,255,255,0.3)', background: accent }}>
                    QTY
                  </th>
                  <th style={{ padding: '9px 10px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'right', width: 80, borderRight: '1px solid rgba(255,255,255,0.3)', background: accent }}>
                    UNIT PRICE
                  </th>
                  {hasDiscount && (
                  <th style={{ padding: '9px 10px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'right', width: 52, borderRight: '1px solid rgba(255,255,255,0.3)', background: accent }}>
                    DIS
                  </th>
                  )}                  <th style={{ padding: '9px 10px', fontSize: 11, fontWeight: 800, color: 'white', textAlign: 'right', width: 88, background: accent }}>
                    AMOUNT
                  </th>
                </tr>
              </thead>
              <tbody>
                {lastSale.items.map((item, i) => {
                  const lineTotal = item.unit_price * item.quantity - (item.discount || 0);
                  // Per-item discount: use item.discount if set, else distribute sale-level discount proportionally
                  const itemDis = Number(item.discount || 0) > 0
                    ? Number(item.discount)
                    : (discount > 0 && subtotal > 0)
                      ? (item.unit_price * item.quantity / subtotal) * discount
                      : 0;
                  return (
                    <tr key={i} style={{ borderBottom: '1px solid #ccc', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                      <td style={{ padding: '10px', fontSize: 12.5, color: TD, fontWeight: 700, borderRight: '1px solid #ccc', textAlign: 'center' }}>{i + 1}</td>
                      <td style={{ padding: '10px', fontSize: 12.5, fontWeight: 700, color: TD, borderRight: '1px solid #ccc' }}>{getItemName(item)}</td>
                      <td style={{ padding: '10px', fontSize: 12.5, color: TD, fontWeight: 700, textAlign: 'center', borderRight: '1px solid #ccc' }}>{item.quantity}</td>
                      <td style={{ padding: '10px', fontSize: 12.5, color: TD, fontWeight: 700, textAlign: 'right', borderRight: '1px solid #ccc' }}>{fmt(item.unit_price)}</td>
                      {hasDiscount && (
                      <td style={{ padding: '10px', fontSize: 12.5, color: TD, fontWeight: 700, textAlign: 'right', borderRight: '1px solid #ccc' }}>{fmt(itemDis)}</td>
                      )}
                      <td style={{ padding: '10px', fontSize: 13, fontWeight: 900, color: TD, textAlign: 'right' }}>{fmt(lineTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── TOTALS ── */}
          <div style={{ padding: '12px 28px 8px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ width: 300, paddingRight: 8 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  {[
                    { label: 'Subtotal / المجموع الفرعي', val: fmt(subtotal) },
                    ...(hasDiscount ? [{ label: 'Discount / الخصم', val: fmt(discount) }] : []),
                    { label: 'Tax / الضريبة',              val: fmt(tax) },
                  ].map(r => (
                    <tr key={r.label} style={{ borderBottom: '1px solid #e8e8e8' }}>
                      <td style={{ padding: '5px 12px 5px 0', fontSize: 12.5, color: TM, fontWeight: 700, textAlign: 'left' }}>{r.label}</td>
                      <td style={{ padding: '5px 4px 5px 0', fontSize: 12.5, color: TD, fontWeight: 800, textAlign: 'right', minWidth: 90 }}>{cur} {r.val}</td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={2} style={{ paddingTop: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: `${accent}18`, border: `1.5px solid ${accent}`, borderRadius: 6 }}>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 800, color: accent }}>TOTAL VALUE</div>
                          <div style={{ fontSize: 10, fontWeight: 700, color: accent, fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>إجمالي القيمة</div>
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 900, color: accent }}>{cur} {fmt(total)}</div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ borderTop: '1.5px solid #ddd', margin: '4px 28px' }} />

          {/* ── FOOTER — always at bottom ── */}
          <div style={{ flex: 1, minHeight: 40 }} />
          <div style={{ padding: '12px 28px 20px', borderTop: '1.5px solid #eee', marginTop: 'auto' }}>

            {/* Payment + Signatures */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, alignItems: 'flex-end', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: TS, textTransform: 'uppercase', marginBottom: 4 }}>Payment / الدفع</div>
                <div style={{ fontSize: 14, fontWeight: 900, color: TD }}>{lastSale.payment_method || 'Cash'}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: TS, marginBottom: 4 }}>Prepared By / الإعداد</div>
                <div style={{ borderBottom: '1.5px solid #999', height: 28 }} />
                <div style={{ fontSize: 11, color: TM, fontWeight: 600, marginTop: 3 }}>{user?.name || 'Admin'}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: TS, marginBottom: 4 }}>ختم الشركة</div>
                <div style={{ borderBottom: '1.5px solid #999', height: 28 }} />
                <div style={{ fontSize: 11, color: TM, fontWeight: 600, marginTop: 3 }}>Company Stamp</div>
              </div>
            </div>

            <div style={{ borderTop: '1.5px solid #ddd', marginBottom: 14 }} />

            {/* Thank You + Barcode */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 900, color: accent }}>Thank You! شكراً لك</div>
              <div style={{ fontSize: 12, color: TM, fontWeight: 600, marginTop: 4 }}>We look forward to serving you again · نتطلع لخدمتك مجدداً</div>
              <div style={{ marginTop: 14 }}>
                <BarcodeDisplay value={invoiceNum} width={1.6} height={44} fontSize={10} />
                <div style={{ fontSize: 11, color: TS, fontWeight: 600, marginTop: 3, letterSpacing: '0.5px' }}>
                  INV-{invoiceDisplay}-{date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '')}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* ══ BUTTONS — BOTTOM ══ */}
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
