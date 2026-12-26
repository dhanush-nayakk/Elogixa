import { useSyncExternalStore } from 'react';

// index.html sets data-theme before the first paint, using the same key and rules.
const STORAGE_KEY = 'elogixaTheme';
const root = document.documentElement;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set();

const readChoice = () => {
    try {
        const choice = localStorage.getItem(STORAGE_KEY);
        return choice === 'dark' || choice === 'light' ? choice : null;
    } catch {
        return null;
    }
};

const applyTheme = (theme) => {
    root.dataset.theme = theme;
    listeners.forEach((notify) => notify());
};

// Follow the device until the visitor picks a theme, and keep other open tabs in step.
const syncTheme = () => applyTheme(readChoice() || (systemDark.matches ? 'dark' : 'light'));
systemDark.addEventListener('change', syncTheme);
window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) syncTheme();
});

export const toggleTheme = () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Storage is blocked: the theme still changes for this visit.
    }
    applyTheme(theme);
};

const subscribe = (notify) => {
    listeners.add(notify);
    return () => listeners.delete(notify);
};

export const useTheme = () => useSyncExternalStore(subscribe, () => root.dataset.theme);
