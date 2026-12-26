import React, { useEffect, useState } from 'react';
import ApplyDialog from '../components/ApplyDialog';
import PageTitle from '../components/PageTitle';
import LogoMark from '../components/LogoMark';
import { fetchJobs } from '../data/jobs';

const LONG_DESCRIPTION = 280;

const JobBoard = () => {
    const [jobs, setJobs] = useState([]);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [attempt, setAttempt] = useState(0);
    const [selectedJob, setSelectedJob] = useState(null);

    useEffect(() => {
        let ignore = false;
        fetchJobs()
            .then((data) => {
                if (ignore) return;
                setJobs(data);
                setStatus('ready');
            })
            .catch((err) => {
                console.error(err);
                if (!ignore) setStatus('error');
            });
        return () => { ignore = true; };
    }, [attempt]);

    const handleRetry = () => {
        setStatus('loading');
        setAttempt((current) => current + 1);
    };

    return (
        <main id="main" tabIndex={-1} className="pt-16 bg-background min-h-screen">
            <header className="relative overflow-hidden bg-panel text-white">
                <LogoMark colors={['#fff', 'var(--accent)', 'var(--green)']} className="hidden lg:block absolute top-1/2 -translate-y-1/2 right-[6%] h-[118%]" />
                <div className="relative site-width py-14 sm:py-20">
                    <PageTitle className="max-w-[14ch]">Work on IT that people rely on</PageTitle>
                    <p className="page-intro mt-6 text-lg sm:text-xl leading-relaxed max-w-[48ch] text-balance">
                        Pick a role and send us your resume. You don’t need an account.
                    </p>
                </div>
            </header>

            <section className="site-width py-14 sm:py-20" aria-busy={status === 'loading'}>
                <h2 className="display text-3xl sm:text-4xl mb-10">Open roles</h2>

                {status === 'loading' && (
                    <div role="status">
                        <span className="sr-only">Loading open roles</span>
                        {[0, 1, 2].map((row) => (
                            <div key={row} className="job-row animate-pulse motion-reduce:animate-none" aria-hidden="true">
                                <div className="space-y-3">
                                    <div className="h-7 w-3/4 bg-line" />
                                    <div className="h-5 w-1/2 bg-subtle" />
                                </div>
                                <div className="space-y-3">
                                    <div className="h-5 bg-subtle" />
                                    <div className="h-5 w-5/6 bg-subtle" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {status === 'error' && (
                    <div role="alert">
                        <p className="text-lg max-w-[52ch]">We couldn’t load the open roles. Check your connection and try again.</p>
                        <button type="button" onClick={handleRetry} className="btn-primary mt-6">Try again</button>
                    </div>
                )}

                {status === 'ready' && jobs.length === 0 && (
                    <p className="text-lg max-w-[52ch]">There are no open roles right now. New ones are posted on this page.</p>
                )}

                {status === 'ready' && jobs.length > 0 && (
                    <ul>
                        {jobs.map((job) => <JobRow key={job._id} job={job} onApply={() => setSelectedJob(job)} />)}
                    </ul>
                )}
            </section>

            {selectedJob && <ApplyDialog job={selectedJob} onClose={() => setSelectedJob(null)} />}
        </main>
    );
};

const JobRow = ({ job, onApply }) => {
    const [expanded, setExpanded] = useState(false);
    const isOpen = job.openings > 0;
    const isLong = job.description?.length > LONG_DESCRIPTION;
    const facts = [
        ['Location', job.location],
        ['Salary', job.salaryRange],
        ['Openings', isOpen ? job.openings : 'None right now'],
    ].filter(([, value]) => value);

    return (
        <li className="job-row">
            <div>
                <h3 className="text-2xl sm:text-3xl font-bold leading-tight">{job.title}</h3>
                <dl className="mt-4 grid grid-cols-[6rem_minmax(0,1fr)] gap-y-1.5">
                    {facts.map(([label, value]) => (
                        <React.Fragment key={label}>
                            <dt>{label}</dt>
                            <dd className="font-semibold">{value}</dd>
                        </React.Fragment>
                    ))}
                </dl>
            </div>
            <div>
                {job.description && (
                    <p className={`text-lg leading-relaxed whitespace-pre-line max-w-[65ch] ${isLong && !expanded ? 'line-clamp-4' : ''}`}>
                        {job.description}
                    </p>
                )}
                {isLong && (
                    <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="site-link mt-2 font-semibold cursor-pointer">
                        {expanded ? 'Show less' : 'Show full description'}
                    </button>
                )}
                {job.skills?.length > 0 && (
                    <p className="mt-4 max-w-[65ch]"><span className="font-semibold">Skills:</span> {job.skills.join(', ')}</p>
                )}
                {isOpen && (
                    <button type="button" onClick={onApply} aria-label={`Apply for ${job.title}`} className="btn-primary mt-6">Apply</button>
                )}
            </div>
        </li>
    );
};

export default JobBoard;
