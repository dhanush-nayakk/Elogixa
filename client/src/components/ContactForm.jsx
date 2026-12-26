import React, { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Field from './Field';
import { CONTACT, SERVICES, isReadyMadeRequest } from '../data/site';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';
const EMPTY_FORM = { name: '', email: '', country: '', service: '', message: '' };

const ContactForm = () => {
    const { key: locationKey } = useLocation();
    const [searchParams] = useSearchParams();
    const service = SERVICES.find(({ slug }) => slug === searchParams.get('service'));
    const request = service?.requests[searchParams.get('request')];

    // Fill in what the link asked for, but never replace a message the visitor wrote.
    const applyLink = (form) => ({
        ...form,
        service: service?.title || form.service,
        message: request && (!form.message.trim() || isReadyMadeRequest(form.message)) ? request : form.message,
    });

    const [formData, setFormData] = useState(() => applyLink(EMPTY_FORM));
    const [appliedKey, setAppliedKey] = useState(locationKey);
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);

    // Every service link is a new navigation, even to the same address.
    if (locationKey !== appliedKey) {
        setAppliedKey(locationKey);
        setFormData(applyLink(formData));
    }

    const handleChange = ({ target }) => {
        setFormData((current) => ({ ...current, [target.name]: target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        try {
            const response = await fetch(`${API_BASE_URL}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('Failed to submit contact form');
            }

            const data = await response.json();
            setStatus(data.emailSent ? 'success' : 'warning');
            setFormData(EMPTY_FORM);
        } catch {
            setStatus('error');
        } finally {
            setLoading(false);
        }
    };

    const fieldProps = (name) => ({
        id: `contact-${name}`,
        name,
        required: true,
        value: formData[name],
        onChange: handleChange,
        className: 'site-field',
    });

    return (
        <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid sm:grid-cols-2 gap-5">
                <Field id="contact-name" label="Your name">
                    <input type="text" autoComplete="name" {...fieldProps('name')} />
                </Field>
                <Field id="contact-email" label="Email address">
                    <input type="email" autoComplete="email" {...fieldProps('email')} />
                </Field>
                <Field id="contact-country" label="Country">
                    <input type="text" autoComplete="country-name" {...fieldProps('country')} />
                </Field>
                <Field id="contact-service" label="Service">
                    <select {...fieldProps('service')}>
                        <option value="" disabled>Choose a service</option>
                        {SERVICES.map(({ slug, title }) => <option key={slug} value={title}>{title}</option>)}
                        <option value="Other">Other</option>
                    </select>
                </Field>
            </div>
            <Field id="contact-message" label="How can we help?">
                <textarea rows="5" {...fieldProps('message')} />
            </Field>

            <p>We use these details to reply to you. <Link to="/privacy" target="_blank" className="site-link">How we use your details</Link></p>

            <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto disabled:opacity-60 disabled:cursor-wait">
                {loading ? 'Sending…' : 'Send message'}
            </button>

            <div role="status">
                {status === 'success' && <p className="p-4 bg-success text-success-text">Message sent. We’ll reply to the email address you gave.</p>}
                {status === 'warning' && <p className="p-4 bg-warning text-warning-text">Message saved, but our email alert didn’t go out. If it’s urgent, call {CONTACT.phone}.</p>}
                {status === 'error' && <p className="site-error">Your message wasn’t sent. Try again, or call {CONTACT.phone}.</p>}
            </div>
        </form>
    );
};

export default ContactForm;
