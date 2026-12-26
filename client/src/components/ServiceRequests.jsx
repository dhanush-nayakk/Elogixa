import React from 'react';
import { Link } from 'react-router-dom';
import { enquiryLink } from '../data/site';

// Common reasons to get in touch. Each opens the contact form with the service and message filled in.
const ServiceRequests = ({ service }) => (
    <div className="mt-5">
        <p className="mb-2">Tell us what you need:</p>
        <ul className="flex flex-wrap gap-2">
            {service.requests.map((request, index) => (
                <li key={request}>
                    <Link to={enquiryLink(service.slug, index)} className="request-link">{request}</Link>
                </li>
            ))}
            <li><Link to={enquiryLink(service.slug)} className="request-link">Something else</Link></li>
        </ul>
    </div>
);

export default ServiceRequests;
