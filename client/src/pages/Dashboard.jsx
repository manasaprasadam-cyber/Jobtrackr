import { useCallback, useEffect, useState } from 'react';
import api, { getError } from '../api/axios.js';
import StatsBar from '../components/StatsBar.jsx';
import ApplicationCard from '../components/ApplicationCard.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | application object

  // Search type chestunnappudu prati letter ki API call kakunda 300ms wait chestundi
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadStats = useCallback(async () => {
    try {
      const { data } = await api.get('/applications/stats');
      setStats(data);
    } catch (err) {
      setError(getError(err));
    }
  }, []);

  const loadApps = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications', {
        params: {
          status: status || undefined,
          search: debouncedSearch || undefined,
          page,
          limit: 6,
        },
      });
      // Last page lo last item delete ayithe previous page ki velthundi
      if (data.items.length === 0 && page > 1) {
        setPage(page - 1);
        return;
      }
      setItems(data.items);
      setPages(data.pages || 1);
      setError('');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, [status, debouncedSearch, page]);

  useEffect(() => { loadApps(); }, [loadApps]);
  useEffect(() => { loadStats(); }, [loadStats]);

  const refresh = () => {
    loadApps();
    loadStats();
  };

  const handleSave = async (values) => {
    if (editing && editing._id) {
      await api.put(`/applications/${editing._id}`, values);
    } else {
      await api.post('/applications', values);
    }
    setEditing(null);
    refresh();
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Delete application at ${app.company}?`)) return;
    try {
      await api.delete(`/applications/${app._id}`);
      refresh();
    } catch (err) {
      setError(getError(err));
    }
  };

  const handleStatusChange = async (app, newStatus) => {
    try {
      await api.put(`/applications/${app._id}`, { status: newStatus });
      refresh();
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <div>
      <StatsBar stats={stats} />

      <div className="toolbar">
        <input
          placeholder="Search company or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="btn" onClick={() => setEditing('new')}>+ Add Application</button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      {!loading && items.length === 0 && (
        <p className="muted empty">No applications found. Click "Add Application" to start.</p>
      )}

      <div className="grid">
        {items.map((app) => (
          <ApplicationCard
            key={app._id}
            app={app}
            onEdit={setEditing}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>

      {pages > 1 && (
        <div className="pagination">
          <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Prev
          </button>
          <span className="muted">Page {page} of {pages}</span>
          <button className="btn btn-outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}

      {editing && (
        <ApplicationForm
          initial={editing === 'new' ? null : editing}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}
