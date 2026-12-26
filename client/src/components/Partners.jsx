import React from 'react';
import { PARTNER_GROUPS } from '../data/site';
import { useTheme } from '../theme';

const Partners = () => {
    const suffix = useTheme() === 'dark' ? '-dark' : '';

    return (
        <div className="border-b border-line">
            {PARTNER_GROUPS.map(({ use, partners }) => (
                <div key={use} className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-x-10 gap-y-7 items-center py-9 border-t border-line">
                    <h3 className="text-xl font-semibold leading-snug max-w-[18ch] max-lg:max-w-none">{use}</h3>
                    <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-9 items-center">
                        {partners.map(({ name, logo }) => {
                            const src = `/partners/${logo}${suffix}.png`;
                            // The files are twice their display size, so they stay sharp.
                            return <li key={name}><img src={src} srcSet={`${src} 2x`} alt={name} /></li>;
                        })}
                    </ul>
                </div>
            ))}
        </div>
    );
};

export default Partners;
