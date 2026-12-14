import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { homeFor } from '../components/ProtectedRoute';

export default function Register() {
    const { user, register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', adminSecret: '' });
    const [isAdmin, setIsAdmin] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (user) return <Navigate to={homeFor(user.role)} replace />;

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const payload = { name: form.name, email: form.email, password: form.password };
            if (isAdmin) payload.adminSecret = form.adminSecret;
            await register(payload);
            navigate('/login');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <h1>Register</h1>
            <form onSubmit={handleSubmit}>
                <input placeholder="Name" value={form.name} onChange={update('name')} required />
                <input type="email" placeholder="Email" value={form.email}
                    onChange={update('email')} required />
                <input type="password" placeholder="Password (min 6 characters)"
                    value={form.password} onChange={update('password')} required />
                <label>
                    <input type="checkbox" checked={isAdmin}
                        onChange={(e) => setIsAdmin(e.target.checked)} />
                    {' '}Register as admin
                </label>
                {isAdmin && (
                    <input type="password" placeholder="Admin secret" value={form.adminSecret}
                        onChange={update('adminSecret')} required />
                )}
                {error && <p className="error">{error}</p>}
                <button type="submit" disabled={loading}>
                    {loading ? 'Creating account...' : 'Register'}
                </button>
            </form>
            <p>Already have an account? <Link to="/login">Login</Link></p>
        </div>
    );
}
