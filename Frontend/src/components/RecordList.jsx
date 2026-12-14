import { useState } from 'react';
import { api } from '../api';

const fmt = (date) => (date ? new Date(date).toLocaleString() : '-');

// Shows a list of records. Only ACTIVE records can be edited.
export default function RecordList({ heading, records, editable, onChanged }) {
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState({ title: '', content: '' });
    const [error, setError] = useState('');

    const startEdit = (r) => {
        setError('');
        setEditingId(r._id);
        setDraft({ title: r.title, content: r.content });
    };

    const save = async (id) => {
        try {
            await api(`/api/records/${id}`, { method: 'PUT', body: draft });
            setEditingId(null);
            setError('');
        } catch (err) {
            // e.g. 409 when the record was archived in the meantime
            setError(err.message);
        }
        onChanged();
    };

    return (
        <section className="box">
            <h3>{heading} ({records.length})</h3>
            {error && <p className="error">{error}</p>}
            {records.length === 0 && <p>No records.</p>}
            {records.map((r) => (
                <div key={r._id} className="record">
                    {editingId === r._id ? (
                        <>
                            <input value={draft.title}
                                onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                            <textarea rows={3} value={draft.content}
                                onChange={(e) => setDraft({ ...draft, content: e.target.value })} />
                            <div>
                                <button onClick={() => save(r._id)}>Save</button>{' '}
                                <button onClick={() => setEditingId(null)}>Cancel</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <strong>{r.title}</strong> <span className="tag">{r.category}</span>
                            <p>{r.content}</p>
                            <small>
                                Created: {fmt(r.createdAt)} | Expires: {fmt(r.expiresAt)}
                                {r.status === 'ARCHIVED' && <> | Archived: {fmt(r.archivedAt)}</>}
                            </small>
                            {editable && (
                                <div><button onClick={() => startEdit(r)}>Edit</button></div>
                            )}
                            {!editable && <div><small>Read-only (archived)</small></div>}
                        </>
                    )}
                </div>
            ))}
        </section>
    );
}
