import React from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '../components/PageTitle';
import LogoMark from '../components/LogoMark';

const NotFound = () => (
    <main id="main" tabIndex={-1} className="pt-16 bg-background">
        <div className="site-width grid lg:grid-cols-2 gap-x-16 items-center py-16 lg:min-h-[calc(100svh-4rem)]">
            <div>
                <PageTitle>This page isn’t here</PageTitle>
                <p className="page-intro mt-6 text-lg sm:text-xl leading-relaxed max-w-[46ch]">
                    The link may be old, or the address may have a typo. These should get you moving again.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                    <Link to="/" className="btn-primary">Go to the home page</Link>
                    <Link to="/services" className="btn-outline">See our services</Link>
                </div>
            </div>
            {/* The logo mark, come apart */}
            <svg viewBox="400 0 650 735" className="hidden lg:block w-full max-h-[65svh] overflow-visible" aria-hidden="true">
                <polygon points="655,10 970,155 690,360" fill="var(--primary)" transform="rotate(24 770 175)" />
                <polygon points="587,285 408,485 668,540" fill="var(--accent)" transform="translate(-10 90) rotate(-38 555 435)" />
                <polygon points="800,370 1040,655 668,725" fill="var(--green)" transform="rotate(17 835 585)" />
            </svg>
        </div>
    </main>
);

export default NotFound;
