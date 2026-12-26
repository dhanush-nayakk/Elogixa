import React, { useEffect, useRef, useState } from 'react';

// Uncovers its content once, along the logo's slant, when it scrolls into view.
const Wipe = ({ className = '', children }) => {
    const ref = useRef(null);
    const [isShown, setIsShown] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            // Also show it if the visitor jumped straight past.
            if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
                setIsShown(true);
                observer.disconnect();
            }
        }, { threshold: 0.2 });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    // Watch the outer element: browsers treat a fully clipped one as never being in view.
    return (
        <div ref={ref} className={className}>
            <div className={`wipe ${isShown ? 'is-shown' : ''}`}>{children}</div>
        </div>
    );
};

export default Wipe;
