import { useEffect, useState } from 'react';
import { checkupsAPI } from '../api';
import { MdAdd, MdDelete, MdEdit, MdMedicalServices, MdPerson, MdAttachMoney, MdClose, MdSearch } from 'react-icons/md';
import { FaStethoscope } from 'react-icons/fa';
import toast from 'react-hot-toast';

const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const getCur = () => localStorage.getItem('inv_currency') || 'Rs.';

const PAYMENT_METHODS = ['Cash', 'Card', 'Bank Transfer'];

export default function Checkups({ user }) {
  const [tab, setTab] = useState('records'); // 'records' | 'types'
  const [types, setTypes] = useState([]);
  const [checkups, setCheckups] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [cur, setCur] = useState(getCur);
  const PAGE_SIZE = 15;

  // Modals
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [editType, setEditType] = useState(null);
  const [typeForm, setTypeForm] = useState({ name: '', fee: '', description: '' });

  const [showCheckupModal, setShowCheckupModal] = useState(false);
  const [checkupForm, setCheckupForm] = useState({ patient_name: '', checkup_type_id: '', fee: '', notes: '', payment_method: 'Cash' });

  const [busy, setBusy] = useState(false);

  useEffect(() => { setCur(getCur()); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [t, c, s] = await Promise.all([
        checkupsAPI.getTypes(),
        checkupsAPI.getAll({ page, limit: PAGE_SIZE }),
        checkupsAPI.getSummary(),
      ]);
      setTypes(t.data);
      setCheckups(c.data.checkups || []);
      setTotal(c.data.total || 0);
      setStats(s.data);
    } catch (e) { toast.error('Failed to load'); }
    setLoading(false);
  };

  useEffect(() => { loadAll(); }, [page]);

  // Type CRUD
  const openAddType = () => { setEditType(null); setTypeForm({ name: '', fee: '', description: '' }); setShowTypeModal(true); };
  const openEditType = (t) => { setEditType(t); setTypeForm({ name: t.name, fee: t.fee, description: t.description || '' }); setShowTypeModal(true); };

  const saveType = async () => {
    if (!typeForm.name || !typeForm.fee) return toast.error('Name and fee required');
    setBusy(true);
    try {
      if (editType) { await checkupsAPI.updateType(editType.id, typeForm); toast.success('Updated'); }
      else { await checkupsAPI.createType(typeForm); toast.success('Added'); }
      setShowTypeModal(false);
      loadAll();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
    setBusy(false);
  };

  const deleteType = async (id) => {
    if (!confirm('Delete this checkup type?')) return;
    try { await checkupsAPI.deleteType(id); toast.success('Deleted'); loadAll(); }
    catch { toast.error('Failed'); }
  };

  // Checkup CRUD
  const openAddCheckup = () => {
    setCheckupForm({ patient_name: '', checkup_type_id: '', fee: '', notes: '', payment_method: 'Cash' });
    setShowCheckupModal(true);
  };

  const onTypeSelect = (typeId) => {
    const t = types.find(t => String(t.id) === String(typeId));
    setCheckupForm(f => ({ ...f, checkup_type_id: typeId, fee: t ? t.fee : f.fee }));
  };

  const saveCheckup = async () => {
    if (!checkupForm.patient_name || !checkupForm.fee) return toast.error('Patient name and fee required');
    setBusy(true);
    try {
      await checkupsAPI.create(checkupForm);
      toast.success('Checkup recorded');
      setShowCheckupModal(false);
      loadAll();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
    setBusy(false);
  };

  const deleteCheckup = async (id) => {
    if (!confirm('Delete this checkup record?')) return;
    try { await checkupsAPI.delete(id); toast.success('Deleted'); loadAll(); }
    catch { toast.error('Failed'); }
  };

  const filtered = checkups.filter(c =>
    !search || c.patient_name.toLowerCase().includes(search.toLowerCase()) ||
    (c.checkup_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FaStethoscope style={{ color: 'var(--orange)', fontSize: 22 }} /> Checkups
          </h1>
          <p>Manage checkup services and patient records</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => { setTab('types'); }}>
            <MdMedicalServices /> Manage Types
          </button>
          <button className="btn btn-primary" onClick={openAddCheckup}>
            <MdAdd /> New Checkup
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: "Today's Checkups", value: stats.todayCount, color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' },
            { label: "Today's Revenue", value: `${cur}${fmt(stats.todayRevenue)}`, color: '#f97316', bg: '#fff7ed', border: '#fed7aa' },
            { label: 'Total Checkups', value: stats.total, color: '#10b981', bg: '#f0fdf4', border: '#bbf7d0' },
            { label: 'Total Revenue', value: `${cur}${fmt(stats.totalRevenue)}`, color: '#8b5cf6', bg: '#f5f3ff', border: '#ddd6fe' },
            { label: 'Checkup Types', value: stats.typesCount, color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
          ].map(s => (
            <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 8, padding: '16px 18px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: s.color, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#1a1d23', letterSpacing: '-0.5px' }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="filter-tabs mb-4">
        <button className={`filter-tab ${tab === 'records' ? 'active' : ''}`} onClick={() => setTab('records')}>Patient Records</button>
        <button className={`filter-tab ${tab === 'types' ? 'active' : ''}`} onClick={() => setTab('types')}>Checkup Types</button>
      </div>

      {/* Checkup Types Tab */}
      {tab === 'types' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Checkup Types & Fees</span>
            <button className="btn btn-primary btn-sm" onClick={openAddType}><MdAdd /> Add Type</button>
          </div>
          {types.length === 0 ? (
            <div className="empty-state"><MdMedicalServices /><p>No checkup types yet. Add your first one!</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>#</th><th>Checkup Name</th><th>Fee</th><th>Description</th><th>Actions</th></tr></thead>
                <tbody>
                  {types.map((t, i) => (
                    <tr key={t.id}>
                      <td style={{ color: 'var(--gray-400)', fontWeight: 600 }}>{i + 1}</td>
                      <td style={{ fontWeight: 700 }}>{t.name}</td>
                      <td style={{ fontWeight: 800, color: 'var(--orange)' }}>{cur}{fmt(t.fee)}</td>
                      <td style={{ color: 'var(--gray-500)', fontSize: 12.5 }}>{t.description || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEditType(t)}><MdEdit /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteType(t.id)}><MdDelete /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Records Tab */}
      {tab === 'records' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Patient Records</span>
            <div className="search-wrap" style={{ width: 220 }}>
              <MdSearch />
              <input placeholder="Search patient..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {loading ? <div className="spinner" /> : filtered.length === 0 ? (
            <div className="empty-state"><MdPerson /><p>No checkup records yet</p></div>
          ) : (
            <>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Patient</th><th>Checkup Type</th><th>Fee</th><th>Payment</th><th>Notes</th><th>Date</th><th></th></tr></thead>
                  <tbody>
                    {filtered.map((c, i) => (
                      <tr key={c.id}>
                        <td style={{ color: 'var(--gray-400)', fontWeight: 600 }}>{page * PAGE_SIZE + i + 1}</td>
                        <td style={{ fontWeight: 700 }}>{c.patient_name}</td>
                        <td><span className="badge badge-info">{c.checkup_name || 'Custom'}</span></td>
                        <td style={{ fontWeight: 800, color: 'var(--orange)' }}>{cur}{fmt(c.fee)}</td>
                        <td><span className="badge badge-secondary">{c.payment_method}</span></td>
                        <td style={{ color: 'var(--gray-500)', fontSize: 12.5 }}>{c.notes || '—'}</td>
                        <td style={{ color: 'var(--gray-500)', fontSize: 12 }}>{new Date(c.created_at).toLocaleDateString()}</td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => deleteCheckup(c.id)}><MdDelete /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--gray-100)' }}>
                  <span style={{ fontSize: 12, color: 'var(--gray-400)' }}>{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</button>
                    <button className="btn btn-secondary btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Add/Edit Type Modal */}
      {showTypeModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editType ? 'Edit Checkup Type' : 'Add Checkup Type'}</h2>
              <button className="modal-close" onClick={() => setShowTypeModal(false)}><MdClose /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Checkup Name *</label>
                <input className="form-control" placeholder="e.g. Blood Test, ECG, X-Ray" value={typeForm.name} onChange={e => setTypeForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Fee *</label>
                <input className="form-control" type="number" placeholder="0.00" value={typeForm.fee} onChange={e => setTypeForm(f => ({ ...f, fee: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <input className="form-control" placeholder="Brief description..." value={typeForm.description} onChange={e => setTypeForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowTypeModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveType} disabled={busy}>{editType ? 'Update' : 'Add Type'}</button>
            </div>
          </div>
        </div>
      )}

      {/* New Checkup Modal */}
      {showCheckupModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>New Checkup</h2>
              <button className="modal-close" onClick={() => setShowCheckupModal(false)}><MdClose /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Patient Name *</label>
                <input className="form-control" placeholder="Patient name" value={checkupForm.patient_name} onChange={e => setCheckupForm(f => ({ ...f, patient_name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Checkup Type</label>
                <select className="form-control" value={checkupForm.checkup_type_id} onChange={e => onTypeSelect(e.target.value)}>
                  <option value="">-- Select Type (Optional) --</option>
                  {types.map(t => <option key={t.id} value={t.id}>{t.name} — {getCur()}{fmt(t.fee)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Fee *</label>
                <input className="form-control" type="number" placeholder="0.00" value={checkupForm.fee} onChange={e => setCheckupForm(f => ({ ...f, fee: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select className="form-control" value={checkupForm.payment_method} onChange={e => setCheckupForm(f => ({ ...f, payment_method: e.target.value }))}>
                  {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notes (Optional)</label>
                <input className="form-control" placeholder="Any notes..." value={checkupForm.notes} onChange={e => setCheckupForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowCheckupModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveCheckup} disabled={busy}>Record Checkup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
