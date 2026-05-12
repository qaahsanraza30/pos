const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');
const { requireAuth, requireActive } = require('./auth');

router.use(requireAuth, requireActive);

// Only pharmacy users
router.use((req, res, next) => {
  if (req.user.business_type !== 'pharmacy') return res.status(403).json({ error: 'Pharmacy only' });
  next();
});

// ── CHECKUP TYPES (services list) ────────────────────────────────────────────
router.get('/types', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM checkup_types WHERE user_id=$1 ORDER BY name', [req.user.id]);
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/types', async (req, res) => {
  try {
    const { name, fee, description } = req.body;
    if (!name || !fee) return res.status(400).json({ error: 'Name and fee required' });
    const r = await pool.query(
      'INSERT INTO checkup_types (user_id,name,fee,description) VALUES ($1,$2,$3,$4) RETURNING *',
      [req.user.id, name, fee, description || null]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/types/:id', async (req, res) => {
  try {
    const { name, fee, description } = req.body;
    await pool.query(
      'UPDATE checkup_types SET name=$1,fee=$2,description=$3 WHERE id=$4 AND user_id=$5',
      [name, fee, description || null, req.params.id, req.user.id]
    );
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/types/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM checkup_types WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── CHECKUP RECORDS ───────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const uid = req.user.id;
    const { date, page = 0, limit = 20 } = req.query;
    const limitNum = Math.max(1, parseInt(limit) || 20);
    const offset = Math.max(0, parseInt(page) || 0) * limitNum;
    let where = 'WHERE c.user_id=$1'; const p = [uid]; let idx = 2;
    if (date) { where += ` AND c.created_at::date=$${idx++}`; p.push(date); }
    const total = (await pool.query(`SELECT COUNT(*) as cnt FROM checkups c ${where}`, p)).rows[0];
    const rows = (await pool.query(
      `SELECT c.*, ct.name as checkup_name, ct.fee as checkup_fee
       FROM checkups c LEFT JOIN checkup_types ct ON c.checkup_type_id=ct.id
       ${where} ORDER BY c.id DESC LIMIT $${idx++} OFFSET $${idx++}`,
      [...p, limitNum, offset]
    )).rows;
    res.json({ checkups: rows, total: parseInt(total.cnt) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const uid = req.user.id;
    const { patient_name, checkup_type_id, fee, notes, payment_method } = req.body;
    if (!patient_name || !fee) return res.status(400).json({ error: 'Patient name and fee required' });
    const r = await pool.query(
      `INSERT INTO checkups (user_id,patient_name,checkup_type_id,fee,notes,payment_method)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [uid, patient_name, checkup_type_id || null, fee, notes || null, payment_method || 'Cash']
    );
    res.status(201).json({ id: r.rows[0].id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM checkups WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── STATS ─────────────────────────────────────────────────────────────────────
router.get('/stats/summary', async (req, res) => {
  try {
    const uid = req.user.id;
    const today = new Date().toISOString().split('T')[0];
    const total     = (await pool.query('SELECT COUNT(*) as c, COALESCE(SUM(fee),0) as rev FROM checkups WHERE user_id=$1', [uid])).rows[0];
    const todayData = (await pool.query('SELECT COUNT(*) as c, COALESCE(SUM(fee),0) as rev FROM checkups WHERE user_id=$1 AND created_at::date=$2', [uid, today])).rows[0];
    const types     = (await pool.query('SELECT COUNT(*) as c FROM checkup_types WHERE user_id=$1', [uid])).rows[0];
    res.json({
      total: parseInt(total.c), totalRevenue: parseFloat(total.rev),
      todayCount: parseInt(todayData.c), todayRevenue: parseFloat(todayData.rev),
      typesCount: parseInt(types.c),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
