import { useState } from 'react';
import { api } from '../api';

// Admin form to create a retention policy (category + number of days)
export default function PolicyForm({ onCreated }) {
    const [category, setCategory] = useState('');
    const [retentionDays, setRetentionDays] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await api('/api/policies', {
                method: 'POST',
                body: { category, retentionDays: Number(retentionDays) },
            });
            setCategory('');
            setRetentionDays('');
            onCreated();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="box">
            <h3>Create retention policy</h3>
            <input placeholder="Category (e.g. FINANCE)" value={category}
                onChange={(e) => setCategory(e.target.value)} required />
            <input type="number" min="1" max="3650" placeholder="Retention days (e.g. 30)"
                value={retentionDays} onChange={(e) => setRetentionDays(e.target.value)} required />
            {error && <p className="error">{error}</p>}
            <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Create policy'}
            </button>
        </form>
    );
}
