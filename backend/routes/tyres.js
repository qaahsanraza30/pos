const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');
const { requireAuth, requireActive } = require('./auth');

router.use(requireAuth, requireActive);

const getTable = (biz) => ({ tyre_shop: 'tyres', restaurant: 'menu_items', general_store: 'products', pharmacy: 'medicines' }[biz] || 'products');

const getSearchCols = (biz) => ({
  tyre_shop:     ['brand', 'model', 'size', 'barcode'],
  restaurant:    ['name', 'category'],
  general_store: ['name', 'brand', 'category', 'barcode'],
  pharmacy:      ['name', 'generic_name', 'company', 'barcode'],
}[biz] || ['name']);

router.get('/stats/summary', async (req, res) => {
  try {
    const uid = req.user.id;
    const biz = req.user.business_type;
    const table = getTable(biz);
    let total, lowStock = { count: 0 }, outOfStock = { count: 0 };

    if (biz === 'restaurant') {
      total = (await pool.query(`SELECT COUNT(*) as total, 0 as totalstock FROM ${table} WHERE user_id=$1`, [uid])).rows[0];
      outOfStock = (await pool.query(`SELECT COUNT(*) as count FROM ${table} WHERE user_id=$1 AND available=0`, [uid])).rows[0];
    } else {
      total      = (await pool.query(`SELECT COUNT(*) as total, COALESCE(SUM(stock),0) as totalstock FROM ${table} WHERE user_id=$1`, [uid])).rows[0];
      lowStock   = (await pool.query(`SELECT COUNT(*) as count FROM ${table} WHERE user_id=$1 AND stock <= low_stock_threshold AND stock > 0`, [uid])).rows[0];
      outOfStock = (await pool.query(`SELECT COUNT(*) as count FROM ${table} WHERE user_id=$1 AND stock = 0`, [uid])).rows[0];
    }
    res.json({ total: parseInt(total.total), totalStock: parseInt(total.totalstock), lowStock: parseInt(lowStock.count), outOfStock: parseInt(outOfStock.count) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Allowed columns per table (SQL injection prevention)
const ALLOWED_COLS = {
  tyres:      ['brand','model','size','type','car_type','sell_price','cost_price','stock','low_stock_threshold','barcode','description'],
  menu_items: ['name','category','size','type','sell_price','cost','available','description'],
  products:   ['name','brand','category','type','sell_price','cost_price','stock','low_stock_threshold','barcode','description'],
  medicines:  ['name','generic_name','company','category','type','sell_price','cost_price','stock','low_stock_threshold','barcode','description','expiry_date'],
};

const filterKeys = (table, data) => {
  const allowed = ALLOWED_COLS[table] || [];
  return Object.fromEntries(Object.entries(data).filter(([k]) => allowed.includes(k)));
};

const normalizeOut = (biz, row) => {
  // Always expose sell_price as price for frontend
  if (row.sell_price !== undefined) row.price = row.sell_price;
  if (biz === 'restaurant' && row.cost !== undefined) row.cost_price = row.cost;
  return row;
};

const normalizeIn = (biz, data) => {
  // Map price -> sell_price, cost -> cost_price for all business types
  if (data.price !== undefined) { data.sell_price = data.price; delete data.price; }
  if (biz === 'restaurant' && data.cost !== undefined) { /* keep cost as-is for menu_items */ }
  return data;
};

router.get('/', async (req, res) => {
  try {
    const uid = req.user.id;
    const biz = req.user.business_type;
    const table = getTable(biz);
    const { type, category, search } = req.query;
    let query = `SELECT * FROM ${table} WHERE user_id=$1`;
    const params = [uid];
    let idx = 2;

    if (type && type !== 'All') { query += ` AND type = $${idx++}`; params.push(type); }
    if (category && category !== 'All') { query += ` AND category = $${idx++}`; params.push(category); }

    if (search) {
      const cols = getSearchCols(biz);
      query += ' AND (' + cols.map(c => `${c} ILIKE $${idx++}`).join(' OR ') + ')';
      cols.forEach(() => params.push(`%${search}%`));
    }

    query += ' ORDER BY ' + (biz === 'tyre_shop' ? 'brand, model' : 'name');
    const r = await pool.query(query, params);
    res.json(r.rows.map(row => normalizeOut(biz, row)));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const biz = req.user.business_type;
    const table = getTable(biz);
    const r = await pool.query(`SELECT * FROM ${table} WHERE id=$1 AND user_id=$2`, [req.params.id, req.user.id]);
    if (!r.rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(normalizeOut(biz, r.rows[0]));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const uid = req.user.id;
    const biz = req.user.business_type;
    const table = getTable(biz);
    const safe = filterKeys(table, normalizeIn(biz, { ...req.body }));
    safe.user_id = uid;
    const keys = Object.keys(safe).filter(k => safe[k] !== '' && safe[k] !== undefined && safe[k] !== null);
    if (keys.length <= 1) return res.status(400).json({ error: 'No data provided' });

    let i = 1;
    const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => `$${i++}`).join(',')}) RETURNING id`;
    const r = await pool.query(sql, keys.map(k => safe[k]));
    res.status(201).json({ id: r.rows[0].id });
  } catch (e) {
    console.error('[POST /tyres] ERROR:', e.message);
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const uid = req.user.id;
    const biz = req.user.business_type;
    const table = getTable(biz);
    const safe = filterKeys(table, normalizeIn(biz, { ...req.body }));
    const keys = Object.keys(safe).filter(k => k !== 'id' && k !== 'user_id');
    if (keys.length === 0) return res.status(400).json({ error: 'No data provided' });
    let i = 1;
    const sql = `UPDATE ${table} SET ${keys.map(k => `${k}=$${i++}`).join(',')} WHERE id=$${i++} AND user_id=$${i++}`;
    await pool.query(sql, [...keys.map(k => safe[k]), req.params.id, uid]);
    res.json({ message: 'Updated' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const table = getTable(req.user.business_type);
    await pool.query(`DELETE FROM ${table} WHERE id=$1 AND user_id=$2`, [req.params.id, req.user.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
