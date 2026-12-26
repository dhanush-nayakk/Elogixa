import React, { useMemo, useState } from 'react';
import { FilterSelect, PanelHeader } from './AdminUI';
import { formatDate } from './shared';

const NO_FILTERS = { search: '', service: 'all', country: 'all' };
const uniqueValues = (messages, key) => [...new Set(messages.map((message) => message[key]).filter(Boolean))].sort();

const MessagesPanel = ({ messages, onDelete, onBulkDelete }) => {
    const [filters, setFilters] = useState(NO_FILTERS);
    const [sort, setSort] = useState('newest');
    const setFilter = (name) => (value) => setFilters((current) => ({ ...current, [name]: value }));
    const isFiltered = Object.keys(NO_FILTERS).some((name) => filters[name] !== NO_FILTERS[name]);

    const visible = useMemo(() => {
        const search = filters.search.trim().toLowerCase();
        return messages
            .filter((message) => (
                (!search || ['name', 'email', 'message', 'country'].some((key) => message[key]?.toLowerCase().includes(search)))
                && (filters.service === 'all' || message.service === filters.service)
                && (filters.country === 'all' || message.country?.toLowerCase() === filters.country.toLowerCase())
            ))
            .sort((a, b) => (new Date(b.createdAt) - new Date(a.createdAt)) * (sort === 'newest' ? 1 : -1));
    }, [messages, filters, sort]);

    return (
        <section>
            <PanelHeader title="Messages" note="Enquiries from the contact form and chat.">
                {messages.length > 0 && <button type="button" onClick={onBulkDelete} className="btn-outline">Delete by date</button>}
            </PanelHeader>

            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div>
                    <label htmlFor="message-search" className="block mb-1 text-sm font-medium">Search</label>
                    <input id="message-search" type="search" placeholder="Name, email or text" value={filters.search} onChange={(e) => setFilter('search')(e.target.value)} className="admin-field" />
                </div>
                <FilterSelect id="message-service" label="Service" value={filters.service} onChange={setFilter('service')}>
                    <option value="all">All services</option>
                    {uniqueValues(messages, 'service').map((value) => <option key={value} value={value}>{value}</option>)}
                </FilterSelect>
                <FilterSelect id="message-country" label="Country" value={filters.country} onChange={setFilter('country')}>
                    <option value="all">All countries</option>
                    {uniqueValues(messages, 'country').map((value) => <option key={value} value={value}>{value}</option>)}
                </FilterSelect>
                <FilterSelect id="message-sort" label="Order" value={sort} onChange={setSort}>
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </FilterSelect>
            </div>

            <p className="mt-5 mb-3" role="status">
                {visible.length} of {messages.length} messages
                {isFiltered && <button type="button" onClick={() => setFilters(NO_FILTERS)} className="site-link ml-4 font-semibold cursor-pointer">Clear filters</button>}
            </p>

            {visible.length === 0 ? (
                <p className="py-10 text-lg">{messages.length === 0 ? 'No messages yet. Enquiries from the website appear here.' : 'No messages match these filters.'}</p>
            ) : (
                <ul>
                    {visible.map((message) => (
                        <li key={message._id} className="admin-row md:grid-cols-[16rem_minmax(0,1fr)]">
                            <div className="min-w-0">
                                <h2 className="font-semibold text-lg break-words">{message.name}</h2>
                                <p className="break-all">{message.email}</p>
                                {message.country && <p>{message.country}</p>}
                                <p>{formatDate(message.createdAt)}</p>
                            </div>
                            <div className="min-w-0">
                                {message.service && <p className="font-semibold mb-1">{message.service}</p>}
                                <p className="whitespace-pre-wrap break-words leading-relaxed max-w-[70ch]">{message.message}</p>
                                <div className="mt-4 flex gap-5">
                                    <a href={`mailto:${message.email}`} className="site-link font-semibold">Reply by email</a>
                                    <button type="button" onClick={() => onDelete(message)} className="site-link font-semibold text-danger cursor-pointer">Delete</button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};

export default MessagesPanel;
