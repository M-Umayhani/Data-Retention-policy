import { useState } from 'react';
import { api } from '../api';

// Form to create a record. The category list comes from the admin's policies.
export default function RecordForm({ policies, onCreated }) {
    const [form, setForm] = useState({ title: '', content: '', category: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await api('/api/records', { method: 'POST', body: form });
            setForm({ title: '', content: '', category: '' });
            onCreated();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="box">
            <h3>Create record</h3>
            <input placeholder="Title" value={form.title} onChange={update('title')} required />
            <textarea placeholder="Content" value={form.content}
                onChange={update('content')} rows={3} required />
            <select value={form.category} onChange={update('category')} required>
                <option value="">Select category</option>
                {policies.map((p) => (
                    <option key={p._id} value={p.category}>
                        {p.category} ({p.retentionDays} days)
                    </option>
                ))}
            </select>
            {policies.length === 0 && (
                <p className="error">No retention policies yet. Ask an admin to create one.</p>
            )}
            {error && <p className="error">{error}</p>}
            <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Create'}
            </button>
        </form>
    );
}
