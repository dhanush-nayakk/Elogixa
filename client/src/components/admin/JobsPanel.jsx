import React, { useState } from 'react';
import Dialog from '../Dialog';
import Field from '../Field';
import { PanelHeader } from './AdminUI';

const JobsPanel = ({ jobs, applications, onCreate, onDelete }) => {
    const [isPosting, setIsPosting] = useState(false);

    return (
        <section>
            <PanelHeader title="Jobs" note="Jobs you post here appear on the careers page straight away.">
                <button type="button" onClick={() => setIsPosting(true)} className="btn-primary">Post a job</button>
            </PanelHeader>

            {jobs.length === 0 ? (
                <p className="py-10 text-lg">No jobs posted. The careers page is telling visitors there are no open roles.</p>
            ) : (
                <ul>
                    {jobs.map((job) => {
                        const applicantCount = applications.filter((app) => app.jobId?._id === job._id).length;
                        return (
                            <li key={job._id} className="admin-row sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto] sm:items-center">
                                <div>
                                    <h2 className="font-semibold text-lg">{job.title}</h2>
                                    <p>{[job.location, job.salaryRange].filter(Boolean).join(', ')}</p>
                                </div>
                                <p>{job.openings > 0 ? `${job.openings} ${Number(job.openings) === 1 ? 'opening' : 'openings'}` : 'Closed'}</p>
                                <p>{applicantCount} {applicantCount === 1 ? 'applicant' : 'applicants'}</p>
                                <button type="button" onClick={() => onDelete(job)} aria-label={`Delete ${job.title}`} className="site-link justify-self-start font-semibold text-danger cursor-pointer">Delete</button>
                            </li>
                        );
                    })}
                </ul>
            )}

            {isPosting && <PostJobDialog onCreate={onCreate} onClose={() => setIsPosting(false)} />}
        </section>
    );
};

const PostJobDialog = ({ onCreate, onClose }) => {
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const handleClose = () => { if (!isSaving) onClose(); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const job = Object.fromEntries(new FormData(e.currentTarget));
        job.skills = job.skills.split(',').map((skill) => skill.trim()).filter(Boolean);
        setIsSaving(true);
        setError('');
        if (await onCreate(job)) {
            onClose();
        } else {
            setError('The job wasn’t posted. Check your connection and try again.');
            setIsSaving(false);
        }
    };

    return (
        <Dialog title="Post a job" onClose={handleClose} size="medium">
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="job-title" label="Job title">
                    <input id="job-title" name="title" type="text" required className="site-field" />
                </Field>
                <Field id="job-description" label="Description">
                    <textarea id="job-description" name="description" rows="4" required className="site-field" />
                </Field>
                <Field id="job-skills" label="Skills" hint="Separate with commas. Resumes are scored against these.">
                    <input id="job-skills" name="skills" type="text" required aria-describedby="job-skills-hint" className="site-field" />
                </Field>
                <div className="grid sm:grid-cols-[1fr_7rem_1fr] gap-5">
                    <Field id="job-location" label="Location">
                        <input id="job-location" name="location" type="text" defaultValue="Remote" required className="site-field" />
                    </Field>
                    <Field id="job-openings" label="Openings">
                        <input id="job-openings" name="openings" type="number" min="0" defaultValue="1" required className="site-field" />
                    </Field>
                    <Field id="job-salary" label="Salary range (optional)" hint="For example, 10–15 LPA.">
                        <input id="job-salary" name="salaryRange" type="text" aria-describedby="job-salary-hint" className="site-field" />
                    </Field>
                </div>
                <div className="dialog-actions">
                    {error && <p role="alert" className="site-error">{error}</p>}
                    <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-60 disabled:cursor-wait">{isSaving ? 'Posting…' : 'Post job'}</button>
                    <button type="button" onClick={handleClose} disabled={isSaving} className="btn-outline disabled:opacity-60">Cancel</button>
                </div>
            </form>
        </Dialog>
    );
};

export default JobsPanel;
