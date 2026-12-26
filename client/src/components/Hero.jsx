import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import HeroTriangles from './HeroTriangles';
import PageTitle from './PageTitle';
import { SERVICE_GROUPS } from '../data/site';

const Hero = () => {
    // The group whose triangle is pointed at or focused. Its services take the intro's place.
    const [activeGroup, setActiveGroup] = useState(null);

    return (
        <section className="overflow-hidden">
            <div className="site-width grid lg:grid-cols-[minmax(0,1fr)_auto] gap-x-8 items-center py-12 lg:py-10 lg:min-h-[calc(100svh-4rem)]">
                <div>
                    {/* The joined words keep "IT," off the start of a line. */}
                    <PageTitle size="text-[clamp(min(2.5rem,11vw),5.3vw,5.5rem)]">
                        {'We\u00a0run\u00a0your\u00a0IT, from the server room to the front desk.'}
                    </PageTitle>
                    <div className="page-intro mt-6 grid text-lg sm:text-xl leading-relaxed max-w-[46ch]">
                        <p className={`hero-text ${activeGroup ? 'lg:opacity-0' : ''}`}>
                            Elogixa looks after networks, servers, data centers, security, software and laptops for businesses in India, Dubai and the DR Congo.
                        </p>
                        {/* A visual extra: screen readers get the same from the triangle's label. */}
                        {SERVICE_GROUPS.map(({ name, services }) => (
                            <p key={name} aria-hidden="true" className={`hero-text hidden lg:block ${activeGroup === name ? '' : 'opacity-0'}`}>
                                <strong className="font-bold">{name}:</strong> {services.map(({ title }) => title).join(', ')}
                            </p>
                        ))}
                    </div>
                    <div className="page-intro mt-8 flex flex-wrap gap-4">
                        <Link to="/#contact" className="btn-primary">Contact us</Link>
                        <Link to="/services" className="btn-outline">See our services</Link>
                    </div>
                </div>
                <HeroTriangles onActiveChange={setActiveGroup} className="hero-mark" />
            </div>
        </section>
    );
};

export default Hero;
