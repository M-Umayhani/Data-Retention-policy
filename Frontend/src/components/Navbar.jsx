import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar({ title }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="navbar">
            <h2>{title}</h2>
            <div>
                <span>{user.name} ({user.role})</span>
                <button onClick={handleLogout}>Logout</button>
            </div>
        </header>
    );
}
