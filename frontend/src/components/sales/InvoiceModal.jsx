import { MdPrint, MdClose } from 'react-icons/md';
import { FaWhatsapp } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { authAPI } from '../../api';

const f = n => Number(n||0).toFixed(2);
const toWa = ph => { if(!ph) return ''; const d=ph.replace(/\D/g,''); return d.startsWith('0')?d.slice(1):d; };

export default function InvoiceModal({ lastSale, user, currency, onClose }) {
  const cur = currency || 'PKR';
  const [bi, setBi] = useState(() => {
    try { return JSON.parse(localStorage.getItem('business_print_info')||'{}'); } catch { return {}; }
  });

  useEffect(() => {
    authAPI.getSettings().then(r => {
      const s = r.data || {};
      if (s.businessInfo) {
        setBi(s.businessInfo);
        localStorage.setItem('business_print_info', JSON.stringify(s.businessInfo));
      }
    }).catch(() => {});
  }, []);

  const shop   = bi.businessName   || user?.business_name || 'My Shop';
  const shopAr = bi.businessNameAr || '';
  const addr   = bi.address   || '';
  const addrAr = bi.addressAr || '';
  const ph     = bi.phone     || '';
  const em     = bi.email     || '';
  const vat    = bi.vatNo     || '';
  const logo   = bi.logoBase64 || '';

  const sub    = Number(lastSale.subtotal ?? lastSale.items?.reduce((s,i)=>s+i.unit_price*i.quantity,0) ?? 0);
  const disc   = Number(lastSale.discount||0);
  const tax    = Number(lastSale.tax||0);
  const tot    = Number(lastSale.total||0);
  const car    = lastSale.car_number ? String(lastSale.car_number).toUpperCase() : '';
  const isTyre = user?.business_type === 'tyre_shop';
  const d      = new Date(lastSale.created_at||Date.now());
  const ds     = d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
  const ts     = d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
  const invNo  = `#${String(lastSale.id||1).padStart(6,'0')}`;
  const gn     = i => i.tyre_name||i.product_name||i.medicine_name||i.item_name||i.name||'—';
  const tQty   = lastSale.items?.reduce((s,i)=>s+i.quantity,0)||0;
  const tItems = lastSale.items?.length||0;

  const waNum  = toWa(ph);
  const waMsg  = encodeURIComponent(`Hello ${shop}! Query about invoice ${invNo}.`);
  const waLink = waNum ? `https://wa.me/${waNum}?text=${waMsg}` : '';

  /* generate QR as base64 data URL locally — no external API needed */
  const [qrSrc, setQrSrc] = useState('');
  useEffect(() => {
    if (!waLink) { setQrSrc(''); return; }
    QRCode.toDataURL(waLink, { width: 120, margin: 1, color: { dark: '#000000', light: '#ffffff' } })
      .then(url => setQrSrc(url))
      .catch(() => setQrSrc(''));
  }, [waLink]);

  /* ── PRINT CSS (mm-based for 80mm thermal) ── */
  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:'Inter',Arial,sans-serif;background:#fff;color:#111;margin:0;padding:10px 10px 0;}
    .rc{width:76mm;margin:0;padding:10px 10px 0;}

    .c{text-align:center;}
    .logo{display:block;width:28mm;height:auto;max-height:20mm;object-fit:contain;border-radius:2mm;margin:0 auto 0;padding:0;}
    .sname{font-size:5mm;font-weight:800;text-align:center;line-height:1.2;margin:0;padding:0;}
    .sar{font-size:3.5mm;font-weight:600;text-align:center;direction:rtl;font-family:Tahoma,sans-serif;margin:0;}
    .smeta{font-size:3mm;color:#444;text-align:center;line-height:1.8;margin:0.5mm 0 0;}

    .ln-solid{border:none;border-top:0.4mm solid #111;margin:2mm 0 0;}
    .ln-dash{border:none;border-top:0.3mm dashed #bbb;margin:0;}

    .inv-sec{padding:2mm 0 2mm;text-align:center;}
    .inv-ttl{font-size:3.8mm;font-weight:800;letter-spacing:2px;text-transform:uppercase;}
    .inv-no{font-size:3mm;color:#333;margin-top:1.5mm;font-weight:600;}
    .inv-dt{font-size:2.8mm;color:#777;margin-top:1mm;}

    .info-sec{padding:2.5mm 0;}
    .info-row{display:flex;justify-content:space-between;align-items:baseline;font-size:3mm;padding:1mm 0;}
    .info-lbl{color:#888;font-weight:600;}
    .info-val{font-weight:700;color:#111;text-align:right;}

    /* items */
    .tbl{width:100%;border-collapse:collapse;}
    .th{font-size:2.8mm;font-weight:700;letter-spacing:0.3px;text-transform:uppercase;padding:2.5mm 0 2mm;border-bottom:0.4mm solid #111;}
    .th-r{text-align:right;}
    .i-name{font-size:3mm;font-weight:600;padding:2.5mm 0 1mm;color:#111;}
    .i-vals{font-size:3mm;padding:0 0 2.5mm;border-bottom:0.3mm dashed #ccc;}
    .i-vals td{color:#333;}
    .i-vals td.r{text-align:right;}
    .i-vals-last{border-bottom:none;}

    /* totals */
    .tot-sec{padding:2.5mm 0 0;}
    .tot-row{display:flex;justify-content:space-between;font-size:3mm;color:#555;padding:1mm 0;}
    .tot-row span:last-child{font-weight:600;color:#111;}
    .tot-grand{display:flex;justify-content:space-between;padding:2.5mm 0;border-top:0.4mm solid #111;margin-top:1.5mm;}
    .tot-grand span{font-size:4mm;font-weight:800;color:#111;}

    .ftr{text-align:center;padding:3.5mm 0 2mm;font-size:2.8mm;color:#555;line-height:1.9;}
    .ftr b{color:#111;font-size:3mm;}

    .qr-sec{text-align:center;padding:3mm 0 2mm;border-top:0.3mm dashed #bbb;}
    .qr-lbl{font-size:2.8mm;font-weight:700;color:#111;margin-bottom:2mm;}
    .qr-img{display:block;width:22mm;height:22mm;margin:0 auto;border:0.3mm solid #ddd;padding:0.8mm;border-radius:1mm;}
    .qr-ph{font-size:2.5mm;color:#777;margin-top:1.5mm;}

    .torn{height:4mm;margin:3.5mm -4mm 0;background:radial-gradient(circle at 2.5mm -0.3mm,#fff 2.2mm,#ccc 2.3mm,#ccc 2.6mm,#fff 2.7mm) bottom/5mm 4mm repeat-x;}

    @page{size:80mm auto;margin:30px 30px;}
    @media print{
      body{background:#fff;}
      .rc{width:100%;padding:0;}
      .logo{width:28mm!important;height:auto!important;max-height:20mm!important;margin:0 auto 0!important;padding:0!important;}
    }
  `;

  const printDoc = () => {
    const rows = (lastSale.items||[]).map((item,i,arr)=>{
      const lt = item.unit_price*item.quantity-(item.discount||0);
      const last = i===arr.length-1;
      return `
        <tr><td colspan="4" class="i-name">${gn(item)}</td></tr>
        <tr class="i-vals ${last?'i-vals-last':''}">
          <td style="width:40%"></td>
          <td class="r" style="width:20%">${f(item.unit_price)}</td>
          <td class="r" style="width:12%">${item.quantity}</td>
          <td class="r" style="width:28%">${f(lt)}</td>
        </tr>`;
    }).join('');

    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${invNo}</title>
<style>${CSS}</style></head><body style="padding:30px 30px 0;"><div class="rc">
  ${logo?`<img class="logo" src="${logo}" alt="">`:''}
  <div class="sname">${shop}</div>
  ${shopAr?`<div class="sar">${shopAr}</div>`:''}
  <div class="smeta">
    ${addr?addr+'<br>':''}${addrAr?`<span style="direction:rtl;font-family:Tahoma">${addrAr}</span><br>`:''}${ph?ph:''}${em?' · '+em:''}${vat?'<br>VAT: '+vat:''}
  </div>
  <div class="ln-solid"></div>
  <div class="inv-sec">
    <div class="inv-ttl">Invoice</div>
    <div class="inv-no">No: ${invNo}</div>
    <div class="inv-dt">${ds} &nbsp;·&nbsp; ${ts}</div>
  </div>
  <div class="ln-dash"></div>
  <div class="info-sec">
    <div class="info-row"><span class="info-lbl">Customer</span><span class="info-val">${lastSale.customer_name||'Walk-in'}</span></div>
    <div class="info-row"><span class="info-lbl">Payment</span><span class="info-val">${lastSale.payment_method||'Cash'}</span></div>
    ${isTyre&&car?`<div class="info-row"><span class="info-lbl">Car No.</span><span class="info-val">${car}</span></div>`:''}
  </div>
  <div class="ln-dash"></div>
  <table class="tbl">
    <tr>
      <td class="th" style="width:40%">Item</td>
      <td class="th th-r" style="width:20%">Price</td>
      <td class="th th-r" style="width:12%">Qty</td>
      <td class="th th-r" style="width:28%">Amount</td>
    </tr>
    ${rows}
  </table>
  <div class="tot-sec">
    ${sub!==tot?`<div class="tot-row"><span>Subtotal</span><span>${cur} ${f(sub)}</span></div>`:''}
    ${disc>0?`<div class="tot-row"><span>Discount</span><span>- ${cur} ${f(disc)}</span></div>`:''}
    ${tax>0?`<div class="tot-row"><span>Tax</span><span>${cur} ${f(tax)}</span></div>`:''}
    <div class="tot-grand"><span>TOTAL</span><span>${cur} ${f(tot)}</span></div>
    ${lastSale.cash_received!=null?`<div class="tot-row" style="margin-top:1.5mm;border-top:0.3mm dashed #bbb;padding-top:1.5mm;"><span>Cash Received</span><span>${cur} ${f(lastSale.cash_received)}</span></div>`:''}
    ${lastSale.change_amount!=null&&lastSale.change_amount>=0?`<div class="tot-row" style="font-weight:700;color:#111;"><span>Change Returned</span><span>${cur} ${f(lastSale.change_amount)}</span></div>`:''}
  </div>
  <div class="ftr"><b>Items: ${tItems} &nbsp;·&nbsp; Qty: ${tQty}</b><br>Thank you for your purchase!</div>
  ${qrSrc?`
  <div class="qr-sec">
    <div class="qr-lbl">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366" style="vertical-align:middle;margin-right:4px;"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.564 4.141 1.546 5.877L0 24l6.336-1.52A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.044-1.391l-.361-.214-3.763.902.954-3.672-.235-.376A9.818 9.818 0 1112 21.818z"/></svg>
      Scan to WhatsApp Us
    </div>
    <img class="qr-img" src="${qrSrc}" alt="QR">
    <div class="qr-ph">${ph}</div>
  </div>`:''}
  <div class="torn"></div>
</div></body></html>`;
  };

  const doPrint = () => {
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:80mm;height:1px;border:0;';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument||iframe.contentWindow.document;
    doc.open(); doc.write(printDoc()); doc.close();
    setTimeout(()=>{ iframe.contentWindow.focus(); iframe.contentWindow.print();
      setTimeout(()=>{ if(document.body.contains(iframe)) document.body.removeChild(iframe); },2000);
    },700);
  };

  const F = {fontFamily:"'Inter',Arial,sans-serif"};

  return (
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.88)',backdropFilter:'blur(8px)',zIndex:1000,display:'flex',flexDirection:'column',alignItems:'center',padding:'16px 12px 48px',overflowY:'auto',...F}}>

      {/* BUTTONS */}
      <div style={{display:'flex',gap:10,width:'100%',maxWidth:300,marginBottom:14}}>
        <button onClick={onClose} style={{flex:1,padding:'10px',borderRadius:7,border:'1px solid rgba(255,255,255,0.15)',background:'rgba(255,255,255,0.08)',color:'rgba(255,255,255,0.75)',fontSize:13,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:6,...F}}>
          <MdClose size={15}/> Close
        </button>
        <button onClick={doPrint} style={{flex:3,padding:'10px',borderRadius:7,border:'none',background:'#111',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:6,...F}}>
          <MdPrint size={16}/> Print
        </button>
      </div>

      {/* PAPER */}
      <div style={{background:'#fff',width:'100%',maxWidth:300,boxShadow:'0 20px 56px rgba(0,0,0,0.5)',padding:'10px 10px 0',...F,fontSize:13,color:'#111'}}>

        {/* LOGO */}
        {logo&&<div style={{textAlign:'center',marginBottom:0,lineHeight:0}}>
          <img src={logo} alt="" style={{width:100,maxHeight:80,height:'auto',objectFit:'contain',borderRadius:10,display:'inline-block',verticalAlign:'bottom'}}/>
        </div>}

        {/* SHOP */}
        <div style={{textAlign:'center',fontSize:17,fontWeight:800,lineHeight:1.2,marginTop:0,paddingTop:0}}>{shop}</div>
        {shopAr&&<div style={{textAlign:'center',fontSize:12,fontWeight:600,direction:'rtl',fontFamily:'Tahoma,sans-serif',marginTop:2}}>{shopAr}</div>}
        <div style={{textAlign:'center',fontSize:11,color:'#555',lineHeight:1.8,marginTop:3}}>
          {addr&&<div>{addr}</div>}
          {addrAr&&<div style={{direction:'rtl',fontFamily:'Tahoma,sans-serif'}}>{addrAr}</div>}
          {(ph||em)&&<div>{ph}{ph&&em?' · ':''}{em}</div>}
          {vat&&<div>VAT: {vat}</div>}
        </div>

        {/* SOLID LINE */}
        <div style={{borderTop:'1.5px solid #111',margin:'8px 0 0'}}/>

        {/* INVOICE */}
        <div style={{padding:'8px 0 7px',textAlign:'center'}}>
          <div style={{fontSize:13,fontWeight:800,letterSpacing:'3px',textTransform:'uppercase'}}>Invoice</div>
          <div style={{fontSize:11,color:'#333',marginTop:3,fontWeight:600}}>No: {invNo}</div>
          <div style={{fontSize:10.5,color:'#777',marginTop:2}}>{ds} · {ts}</div>
        </div>

        {/* DASH LINE */}
        <div style={{borderTop:'1px dashed #bbb'}}/>

        {/* CUSTOMER INFO */}
        <div style={{padding:'9px 0 7px'}}>
          {[['Customer', lastSale.customer_name||'Walk-in'],['Payment', lastSale.payment_method||'Cash'],...(isTyre&&car?[['Car No.',car]]:[])].map(([l,v])=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',fontSize:11.5,padding:'1.5px 0'}}>
              <span style={{color:'#888',fontWeight:600}}>{l}</span>
              <span style={{fontWeight:700,color:'#111'}}>{v}</span>
            </div>
          ))}
        </div>

        {/* DASH LINE */}
        <div style={{borderTop:'1px dashed #bbb'}}/>

        {/* TABLE */}
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
          <tbody>
            <tr style={{borderBottom:'1.5px solid #111'}}>
              <td style={{padding:'7px 0 5px',fontWeight:700,fontSize:10,textTransform:'uppercase',letterSpacing:'0.4px',width:'38%'}}>Item</td>
              <td style={{padding:'7px 0 5px',fontWeight:700,fontSize:10,textTransform:'uppercase',letterSpacing:'0.4px',textAlign:'right',width:'20%'}}>Price</td>
              <td style={{padding:'7px 0 5px',fontWeight:700,fontSize:10,textTransform:'uppercase',letterSpacing:'0.4px',textAlign:'right',width:'12%'}}>Qty</td>
              <td style={{padding:'7px 0 5px',fontWeight:700,fontSize:10,textTransform:'uppercase',letterSpacing:'0.4px',textAlign:'right',width:'30%'}}>Amount</td>
            </tr>
            {(lastSale.items||[]).map((item,i,arr)=>{
              const lt=item.unit_price*item.quantity-(item.discount||0);
              const last=i===arr.length-1;
              return [
                <tr key={`n${i}`}><td colSpan={4} style={{padding:'7px 0 2px',fontWeight:600,color:'#111',wordBreak:'break-word',lineHeight:1.3}}>{gn(item)}</td></tr>,
                <tr key={`v${i}`} style={{borderBottom:last?'none':'1px dashed #ccc'}}>
                  <td style={{padding:'0 0 6px'}}/>
                  <td style={{padding:'0 0 6px',textAlign:'right',color:'#444'}}>{f(item.unit_price)}</td>
                  <td style={{padding:'0 0 6px',textAlign:'right',color:'#444'}}>{item.quantity}</td>
                  <td style={{padding:'0 0 6px',textAlign:'right',fontWeight:700,color:'#111'}}>{f(lt)}</td>
                </tr>
              ];
            })}
          </tbody>
        </table>

        {/* TOTALS */}
        <div style={{paddingTop:8}}>
          {sub!==tot&&<div style={{display:'flex',justifyContent:'space-between',fontSize:11.5,color:'#555',padding:'2px 0'}}><span>Subtotal</span><span style={{fontWeight:600,color:'#111'}}>{cur} {f(sub)}</span></div>}
          {disc>0&&<div style={{display:'flex',justifyContent:'space-between',fontSize:11.5,color:'#555',padding:'2px 0'}}><span>Discount</span><span style={{fontWeight:600,color:'#111'}}>- {cur} {f(disc)}</span></div>}
          {tax>0&&<div style={{display:'flex',justifyContent:'space-between',fontSize:11.5,color:'#555',padding:'2px 0'}}><span>Tax</span><span style={{fontWeight:600,color:'#111'}}>{cur} {f(tax)}</span></div>}
          <div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderTop:'1.5px solid #111',marginTop:4}}>
            <span style={{fontSize:14,fontWeight:800}}>TOTAL</span>
            <span style={{fontSize:14,fontWeight:800}}>{cur} {f(tot)}</span>
          </div>
          {lastSale.cash_received!=null&&(
            <div style={{borderTop:'1px dashed #bbb',paddingTop:6,marginTop:2}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:11.5,color:'#555',padding:'2px 0'}}>
                <span>Cash Received</span>
                <span style={{fontWeight:600,color:'#111'}}>{cur} {f(lastSale.cash_received)}</span>
              </div>
              {lastSale.change_amount>=0&&(
                <div style={{display:'flex',justifyContent:'space-between',fontSize:12,fontWeight:700,color:'#111',padding:'2px 0'}}>
                  <span>Change Returned</span>
                  <span>{cur} {f(lastSale.change_amount)}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div style={{textAlign:'center',padding:'10px 0 6px',fontSize:11,color:'#555',lineHeight:1.9}}>
          <strong style={{color:'#111',fontSize:11.5}}>Items: {tItems} · Qty: {tQty}</strong><br/>
          Thank you for your purchase!
        </div>

        {/* QR */}
        {qrSrc&&(
          <div style={{textAlign:'center',padding:'12px 0 8px',borderTop:'1px dashed #bbb'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:6,marginBottom:8}}>
              <FaWhatsapp size={20} color="#25D366"/>
              <span style={{fontSize:12,fontWeight:700,color:'#111'}}>Scan to WhatsApp Us</span>
            </div>
            <img src={qrSrc} alt="QR" width={110} height={110} style={{display:'block',margin:'0 auto',border:'1.5px solid #ddd',padding:4,borderRadius:6}}
              onError={e=>{e.target.parentElement.style.display='none';}}/>
            <div style={{fontSize:11,color:'#555',marginTop:6,fontWeight:600}}>{ph}</div>
          </div>
        )}

        {/* TORN EDGE */}
        <div style={{height:14,margin:'12px -10px 0',background:'radial-gradient(circle at 10px -1px,#fff 8px,#ccc 9px,#ccc 10px,#fff 11px) bottom/18px 14px repeat-x'}}/>
      </div>
    </div>
  );
}
