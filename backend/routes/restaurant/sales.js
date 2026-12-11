const express = require('express');
const router  = express.Router();
const { pool } = require('../../db/database');
const { requireAuth, requireActive } = require('../auth');

router.use(requireAuth, requireActive);
router.use((req, res, next) => {
  if (req.user.business_type !== 'restaurant') return res.status(403).json({ error: 'Restaurant only' });
  next();
});

const SALES='orders', ITEMS='order_items', INV='menu_items';

router.get('/daily-invoice-number', async (req, res) => {
  try {
    const today=new Date().toISOString().split('T')[0];
    const r=(await pool.query(`SELECT COUNT(*) as c FROM ${SALES} WHERE user_id=$1 AND created_at::date=$2`,[req.user.id,today])).rows[0];
    res.json({ invoiceNumber:parseInt(r.c), date:today });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/stats/today', async (req, res) => {
  try {
    const uid=req.user.id;
    const today=new Date().toISOString().split('T')[0];
    const yestD=new Date(); yestD.setDate(yestD.getDate()-1); const yesterday=yestD.toISOString().split('T')[0];
    const stats  =(await pool.query(`SELECT COUNT(*) as totalsales, COALESCE(SUM(total),0) as revenue FROM ${SALES} WHERE user_id=$1 AND created_at::date=$2 AND status='completed'`,[uid,today])).rows[0];
    const yest   =(await pool.query(`SELECT COUNT(*) as totalsales, COALESCE(SUM(total),0) as revenue FROM ${SALES} WHERE user_id=$1 AND created_at::date=$2 AND status='completed'`,[uid,yesterday])).rows[0];
    const pending=(await pool.query(`SELECT COUNT(*) as count FROM ${SALES} WHERE user_id=$1 AND status='pending'`,[uid])).rows[0];
    const pct=(c,p)=>p==0?null:Math.round(((c-p)/p)*100);
    res.json({ totalSales:parseInt(stats.totalsales), revenue:parseFloat(stats.revenue), pendingOrders:parseInt(pending.count),
      revenueTrend:pct(parseFloat(stats.revenue),parseFloat(yest.revenue)), salesTrend:pct(parseInt(stats.totalsales),parseInt(yest.totalsales)),
      yesterdayRevenue:parseFloat(yest.revenue), yesterdaySales:parseInt(yest.totalsales) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', async (req, res) => {
  try {
    const uid=req.user.id;
    const { date, status, page=0, limit=20 }=req.query;
    const lim=Math.max(1,parseInt(limit)||20), off=Math.max(0,parseInt(page)||0)*lim;
    let where='WHERE user_id=$1'; const p=[uid]; let idx=2;
    if (date)  { where+=` AND created_at::date=$${idx++}`; p.push(date); }
    if (status){ where+=` AND status=$${idx++}`; p.push(status); }
    const total=(await pool.query(`SELECT COUNT(*) as c FROM ${SALES} ${where}`,p)).rows[0];
    const sales=(await pool.query(`SELECT * FROM ${SALES} ${where} ORDER BY id DESC LIMIT $${idx++} OFFSET $${idx++}`,[...p,lim,off])).rows;
    if (!sales.length) return res.json({ sales:[], total:parseInt(total.c) });
    const ids=sales.map(s=>s.id);
    const allItems=(await pool.query(`SELECT order_id as sale_id, item_name, quantity FROM ${ITEMS} WHERE user_id=$1 AND order_id=ANY($2)`,[uid,ids])).rows;
    const itemMap={};
    for (const item of allItems) { if (!itemMap[item.sale_id]) itemMap[item.sale_id]=[]; itemMap[item.sale_id].push(item); }
    for (const sale of sales) { sale.items=itemMap[sale.id]||[]; sale.items_summary=sale.items.map(i=>`${i.item_name}${i.quantity>1?` ×${i.quantity}`:''}`).join(', '); }
    res.json({ sales, total:parseInt(total.c) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const sale=(await pool.query(`SELECT * FROM ${SALES} WHERE id=$1 AND user_id=$2`,[req.params.id,req.user.id])).rows[0];
    if (!sale) return res.status(404).json({ error:'Not found' });
    sale.items=(await pool.query(`SELECT * FROM ${ITEMS} WHERE order_id=$1 AND user_id=$2`,[req.params.id,req.user.id])).rows;
    res.json(sale);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const uid=req.user.id;
    const { customer_name, table_id, items, discount, tax, payment_method, notes }=req.body;
    if (!items?.length) { await client.query('ROLLBACK'); return res.status(400).json({ error:'No items' }); }
    const subtotal=items.reduce((s,i)=>s+i.unit_price*i.quantity,0);
    const disc=parseFloat(discount)||0, taxAmt=parseFloat(tax)||0, total=subtotal-disc+taxAmt;
    const r=await client.query(`INSERT INTO ${SALES} (user_id,table_id,customer_name,subtotal,discount,tax,total,payment_method,notes,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'completed') RETURNING id`,
      [uid,table_id||null,customer_name||'Walk-in',subtotal,disc,taxAmt,total,payment_method||'Cash',notes||null]);
    const saleId=r.rows[0].id;
    for (const item of items) {
      const itemId=item.item_id||item.id;
      const itemName=item.item_name||item.name||'';
      const itemTotal=(item.unit_price*item.quantity)-(item.discount||0);
      let costPrice=parseFloat(item.cost_price)||0;
      if (!costPrice&&itemId) {
        const inv=(await client.query(`SELECT cost_price FROM ${INV} WHERE id=$1 AND user_id=$2`,[itemId,uid])).rows[0];
        costPrice=inv?parseFloat(inv.cost_price)||0:0;
      }
      await client.query(`INSERT INTO ${ITEMS} (user_id,order_id,item_id,item_name,quantity,unit_price,cost_price,discount,total) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [uid,saleId,itemId,itemName,item.quantity,item.unit_price,costPrice,item.discount||0,itemTotal]);
    }
    await client.query('COMMIT');
    res.status(201).json({ id:saleId, message:'Sale created' });
  } catch (e) { await client.query('ROLLBACK'); res.status(500).json({ error:e.message }); }
  finally { client.release(); }
});

router.delete('/:id', async (req, res) => {
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const uid=req.user.id;
    const sale=(await client.query(`SELECT * FROM ${SALES} WHERE id=$1 AND user_id=$2`,[req.params.id,uid])).rows[0];
    if (!sale) { await client.query('ROLLBACK'); return res.status(404).json({ error:'Not found' }); }
    await client.query(`DELETE FROM ${ITEMS} WHERE order_id=$1 AND user_id=$2`,[req.params.id,uid]);
    await client.query(`DELETE FROM ${SALES} WHERE id=$1 AND user_id=$2`,[req.params.id,uid]);
    await client.query('COMMIT');
    res.json({ message:'Deleted' });
  } catch (e) { await client.query('ROLLBACK'); res.status(500).json({ error:e.message }); }
  finally { client.release(); }
});

module.exports = router;
