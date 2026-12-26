import React, { useEffect, useRef, useState } from 'react';
import ServiceRequests from './ServiceRequests';
import { SERVICE_GROUPS, SERVICES } from '../data/site';

const ROTATE_MS = 3000;
// On smaller screens the details open inside the list, so rotating would move the page while someone reads.
const CAN_ROTATE = '(width >= 64rem) and (prefers-reduced-motion: no-preference)';

const nextSlug = (slug) => SERVICES[(SERVICES.findIndex((service) => service.slug === slug) + 1) % SERVICES.length].slug;

const ServiceDetail = ({ service }) => (
    <div key={service.slug} className="service-detail">
        <img
            src={service.image}
            alt={service.alt}
            className="service-detail-photo w-full aspect-[16/9] object-cover"
        />
        <p className="mt-5 text-lg leading-relaxed max-w-[52ch]">{service.description}</p>
        <ServiceRequests service={service} />
    </div>
);

const ServiceExplorer = () => {
    const ref = useRef(null);
    const [selectedSlug, setSelectedSlug] = useState(SERVICES[0].slug);
    const [hasChosen, setHasChosen] = useState(false);
    const [isInView, setIsInView] = useState(false);
    const [isReading, setIsReading] = useState(false);
    const isRotating = isInView && !hasChosen && !isReading;
    const selected = SERVICES.find((service) => service.slug === selectedSlug);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: 0.3 });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    // Show each service in turn until the visitor picks one.
    useEffect(() => {
        if (!isRotating) return undefined;
        const timer = setInterval(() => {
            if (!document.hidden && window.matchMedia(CAN_ROTATE).matches) setSelectedSlug(nextSlug);
        }, ROTATE_MS);
        return () => clearInterval(timer);
    }, [isRotating]);

    // Fetch the next photo early so it is ready when its turn comes.
    useEffect(() => {
        if (!isRotating || !window.matchMedia(CAN_ROTATE).matches) return;
        new Image().src = SERVICES.find((service) => service.slug === nextSlug(selectedSlug)).image;
    }, [isRotating, selectedSlug]);

    const handleSelect = (slug) => {
        setSelectedSlug(slug);
        setHasChosen(true);
    };

    return (
        <div ref={ref} className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-16">
            <div className="space-y-10">
                {SERVICE_GROUPS.map((group) => (
                    <div key={group.name} className="grid sm:grid-cols-[5rem_minmax(0,1fr)] gap-x-6 gap-y-3">
                        <h3 className={`tone-${group.name.toLowerCase()} self-start justify-self-start px-2.5 py-1 sm:mt-3 font-bold`}>{group.name}</h3>
                        <ul>
                            {group.services.map((service) => {
                                const isSelected = service.slug === selectedSlug;
                                return (
                                    <li key={service.slug}>
                                        <button
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => handleSelect(service.slug)}
                                            className={`service-option ${isSelected ? (group.name === 'Run' ? 'text-white' : 'text-[#262626]') : ''}`}
                                        >
                                            <span className={`service-option-bar tone-${group.name.toLowerCase()}`} aria-hidden="true" />
                                            {service.title}
                                        </button>
                                        {isSelected && (
                                            <div className="lg:hidden pt-4 pb-8">
                                                <ServiceDetail service={service} />
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
            <div
                className="hidden lg:block sticky top-24 self-start"
                aria-live={hasChosen ? 'polite' : 'off'}
                onMouseEnter={() => setIsReading(true)}
                onMouseLeave={() => setIsReading(false)}
                onFocus={() => setIsReading(true)}
                onBlur={() => setIsReading(false)}
            >
                <ServiceDetail key={selected.slug} service={selected} />
            </div>
        </div>
    );
};

export default ServiceExplorer;
