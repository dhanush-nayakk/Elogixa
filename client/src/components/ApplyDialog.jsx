import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import Dialog from './Dialog';
import Field from './Field';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';
const MAX_RESUME_BYTES = 5 * 1024 * 1024; // matches the server upload limit

const ApplyDialog = ({ job, onClose }) => {
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleClose = () => {
        if (!submitting) onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        if (formData.get('resume').size > MAX_RESUME_BYTES) {
            setError('Your resume is larger than 5 MB. Choose a smaller file.');
            return;
        }
        formData.append('jobId', job._id);

        setSubmitting(true);
        setError('');
        try {
            await axios.post(`${API_BASE_URL}/api/applications`, formData);
            toast.success('Application sent');
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Your application wasn’t sent. Check your connection and try again.');
            setSubmitting(false);
        }
    };

    return (
        <Dialog title={`Apply for ${job.title}`} onClose={handleClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="apply-name" label="Full name">
                    <input id="apply-name" name="name" type="text" autoComplete="name" required className="site-field" />
                </Field>
                <Field id="apply-email" label="Email address">
                    <input id="apply-email" name="email" type="email" autoComplete="email" required className="site-field" />
                </Field>
                <div className="grid sm:grid-cols-2 gap-5">
                    <Field id="apply-phone" label="Phone">
                        <input id="apply-phone" name="phone" type="tel" autoComplete="tel" required className="site-field" />
                    </Field>
                    <Field id="apply-experience" label="Years of experience" hint="Enter 0 if you’re a fresher.">
                        <input
                            id="apply-experience"
                            name="experienceYears"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]+"
                            title="Enter a whole number, such as 3"
                            defaultValue="0"
                            required
                            aria-describedby="apply-experience-hint"
                            className="site-field"
                        />
                    </Field>
                </div>
                <Field id="apply-resume" label="Resume" hint="PDF or DOCX, up to 5 MB.">
                    <input
                        id="apply-resume"
                        name="resume"
                        type="file"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        required
                        aria-describedby="apply-resume-hint"
                        className="site-field site-file"
                    />
                </Field>

                <p className="text-sm">
                    We use AI to compare your resume with this job, and our team reviews the result.{' '}
                    <Link to="/privacy" target="_blank" className="site-link">How we use your details</Link>
                </p>

                <div className="dialog-actions">
                    {error && <p role="alert" className="site-error">{error}</p>}
                    <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60 disabled:cursor-wait">
                        {submitting ? 'Sending…' : 'Send application'}
                    </button>
                    <button type="button" onClick={handleClose} disabled={submitting} className="btn-outline disabled:opacity-60">Cancel</button>
                </div>
            </form>
        </Dialog>
    );
};

export default ApplyDialog;
