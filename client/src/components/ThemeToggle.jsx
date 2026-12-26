import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { toggleTheme, useTheme } from '../theme';

const ThemeToggle = ({ showLabel = false, className = '' }) => {
    const nextTheme = useTheme() === 'dark' ? 'light' : 'dark';
    const Icon = nextTheme === 'dark' ? Moon : Sun;
    const label = `Switch to ${nextTheme} mode`;

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={showLabel ? undefined : label}
            title={showLabel ? undefined : label}
            className={`inline-flex items-center gap-2 cursor-pointer ${className}`}
        >
            <Icon size={20} aria-hidden="true" />
            {showLabel && label}
        </button>
    );
};

export default ThemeToggle;
