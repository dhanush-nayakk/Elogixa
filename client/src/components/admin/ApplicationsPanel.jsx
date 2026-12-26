import React, { useMemo, useState } from 'react';
import { Bookmark, Download, Trash2 } from 'lucide-react';
import { FilterSelect, PanelHeader, StatusMark } from './AdminUI';
import { EXPERIENCE_OPTIONS, STATUSES, formatDate, formatYears, jobTitle, matchesExperience, statusColor } from './shared';

const NO_FILTERS = { jobRole: 'all', experience: 'all', skill: '', atsScore: 'all' };

const matchesSkill = (app, search) => {
    if (!search) return true;
    const includes = (skill) => skill.toLowerCase().includes(search);
    if (app.presentSkills?.length > 0) return app.presentSkills.some(includes);
    // Applications from before skills were extracted: the job asks for it and it wasn't flagged missing.
    return (app.jobId?.skills || []).some(includes) && !(app.missingSkills || []).some(includes);
};

const ApplicationsPanel = ({ applications, roleOptions, busyIds, onStatusChange, onToggleSaved, onViewResume, onDownloadResume, onDelete, onBulkDelete }) => {
    const [filters, setFilters] = useState(NO_FILTERS);
    const setFilter = (name) => (value) => setFilters((current) => ({ ...current, [name]: value }));
    const isFiltered = Object.keys(NO_FILTERS).some((name) => filters[name] !== NO_FILTERS[name]);

    const visible = useMemo(() => {
        const search = filters.skill.trim().toLowerCase();
        return applications.filter((app) => (
            (filters.jobRole === 'all' || app.jobId?.title === filters.jobRole)
            && matchesExperience(app.experienceYears, filters.experience)
            && matchesSkill(app, search)
            && (filters.atsScore === 'all' || (app.atsScore || 0) >= Number(filters.atsScore))
        ));
    }, [applications, filters]);

    return (
        <section>
            <PanelHeader title="Applications" note="Changing a status emails the applicant, except when you set it back to Pending.">
                {applications.length > 0 && <button type="button" onClick={onBulkDelete} className="btn-outline">Delete by date</button>}
            </PanelHeader>

            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <FilterSelect id="filter-role" label="Job" value={filters.jobRole} onChange={setFilter('jobRole')}>
                    <option value="all">All jobs</option>
                    {roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}
                </FilterSelect>
                <FilterSelect id="filter-experience" label="Experience" value={filters.experience} onChange={setFilter('experience')}>
                    <option value="all">Any experience</option>
                    {EXPERIENCE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </FilterSelect>
                <div>
                    <label htmlFor="filter-skill" className="block mb-1 text-sm font-medium">Skill</label>
                    <input id="filter-skill" type="search" placeholder="React, Linux…" value={filters.skill} onChange={(e) => setFilter('skill')(e.target.value)} className="admin-field" />
                </div>
                <FilterSelect id="filter-score" label="ATS score" value={filters.atsScore} onChange={setFilter('atsScore')}>
                    <option value="all">Any score</option>
                    <option value="90">90% or more</option>
                    <option value="75">75% or more</option>
                    <option value="50">50% or more</option>
                </FilterSelect>
            </div>

            <p className="mt-5 mb-3" role="status">
                {visible.length} of {applications.length} applications
                {isFiltered && <button type="button" onClick={() => setFilters(NO_FILTERS)} className="site-link ml-4 font-semibold cursor-pointer">Clear filters</button>}
            </p>

            {visible.length === 0 ? (
                <p className="py-10 text-lg">{applications.length === 0 ? 'No one has applied yet. Applications from the careers page appear here.' : 'No applications match these filters.'}</p>
            ) : (
                <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Applications table">
                    <table className="admin-table min-w-[60rem]">
                        <thead>
                            <tr>
                                <th>Applicant</th>
                                <th>Job</th>
                                <th>Experience</th>
                                <th>ATS score</th>
                                <th>Resume</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((app) => {
                                const isBusy = Boolean(busyIds[app._id]);
                                return (
                                    <tr key={app._id}>
                                        <td>
                                            <p className="font-semibold text-base">{app.name}</p>
                                            <p><a href={`mailto:${app.email}`} className="site-link-quiet">{app.email}</a></p>
                                            <p><a href={`tel:${app.phone}`} className="site-link-quiet">{app.phone}</a></p>
                                        </td>
                                        <td>
                                            <p>{jobTitle(app)}</p>
                                            {app.submittedAt && <p>Applied {formatDate(app.submittedAt)}</p>}
                                        </td>
                                        <td>{formatYears(app.experienceYears)}</td>
                                        <td>
                                            {app.atsScore == null ? 'Not scored' : <span className="text-xl font-bold">{app.atsScore}%</span>}
                                            {app.missingSkills?.length > 0 && (
                                                <details className="max-w-44">
                                                    <summary className="cursor-pointer">{app.missingSkills.length} missing</summary>
                                                    {app.missingSkills.join(', ')}
                                                </details>
                                            )}
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-1">
                                                <button type="button" onClick={() => onViewResume(app)} aria-label={`View ${app.name}’s resume`} className="site-link font-semibold mr-1 cursor-pointer">View</button>
                                                <button type="button" onClick={() => onDownloadResume(app)} disabled={isBusy} aria-label={`Download ${app.name}’s resume`} title="Download" className="admin-icon"><Download size={18} aria-hidden="true" /></button>
                                                <button
                                                    type="button"
                                                    onClick={() => onToggleSaved(app)}
                                                    disabled={isBusy}
                                                    aria-pressed={Boolean(app.isSavedForFuture)}
                                                    aria-label={`Save ${app.name} for later`}
                                                    title={app.isSavedForFuture ? 'Remove from saved' : 'Save for later'}
                                                    className="admin-icon"
                                                >
                                                    <Bookmark size={18} fill={app.isSavedForFuture ? 'currentColor' : 'none'} aria-hidden="true" />
                                                </button>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <StatusMark color={statusColor(app.status)} />
                                                <select
                                                    aria-label={`Status for ${app.name}`}
                                                    value={app.status}
                                                    disabled={isBusy}
                                                    onChange={(e) => onStatusChange(app._id, e.target.value)}
                                                    className="admin-field w-36 disabled:opacity-60"
                                                >
                                                    {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                                                </select>
                                                {app.status === 'Rejected' && (
                                                    <button type="button" onClick={() => onDelete(app)} aria-label={`Delete ${app.name}’s application`} title="Delete" className="admin-icon"><Trash2 size={18} aria-hidden="true" /></button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
};

export default ApplicationsPanel;
