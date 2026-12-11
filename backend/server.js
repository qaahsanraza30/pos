const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// ── Auth & Admin ──────────────────────────────────────────────────────────────
app.use('/api/auth',  require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));

// ── Shared routes (all business types) ───────────────────────────────────────
app.use('/api/customers',  require('./routes/customers'));
app.use('/api/suppliers',  require('./routes/suppliers'));

// ── Tyre Shop ─────────────────────────────────────────────────────────────────
app.use('/api/tyres',       require('./routes/tyre_shop/inventory'));
app.use('/api/spare-parts', require('./routes/tyre_shop/spare_parts'));
app.use('/api/sales',       require('./routes/tyre_shop/sales'));
app.use('/api/reports',     require('./routes/tyre_shop/reports'));

// ── Restaurant ────────────────────────────────────────────────────────────────
app.use('/api/tyres',   require('./routes/restaurant/inventory'));
app.use('/api/sales',   require('./routes/restaurant/sales'));
app.use('/api/reports', require('./routes/restaurant/reports'));

// ── General Store ─────────────────────────────────────────────────────────────
app.use('/api/tyres',   require('./routes/general_store/inventory'));
app.use('/api/sales',   require('./routes/general_store/sales'));
app.use('/api/reports', require('./routes/general_store/reports'));

// ── Pharmacy ──────────────────────────────────────────────────────────────────
app.use('/api/tyres',    require('./routes/pharmacy/inventory'));
app.use('/api/sales',    require('./routes/pharmacy/sales'));
app.use('/api/reports',  require('./routes/pharmacy/reports'));
app.use('/api/checkups', require('./routes/checkups'));

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'POS Platform API running', db: 'postgresql' }));

// ── Frontend ──────────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html')));

app.listen(PORT, '0.0.0.0', () => console.log(`POS Platform server running on port ${PORT}`));
