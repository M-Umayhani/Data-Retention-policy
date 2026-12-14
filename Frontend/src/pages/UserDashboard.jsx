import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Navbar from '../components/Navbar';
import RecordForm from '../components/RecordForm';
import RecordList from '../components/RecordList';

export default function UserDashboard() {
    const [policies, setPolicies] = useState([]);
    const [active, setActive] = useState([]);
    const [archived, setArchived] = useState([]);
    const [error, setError] = useState('');

    // Loads everything from the backend, so the screen always matches the database
    const load = useCallback(async () => {
        try {
            const [p, a, r] = await Promise.all([
                api('/api/policies'),
                api('/api/records?status=ACTIVE'),
                api('/api/records?status=ARCHIVED'),
            ]);
            setPolicies(p);
            setActive(a);
            setArchived(r);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <>
            <Navbar title="User Dashboard" />
            <main className="page">
                {error && <p className="error">{error}</p>}
                <RecordForm policies={policies} onCreated={load} />
                <RecordList heading="Active records" records={active} editable onChanged={load} />
                <RecordList heading="Archived records" records={archived} onChanged={load} />
            </main>
        </>
    );
}
