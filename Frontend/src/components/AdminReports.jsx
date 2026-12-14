import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

const fmt = (date) => (date ? new Date(date).toLocaleString() : '-');

const TABS = [
    { key: 'active', label: 'Active' },
    { key: 'archived', label: 'Archived' },
    { key: 'expiring', label: 'Nearing expiry' },
];

// Admin retention reports: summary counts + a table of records for each tab
export default function AdminReports() {
    const [summary, setSummary] = useState(null);
    const [tab, setTab] = useState('active');
    const [days, setDays] = useState(3);
    const [records, setRecords] = useState([]);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const path = tab === 'expiring' ? `/api/reports/expiring?days=${days}` : `/api/reports/${tab}`;
            const [s, list] = await Promise.all([api('/api/reports/summary'), api(path)]);
            setSummary(s);
            setRecords(list);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    }, [tab, days]);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <section className="box">
            <h3>Retention reports</h3>
            {summary && (
                <div className="stats">
                    <div><b>{summary.active}</b><span>Active</span></div>
                    <div><b>{summary.archived}</b><span>Archived</span></div>
                    <div><b>{summary.expiringSoon}</b><span>Expiring in 3 days</span></div>
                </div>
            )}

            <div className="tabs">
                {TABS.map((t) => (
                    <button key={t.key} className={tab === t.key ? 'on' : ''} onClick={() => setTab(t.key)}>
                        {t.label}
                    </button>
                ))}
                <button onClick={load}>Refresh</button>
            </div>

            {tab === 'expiring' && (
                <label>
                    Expiring within{' '}
                    <input type="number" min="1" max="365" value={days} style={{ width: 70 }}
                        onChange={(e) => setDays(e.target.value)} /> days
                </label>
            )}

            {error && <p className="error">{error}</p>}
            {records.length === 0 && !error && <p>No records.</p>}

            {records.length > 0 && (
                <table>
                    <thead>
                        <tr>
                            <th>Title</th><th>Category</th><th>Owner</th>
                            <th>Created</th><th>Expires</th>
                            {tab === 'archived' && <th>Archived</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((r) => (
                            <tr key={r._id}>
                                <td>{r.title}</td>
                                <td>{r.category}</td>
                                <td>{r.createdBy ? `${r.createdBy.name} (${r.createdBy.email})` : '-'}</td>
                                <td>{fmt(r.createdAt)}</td>
                                <td>{fmt(r.expiresAt)}</td>
                                {tab === 'archived' && <td>{fmt(r.archivedAt)}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}
