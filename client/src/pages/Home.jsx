import React from 'react';
import { Link } from 'react-router-dom';
import Wipe from '../components/Wipe';
import Clients from '../components/Clients';
import ContactForm from '../components/ContactForm';
import Hero from '../components/Hero';
import OfficeMap from '../components/OfficeMap';
import ServiceExplorer from '../components/ServiceExplorer';
import { CONTACT } from '../data/site';

const Home = () => (
    <main id="main" tabIndex={-1} className="pt-16 bg-background">
        <Hero />

        <section id="services" className="py-16 sm:py-24 scroll-mt-16">
            <div className="site-width">
                <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6 mb-12">
                    <h2 className="display text-4xl sm:text-5xl max-w-[18ch]">What do you need help with?</h2>
                    <Link to="/services" className="btn-outline">See all services</Link>
                </div>
                <ServiceExplorer />
            </div>
        </section>

        <Clients />

        <section className="bg-panel text-white">
            <div className="grid lg:grid-cols-2 items-stretch">
                <Wipe>
                    <img
                        src="/team.jpg"
                        alt="Five people working on laptops around a shared table"
                        className="about-photo w-full h-full min-h-72 max-h-[36rem] object-cover"
                    />
                </Wipe>
                <div className="px-4 sm:px-6 lg:px-16 py-14 lg:py-24 self-center">
                    <h2 className="display text-4xl sm:text-5xl">Who we are</h2>
                    <p className="mt-6 text-lg leading-relaxed max-w-[52ch]">
                        Elogixa started in Bengaluru in 2023 and is part of the global <span className="whitespace-nowrap">E-Logic</span> Technologies LLC brand. Our team of more than 50 IT professionals works across India, Dubai and the DR Congo.
                    </p>
                    <p className="mt-4 text-lg leading-relaxed max-w-[52ch]">
                        We work in demanding places, including mines, schools and hospitals, and our managed services run 24 hours a day, 7 days a week.
                    </p>
                </div>
            </div>
        </section>

        <section id="contact" className="bg-band-build py-16 sm:py-24 scroll-mt-16">
            <div className="site-width grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-12 lg:gap-16">
                <div className="text-[#2b2b2b]">
                    <h2 className="display text-4xl sm:text-5xl">Tell us what you need</h2>
                    <p className="mt-6 text-lg leading-relaxed max-w-[42ch]">
                        Send a message, or call if something is down right now.
                    </p>
                    <p className="mt-10 text-2xl sm:text-3xl font-semibold">
                        <a href={CONTACT.phoneHref} className="site-link">{CONTACT.phone}</a>
                    </p>
                    <p className="mt-4 text-xl sm:text-2xl font-semibold">
                        <a href={`mailto:${CONTACT.email}`} className="site-link">{CONTACT.email}</a>
                    </p>
                </div>
                <div className="bg-surface text-primary p-5 sm:p-10">
                    <ContactForm />
                </div>
            </div>
        </section>

        <OfficeMap />
    </main>
);

export default Home;
