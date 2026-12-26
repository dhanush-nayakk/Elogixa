import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis = null;

const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// Smooth wheel scrolling while `isEnabled`. Touch screens and reduced motion keep the browser's own scrolling.
export const useSmoothScroll = (isEnabled) => {
    useEffect(() => {
        if (!isEnabled) return undefined;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        const update = () => {
            lenis?.destroy();
            lenis = reducedMotion.matches ? null : new Lenis({ autoRaf: true });
        };
        update();
        reducedMotion.addEventListener('change', update);

        return () => {
            reducedMotion.removeEventListener('change', update);
            lenis?.destroy();
            lenis = null;
        };
    }, [isEnabled]);
};

// Use this instead of window.scrollTo, which Lenis would override mid-scroll. `target` is an element, or 0 for the top.
export const scrollToTarget = (target, { immediate = false } = {}) => {
    if (lenis) {
        lenis.resize(); // the page may have just changed height
        lenis.scrollTo(target, { immediate, force: true, duration: 1.1, easing: easeInOut });
    } else if (target === 0) {
        window.scrollTo(0, 0);
    } else {
        target.scrollIntoView();
    }
};
