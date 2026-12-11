const express = require('express');
const router = express.Router();
const { pool } = require('../../db/database');
const { requireAuth, requireActive } = require('../auth');

router.use(requireAuth, requireActive);
router.use((req, res, next) => {
  if (req.user.business_type !== 'tyre_shop') return res.status(403).json({ error: 'Tyre shop only' });
  next();
});

const ALLOWED = ['name','brand','category','sell_price','cost_price','car_type','stock','low_stock_threshold','barcode','description'];
const filter  = (data) => Object.fromEntries(Object.entries(data).filter(([k]) => ALLOWED.includes(k)));
const normIn  = (data) => { if (data.price !== undefined) { data.sell_price = data.price; delete data.price; } return data; };

router.get('/stats/summary', async (req, res) => {
  try {
    const uid=req.user.id;
    const r  =(await pool.query('SELECT COUNT(*) as total,COALESCE(SUM(stock),0) as totalstock,COALESCE(SUM(sell_price*stock),0) as totalvalue FROM spare_parts WHERE user_id=$1',[uid])).rows[0];
    const low=(await pool.query('SELECT COUNT(*) as count FROM spare_parts WHERE user_id=$1 AND stock<=low_stock_threshold AND stock>0',[uid])).rows[0];
    const out=(await pool.query('SELECT COUNT(*) as count FROM spare_parts WHERE user_id=$1 AND stock=0',[uid])).rows[0];
    res.json({ total:parseInt(r.total),totalStock:parseInt(r.totalstock),totalValue:parseFloat(r.totalvalue),lowStock:parseInt(low.count),outOfStock:parseInt(out.count) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', async (req, res) => {
  try {
    const uid=req.user.id; const { search, category }=req.query;
    let q='SELECT * FROM spare_parts WHERE user_id=$1'; const p=[uid]; let idx=2;
    if (category&&category!=='All') { q+=` AND category=$${idx++}`; p.push(category); }
    if (search) { q+=` AND (name ILIKE $${idx} OR brand ILIKE $${idx+1} OR barcode ILIKE $${idx+2})`; p.push(`%${search}%`,`%${search}%`,`%${search}%`); }
    res.json((await pool.query(q+' ORDER BY name',p)).rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const r=await pool.query('SELECT * FROM spare_parts WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);
    if (!r.rows[0]) return res.status(404).json({ error:'Not found' });
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const uid=req.user.id;
    const safe={ ...filter(normIn({...req.body})), user_id:uid };
    const keys=Object.keys(safe).filter(k=>safe[k]!==''&&safe[k]!==undefined&&safe[k]!==null);
    if (keys.length<=1) return res.status(400).json({ error:'No data' });
    let i=1;
    const r=await pool.query(`INSERT INTO spare_parts (${keys.join(',')}) VALUES (${keys.map(()=>`$${i++}`).join(',')}) RETURNING id`,keys.map(k=>safe[k]));
    res.status(201).json({ id:r.rows[0].id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const uid=req.user.id;
    const safe=filter(normIn({...req.body}));
    const keys=Object.keys(safe).filter(k=>k!=='id'&&k!=='user_id');
    if (keys.length===0) return res.status(400).json({ error:'No data' });
    let i=1;
    await pool.query(`UPDATE spare_parts SET ${keys.map(k=>`${k}=$${i++}`).join(',')} WHERE id=$${i++} AND user_id=$${i++}`,[...keys.map(k=>safe[k]),req.params.id,uid]);
    res.json({ ok:true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM spare_parts WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);
    res.json({ ok:true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
