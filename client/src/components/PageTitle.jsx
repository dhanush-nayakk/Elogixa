import React from 'react';

// Page headline whose words rise into place, one after another, when the page opens.
const PageTitle = ({ children, className = '', size = 'text-[clamp(min(2.5rem,11vw),5.3vw,5rem)]' }) => (
    <h1 className={`display ${size} ${className}`}>
        {children.split(' ').map((word, index) => (
            <React.Fragment key={index}>
                {index > 0 && ' '}
                <span className="title-word"><span style={{ animationDelay: `${index * 45}ms` }}>{word}</span></span>
            </React.Fragment>
        ))}
    </h1>
);

export default PageTitle;
