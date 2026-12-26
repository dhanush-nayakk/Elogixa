import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CircleUserRound, LogOut, Menu, Phone, X } from 'lucide-react';
import AuthModal from './AuthModal';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { CONTACT } from '../data/site';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [authUser, setAuthUser] = useState(() => {
        const storedUser = localStorage.getItem('elogixaUser');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const handleNavClick = () => {
        window.scrollTo(0, 0);
        setIsOpen(false);
    };

    const handleAuthSuccess = (user) => {
        setAuthUser(user);
        setIsProfileOpen(false);
        setIsOpen(false);
    };

    const handleLogout = () => {
        localStorage.removeItem('elogixaUser');
        setAuthUser(null);
        setIsProfileOpen(false);
        setIsOpen(false);
        window.scrollTo(0, 0);
    };

    const renderNavLinks = (className) => (
        <>
            <NavLink to="/" end onClick={handleNavClick} className={className}>Home</NavLink>
            <NavLink to="/services" onClick={handleNavClick} className={className}>Our services</NavLink>
            <NavLink to="/jobs" onClick={handleNavClick} className={className}>Careers</NavLink>
            <Link to="/#contact" onClick={() => setIsOpen(false)} className={className}>Contact us</Link>
        </>
    );

    const renderProfileButton = () => (
        <div className="relative">
            <button
                type="button"
                aria-expanded={isProfileOpen}
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-2 font-medium hover:bg-subtle transition-colors cursor-pointer"
            >
                <CircleUserRound size={18} aria-hidden="true" />
                {authUser?.username || 'Profile'}
            </button>

            {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-60 border border-primary bg-surface p-2">
                    <div className="px-3 py-2">
                        <p className="font-semibold">{authUser?.username}</p>
                        <p className="text-sm break-all">{authUser?.email}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-danger hover:bg-subtle transition-colors cursor-pointer"
                    >
                        <LogOut size={16} aria-hidden="true" />
                        Log out
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <>
            <header className="fixed top-0 w-full z-50 bg-background text-primary border-b border-line">
                <div className="site-width flex justify-between h-16 items-center">
                    <Link to="/" onClick={handleNavClick}>
                        <Logo alt="Elogixa home" className="h-11 w-auto object-contain" />
                    </Link>

                    <nav aria-label="Main" className="hidden lg:flex items-center gap-7">
                        {renderNavLinks('nav-link')}
                        {authUser ? renderProfileButton() : (
                            <button type="button" onClick={() => setIsAuthOpen(true)} className="nav-link cursor-pointer">
                                Log in
                            </button>
                        )}
                        <ThemeToggle className="p-2 -mx-2 hover:bg-subtle transition-colors" />
                        <a href={CONTACT.phoneHref} className="btn-primary flex items-center gap-2 px-4">
                            <Phone size={16} aria-hidden="true" /> {CONTACT.phone}
                        </a>
                    </nav>

                    <div className="lg:hidden flex items-center gap-1">
                        <ThemeToggle className="p-3" />
                        <a href={CONTACT.phoneHref} className="p-3" aria-label={`Call ${CONTACT.phone}`}>
                            <Phone size={20} aria-hidden="true" />
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-3 -mr-3 cursor-pointer"
                            aria-expanded={isOpen}
                            aria-label={isOpen ? 'Close menu' : 'Open menu'}
                        >
                            {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
                        </button>
                    </div>
                </div>

                {isOpen && (
                    <nav aria-label="Main" className="mobile-menu lg:hidden site-width pt-2 pb-6 border-b border-primary">
                        {renderNavLinks('nav-link nav-link-mobile')}
                        {authUser ? (
                            <div className="mt-4">
                                <p className="font-semibold">{authUser.username}</p>
                                <p className="text-sm break-all">{authUser.email}</p>
                                <button type="button" onClick={handleLogout} className="flex items-center gap-2 py-3 text-danger cursor-pointer">
                                    <LogOut size={16} aria-hidden="true" /> Log out
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => {
                                    setIsOpen(false);
                                    setIsAuthOpen(true);
                                }}
                                className="btn-outline w-full mt-4"
                            >
                                Log in
                            </button>
                        )}
                    </nav>
                )}
            </header>

            <AuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                onUserAuthenticated={handleAuthSuccess}
            />
        </>
    );
};

export default Navbar;
