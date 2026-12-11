const express = require('express');
const router  = express.Router();
const { pool } = require('../../db/database');
const { requireAuth, requireActive } = require('../auth');

router.use(requireAuth, requireActive);
router.use((req, res, next) => {
  if (req.user.business_type !== 'tyre_shop') return res.status(403).json({ error: 'Tyre shop only' });
  next();
});

const costExpr = (alias='si') => `CASE
  WHEN ${alias}.cost_price > 0 THEN ${alias}.cost_price * ${alias}.quantity
  WHEN ${alias}.item_type='spare_part' THEN COALESCE((SELECT sp.cost_price FROM spare_parts sp WHERE sp.id=${alias}.tyre_id AND sp.user_id=${alias}.user_id),0)*${alias}.quantity
  ELSE COALESCE((SELECT t.cost_price FROM tyres t WHERE t.id=${alias}.tyre_id AND t.user_id=${alias}.user_id),0)*${alias}.quantity
END`;

router.get('/sales', async (req, res) => {
  try {
    const uid = req.user.id;
    const from = req.query.from || new Date(Date.now()-30*86400000).toISOString().split('T')[0];
    const to   = req.query.to   || new Date().toISOString().split('T')[0];
    const summary = (await pool.query(`SELECT COUNT(*) as totalsales, COALESCE(SUM(total),0) as revenue, COALESCE(SUM(discount),0) as totaldiscount, COALESCE(SUM(tax),0) as totaltax FROM sales WHERE user_id=$1 AND created_at::date BETWEEN $2 AND $3 AND status='completed'`, [uid,from,to])).rows[0];
    let totalCost=0, totalProfit=0;
    try {
      const expr = costExpr();
      const cd = (await pool.query(`SELECT COALESCE(SUM(${expr}),0) as totalcost FROM sale_items si JOIN sales s ON si.sale_id=s.id WHERE s.user_id=$1 AND s.created_at::date BETWEEN $2 AND $3 AND s.status='completed'`, [uid,from,to])).rows[0];
      totalCost=parseFloat(cd.totalcost||0); totalProfit=parseFloat(summary.revenue||0)-totalCost;
    } catch(_) {}
    const daily = (await pool.query(`SELECT to_char(created_at::date,'YYYY-MM-DD') as date, COUNT(*) as sales, SUM(total) as revenue FROM sales WHERE user_id=$1 AND created_at::date BETWEEN $2 AND $3 AND status='completed' GROUP BY created_at::date ORDER BY date`, [uid,from,to])).rows;
    for (const day of daily) {
      try {
        const expr = costExpr();
        const dc = (await pool.query(`SELECT COALESCE(SUM(${expr}),0) as cost FROM sale_items si JOIN sales s ON si.sale_id=s.id WHERE s.user_id=$1 AND s.created_at::date=$2 AND s.status='completed'`, [uid, day.date])).rows[0];
        day.cost=parseFloat(dc.cost||0); day.profit=parseFloat(day.revenue||0)-day.cost;
      } catch(_) { day.cost=0; day.profit=parseFloat(day.revenue||0); }
    }
    const topItems = (await pool.query(`SELECT si.tyre_name as name, SUM(si.quantity) as qty, SUM(si.total) as revenue FROM sale_items si JOIN sales s ON si.sale_id=s.id WHERE s.user_id=$1 AND s.created_at::date BETWEEN $2 AND $3 AND s.status='completed' GROUP BY si.tyre_name ORDER BY qty DESC LIMIT 5`, [uid,from,to])).rows;
    res.json({ summary: { totalSales:parseInt(summary.totalsales), revenue:parseFloat(summary.revenue), totalDiscount:parseFloat(summary.totaldiscount), totalTax:parseFloat(summary.totaltax), totalCost, totalProfit }, daily, topTyres: topItems });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/inventory', async (req, res) => {
  try {
    const uid = req.user.id;
    const all      = (await pool.query('SELECT * FROM tyres WHERE user_id=$1 ORDER BY id', [uid])).rows;
    const lowStock = (await pool.query('SELECT * FROM tyres WHERE user_id=$1 AND stock<=COALESCE(low_stock_threshold,5) AND stock>0', [uid])).rows;
    const outStock = (await pool.query('SELECT * FROM tyres WHERE user_id=$1 AND stock=0', [uid])).rows;
    const tv       = (await pool.query('SELECT COALESCE(SUM(sell_price*stock),0) as value FROM tyres WHERE user_id=$1', [uid])).rows[0];
    res.json({ all, lowStock, outOfStock: outStock, totalValue: parseFloat(tv.value) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/chart/weekly', async (req, res) => {
  try {
    const uid = req.user.id;
    const days = parseInt(req.query.days)||14;
    const rows = (await pool.query(`SELECT to_char(created_at::date,'YYYY-MM-DD') as date, COUNT(*) as sales, COALESCE(SUM(total),0) as revenue FROM sales WHERE user_id=$1 AND created_at::date>=CURRENT_DATE-INTERVAL '${days-1} days' AND status='completed' GROUP BY created_at::date ORDER BY date`, [uid])).rows;
    let costRows=[];
    try {
      const expr=costExpr();
      costRows=(await pool.query(`SELECT to_char(s.created_at::date,'YYYY-MM-DD') as date, COALESCE(SUM(${expr}),0) as cost FROM sale_items si JOIN sales s ON si.sale_id=s.id WHERE s.user_id=$1 AND s.created_at::date>=CURRENT_DATE-INTERVAL '${days-1} days' AND s.status='completed' GROUP BY s.created_at::date`, [uid])).rows;
    } catch(_) {}
    const result=[];
    for (let i=days-1;i>=0;i--) {
      const d=new Date(); d.setDate(d.getDate()-i);
      const key=d.toISOString().split('T')[0];
      const f=rows.find(r=>String(r.date)===key), cf=costRows.find(r=>String(r.date)===key);
      const rev=parseFloat(f?f.revenue:0), cost=parseFloat(cf?cf.cost:0);
      result.push({ date:key, day:d.toLocaleDateString('en-US',{weekday:'short'}), sales:f?parseInt(f.sales):0, revenue:parseFloat(rev.toFixed(2)), cost:parseFloat(cost.toFixed(2)), profit:parseFloat((rev-cost).toFixed(2)) });
    }
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/chart/payments', async (req, res) => {
  try {
    const r=(await pool.query(`SELECT payment_method as name, COUNT(*) as value FROM sales WHERE user_id=$1 AND status='completed' GROUP BY payment_method`, [req.user.id])).rows;
    res.json(r);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/db-stats', async (req, res) => {
  try {
    const uid=req.user.id;
    const ts=(await pool.query('SELECT COUNT(*) as c FROM sales WHERE user_id=$1',[uid])).rows[0];
    const tc=(await pool.query('SELECT COUNT(*) as c FROM customers WHERE user_id=$1',[uid])).rows[0];
    const rv=(await pool.query(`SELECT COALESCE(SUM(total),0) as v FROM sales WHERE user_id=$1 AND status='completed'`,[uid])).rows[0];
    res.json({ sizeBytes:0, dbSizeKB:0, dbSizeMB:0, totalSales:parseInt(ts.c), totalCustomers:parseInt(tc.c), totalRevenue:parseFloat(rv.v).toFixed(2) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/yearly', async (req, res) => {
  try {
    const uid=req.user.id;
    const years=(await pool.query(`SELECT to_char(created_at,'YYYY') as year, COUNT(*) as totalsales, COALESCE(SUM(total),0) as revenue, COALESCE(SUM(discount),0) as totaldiscount, COALESCE(SUM(tax),0) as totaltax FROM sales WHERE user_id=$1 AND status='completed' GROUP BY year ORDER BY year DESC`, [uid])).rows;
    for (const y of years) {
      const units=(await pool.query(`SELECT COALESCE(SUM(si.quantity),0) as u FROM sale_items si JOIN sales s ON si.sale_id=s.id WHERE s.user_id=$1 AND to_char(s.created_at,'YYYY')=$2 AND s.status='completed'`,[uid,y.year])).rows[0];
      y.unitsSold=parseInt(units.u); y.totalSales=parseInt(y.totalsales); y.revenue=parseFloat(y.revenue);
      try {
        const expr=costExpr();
        const cd=(await pool.query(`SELECT COALESCE(SUM(${expr}),0) as totalcost FROM sale_items si JOIN sales s ON si.sale_id=s.id WHERE s.user_id=$1 AND to_char(s.created_at,'YYYY')=$2 AND s.status='completed'`,[uid,y.year])).rows[0];
        y.totalCost=parseFloat(cd.totalcost||0); y.profit=Math.round(y.revenue-y.totalCost);
      } catch(_) { y.profit=0; y.totalCost=0; }
    }
    const inv=(await pool.query('SELECT COUNT(*) as total, COALESCE(SUM(stock),0) as totalstock, COALESCE(SUM(sell_price*stock),0) as value FROM tyres WHERE user_id=$1',[uid])).rows[0];
    res.json({ yearly:years, totalProducts:parseInt(inv.total), currentStock:parseInt(inv.totalstock), inventoryValue:parseFloat(inv.value) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/notifications', async (req, res) => {
  try {
    const uid=req.user.id; const notifs=[]; const today=new Date().toISOString().split('T')[0];
    const user=(await pool.query('SELECT plan,expires_at FROM users WHERE id=$1',[uid])).rows[0];
    if (user?.plan==='monthly' && user.expires_at) {
      const days=Math.ceil((new Date(user.expires_at)-new Date())/86400000);
      if (days<=7&&days>=0) notifs.push({ id:'sub-expiry', type:days<=2?'danger':'warning', title:'Subscription Expiring', msg:days===0?'Expires today!':`Expires in ${days} day${days>1?'s':''}` });
    }
    const ts=(await pool.query(`SELECT COUNT(*) as c, COALESCE(SUM(total),0) as rev FROM sales WHERE user_id=$1 AND created_at::date=$2 AND status='completed'`,[uid,today])).rows[0];
    const low=(await pool.query('SELECT * FROM tyres WHERE user_id=$1 AND stock<=COALESCE(low_stock_threshold,5) AND stock>0',[uid])).rows;
    const out=(await pool.query('SELECT * FROM tyres WHERE user_id=$1 AND stock=0',[uid])).rows;
    out.forEach(t => notifs.push({ id:'oos-'+t.id, type:'danger',  title:'Out of Stock', msg:`${t.brand} ${t.model} ${t.size}` }));
    low.forEach(t => notifs.push({ id:'low-'+t.id, type:'warning', title:'Low Stock',    msg:`${t.brand} ${t.model} — ${t.stock} left` }));
    if (parseInt(ts.c)>0) notifs.push({ id:'today-sales', type:'success', title:"Today's Sales", msg:`${ts.c} sales · Rs.${parseFloat(ts.rev).toFixed(2)}` });
    res.json(notifs);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
