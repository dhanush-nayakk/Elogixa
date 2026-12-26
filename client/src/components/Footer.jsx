import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { CONTACT, OFFICES, SERVICES, SOCIAL_LINKS } from '../data/site';

const Footer = () => (
    <footer className="bg-background pt-14 pb-8">
        <div className="site-width">
            <div className="grid sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.4fr_1.6fr] gap-10">
                <Logo alt="Elogixa" className="h-14 w-auto object-contain" />

                <nav aria-label="Footer">
                    <h2 className="font-bold mb-3">Company</h2>
                    <ul className="space-y-2">
                        <li><Link to="/" onClick={() => window.scrollTo(0, 0)} className="site-link-quiet">Home</Link></li>
                        <li><Link to="/services" onClick={() => window.scrollTo(0, 0)} className="site-link-quiet">Our services</Link></li>
                        <li><Link to="/jobs" onClick={() => window.scrollTo(0, 0)} className="site-link-quiet">Careers</Link></li>
                    </ul>
                    <h2 className="font-bold mt-8 mb-3">Follow us</h2>
                    <ul className="space-y-2">
                        {SOCIAL_LINKS.map(({ name, url }) => (
                            <li key={name}><a href={url} target="_blank" rel="noreferrer" className="site-link-quiet">{name}</a></li>
                        ))}
                    </ul>
                </nav>

                <div>
                    <h2 className="font-bold mb-3">Services</h2>
                    <ul className="space-y-2">
                        {SERVICES.map(({ slug, title }) => (
                            <li key={slug}><Link to={`/services#${slug}`} className="site-link-quiet">{title}</Link></li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h2 className="font-bold mb-3">Contact</h2>
                    <ul className="space-y-2">
                        <li><a href={CONTACT.phoneHref} className="site-link-quiet">{CONTACT.phone}</a></li>
                        <li><a href={`mailto:${CONTACT.email}`} className="site-link-quiet">{CONTACT.email}</a></li>
                        {OFFICES.map(({ city, addressLines }) => (
                            <li key={city} className="leading-relaxed max-w-[32ch] pt-2">{addressLines.join(', ')}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <p className="mt-14 text-sm">
                &copy; {new Date().getFullYear()} Elogixa Technology India Pvt Ltd. All rights reserved.
            </p>
        </div>
    </footer>
);

export default Footer;
