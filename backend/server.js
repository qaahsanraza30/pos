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
app.use('/api/customers', require('./routes/customers'));
app.use('/api/suppliers', require('./routes/suppliers'));
app.use('/api/checkups',  require('./routes/checkups'));

// ── Business-type router middleware ──────────────────────────────────────────
// Routes are selected based on the authenticated user's business_type
const { requireAuth } = require('./routes/auth');

const bizRouter = (routeMap) => (req, res, next) => {
  requireAuth(req, res, () => {
    const biz = req.user?.business_type;
    const handler = routeMap[biz];
    if (handler) return handler(req, res, next);
    res.status(403).json({ error: `Unsupported business type: ${biz}` });
  });
};

// ── Inventory routes (/api/tyres) ─────────────────────────────────────────────
app.use('/api/tyres', bizRouter({
  tyre_shop:     require('./routes/tyre_shop/inventory'),
  restaurant:    require('./routes/restaurant/inventory'),
  general_store: require('./routes/general_store/inventory'),
  pharmacy:      require('./routes/pharmacy/inventory'),
}));

// ── Spare Parts (/api/spare-parts) — tyre_shop only ──────────────────────────
app.use('/api/spare-parts', require('./routes/tyre_shop/spare_parts'));

// ── Sales routes (/api/sales) ─────────────────────────────────────────────────
app.use('/api/sales', bizRouter({
  tyre_shop:     require('./routes/tyre_shop/sales'),
  restaurant:    require('./routes/restaurant/sales'),
  general_store: require('./routes/general_store/sales'),
  pharmacy:      require('./routes/pharmacy/sales'),
}));

// ── Reports routes (/api/reports) ─────────────────────────────────────────────
app.use('/api/reports', bizRouter({
  tyre_shop:     require('./routes/tyre_shop/reports'),
  restaurant:    require('./routes/restaurant/reports'),
  general_store: require('./routes/general_store/reports'),
  pharmacy:      require('./routes/pharmacy/reports'),
}));

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'POS Platform API running', db: 'postgresql' }));

// ── Frontend ──────────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html')));

app.listen(PORT, '0.0.0.0', () => console.log(`POS Platform server running on port ${PORT}`));
