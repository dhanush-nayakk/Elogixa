import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import Dialog from './Dialog';
import Field from './Field';
import PasswordField from './PasswordField';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';


const AuthModal = ({ isOpen, onClose, onUserAuthenticated }) => {
    const navigate = useNavigate();
    const [roleTab, setRoleTab] = useState('user'); // 'user' or 'admin'
    const [mode, setMode] = useState('login');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const resetForm = () => {
        setUsername('');
        setEmail('');
        setPassword('');
        setError('');
        setRoleTab('user');
        setMode('login');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const normalizeAuthUser = (data) => ({
        id: data._id,
        username: data.username,
        email: data.email,
        role: data.role || 'user',
        token: data.token,
    });

    const redirectToAdminLogin = () => {
        handleClose();
        navigate('/admin/login');
    };

    const redirectToAdminDashboard = (token) => {
        localStorage.setItem('adminToken', token);
        handleClose();
        navigate('/admin/dashboard');
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setLoading(true);
            const { data } = await axios.post(`${API_BASE_URL}/api/auth/google`, {
                token: credentialResponse.credential, // the JWT from Google
            });

            if (data.role === 'admin') {
                redirectToAdminDashboard(data.token);
                return;
            }

            const authUser = normalizeAuthUser(data);

            localStorage.setItem('elogixaUser', JSON.stringify(authUser));
            onUserAuthenticated(authUser);
            toast.success(`Welcome back, ${data.username || 'User'}!`);
            handleClose();
        } catch (err) {
            console.error('Google Auth Error:', err);
            setError(err.response?.data?.message || 'Google Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError('Google sign-in didn’t finish. Try again, or use your email and password.');
    };

    const switchTo = (nextRole, nextMode) => {
        setRoleTab(nextRole);
        setMode(nextMode);
        setError('');
    };

    const isAdmin = roleTab === 'admin';
    const isSignup = mode === 'signup';
    const title = isAdmin ? 'Admin log in' : isSignup ? 'Create account' : 'Log in';
    const submitLabel = isSignup ? 'Create account' : 'Log in';
    const busyLabel = isSignup ? 'Creating account…' : 'Logging in…';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (mode === 'signup') {
                const { data } = await axios.post(`${API_BASE_URL}/api/auth/register`, {
                    username,
                    email,
                    password,
                    role: roleTab,
                });

                if (roleTab === 'admin') {
                    toast.success(data.message || 'Admin registration submitted for approval.');
                    handleClose();
                    redirectToAdminLogin();
                    return;
                }

                const authUser = normalizeAuthUser(data);
                localStorage.setItem('elogixaUser', JSON.stringify(authUser));
                onUserAuthenticated(authUser);
                toast.success('Account created successfully!');
                handleClose();
                return;
            }

            const { data } = await axios.post(`${API_BASE_URL}/api/auth/login`, {
                email,
                password,
            });

            if (roleTab === 'admin' && data.role !== 'admin') {
                setError('Authorization failed. Admin credentials required.');
                setLoading(false);
                return;
            }

            if (data.role === 'admin') {
                redirectToAdminDashboard(data.token);
                return;
            }

            const authUser = normalizeAuthUser(data);
            localStorage.setItem('elogixaUser', JSON.stringify(authUser));
            onUserAuthenticated(authUser);
            toast.success(`Welcome back, ${data.username || 'User'}!`);
            handleClose();
        } catch (err) {
            const message = err.response?.data?.message || 'Authentication failed';
            setError(mode === 'login' && message === 'Invalid username or password'
                ? 'Invalid credentials. Please verify your details or sign up.'
                : message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog title={title} onClose={handleClose} closeOnBackdrop>
            <form onSubmit={handleSubmit} className="space-y-5">
                {isSignup && (
                    <Field id="auth-username" label="Username">
                        <input
                            id="auth-username"
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="site-field"
                            disabled={loading}
                            required
                        />
                    </Field>
                )}
                <Field id="auth-email" label="Email address">
                    <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="site-field"
                        disabled={loading}
                        required
                    />
                </Field>
                <PasswordField
                    id="auth-password"
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                />

                {error && <p role="alert" className="site-error">{error}</p>}

                <button type="submit" className="btn-primary w-full disabled:opacity-60 disabled:cursor-wait" disabled={loading}>
                    {loading ? busyLabel : submitLabel}
                </button>
            </form>

            {!isAdmin && (
                <div className={`mt-5 flex justify-center min-h-11 ${loading ? 'invisible' : ''}`}>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleError}
                        useOneTap={false}
                        theme="outline"
                        shape="rectangular"
                        size="large"
                        text="continue_with"
                    />
                </div>
            )}

            <div className="mt-6 space-y-3">
                {isAdmin ? (
                    <>
                        <p>Need an admin account? <button type="button" onClick={redirectToAdminLogin} className="site-link font-semibold cursor-pointer">Request one</button></p>
                        <p>Not an admin? <button type="button" onClick={() => switchTo('user', 'login')} className="site-link font-semibold cursor-pointer">Log in as a user</button></p>
                    </>
                ) : (
                    <>
                        <p>
                            {isSignup ? 'Already have an account? ' : 'New to Elogixa? '}
                            <button type="button" onClick={() => switchTo('user', isSignup ? 'login' : 'signup')} className="site-link font-semibold cursor-pointer">
                                {isSignup ? 'Log in' : 'Create account'}
                            </button>
                        </p>
                        <p>Elogixa staff? <button type="button" onClick={() => switchTo('admin', 'login')} className="site-link font-semibold cursor-pointer">Admin log in</button></p>
                    </>
                )}
            </div>
        </Dialog>
    );
};

export default AuthModal;
