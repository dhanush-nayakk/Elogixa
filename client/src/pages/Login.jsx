import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Field from '../components/Field';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import PasswordField from '../components/PasswordField';
import LogoMark from '../components/LogoMark';
import { CONTACT } from '../data/site';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';

// Outlines of the logo's top triangle, each one larger than the last.
const OUTLINES = [1, 1.45, 1.9, 2.35, 2.8, 3.25];

const Login = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const token = searchParams.get('token');
        if (token) {
            localStorage.setItem('adminToken', token);
            navigate('/admin/dashboard', { replace: true });
        }
    }, [navigate, searchParams]);

    const clearForm = () => {
        setUsername('');
        setEmail('');
        setPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const endpoint = isRegister ? `${API_BASE_URL}/api/auth/register` : `${API_BASE_URL}/api/auth/login`;
            const payload = isRegister ? { username, password, email, role: 'admin' } : { email, password };

            const { data } = await axios.post(endpoint, payload);

            clearForm();
            if (isRegister) {
                setIsRegister(false);
                toast.success(data.message || 'Request sent. You can log in once an admin approves it.');
            } else {
                localStorage.setItem('adminToken', data.token);
                navigate('/admin/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'We couldn’t reach the server. Check your connection and try again.');
        } finally {
            setLoading(false);
        }
    };

    const idleLabel = isRegister ? 'Request access' : 'Log in';
    const busyLabel = isRegister ? 'Sending request…' : 'Logging in…';

    return (
        <main className="min-h-screen grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] bg-background">
            <aside className="login-aside">
                <svg viewBox="0 0 800 800" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
                    {OUTLINES.map((scale) => (
                        <polygon
                            key={scale}
                            className="login-outline"
                            points="-93,-165 222,-20 -58,185"
                            transform={`translate(${650 - scale * 60} ${230 + scale * 60}) scale(${scale})`}
                        />
                    ))}
                </svg>
                <div className="relative my-auto py-10">
                    <LogoMark colors={['var(--login-ink)', 'var(--accent)', 'var(--green)']} className="h-24 xl:h-28 w-auto" />
                    <p className="display mt-10 text-6xl xl:text-7xl">Hello, <br />Elogixa team</p>
                    <p className="mt-8 max-w-[34ch] text-xl leading-relaxed">Review applications, answer enquiries and post jobs, all in one place.</p>
                </div>
                <p className="relative opacity-90">&copy; {new Date().getFullYear()} {CONTACT.company}</p>
            </aside>
            <div className="flex flex-col px-4 sm:px-10 xl:px-16 py-8">
                <div className="w-full max-w-md mx-auto flex items-center justify-between">
                    <Link to="/"><Logo alt="Elogixa home" className="h-14 w-auto -ml-2.5" /></Link>
                    <ThemeToggle className="p-3 -mr-3 hover:bg-subtle transition-colors" />
                </div>
                <div className="w-full max-w-md m-auto py-10">
                    <h1 className="display text-4xl">{isRegister ? 'Request admin access' : 'Welcome back'}</h1>
                    <p className="mt-4 mb-8">
                        {isRegister ? 'An existing admin has to approve your request before you can log in. Already approved? ' : 'Need an admin account? '}
                        <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }} className="site-link font-semibold cursor-pointer">
                            {isRegister ? 'Log in' : 'Request access'}
                        </button>
                    </p>

                    <form onSubmit={handleSubmit} className="login-form space-y-6">
                        {isRegister && (
                            <Field id="admin-username" label="Username">
                                <input id="admin-username" type="text" autoComplete="username" className="site-field" value={username} onChange={(e) => setUsername(e.target.value)} required />
                            </Field>
                        )}
                        <Field id="admin-email" label="Email address">
                            <input id="admin-email" type="email" autoComplete="email" className="site-field" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </Field>
                        <PasswordField
                            id="admin-password"
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        {error && <p role="alert" className="site-error">{error}</p>}
                        <button type="submit" className="btn-primary w-full min-h-[3.125rem] mt-2 disabled:opacity-60 disabled:cursor-wait" disabled={loading}>
                            {loading ? busyLabel : idleLabel}
                        </button>
                    </form>
                </div>
            </div>
        </main>
    );
};

export default Login;
