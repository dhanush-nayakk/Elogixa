import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Field from '../components/Field';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import LogoMark from '../components/LogoMark';
import PasswordField from '../components/PasswordField';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';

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
        <main className="min-h-screen grid lg:grid-cols-2 bg-background">
            <div className="flex flex-col px-4 sm:px-10 lg:px-16 py-8">
                <div className="flex items-center justify-between">
                    <Link to="/"><Logo alt="Elogixa home" className="h-14 w-auto" /></Link>
                    <ThemeToggle className="p-3 -mr-3 hover:bg-subtle transition-colors" />
                </div>
                <div className="w-full max-w-md my-auto py-10">
                    <h1 className="display text-4xl sm:text-5xl">{isRegister ? 'Request admin access' : 'Admin log in'}</h1>
                    <p className="mt-4 mb-8 text-lg">
                        {isRegister ? 'An existing admin has to approve your request before you can log in.' : 'Manage jobs, applications and messages.'}
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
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
                        <button type="submit" className="btn-primary w-full disabled:opacity-60 disabled:cursor-wait" disabled={loading}>
                            {loading ? busyLabel : idleLabel}
                        </button>
                    </form>

                    <p className="mt-6">
                        {isRegister ? 'Already approved? ' : 'Need an admin account? '}
                        <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }} className="site-link font-semibold cursor-pointer">
                            {isRegister ? 'Log in' : 'Request access'}
                        </button>
                    </p>
                </div>
            </div>
            <div className="hidden lg:block bg-band-build overflow-hidden" aria-hidden="true">
                <LogoMark colors={['var(--panel)', '#fff', 'var(--green)']} className="w-full h-full" preserveAspectRatio="xMidYMid slice" />
            </div>
        </main>
    );
};

export default Login;
