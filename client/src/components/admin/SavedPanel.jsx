import React from 'react';
import { PanelHeader, StatusMark } from './AdminUI';
import { formatDate, formatYears, jobTitle, statusColor } from './shared';

const SavedPanel = ({ applications, busyIds, onToggleSaved, onViewResume }) => (
    <section>
        <PanelHeader title="Saved applicants" note="People to consider for future roles." />
        {applications.length === 0 ? (
            <p className="py-10 text-lg">No one saved yet. Use the bookmark beside an application to keep someone here.</p>
        ) : (
            <ul>
                {applications.map((app) => (
                    <li key={app._id} className="admin-row md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center">
                        <div className="min-w-0">
                            <h2 className="font-semibold text-lg">{app.name}</h2>
                            <p className="break-all">{app.email}</p>
                            <p>{app.phone}</p>
                        </div>
                        <div>
                            <p>{jobTitle(app)}, {formatYears(app.experienceYears)}</p>
                            <p className="flex items-center gap-2"><StatusMark color={statusColor(app.status)} />{app.status}</p>
                            {app.savedForFutureAt && <p>Saved {formatDate(app.savedForFutureAt)}</p>}
                        </div>
                        <div className="flex gap-5">
                            <button type="button" onClick={() => onViewResume(app)} className="site-link font-semibold cursor-pointer">View resume</button>
                            <button type="button" onClick={() => onToggleSaved(app)} disabled={Boolean(busyIds[app._id])} className="site-link font-semibold cursor-pointer disabled:opacity-60">Remove</button>
                        </div>
                    </li>
                ))}
            </ul>
        )}
    </section>
);

export default SavedPanel;
