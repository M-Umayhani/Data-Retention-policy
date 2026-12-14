// Base URL of the backend. Set VITE_API_URL in Frontend/.env (see .env.example)
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Sends a request to the backend and returns the JSON response.
// Adds the JWT (if the user is logged in) as "Authorization: Bearer <token>".
export async function api(path, { method = 'GET', body } = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        // Token expired or invalid: clear it and send the user to the login page
        if (res.status === 401 && token) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        throw new Error(data.message || 'Something went wrong');
    }
    return data;
}
