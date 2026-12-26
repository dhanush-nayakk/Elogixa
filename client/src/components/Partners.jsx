import React from 'react';
import { PARTNERS } from '../data/site';
import { useTheme } from '../theme';

const Partners = () => {
    const suffix = useTheme() === 'dark' ? '-dark' : '';

    return (
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-10 gap-y-12 items-center">
            {PARTNERS.map(({ name, logo }) => {
                const src = `/partners/${logo}${suffix}.png`;
                // The files are twice their display size, so they stay sharp.
                return <li key={name}><img src={src} srcSet={`${src} 2x`} alt={name} /></li>;
            })}
        </ul>
    );
};

export default Partners;
