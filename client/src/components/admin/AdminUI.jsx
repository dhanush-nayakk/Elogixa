import React from 'react';

export const PanelHeader = ({ title, note, children }) => (
    <header className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
            <h1 className="display text-3xl sm:text-4xl">{title}</h1>
            {note && <p className="mt-2 max-w-[60ch]">{note}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
);

export const FilterSelect = ({ id, label, value, onChange, children }) => (
    <div>
        <label htmlFor={id} className="block mb-1 text-sm font-medium">{label}</label>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="admin-field">
            {children}
        </select>
    </div>
);

export const StatusMark = ({ color }) => (
    <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true"><polygon points="1,0 12,6 1,12" fill={color} /></svg>
);
