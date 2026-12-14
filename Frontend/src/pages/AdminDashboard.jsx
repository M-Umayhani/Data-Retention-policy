import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Navbar from '../components/Navbar';
import PolicyForm from '../components/PolicyForm';
import PolicyList from '../components/PolicyList';
import AdminReports from '../components/AdminReports';

export default function AdminDashboard() {
    const [policies, setPolicies] = useState([]);
    const [error, setError] = useState('');

    const loadPolicies = useCallback(async () => {
        try {
            setPolicies(await api('/api/policies'));
            setError('');
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useEffect(() => {
        loadPolicies();
    }, [loadPolicies]);

    return (
        <>
            <Navbar title="Admin Dashboard" />
            <main className="page">
                {error && <p className="error">{error}</p>}
                <PolicyForm onCreated={loadPolicies} />
                <PolicyList policies={policies} onChanged={loadPolicies} />
                <AdminReports />
            </main>
        </>
    );
}
