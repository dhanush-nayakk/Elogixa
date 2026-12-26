import React, { useEffect, useState } from 'react';
import Dialog from '../Dialog';
import Field from '../Field';
import { FilterSelect } from './AdminUI';
import { EXPERIENCE_OPTIONS, STATUSES, endOfDay, isPdf, matchesExperience, saveResume } from './shared';

// Runs a delete, keeping the dialog open with an error if it fails. `onConfirm` resolves to true on success.
const DeleteForm = ({ canDelete = true, label, onConfirm, onClose, children }) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsDeleting(true);
        setError('');
        if (await onConfirm()) {
            onClose();
        } else {
            setError('Nothing was deleted. Check your connection and try again.');
            setIsDeleting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {children}
            <div className="dialog-actions">
                {error && <p role="alert" className="site-error">{error}</p>}
                <button type="submit" disabled={!canDelete || isDeleting} className="btn-danger">{isDeleting ? 'Deleting…' : label}</button>
                <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
            </div>
        </form>
    );
};

export const DeleteItemDialog = ({ type, name, onConfirm, onClose }) => (
    <Dialog title={`Delete this ${type}?`} onClose={onClose}>
        <DeleteForm label={`Delete ${type}`} onConfirm={onConfirm} onClose={onClose}>
            <p className="text-lg"><strong className="font-semibold">{name}</strong> will be deleted for good. You can’t undo this.</p>
        </DeleteForm>
    </Dialog>
);

const today = () => new Date().toISOString().split('T')[0];

const DateField = ({ value, onChange }) => (
    <Field id="delete-date" label="Received on or before">
        <input id="delete-date" type="date" required max={today()} value={value} onChange={(e) => onChange(e.target.value)} className="site-field" />
    </Field>
);

const MatchCount = ({ date, count, noun }) => (
    <p role="status" className="text-lg">
        {!date && 'Choose a date to see what will be deleted.'}
        {date && count === 0 && `No ${noun}s match, so nothing will be deleted.`}
        {date && count > 0 && `${count} ${noun}${count === 1 ? '' : 's'} will be deleted for good. You can’t undo this.`}
    </p>
);

export const DeleteMessagesDialog = ({ messages, onConfirm, onClose }) => {
    const [date, setDate] = useState('');
    const count = date ? messages.filter(({ createdAt }) => new Date(createdAt) < endOfDay(date)).length : 0;

    return (
        <Dialog title="Delete messages by date" onClose={onClose}>
            <DeleteForm label="Delete messages" canDelete={count > 0} onConfirm={() => onConfirm(date)} onClose={onClose}>
                <DateField value={date} onChange={setDate} />
                <MatchCount date={date} count={count} noun="message" />
            </DeleteForm>
        </Dialog>
    );
};

export const DeleteApplicationsDialog = ({ applications, roleOptions, onConfirm, onClose }) => {
    const [date, setDate] = useState('');
    const [filters, setFilters] = useState({ jobRole: 'all', status: 'all', experience: 'all', atsScore: 'all' });
    const setFilter = (name) => (value) => setFilters((current) => ({ ...current, [name]: value }));

    // Mirrors the server's delete filter: unscored applications never match a score limit.
    const count = date ? applications.filter((app) => (
        new Date(app.submittedAt) < endOfDay(date)
        && (filters.jobRole === 'all' || app.jobId?.title === filters.jobRole)
        && (filters.status === 'all' || app.status === filters.status)
        && matchesExperience(app.experienceYears, filters.experience)
        && (filters.atsScore === 'all' || (app.atsScore != null && app.atsScore < Number(filters.atsScore)))
    )).length : 0;

    return (
        <Dialog title="Delete applications by date" onClose={onClose}>
            <DeleteForm label="Delete applications" canDelete={count > 0} onConfirm={() => onConfirm(date, filters)} onClose={onClose}>
                <DateField value={date} onChange={setDate} />
                <div className="grid sm:grid-cols-2 gap-4">
                    <FilterSelect id="delete-role" label="Job" value={filters.jobRole} onChange={setFilter('jobRole')}>
                        <option value="all">All jobs</option>
                        {roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}
                    </FilterSelect>
                    <FilterSelect id="delete-status" label="Status" value={filters.status} onChange={setFilter('status')}>
                        <option value="all">Any status</option>
                        {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </FilterSelect>
                    <FilterSelect id="delete-experience" label="Experience" value={filters.experience} onChange={setFilter('experience')}>
                        <option value="all">Any experience</option>
                        {EXPERIENCE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </FilterSelect>
                    <FilterSelect id="delete-score" label="ATS score" value={filters.atsScore} onChange={setFilter('atsScore')}>
                        <option value="all">Any score</option>
                        <option value="50">Below 50%</option>
                        <option value="75">Below 75%</option>
                        <option value="90">Below 90%</option>
                    </FilterSelect>
                </div>
                <MatchCount date={date} count={count} noun="application" />
            </DeleteForm>
        </Dialog>
    );
};

export const ResumeDialog = ({ application, loadResume, onClose }) => {
    const [file, setFile] = useState(null);
    const [pdfUrl, setPdfUrl] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        let isOpen = true;
        let url = '';
        loadResume(application).then((loaded) => {
            if (!isOpen) return;
            if (isPdf(loaded)) {
                url = URL.createObjectURL(loaded);
                setPdfUrl(url);
            }
            setFile(loaded);
        }).catch((err) => {
            if (!isOpen) return;
            setError(err.response?.status === 404
                ? 'This resume no longer exists.'
                : 'The resume didn’t open. Close this and try again. If that doesn’t work, log out and back in.');
        });
        return () => {
            isOpen = false;
            if (url) URL.revokeObjectURL(url);
        };
    }, [application, loadResume]);

    return (
        <Dialog title={application.name} onClose={onClose} closeOnBackdrop size={pdfUrl ? 'large' : 'small'}>
            {error && <p role="alert" className="site-error">{error}</p>}
            {!file && !error && <p role="status" className="text-lg">Opening resume…</p>}
            {pdfUrl && <iframe src={pdfUrl} className="w-full h-[72dvh] border border-line" title={`${application.name}’s resume`} />}
            {file && !pdfUrl && (
                <>
                    <p className="text-lg mb-6">This resume is a Word file. Download it to read it.</p>
                    <button type="button" onClick={() => saveResume(application, file)} className="btn-primary">Download resume</button>
                </>
            )}
        </Dialog>
    );
};
