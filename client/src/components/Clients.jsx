import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { CLIENTS } from '../data/site';
import { useTheme } from '../theme';

const LogoSet = (props) => {
    const suffix = useTheme() === 'dark' ? '-dark' : '';

    return (
        <ul className="client-set" {...props}>
            {CLIENTS.map(({ name, logo }) => (
                <li key={name}><img src={`/clients/${logo}${suffix}.png`} alt={name} className="client-logo" /></li>
            ))}
        </ul>
    );
};

const Clients = () => {
    const [isPaused, setIsPaused] = useState(false);
    const Icon = isPaused ? Play : Pause;

    return (
        <section className="pb-20 sm:pb-28">
            <div className="site-width flex items-center justify-between gap-6">
                <h2 className="display text-4xl sm:text-5xl">Some of our clients</h2>
                <button
                    type="button"
                    onClick={() => setIsPaused(!isPaused)}
                    aria-label={isPaused ? 'Play client logos' : 'Pause client logos'}
                    className="client-pause"
                >
                    <Icon size={20} aria-hidden="true" />
                </button>
            </div>
            <div className={`client-strip ${isPaused ? 'is-paused' : ''}`}>
                <LogoSet />
                {/* A second copy follows the first, so the loop has no gap. */}
                <LogoSet aria-hidden="true" />
            </div>
        </section>
    );
};

export default Clients;
