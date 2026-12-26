import React from 'react';
import { Link } from 'react-router-dom';
import Wipe from '../components/Wipe';
import PageTitle from '../components/PageTitle';
import ServiceRequests from '../components/ServiceRequests';
import { PARTNERS, SERVICE_GROUPS } from '../data/site';

const Services = () => (
    <main id="main" tabIndex={-1} className="pt-16 bg-background">
        <header className="site-width pt-14 pb-12 sm:pt-20 sm:pb-16 grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-x-16 gap-y-10 items-end">
            <div>
                <PageTitle className="max-w-[16ch]">What we run, build and repair</PageTitle>
                <p className="page-intro mt-6 text-lg sm:text-xl leading-relaxed max-w-[52ch]">
                    Take one service or hand over the lot. Tell us what you have today and we’ll work from there.
                </p>
            </div>
            <nav aria-label="Services on this page" className="space-y-6">
                {SERVICE_GROUPS.map((group) => (
                    <div key={group.name} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4">
                        <p>{group.name}</p>
                        <ul className="space-y-1.5">
                            {group.services.map(({ slug, title }) => (
                                <li key={slug}><Link to={`#${slug}`} className="site-link font-semibold">{title}</Link></li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>
        </header>

        {SERVICE_GROUPS.map((group) => (
            <section key={group.name} id={group.name.toLowerCase()} className={`scroll-mt-16 tone-${group.name.toLowerCase()}`}>
                <div className="site-width py-14 sm:py-20 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] gap-x-16 gap-y-10">
                    <div className="lg:sticky lg:top-28 self-start">
                        <h2 className="display text-5xl sm:text-6xl">{group.name}</h2>
                        <p className="mt-4 text-lg leading-relaxed max-w-[30ch]">{group.summary}</p>
                    </div>
                    <ul className="space-y-16">
                        {group.services.map((service) => (
                            <li key={service.slug} id={service.slug} className="scroll-mt-24 grid sm:grid-cols-2 gap-x-10 gap-y-5 items-start">
                                <Wipe><img src={service.image} alt={service.alt} loading="lazy" className="w-full aspect-[3/2] object-cover" /></Wipe>
                                <div>
                                    <h3 className="text-2xl font-bold leading-tight">{service.title}</h3>
                                    <p className="mt-3 text-lg leading-relaxed">{service.description}</p>
                                    <ServiceRequests service={service} />
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        ))}

        <section className="site-width py-16 sm:py-24 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] gap-x-16 gap-y-8">
            <div>
                <h2 className="display text-4xl">Brands we work with</h2>
                <p className="mt-4 text-lg leading-relaxed max-w-[30ch]">We recommend what suits your site, not one supplier’s range.</p>
            </div>
            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-2xl sm:text-3xl font-semibold leading-tight">
                {PARTNERS.map((name) => <li key={name}>{name}</li>)}
            </ul>
        </section>
    </main>
);

export default Services;
