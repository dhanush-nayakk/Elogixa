import React from 'react';

// Page headline whose words rise into place, one after another, when the page opens.
const PageTitle = ({ children, className = '' }) => (
    <h1 className={`display text-[clamp(2.5rem,5.3vw,5rem)] ${className}`}>
        {children.split(' ').map((word, index) => (
            <React.Fragment key={index}>
                {index > 0 && ' '}
                <span className="title-word"><span style={{ animationDelay: `${index * 45}ms` }}>{word}</span></span>
            </React.Fragment>
        ))}
    </h1>
);

export default PageTitle;
