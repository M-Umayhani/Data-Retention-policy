import { useState } from 'react';
import { api } from '../api';

// Lists all policies. The admin can change the days of a policy.
// A change affects only records created after it (old records keep their own deadline).
export default function PolicyList({ policies, onChanged }) {
    const [editingId, setEditingId] = useState(null);
    const [days, setDays] = useState('');
    const [error, setError] = useState('');

    const startEdit = (p) => {
        setError('');
        setEditingId(p._id);
        setDays(String(p.retentionDays));
    };

    const save = async (id) => {
        try {
            await api(`/api/policies/${id}`, {
                method: 'PUT',
                body: { retentionDays: Number(days) },
            });
            setEditingId(null);
            setError('');
            onChanged();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <section className="box">
            <h3>Retention policies ({policies.length})</h3>
            {error && <p className="error">{error}</p>}
            {policies.length === 0 && <p>No policies yet.</p>}
            {policies.map((p) => (
                <div key={p._id} className="record">
                    <strong>{p.category}</strong>
                    {editingId === p._id ? (
                        <div>
                            <input type="number" min="1" max="3650" value={days}
                                onChange={(e) => setDays(e.target.value)} />{' '}
                            <button onClick={() => save(p._id)}>Save</button>{' '}
                            <button onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                    ) : (
                        <div>
                            {p.retentionDays} days{' '}
                            <button onClick={() => startEdit(p)}>Edit</button>
                        </div>
                    )}
                </div>
            ))}
        </section>
    );
}
