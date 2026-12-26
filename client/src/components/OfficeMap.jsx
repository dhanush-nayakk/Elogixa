import React, { useState } from 'react';
import Wipe from './Wipe';
import { CONTACT, OFFICES } from '../data/site';

const COPY_LABELS = { idle: 'Copy address', copied: 'Address copied', failed: 'Couldn’t copy' };

const OfficeMap = () => {
    const [office, setOffice] = useState(OFFICES[0]);
    const [copyState, setCopyState] = useState('idle');

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText([CONTACT.company, ...office.addressLines].join(', '));
            setCopyState('copied');
        } catch {
            setCopyState('failed');
        }
        setTimeout(() => setCopyState('idle'), 2500);
    };

    return (
        <section id="office" className="bg-panel text-white scroll-mt-16 grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Wipe className="order-last lg:order-first">
                <div className="office-map relative h-96 lg:h-[34rem] bg-line">
                    <iframe
                        key={office.city}
                        title={`Map showing the Elogixa office in ${office.city}`}
                        src={`${office.mapUrl}&output=embed`}
                        className="absolute inset-0 w-full h-full border-0"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                </div>
            </Wipe>
            <div className="self-center px-4 sm:px-6 lg:pl-12 lg:pr-10 py-14">
                <h2 className="display text-4xl sm:text-5xl">Visit our offices</h2>
                <div className="mt-7 flex gap-7 text-lg" role="group" aria-label="Choose an office">
                    {OFFICES.map((option) => (
                        <button
                            key={option.city}
                            type="button"
                            aria-pressed={option === office}
                            onClick={() => { setOffice(option); setCopyState('idle'); }}
                            className="office-option"
                        >
                            {option.city}
                        </button>
                    ))}
                </div>
                <address className="mt-6 not-italic text-lg sm:text-xl leading-relaxed">
                    <span className="font-semibold">{CONTACT.company}</span>
                    {office.addressLines.map((line) => <span key={line} className="block">{line}</span>)}
                </address>
                <div className="mt-8 flex flex-wrap gap-3">
                    <a href={office.directionsUrl} target="_blank" rel="noreferrer" className="btn-primary">Get directions</a>
                    <button type="button" onClick={handleCopy} className="btn-outline-light min-w-40">
                        <span aria-live="polite">{COPY_LABELS[copyState]}</span>
                    </button>
                </div>
            </div>
        </section>
    );
};

export default OfficeMap;
