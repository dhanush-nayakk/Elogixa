import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { scrollToTarget } from '../scroll';

const ScrollToTop = () => {
    const [isVisible, setIsVisible] = useState(false);

    // Appears once the visitor is about a screen down the page.
    useEffect(() => {
        const update = () => setIsVisible(window.scrollY > window.innerHeight * 0.8);
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, []);

    const handleClick = () => {
        scrollToTarget(0);
        // The button is about to disappear, so hand keyboard focus to the page.
        document.getElementById('main')?.focus({ preventScroll: true });
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label="Back to top"
            title="Back to top"
            className={`scroll-top ${isVisible ? 'is-visible' : ''}`}
        >
            <ArrowUp size={22} aria-hidden="true" />
        </button>
    );
};

export default ScrollToTop;
