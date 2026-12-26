import React from 'react';
import { useTheme } from '../theme';

const Logo = ({ alt, className = '' }) => (
    <img src={useTheme() === 'dark' ? '/elogixa-logo-dark.png' : '/elogixa-logo.png'} alt={alt} className={className} />
);

export default Logo;
